/**
 * Pets by era: which animals people kept, when and where, what they cost, and what a vet
 * could do for them. Pets.js keeps the animals; this file gives it the period and adds the
 * yearly life of animals in history.
 *
 *   Who kept what   before the twentieth century most dogs and cats worked: a sheepdog, a
 *                   ratter, the barn cat kept for mice. Pets as family members, with toys,
 *                   birthdays and insurance, are mostly a post-war, and above all post-1970s,
 *                   thing. Breeds arrive when they were bred or recognised (Labrador: Kennel
 *                   Club 1903; Golden Retriever 1911; Border Collie named 1915; Staffordshire
 *                   Bull Terrier 1935; Rex rabbit 1919; Netherland Dwarf 1940s; budgerigars in
 *                   Europe from 1840; home tropical aquaria from the 1950s).
 *   Shelters        Battersea (London, 1860) and the ASPCA (New York, 1866) began the shelters;
 *                   before them, an "adoption" is a stray or a pup from a neighbour's litter.
 *   Vet care        veterinary schools trained horse and livestock doctors first; small-animal
 *                   practice grows from the 1920s–30s and modern pet medicine after 1950.
 *                   Pet insurance: Sweden from 1924 (dogs), Britain from 1947, the US from 1982.
 *   History         Britain's dog licence (1867–1987); the muzzling orders of the 1890s and the
 *                   end of rabies in Britain (1902); the pet massacre of September 1939, when
 *                   about 750,000 British pets were put down in a week; Crufts (1891) and
 *                   Westminster (1877) for a well-bred dog.
 *
 * Money is written in today's dollars and priced for the era through ctx.today().
 * state.petEra = { insured, licence, culled1939 }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 6151) ^ (state.character.age * 577 + 0x3c1 + salt)) >>> 0);

/** Breeds by the year they were bred or recognised (approximate where the record is fuzzy). Unlisted = always. */
export const BREED_FROM = {
  Labrador: 1903, 'Golden Retriever': 1911, 'German Shepherd': 1899, 'Border Collie': 1915, Staffy: 1935,
  'mixed-breed rescue': 1860, 'Maine Coon': 1860, Siamese: 1884, 'Netherland Dwarf': 1940, Rex: 1919,
  cockatiel: 1850, budgie: 1840, 'tropical tank': 1950, 'koi pond': 1960, 'Quarter Horse': 1940,
};
/** Era breeds that later fell out of the list (working types every village knew). */
export const OLD_BREEDS = {
  dog: [['sheepdog', 1800, 1915], ['farm collie', 1800, 1950], ['rat terrier', 1800, 1950], ['lurcher', 1800, 2100]],
  cat: [['barn cat', 1800, 1960]],
  fish: [['goldfish bowl', 1800, 2100]],
  horse: [['carthorse', 1800, 1950]],
};
/** What a species can be had as in the year (some breeds weren't bred yet). */
export function breedsFor(state, species, base) {
  const y = yearNow(state);
  const old = (OLD_BREEDS[species] ?? []).filter(([, from, until]) => y >= from && y < until).map(([b]) => b);
  const list = [...base.filter((b) => !(BREED_FROM[b] > y)), ...old];
  return list.length ? list : base;
}
/** Is the species something a household could keep then? (A home aquarium of tropical fish needs electric heating; a goldfish bowl doesn't.) */
export const speciesOpen = (state, species) => species !== 'parrot' || yearNow(state) >= 1820;
/** Shelters exist (Battersea 1860, ASPCA 1866); before that you take in a stray. */
export const sheltersExist = (state) => yearNow(state) >= (['GB', 'IE'].includes(cc(state)) ? 1860 : 1866);
/**
 * What keeping an animal costs relative to today: before vets treated pets and before tinned pet
 * food (dog biscuits from the 1860s, tinned food in the 1920s), a dog ate scraps. Approximation.
 */
export function petCostFactor(state, species) {
  const y = yearNow(state);
  if (species === 'horse') return y < 1920 ? 0.7 : 1;
  return y < 1900 ? 0.2 : y < 1950 ? 0.35 : y < 1980 ? 0.6 : y < 2000 ? 0.8 : 1;
}
/** Who treats a sick animal. */
export function vetOfDay(state, species) {
  const y = yearNow(state);
  if (species === 'horse') return y < 1880 ? 'the farrier' : 'the horse doctor';
  if (y < 1920) return 'the vet, who mostly treats horses and cattle';
  return y < 1960 ? 'the vet' : 'the veterinary surgery';
}
/** Pet insurance: Sweden 1924, Britain 1947, the US 1982; elsewhere roughly from the 1990s (approximation). */
export function petInsuranceFrom(state) {
  return { SE: 1924, GB: 1947, US: 1982, IE: 1990, AU: 1990, NZ: 1990, CA: 1989 }[cc(state)] ?? 1995;
}
export const insuranceOpen = (state) => yearNow(state) >= petInsuranceFrom(state);
/** Insured, the vet bill falls to about a fifth (the excess). */
export const insuredShare = (state) => (state.petEra?.insured ? 0.2 : 1);

const PREMIUM = 450;
const rural = (state) => Boolean(state.farm?.acres) || ['Rural', 'Small town'].includes(REGIONS[state.character?.regionId]?.type);

function yearOfAnimals(ctx) {
  const { state } = ctx;
  if (!state.character.alive) return;
  const y = yearNow(state);
  const c = cc(state);
  const rng = rngOf(state);
  const pets = state.pets ?? [];
  const e = (state.petEra ??= { insured: false });
  // Insurance lapses when the last animal goes.
  if (e.insured && !pets.length) e.insured = false;
  if (e.insured) ctx.spend(ctx.today(PREMIUM), 'Pet insurance', { allowDebt: true });
  // Britain, September 1939: the pet massacre.
  if (c === 'GB' && y === 1939 && !e.culled1939 && pets.some((p) => p.species === 'dog' || p.species === 'cat')) {
    e.culled1939 = true;
    ctx.prompt({
      type: 'petsByEra.war', icon: '🐾', title: 'War, and the Animals',
      text: 'War has been declared. A government pamphlet advised sending pets to the country, or having them destroyed. Queues stretch outside the vets and the animal charities; hundreds of thousands of cats and dogs are being put down this week.',
      options: [
        { id: 'keep', label: '❤️ Keep them; share the rations', hint: 'Battersea is still taking in animals' },
        { id: 'country', label: '🚂 Send them to relatives in the country' },
        { id: 'put', label: '🕊️ Do what everyone is doing' },
      ],
      data: {},
    });
    return;
  }
  // Britain's dog licence (1867–1987): a few shillings a year.
  if (c === 'GB' && y >= 1867 && y < 1988 && pets.some((p) => p.species === 'dog') && rng.chance(0.25)) {
    ctx.log(`You renewed the dog licence at the post office${y >= 1971 ? ' — 37½p, unchanged since the 1870s and costing more to collect than it raised' : ''}.`, '📜', 'muted');
  }
  // Muzzling orders and the end of British rabies.
  if (c === 'GB' && y >= 1897 && y <= 1899 && pets.some((p) => p.species === 'dog') && rng.chance(0.5)) {
    ctx.log('Under the muzzling order every dog in the district must wear a muzzle out of doors. Yours hates it. (Rabies will be gone from Britain by 1902.)', '🐕', 'info');
  }
  // A working animal turns up: the farm dog, the mouser.
  if (pets.length < 2 && state.character.age >= 10 && (rural(state) || y < 1920) && rng.chance(0.08) && !state.prompts.some((p) => p.type === 'petsByEra.stray')) {
    const dog = rural(state) && rng.chance(0.5);
    ctx.prompt({
      type: 'petsByEra.stray', icon: dog ? '🐕' : '🐈', title: dog ? 'A Dog Turns Up' : 'A Cat Moves In',
      text: dog ? `A ${y < 1950 ? 'collie' : 'sheepdog'} has been hanging round the yard for days. A neighbour says it's from a litter nobody wanted; it would make a good working dog.` : `A thin ${rng.pick(['tabby', 'black', 'ginger'])} cat has moved into the ${rural(state) ? 'barn' : 'coal shed'}. The mice have already noticed.`,
      options: [{ id: 'keep', label: '🏠 Keep it' }, { id: 'no', label: '🚪 Shoo it off' }],
      data: { species: dog ? 'dog' : 'cat' },
    });
    return;
  }
  // Working animals earn their keep.
  const worker = pets.find((p) => p.working);
  if (worker && rng.chance(0.3)) ctx.log(worker.species === 'cat' ? `${worker.name} left another rat on the doorstep. The grain store has never been cleaner.` : `${worker.name} brought the ${rural(state) ? 'sheep' : 'cows'} in on a whistle. Worth two farmhands.`, worker.species === 'cat' ? '🐈' : '🐕', 'good');
  // The pet as family: a modern thing.
  if (y >= 1975 && pets.length && rng.chance(0.12)) {
    const p = rng.pick(pets);
    ctx.log(rng.pick([`${p.name} got a birthday cake ${y >= 2010 ? 'and their own Instagram account' : 'and a party hat they ate'}.`, `${p.name} has a Christmas stocking now. Nobody remembers deciding that.`, `${p.name} sleeps on the bed. That was never going to happen, and now it's the rule.`]), '🎂', 'good');
  }
  // Insurance offered, once the vet bills are modern.
  if (!e.insured && !e.offered && insuranceOpen(state) && pets.some((p) => ['dog', 'cat', 'horse'].includes(p.species)) && rng.chance(0.2)) {
    e.offered = true;
    ctx.prompt({
      type: 'petsByEra.insure', icon: '🩺', title: 'Pet Insurance',
      text: `The vet's leaflet offers pet insurance: about $${ctx.today(PREMIUM).toLocaleString()} a year, and you'd pay only the excess on big bills.`,
      options: [{ id: 'yes', label: '✅ Insure them' }, { id: 'no', label: '🙅 We\'ll risk it' }],
      data: {},
    });
    return;
  }
  // A show for a well-bred dog with a strong bond: Westminster (1877), Crufts (1891).
  const show = (c === 'US' && y >= 1877) || (c === 'GB' && y >= 1891);
  const champ = pets.find((p) => p.species === 'dog' && !p.adopted && p.bond >= 75 && !['mixed-breed rescue', 'lurcher', 'farm collie'].includes(p.breed));
  if (show && champ && !champ.shown && rng.chance(0.15)) {
    champ.shown = true;
    const won = rng.chance(0.2);
    ctx.log(`You entered ${champ.name} at ${c === 'US' ? 'a show qualifying for Westminster' : 'a championship show, hoping for Crufts'}. ${won ? 'Best of Breed! The rosette is framed.' : 'A third-place card and a very tired dog.'}`, '🏅', won ? 'milestone' : 'good');
    if (won) ctx.stat('happiness', 3);
  }
}

export const PetsByEraModule = {
  id: 'petsByEra',
  order: 13.6,
  onAgeUp(ctx) { yearOfAnimals(ctx); },
  resolvers: {
    war(ctx, _d, optionId) {
      const { state } = ctx;
      const small = (state.pets ?? []).filter((p) => p.species === 'dog' || p.species === 'cat');
      if (optionId === 'keep') { for (const p of small) p.bond = Math.min(100, p.bond + 10); return ctx.log('You kept them. Somehow there were always scraps enough.', '❤️', 'good'); }
      state.pets = (state.pets ?? []).filter((p) => !small.includes(p));
      (state.petsPast ??= []).push(...small.map((p) => ({ name: p.name, species: p.species, age: p.age, diedAt: state.character.age })));
      ctx.stat('happiness', optionId === 'put' ? -10 : -4);
      ctx.log(optionId === 'put' ? 'You took them to the vet\'s, and joined the queue. You never talk about that week.' : 'You put them on a train to your relatives in the country. The letters say they\'re thriving.', optionId === 'put' ? '🕊️' : '🚂', optionId === 'put' ? 'bad' : 'info');
    },
    stray(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId !== 'keep') return ctx.log('You shooed it off. It was back the next morning, then it wasn\'t.', '🚪', 'muted');
      if ((state.pets ?? []).length >= 4) return ctx.toast('No room for another animal', 'warn');
      const dog = data.species === 'dog';
      const name = rng.pick(dog ? ['Shep', 'Jess', 'Fly', 'Moss', 'Nell', 'Gyp'] : ['Tibbles', 'Smudge', 'Puss', 'Sooty', 'Tom', 'Ginger']);
      (state.pets ??= []).push({ id: rng.id('pet_'), species: data.species, breed: dog ? (yearNow(state) < 1950 ? 'farm collie' : 'Border Collie') : 'barn cat', name, age: rng.int(1, 3), health: 75, bond: 35, adopted: true, working: true, since: state.character.age });
      ctx.stat('happiness', 3);
      ctx.log(dog ? `${name} stayed. A working dog, though it sleeps by the fire.` : `${name} stayed, and earns their keep on the mice.`, dog ? '🐕' : '🐈', 'good');
    },
    insure(ctx, _d, optionId) {
      if (optionId === 'yes') { ctx.state.petEra.insured = true; ctx.log('The animals are insured.', '🩺', 'info'); }
    },
  },
};
