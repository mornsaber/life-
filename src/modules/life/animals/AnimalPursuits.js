/**
 * Animals beyond companions: a racehorse of your own, riding to hounds, the show ring, a loft
 * of racing pigeons, the cockpit and the bullring, and the working horse before the motor age.
 * The facts by country and year are in AnimalData.js.
 *
 *   Racehorses     buy a yearling at the sales (or, from the 1960s, a share in a syndicate),
 *                  register your colours, pay the trainer every year, and hope: most horses
 *                  win little, a few win a race, one in a lifetime runs in the big one. Back
 *                  your own horse where betting is legal (life/Gambling.js keeps the habit).
 *                  Horses break down; jumpers fall. A rich buyer's racehorse from High Society
 *                  (life/HighSociety.js) joins the string here and runs here.
 *   Hunting        a day with the hounds (a hireling if you have no horse); falls break bones.
 *                  After the bans, the trail hunt.
 *   Shows          your stock, your horse or your dog at the fair or the Royal show.
 *   Pigeons        a loft in the back yard and races on Saturdays; war takes the birds.
 *   Blood sports   where they were legal, and where the police raided them.
 *   Working horse  the farrier, the livery stable, the census, the motor age (for anyone with a
 *                  horse in Vehicles, or a horse kept as a pet).
 *
 * Money is written in today's dollars and priced through ctx.today().
 * state.turf = { colours, horses: [{ id, name, sex, age, ability, kind, share, paid, value,
 *                wins, earned, big: [names], status }], past: [] }
 * state.loft = { birds, since, best }
 */
import { Random, clamp } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';
import { showResult } from '../ResultCards.js';
import { racesHere } from '../Gambling.js';
import { vetOfDay } from '../../people/PetsByEra.js';
import {
  bigRacesHere, racingHere, noBettingRacing, coloursBody, salesRing, syndicatesHere, huntHere,
  showHere, pigeonsHere, cockfightHere, bullfightHere, horseAge,
} from './AnimalData.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 7741) ^ (state.character.age * 1103 + 0x42e + salt)) >>> 0);
const HORSE_VEHICLES = ['ridingHorse', 'horseTrap', 'carriage'];
/** A horse of your own: in Vehicles (to ride or drive) or as a pet. */
export const ownsHorse = (state) => (state.vehicles?.owned ?? []).some((v) => HORSE_VEHICLES.includes(v.typeId)) || (state.pets ?? []).some((p) => p.species === 'horse');
const adultAge = (state) => (yearNow(state) < 1970 ? 21 : 18);

/** Buying tiers: price today, ability range. Approximation of a modern yearling market. */
export const TIERS = {
  cheap: { label: 'A cheap yearling', price: 15000, ability: [20, 65] },
  good: { label: 'A well-bred yearling', price: 150000, ability: [35, 80] },
  top: { label: 'A sale-topper', price: 1500000, ability: [45, 95] },
};
const TRAINING = { flat: 35000, jumps: 25000, harness: 18000 };
const CLASSIC = /Derby|Guineas|Leger|Jockey Club|Yūshun|Plate|Hambletonian|Little Brown Jug|North America Cup|Golden Slipper|Nacional/;
const CAREER = { flat: [2, 7], jumps: [4, 12], harness: [2, 10] };
const NAMES_A = ['Northern', 'Silver', 'Royal', 'Midnight', 'Golden', 'Western', 'Lucky', 'Quiet', 'Copper', 'Highland', 'Morning', 'Brave', 'Storm', 'River', 'Iron', 'Velvet'];
const NAMES_B = ['Lad', 'Star', 'Dancer', 'Prince', 'Lass', 'Arrow', 'Legend', 'Spirit', 'Comet', 'Venture', 'Rose', 'Echo', 'Duke', 'Ember', 'Gift', 'Flyer'];
const COLOURS_A = ['emerald green', 'royal blue', 'scarlet', 'black', 'white', 'primrose yellow', 'purple', 'orange', 'chocolate brown', 'light blue'];
const COLOURS_B = ['a white sash', 'red hoops', 'a gold cross of Lorraine', 'yellow stars', 'black chevrons', 'a white diamond', 'green sleeves', 'a quartered cap'];

const turf = (state) => (state.turf ??= { colours: null, horses: [], past: [] });
export const stringOf = (state) => (state.turf?.horses ?? []).filter((h) => h.status === 'training');
/** The disciplines you can buy into here and now. */
export const disciplinesHere = (state) => ['flat', 'jumps', 'harness'].filter((k) => racingHere(state, k));

function newHorse(state, rng, tier, kind, share = 1) {
  const t = TIERS[tier];
  const y = yearNow(state);
  return {
    id: rng.id('horse_'), name: `${rng.pick(NAMES_A)} ${rng.pick(NAMES_B)}`, sex: kind === 'jumps' ? 'gelding' : rng.pick(['colt', 'filly']),
    age: kind === 'jumps' ? 3 : 1, ability: rng.int(t.ability[0], t.ability[1]), kind, share, tier, paid: 0, value: 0, wins: 0, earned: 0, big: [], status: 'training', boughtYear: y,
  };
}

function registerColours(ctx) {
  const t = turf(ctx.state);
  if (t.colours) return;
  const rng = rngOf(ctx.state, 0xc0);
  t.colours = `${rng.pick(COLOURS_A)}, ${rng.pick(COLOURS_B)}`;
  ctx.spend(ctx.today(600), 'Registering racing colours', { allowDebt: true });
  ctx.log(`You registered your racing colours with ${coloursBody(ctx.state)}: ${t.colours}.`, '🎽', 'milestone');
}

/** Buy a yearling at the sales: arg = 'tier' or 'tier:kind'. */
function buyHorse(ctx, arg = 'good') {
  const { state } = ctx;
  const [tier, kindArg] = String(arg).split(':');
  const kind = kindArg ?? disciplinesHere(state)[0];
  if (!TIERS[tier] || !racingHere(state, kind)) return ctx.toast('No racing of that kind here', 'warn');
  if (state.character.age < adultAge(state)) return ctx.toast(`You must be ${adultAge(state)} to own a racehorse`, 'warn');
  if (stringOf(state).length >= 6) return ctx.toast('Your trainer has enough of your horses', 'warn');
  if (state.yearly['animals.buy']) return ctx.toast('One trip to the sales a year', 'warn');
  const rng = rngOf(state, 0xb1 + stringOf(state).length);
  const price = ctx.today(TIERS[tier].price * (kind === 'harness' ? 0.4 : 1) * rng.float(0.6, 1.5));
  if (!ctx.spend(price, `Bloodstock: ${TIERS[tier].label.toLowerCase()}`, { allowDebt: false })) return ctx.toast(`About $${price.toLocaleString()} at the sales`, 'warn');
  state.yearly['animals.buy'] = 1;
  const h = newHorse(state, rng, tier, kind);
  h.paid = price; h.value = price;
  turf(state).horses.push(h);
  registerColours(ctx);
  ctx.stat('happiness', 4);
  const where = kind === 'jumps' ? 'a store sale' : salesRing(state);
  return ctx.log(`${where[0].toUpperCase()}${where.slice(1)}: the hammer came down at $${price.toLocaleString()}. ${h.name}, a ${kind === 'jumps' ? 'young' : 'yearling'} ${h.sex}${kind === 'harness' ? ' (a Standardbred, for the trotting)' : kind === 'jumps' ? ' bred for the jumps' : ''}, is yours. The trainer will tell you in a year whether you have bought a racehorse.`, '🔨', 'milestone');
}

/** A share in a syndicate horse: a tenth of the price, the fees and the prize money. */
function buyShare(ctx) {
  const { state } = ctx;
  if (!syndicatesHere(state) || !racingHere(state, 'flat')) return ctx.toast('No syndicates here yet', 'warn');
  if (state.character.age < adultAge(state)) return ctx.toast(`You must be ${adultAge(state)}`, 'warn');
  if (state.yearly['animals.share']) return ctx.toast('One share a year', 'warn');
  const rng = rngOf(state, 0x5a);
  const price = ctx.today(TIERS.good.price / 10);
  if (!ctx.spend(price, 'A share in a syndicate racehorse', { allowDebt: false })) return ctx.toast(`A share costs about $${price.toLocaleString()}`, 'warn');
  state.yearly['animals.share'] = 1;
  const h = newHorse(state, rng, 'good', 'flat', 0.1);
  h.paid = price; h.value = price;
  turf(state).horses.push(h);
  ctx.log(`You bought a tenth of ${h.name}, one of the syndicate's yearlings: ${yearNow(state) >= 2010 ? 'a group chat' : 'a newsletter'} full of co-owners, and a badge for the owners' bar on race days.`, '🤝', 'good');
  return undefined;
}

function sellHorse(ctx, id) {
  const { state } = ctx;
  const h = stringOf(state).find((x) => x.id === id) ?? stringOf(state)[0];
  if (!h) return ctx.toast('No horse to sell', 'warn');
  h.status = 'sold';
  if (h.value > 0) ctx.earn(h.value, `Sold ${h.name}`);
  ctx.log(`${h.name} went through the ring and was knocked down for $${h.value.toLocaleString()}${h.share < 1 ? ' (your share)' : ''}. ${h.wins ? `${h.wins} win${h.wins > 1 ? 's' : ''} in your colours.` : 'Never won for you.'}`, '🔨', h.value >= h.paid ? 'good' : 'info');
  return undefined;
}

/** A bet through life/Gambling.js's ledger and habit. */
function betOnOwn(ctx, stake, won, mult) {
  const { state } = ctx;
  const g = (state.gambling ??= { hook: 0, net: 0, played: 0 });
  if (!ctx.spend(stake, 'Gambling: a bet on your own horse', { credit: true })) return 0;
  g.played += 1;
  g.lastYear = yearNow(state);
  const back = won ? Math.round(stake * mult) : 0;
  if (back) ctx.earn(back, 'Gambling winnings: your own horse');
  g.net += back - stake;
  g.hook = clamp(g.hook + 4 + (won ? 3 : 0), 0, 100);
  return back;
}

/** The season for one horse: runs, wins, prize money, perhaps the big race. */
function season(ctx, h, rng) {
  const { state } = ctx;
  h.age += 1;
  const [first, last] = CAREER[h.kind];
  ctx.spend(Math.round(ctx.today(TRAINING[h.kind]) * h.share), `Training fees: ${h.name}`, { allowDebt: true });
  if (h.age < first) return ctx.log(`${h.name} was broken in and ridden away. ${h.ability >= 70 ? 'The trainer is cautiously excited.' : 'The trainer says "we\'ll see".'}`, '🐴', 'info');
  // Breakdowns: a tendon, a fracture; jumpers fall.
  const risk = h.kind === 'jumps' ? 0.08 : 0.045;
  if (rng.chance(risk)) {
    const fatal = rng.chance(h.kind === 'jumps' ? 0.4 : 0.25);
    ctx.spend(Math.round(ctx.today(4000) * h.share), `Vet: ${h.name}`, { allowDebt: true });
    h.status = fatal ? 'dead' : 'retired';
    ctx.stat('happiness', fatal ? -6 : -3);
    return ctx.log(fatal ? `${h.name} ${h.kind === 'jumps' ? 'fell at a fence' : 'broke down on the gallops'}. ${vetOfDay(state, 'horse')[0].toUpperCase()}${vetOfDay(state, 'horse').slice(1)} could do nothing, and the screens went up.` : `${h.name} bowed a tendon. Retired, sound enough for a field and a quiet life.`, fatal ? '🕊️' : '🩹', 'bad');
  }
  const runs = rng.int(3, 8);
  const p = clamp((h.ability - 25) / 150, 0.02, 0.4);
  let wins = 0;
  for (let i = 0; i < runs; i += 1) if (rng.chance(p)) wins += 1;
  const prize = Math.round(ctx.today(wins * (6000 + h.ability * 300) * (h.kind === 'harness' ? 0.6 : 1)) * h.share);
  if (prize) ctx.earn(prize, `Prize money: ${h.name}`);
  h.wins += wins; h.earned += prize;
  h.value = Math.round(ctx.today((h.ability ** 2) * 25 + h.wins * 8000) * h.share * (h.age > last - 1 ? 0.4 : 1));
  ctx.log(wins ? `${h.name}: ${runs} runs, ${wins} win${wins > 1 ? 's' : ''}, $${prize.toLocaleString()} in prize money.` : `${h.name}: ${runs} runs and no wins. ${rng.pick(['Unlucky in running, says the jockey.', 'Wants a longer trip, says the trainer.', 'The trainer has stopped saying anything.'])}`, '🏇', wins ? 'good' : 'muted');
  // The big race: only the best are entered.
  // The classics and the Derbies are for one age group only; the cups and handicaps for any horse old enough.
  const races = bigRacesHere(state, h.kind).filter((r) => (CLASSIC.test(r.name) ? h.age === r.minAge : h.age >= r.minAge));
  if (h.ability >= 72 && races.length && rng.chance(0.5)) {
    const race = rng.pick(races);
    const win = rng.chance(clamp((h.ability - 70) / 60, 0.03, 0.4));
    const placed = !win && rng.chance(0.3);
    const odds = win ? rng.int(3, 20) : rng.int(4, 33);
    const data = { horseId: h.id, race: race.name, course: race.course, purse: Math.round(ctx.today(race.purse) * h.share), win, placed, odds };
    const canBet = Boolean(racesHere(state)) && !noBettingRacing(state);
    if (canBet && !state.prompts.some((x) => x.type === 'animalPursuits.bigRace')) {
      ctx.prompt({
        type: 'animalPursuits.bigRace', icon: '🏇', title: race.name.replace(/^the /, '').replace(/^./, (x) => x.toUpperCase()),
        text: `${h.name} runs in ${race.name} at ${race.course}, in your colours${turf(state).colours ? ` (${turf(state).colours})` : ''}. The price is ${odds}-1. The trainer says the horse has never been better.`,
        options: [{ id: 'big', label: '💰 Back it heavily', hint: 'A big bet with the bookmakers' }, { id: 'small', label: '🎟️ A modest each-way bet' }, { id: 'none', label: '🙏 Just watch' }],
        data,
      });
    } else runBigRace(ctx, data, 'none');
  }
  if (h.age >= last) {
    h.status = 'retired';
    ctx.log(`${h.name} has run ${h.sex === 'filly' ? 'her' : 'his'} last race and retires${h.big.length ? ' a champion' : ''}${h.sex === 'filly' ? ', to the paddocks as a broodmare' : h.sex === 'colt' && h.big.length ? ', to stand at stud' : ''}.`, '🌾', 'info');
  }
  return undefined;
}

function runBigRace(ctx, data, bet) {
  const { state } = ctx;
  const h = (state.turf?.horses ?? []).find((x) => x.id === data.horseId);
  if (!h) return;
  let back = 0;
  if (bet !== 'none') back = betOnOwn(ctx, ctx.today(bet === 'big' ? 5000 : 400), data.win || (bet === 'small' && data.placed), data.win ? data.odds + 1 : (data.odds / 4) + 1);
  if (data.win) {
    ctx.earn(data.purse, `${data.race}: winner's purse`);
    h.big.push(data.race); h.earned += data.purse; h.value *= 3;
    ctx.stat('happiness', 15);
    ctx.log(`${h.name} won ${data.race}! You led your horse into the winner's enclosure, and the photograph will hang in your hall for the rest of your life.${back ? ` The bookmakers paid you $${back.toLocaleString()}.` : ''}`, '🏆', 'milestone');
    showResult(ctx, { icon: '🏆', title: data.race.replace(/^the /, '').replace(/^./, (x) => x.toUpperCase()), big: 'Winner', sub: `$${data.purse.toLocaleString()} purse`, tone: 'good' });
  } else {
    if (data.placed) { const third = Math.round(data.purse * 0.2); ctx.earn(third, `${data.race}: place money`); h.earned += third; }
    ctx.log(`${h.name} ran in ${data.race} and ${data.placed ? 'was placed: a great day, all the same' : 'finished down the field'}.${bet !== 'none' ? (back ? ` The each-way bet paid $${back.toLocaleString()}.` : ' Your bet went with it.') : ''}`, '🏇', data.placed ? 'good' : 'info');
  }
}

/** A day with the hounds. Falls happen. */
function hunt(ctx) {
  const { state } = ctx;
  const h = huntHere(state);
  if (!h || state.character.age < 8) return ctx.toast('No hunt here', 'warn');
  if (state.yearly['animals.hunt']) return ctx.toast('Once a season', 'warn');
  state.yearly['animals.hunt'] = 1;
  const hire = !ownsHorse(state);
  ctx.spend(ctx.today(hire ? 700 : 300), hire ? 'Hunting: a hireling and the cap' : 'Hunting: the cap', { allowDebt: true });
  const rng = rngOf(state, 0x4a);
  ctx.stat('fitness', 2); ctx.stat('happiness', 4);
  ctx.log(h.trail ? `A day out with ${h.name}, following a laid trail since ${h.law}. The same horses, the same hounds, the same hip flasks; no fox.` : `Out with ${h.name} after ${h.quarry}${state.character.gender === 'female' && yearNow(state) < 1930 ? ', riding side-saddle in a habit' : ''}: the meet at the pub, a long gallop, a hedge you will tell people about.${hire ? ' The hireling knew more than you did.' : ''}`, '🎺', 'good');
  if (rng.chance(0.07)) {
    const bad = rng.chance(0.3);
    ctx.emit('health:injury', { conditionId: bad ? 'concussion' : 'brokenBone', severity: rng.int(15, bad ? 50 : 35) });
    ctx.log(bad ? 'Your horse put in a short stride at a fence and you came down on your head.' : 'You came off at a ditch and broke your collarbone, the hunting injury.', '🩹', 'bad');
  }
  return undefined;
}

/** Show your animals: stock from the farm, a horse, or a pedigree dog. */
function show(ctx) {
  const { state } = ctx;
  const s = showHere(state);
  if (!s || state.character.age < 10) return ctx.toast('No show here', 'warn');
  if (state.yearly['animals.show']) return ctx.toast('Once a year', 'warn');
  const what = state.farm?.acres ? 'stock' : ownsHorse(state) ? 'horse' : (state.pets ?? []).some((p) => p.species === 'dog') ? 'dog' : null;
  if (!what) return ctx.toast('You need an animal to show: farm stock, a horse or a dog', 'warn');
  state.yearly['animals.show'] = 1;
  ctx.spend(ctx.today(150), `Entry fees: ${s.name}`, { allowDebt: true });
  const rng = rngOf(state, 0x53);
  const r = rng.next();
  const place = r < 0.06 ? 'champion' : r < 0.3 ? 'first' : r < 0.6 ? 'placed' : 'nothing';
  const animal = { stock: rng.pick(['your best heifer', 'a pen of lambs', 'your boar', 'a pair of Shire mares']), horse: 'your horse, in the hack class', dog: 'your dog' }[what];
  if (place === 'champion') { ctx.earn(ctx.today(500), `${s.name}: champion`); ctx.stat('happiness', 8); }
  else if (place === 'first') ctx.stat('happiness', 4);
  ctx.log(`${s.name[0].toUpperCase()}${s.name.slice(1)}: you showed ${animal}. ${{ champion: 'Supreme champion! The sash, the silver cup and your photograph in the local paper.', first: 'A red rosette: first in class.', placed: 'A rosette for third, pinned up in the kitchen.', nothing: 'The judge walked straight past. There is always next year.' }[place]}`, '🏅', place === 'nothing' ? 'muted' : 'good');
  return undefined;
}

/** Start (or give up) a loft of racing pigeons. */
function pigeons(ctx) {
  const { state } = ctx;
  const p = pigeonsHere(state);
  if (state.loft) {
    state.loft = null;
    return ctx.log('You sold the birds and took the loft down. Saturdays feel very quiet.', '🕊️', 'info');
  }
  if (!p || p.occupied || state.character.age < 10) return ctx.toast(p?.occupied ? 'The occupiers have forbidden pigeons' : 'No pigeon racing here', 'warn');
  if (!ctx.spend(ctx.today(600), 'A pigeon loft and birds', { allowDebt: false })) return ctx.toast('A loft costs a few hundred dollars', 'warn');
  state.loft = { birds: 20, since: state.character.age, best: null };
  ctx.log(`You built a loft at the bottom of the garden and joined ${p.name}. The birds will be trained to come home from further and further away.`, '🕊️', 'good');
  return undefined;
}

function pigeonYear(ctx, rng) {
  const { state } = ctx;
  const l = state.loft;
  if (!l) return;
  const p = pigeonsHere(state);
  const y = yearNow(state);
  if (!p) { state.loft = null; return; }
  if (p.occupied) {
    state.loft = null;
    ctx.stat('happiness', -6);
    return ctx.log('The occupation authorities ordered every pigeon handed in or killed: a bird could carry a message to London. Your loft is empty.', '🕊️', 'bad');
  }
  ctx.spend(ctx.today(500), 'Pigeon corn and race fees', { allowDebt: true });
  if (state.character.countryId === 'GB' && y >= 1939 && y <= 1945 && rng.chance(0.4)) {
    return ctx.log('You lent birds to the National Pigeon Service. They fly with bomber crews, in case the aircraft comes down at sea.', '🕊️', 'info');
  }
  if (rng.chance(0.35)) {
    const r = rng.next();
    const won = r < 0.15;
    if (won) { ctx.earn(ctx.today(300), 'Pigeon race prize'); l.best = y; }
    ctx.log(won ? `Your blue cock was first home from ${rng.pick(['France', 'the south coast', 'a race point 300 miles away'])} and won the club race. The clock does not lie.` : `A long race in a headwind: ${rng.int(2, 6)} of your birds never came home.`, '🕊️', won ? 'good' : 'muted');
  }
}

/** A day at the bullring or the cockpit, where they're held. */
function bloodSport(ctx, which) {
  const { state } = ctx;
  if (state.character.age < 16) return ctx.toast('Too young', 'warn');
  const at = which === 'bull' ? bullfightHere(state) : cockfightHere(state);
  if (!at) return ctx.toast('Not here', 'warn');
  if (state.yearly[`animals.${which}`]) return ctx.toast('Once a year', 'warn');
  state.yearly[`animals.${which}`] = 1;
  const rng = rngOf(state, which === 'bull' ? 0xb0 : 0xc0c);
  ctx.spend(ctx.today(which === 'bull' ? 80 : 40), which === 'bull' ? 'A seat at the bullfight' : 'The cockpit', { allowDebt: true });
  if (which === 'bull') return ctx.log(at.bloodless ? `A tourada: the cavaleiro on horseback, then the forcados catching the bull by hand. The bull leaves the ring alive.` : `${at.name[0].toUpperCase()}${at.name.slice(1)}: the paseíllo, the picadors, the matador's cape. ${rng.pick(['The crowd waved white handkerchiefs for an ear.', 'A poor bull, a poor afternoon, and whistles from the sun seats.', 'You are not sure you will come again.'])}`, '🐂', 'info');
  ctx.log(`${at.name[0].toUpperCase()}${at.name.slice(1)}: a ring of shouting men, money passing hand to hand, two birds with steel spurs.`, '🐓', 'info');
  if (at.illegal && rng.chance(0.08)) {
    ctx.spend(ctx.today(300), 'Fine: attending a cockfight', { allowDebt: true });
    ctx.log('The police raided it. You were fined with everyone else.', '🚓', 'warn');
  }
  return undefined;
}

/** The working horse: farrier, livery, the census, the war, the motor age. Logs only. */
function workingHorseYear(ctx, rng) {
  const { state } = ctx;
  if (!ownsHorse(state)) return;
  const y = yearNow(state);
  const a = horseAge(state);
  const c = state.character.countryId;
  if ((c === 'GB' || c === 'FR' || c === 'DE') && y === 1914 && !state.yearly['animals.impressed'] && (state.vehicles?.owned ?? []).some((v) => HORSE_VEHICLES.includes(v.typeId))) {
    state.yearly['animals.impressed'] = 1;
    const v = state.vehicles.owned.find((x) => HORSE_VEHICLES.includes(x.typeId));
    state.vehicles.owned = state.vehicles.owned.filter((x) => x !== v);
    ctx.earn(ctx.today(3000), 'The army\'s price for your horse');
    ctx.stat('happiness', -5);
    // Approximation: Britain's Army impressed some 165,000 horses in the first weeks of August 1914.
    return ctx.log('War: the army\'s remount officers came through the district buying up horses. Yours was led away to the station with a chalk number on its rump.', '🐎', 'bad');
  }
  if (!rng.chance(0.25)) return;
  if (a.peak) return ctx.log('There are more horses and mules in America this year than there ever will be again: some twenty-five million. The garages are coming all the same.', '🐎', 'info');
  if (!a.motor) return ctx.log(rng.pick(['The farrier came to reshoe: every six weeks, like clockwork, and a bill like clockwork.', 'Oats, hay, bedding, the livery stable in town while you do your business: a horse eats whether it works or not.', 'Your horse threw a shoe on the road home and you walked the last three miles.']), '🧲', 'muted');
  if (y < a.motorFrom + 15) return ctx.log('Fewer horses on the road every year. The livery stable on the corner is a motor garage now.', '🚗', 'muted');
  return undefined;
}

export const AnimalPursuitsModule = {
  id: 'animalPursuits',
  // Before High Society (36), so a racehorse bought there is in training here before its year.
  order: 35.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const rng = rngOf(state);
    // A racehorse bought as one of High Society's toys races here, as a horse with a name.
    if (state.society?.horses > 0 && racingHere(state)) {
      const kind = racingHere(state, 'flat') ? 'flat' : disciplinesHere(state)[0];
      for (let i = 0; i < state.society.horses; i += 1) {
        const h = newHorse(state, rng, 'top', kind);
        h.age = 2; h.paid = h.value = Math.round(ctx.today(500000));
        turf(state).horses.push(h);
      }
      state.society.horses = 0;
      registerColours(ctx);
    }
    if (state.turf) {
      for (const h of stringOf(state)) {
        if (!racingHere(state, h.kind)) { h.status = 'retired'; continue; }
        season(ctx, h, rng);
      }
      const done = state.turf.horses.filter((h) => h.status !== 'training');
      if (done.length) {
        state.turf.past.push(...done.map((h) => ({ name: h.name, wins: h.wins, big: h.big, status: h.status })));
        state.turf.past = state.turf.past.slice(-12);
        state.turf.horses = stringOf(state);
      }
    }
    pigeonYear(ctx, rng);
    workingHorseYear(ctx, rng);
  },
  actions: {
    buyHorse, buyShare, sellHorse, hunt, show, pigeons,
    bullfight: (ctx) => bloodSport(ctx, 'bull'),
    cockfight: (ctx) => bloodSport(ctx, 'cock'),
  },
  resolvers: {
    bigRace(ctx, data, optionId) { runBigRace(ctx, data, optionId); },
  },
};
