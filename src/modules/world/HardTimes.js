/**
 * Hard times the game had passed over.
 *
 *   Famine      Ireland 1845–49, Madras 1876–78, Russia 1921–22, the Holodomor 1932–33 (and
 *               Kazakhstan's 1930–33), Bengal 1943, the Dutch Hunger Winter 1944–45, Leningrad
 *               1941–44, China's Great Leap 1959–61, Biafra 1968–70, Cambodia 1975–79, Ethiopia
 *               1983–85, Somalia 1992, North Korea 1994–98: a hunger year and what people did.
 *   Terror      lynching in the American South (1880s–1930s), the Klan's second rise (1915–25),
 *               the Red Summer (1919), Tulsa (1921); and the Great Migration north (1916–70).
 *   Removal     the Trail of Tears (1830s), the Māori land wars and confiscations (1860s), the
 *               High Arctic relocation of the Inuit (1953).
 *   Class       samurai and commoner in Tokugawa Japan, until the stipends ended (1876).
 *   Dissent     samizdat, Charter 77, Solidarity, the Stasi file.
 *
 * state.hardTimes = { seen: {}, famine: {}, migrated }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from './Eras.js';
import { arrive } from './Migration.js';
import { groupHere, africanDescent } from '../people/Ancestry.js';
import { stateIdOf, changeRegion, regionsIn } from '../life/Regions.js';
import { personDies } from '../people/PeopleEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 9157) ^ (state.character.age * 509 + 0x4d + salt)) >>> 0);
const ensure = (state) => (state.hardTimes ??= { seen: {}, famine: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('hardTimes.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const SOUTH = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'KY'];

/** id: { where, years, name, text, death (per hungry year), flee: [country, label] | null, relief } */
export const FAMINES = {
  irish: { where: ['IE'], years: [1845, 1849], name: 'the Great Hunger', text: 'The potatoes rotted black in the ground, the second year running. The landlord\'s grain still goes to the ports.', death: 0.12, flee: ['US', 'The coffin ships to America'], relief: 'The relief works: breaking stones on the roads for a few pence', poorOnly: true },
  madras: { where: ['IN'], years: [1876, 1878], name: 'the Great Famine', text: 'No monsoon, two years running. Grain is still shipped out; the relief camps pay a ration below the prison diet.', death: 0.1, relief: 'The relief camps (the "Temple wage")', poorOnly: true },
  volga: { where: ['RU', 'UA'], years: [1921, 1922], name: 'the Volga famine', text: 'After the civil war and the requisitions, no harvest. The American Relief Administration\'s kitchens are feeding millions.', death: 0.08, relief: 'The ARA soup kitchen' },
  holodomor: { where: ['UA'], years: [1932, 1933], name: 'the Holodomor', text: 'The brigades took the grain, then the seed, then whatever was in the pots. The village is on the blacklist; you may not leave it.', death: 0.15, relief: null, trapped: true },
  kazakh: { where: ['KZ'], years: [1930, 1933], name: 'the Kazakh famine (Asharshylyk)', text: 'The herds were collectivised and died; the nomads were forced to settle where there was nothing to eat.', death: 0.3, flee: ['CN', 'Over the border to Xinjiang with what animals are left'], relief: null },
  bengal: { where: ['IN', 'BD'], years: [1943, 1943], name: 'the Bengal famine', text: 'Rice has quadrupled in price. The war comes first: boats confiscated, grain for the army. Families walk to Calcutta and die on the pavements.', death: 0.1, relief: 'The gruel kitchens in Calcutta', poorOnly: true },
  hungerWinter: { where: ['NL'], years: [1944, 1945], name: 'the Hunger Winter', text: 'The Germans have cut off food to the western Netherlands. Five hundred calories a day: tulip bulbs, sugar beets, the long walk to the farms with a pram to trade.', death: 0.03, relief: 'The church soup kitchen' },
  leningrad: { where: ['RU'], years: [1941, 1943], name: 'the Siege of Leningrad', text: '125 grams of bread a day, half of it sawdust. People fall in the street and lie there.', death: 0.25, flee: null, relief: 'The ice road across Lake Ladoga', city: /leningrad|petersburg|stpetersburg/i },
  greatLeap: { where: ['CN'], years: [1959, 1961], name: 'the Great Famine', text: 'The commune\'s quota was reported at ten times the harvest and the state took it. The communal canteen has closed. People eat bark and the "Guanyin earth".', death: 0.07, relief: null, trapped: true },
  biafra: { where: ['NG'], years: [1968, 1970], name: 'the Biafran famine', text: 'The blockade: no food in, the children with swollen bellies. Night flights land on a road at Uli with stockfish and milk powder.', death: 0.12, relief: 'The church airlift at Uli', igbo: true },
  cambodia: { where: ['KH'], years: [1975, 1979], name: 'the Khmer Rouge years', text: 'Everyone sent to the countryside. Rice for the Angkar, a spoon of gruel for you. Money abolished; the educated taken away at night.', death: 0.2, relief: null, trapped: true },
  ethiopia: { where: ['ET'], years: [1983, 1985], name: 'the Ethiopian famine', text: 'Drought, war and the government\'s resettlement campaign. The camps at Korem; the cameras arrived and the world sent Band Aid.', death: 0.08, flee: ['SD', 'Walk to the camps in Sudan'], relief: 'The feeding centre at Korem', poorOnly: true },
  somalia: { where: ['SO'], years: [1991, 1992], name: 'the Somali famine', text: 'The state collapsed; the militias loot the food convoys.', death: 0.1, flee: ['KE', 'The camps at Dadaab in Kenya'], relief: 'A feeding centre in Baidoa' },
  arduous: { where: ['KP'], years: [1994, 1998], name: 'the Arduous March', text: 'The ration system has stopped. The markets are illegal and everywhere.', death: 0.06, flee: ['CN', 'Across the Tumen river to China'], relief: null, trapped: true },
};

function famine(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  for (const [id, f] of Object.entries(FAMINES)) {
    if (!f.where.includes(c) || y < f.years[0] || y > f.years[1]) continue;
    if (f.city && !f.city.test(String(state.character.regionId ?? ''))) continue;
    if (f.poorOnly && state.people?.wealth === 'upper' && (state.finances?.cash ?? 0) > 0) continue;
    const rec = (s.famine[id] ??= { years: 0 });
    if (rec.lastYear === y) return false;
    rec.lastYear = y;
    rec.years += 1;
    if (rec.years === 1) {
      const options = [
        ...(f.relief ? [{ id: 'relief', label: `🍲 ${f.relief}`, hint: 'Queue, work, and be counted' }] : []),
        { id: 'sell', label: '🐄 Sell what you have for food', hint: 'The cow, the land, the wedding gold' },
        ...(f.flee ? [{ id: 'flee', label: `🧳 ${f.flee[1]}`, hint: 'Leave everything', tone: 'danger' }] : []),
        { id: 'endure', label: '🥄 Ration it and hold on', hint: f.trapped ? 'There is nowhere to go' : 'Eat the seed grain last', tone: 'danger' },
      ];
      ctx.prompt({ type: 'hardTimes.famine', icon: '🌾', title: f.name[0].toUpperCase() + f.name.slice(1), text: f.text, options, data: { id } });
      return true;
    }
    // A later hungry year: the weak die first.
    const a = state.character.age;
    const frail = a < 5 || a > 60 ? 2 : 1;
    const cushion = rec.helped ? 0.5 : 1;
    if (rng.chance(f.death * frail * cushion)) { ctx.die(`Starved in ${f.name}`); return true; }
    ctx.stat('health', -12);
    ctx.stat('happiness', -10);
    const kin = (state.people?.list ?? []).filter((p) => p.alive !== false && ['mother', 'father', 'sibling', 'child', 'grandparent'].includes(p.relation) && !p.away);
    for (const p of kin) if (rng.chance(f.death * (p.relation === 'grandparent' || p.relation === 'child' ? 1.5 : 0.8))) personDies(ctx, p, `starved in ${f.name}`);
    ctx.log(`${f.name[0].toUpperCase() + f.name.slice(1)}: another year of it. ${rng.pick(['You boiled grass and leather.', 'The village dogs were gone, then the cats.', 'Neighbours stopped coming to the door; then their chimney stopped smoking.'])}`, '🌾', 'bad');
    return true;
  }
  return false;
}

function colourTerror(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  if (cc(state) !== 'US' || !africanDescent(state)) return false;
  const st = stateIdOf(state);
  const south = SOUTH.includes(st);
  const a = state.character.age;
  if (y === 1919 && once(state, 'redSummer')) { ctx.log('The Red Summer: white mobs in Chicago, Elaine, Washington, Omaha. Black veterans home from France, still in uniform, beaten in the street.', '🔥', 'bad'); return true; }
  if (y === 1921 && st === 'OK' && once(state, 'tulsa')) {
    ctx.log('31 May: a white mob burned Greenwood, Tulsa\'s Black Wall Street: thirty-five blocks, the churches, the hospital, the homes. Planes dropped turpentine bombs. The insurers paid nothing.', '🔥', 'bad');
    ctx.stat('happiness', -20);
    if (rng.chance(0.06)) { ctx.die('Killed in the Tulsa massacre'); return true; }
    ctx.spend(Math.round((state.finances?.cash ?? 0) > 0 ? state.finances.cash * 0.6 : 0), 'Lost in the burning of Greenwood', { allowDebt: true });
    return true;
  }
  if (y >= 1915 && y <= 1925 && rng.chance(0.06) && once(state, 'klan')) { ctx.log('The Klan is back: "The Birth of a Nation" in the picture house, robes in the parade down Main Street, the mayor and the sheriff among them.', '🔥', 'bad'); return true; }
  if (south && y >= 1880 && y <= 1940 && a >= 10 && rng.chance(0.04) && once(state, `lynching${Math.floor(y / 6)}`)) {
    ctx.log(rng.pick(['A man from the next county was lynched on a rumour. Postcards of it were sold in town afterward.', 'They took a man out of the jail last night. The sheriff said he couldn\'t stop them. Nobody was charged.', 'Your mother told you never to look a white woman in the eye. Now you knew why.']), '🕯️', 'bad');
    ctx.stat('happiness', -8);
    ctx.stat('stress', 8);
    // Accused: the worst danger to a Black man in the South.
    if (state.character.gender === 'male' && a >= 16 && a <= 45 && rng.chance(0.012)) { ctx.die('Lynched by a mob'); return true; }
    return true;
  }
  // The Great Migration: north on the Illinois Central, the "Chicago Defender" under the seat.
  if (south && y >= 1916 && y <= 1970 && a >= 17 && a <= 45 && !s.migrated && !pending(state) && rng.chance(0.07)) {
    ctx.prompt({
      type: 'hardTimes.migrate', icon: '🚂', title: 'Going North', text: 'Cousins write from up north: jobs in the stockyards and the auto plants, no "colored" signs on the streetcars, a vote. The Chicago Defender prints the train times.',
      options: [
        { id: 'chicago', label: '🚂 Chicago', hint: 'The Illinois Central, the South Side' },
        { id: 'detroit', label: '🏭 Detroit', hint: 'Ford\'s five dollars a day' },
        { id: 'nyc', label: '🎷 New York', hint: 'Harlem' },
        ...(y >= 1940 ? [{ id: 'losangeles', label: '🌴 Los Angeles', hint: 'The shipyards and aircraft plants' }] : []),
        { id: 'stay', label: '🏡 Stay home', hint: 'Family, church, the land' },
      ],
      data: {},
    });
    return true;
  }
  return false;
}

function removals(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const g = groupHere(state);
  if (c === 'US' && ['native', 'indigenous'].includes(g) && y >= 1831 && y <= 1839 && ['GA', 'AL', 'TN', 'NC', 'MS', 'FL'].includes(stateIdOf(state)) && once(state, 'trailOfTears')) {
    ctx.log('The soldiers came with the Removal Act: the stockades, then the march west to the Indian Territory in winter. A quarter of the Cherokee died on the trail.', '🥾', 'bad');
    ctx.stat('health', -15); ctx.stat('happiness', -20);
    if (rng.chance(0.2)) { ctx.die('Died on the Trail of Tears'); return true; }
    const ok = regionsIn('US').find((r) => r.state === 'OK');
    if (ok) try { changeRegion(ctx, ok.id, 'You reached the Indian Territory.', { voluntary: false }); } catch { /* */ }
    return true;
  }
  if (c === 'NZ' && ['native', 'indigenous'].includes(g) && y >= 1863 && y <= 1865 && once(state, 'raupatu')) {
    ctx.log('The war in the Waikato, and then the raupatu: the Crown confiscated a million acres of your iwi\'s land as "punishment for rebellion".', '🏞️', 'bad');
    ctx.stat('happiness', -12);
    return true;
  }
  if (c === 'CA' && ['native', 'indigenous'].includes(g) && y === 1953 && rng.chance(0.15) && once(state, 'highArctic')) {
    ctx.log('The government moved families from Inukjuak two thousand kilometres north to Grise Fiord and Resolute Bay, "human flagpoles" for Arctic sovereignty, with promises of good hunting and a way home. Neither came.', '🧊', 'bad');
    ctx.stat('happiness', -15);
    return true;
  }
  return false;
}

function tokugawa(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (cc(state) !== 'JP' || y >= 1877) return false;
  const s = ensure(state);
  // Shinōkōshō: about one in sixteen was of a samurai house.
  s.samurai ??= rng.chance(state.people?.wealth === 'upper' ? 0.5 : 0.05);
  if (state.character.age === 15 && once(state, 'genpuku')) {
    ctx.log(s.samurai ? 'Your genpuku: your forelock shaved, your adult name, and the two swords of a samurai. A stipend in rice from the domain, and a lord to serve.' : 'Fifteen: a commoner\'s coming of age. A samurai may cut down a commoner who insults him, and the law will ask few questions.', s.samurai ? '⚔️' : '🌾', 'info');
    return true;
  }
  if (y === 1871 && once(state, 'haihan')) { ctx.log(s.samurai ? 'The domains are abolished; the lords go to Tokyo. Your stipend is now the government\'s, for now.' : 'The domains are abolished. Commoners may take surnames, ride horses, and marry whom they like.', '🏯', 'info'); return true; }
  if (y === 1876 && s.samurai && once(state, 'chitsuroku')) {
    ctx.log('The stipends are commuted to government bonds, and the swords are banned in the street (the Haitōrei). A samurai is a former samurai (shizoku) now, and has to find work.', '⚔️', 'bad');
    ctx.stat('happiness', -8);
    return true;
  }
  return false;
}

/** Delhi under the last Mughals: the court, the poets, and 1857. */
function mughal(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (cc(state) !== 'IN' || !/delhi/i.test(String(state.character.regionId ?? '')) || y > 1858) return false;
  if (y < 1857 && state.character.age >= 14 && rng.chance(0.08) && once(state, 'mushaira')) {
    ctx.log('A mushaira at the Red Fort: the old emperor Bahadur Shah Zafar, a poet himself, listening to Ghalib. The emperor\'s writ runs to the palace walls; the Company\'s runs everywhere else.', '🕌', 'info');
    return true;
  }
  if (y === 1857 && once(state, 'delhi1857')) {
    ctx.log('May: the sepoys from Meerut rode into Delhi and proclaimed the old emperor their leader. In September the British stormed the city; the emperor\'s sons were shot at the Khooni Darwaza, and the emperor was exiled to Rangoon. Delhi was emptied.', '🔥', 'bad');
    ctx.stat('happiness', -12);
    if (rng.chance(0.05)) { ctx.die('Killed in the sack of Delhi, 1857'); return true; }
    return true;
  }
  return false;
}

function dissent(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (a < 18) return false;
  const gdr = /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
  if (gdr && y >= 1955 && y <= 1989 && rng.chance(0.05) && once(state, 'stasi')) {
    ctx.prompt({
      type: 'hardTimes.stasi', icon: '👂', title: 'A Conversation with the Stasi', text: 'Two men from the Ministry for State Security, very polite, in a hotel room. They would like you to report, now and then, on your colleagues. As an "unofficial collaborator". It would help your daughter\'s university place.',
      options: [{ id: 'sign', label: '✍️ Sign', hint: 'An IM, a code name, little reports' }, { id: 'refuse', label: '✋ Refuse', hint: 'And see what happens' }],
      data: {},
    });
    return true;
  }
  if (y === 1992 && state.hardTimes?.stasi && once(state, 'stasiFile')) {
    ctx.log(state.hardTimes.stasi === 'refused' ? 'The Stasi files opened. Yours was 400 pages. The informer on you was your best friend.' : 'The Stasi files opened. Your code name is in the file of everyone you reported on, and they can read it now.', '📂', state.hardTimes.stasi === 'refused' ? 'bad' : 'bad');
    return true;
  }
  const bloc = { RU: [1966, 1989], UA: [1966, 1989], CZ: [1968, 1989], PL: [1976, 1989], HU: [1957, 1989] }[c];
  if (bloc && y >= bloc[0] && y <= bloc[1] && rng.chance(0.03) && once(state, 'samizdat')) {
    ctx.prompt({
      type: 'hardTimes.samizdat', icon: '📄', title: c === 'CZ' && y >= 1977 ? 'Charter 77' : c === 'PL' && y >= 1980 ? 'Solidarity' : 'Samizdat',
      text: c === 'CZ' && y >= 1977 ? 'A friend has a copy of the Charter: a petition that the state keep its own human-rights promises. Will you sign?' : c === 'PL' && y >= 1980 ? 'The strike at the Gdańsk shipyard has become a union of ten million: Solidarność. A badge on your lapel, or not.' : 'A carbon copy of a forbidden book, typed five sheets at a time. Retype it and pass it on?',
      options: [{ id: 'yes', label: '✍️ Yes', hint: 'Interrogations, your job, your children\'s schools', tone: 'danger' }, { id: 'no', label: '🤐 No', hint: 'Keep your head down' }],
      data: { c },
    });
    return true;
  }
  return false;
}

export const HardTimesModule = {
  id: 'hardTimes',
  order: 14.95,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (famine(ctx, rng) || colourTerror(ctx, rng) || removals(ctx, rng) || tokugawa(ctx, rng) || mughal(ctx, rng)) return;
    dissent(ctx, rng);
  },
  resolvers: {
    famine(ctx, data, optionId) {
      const { state } = ctx;
      const f = FAMINES[data.id];
      const rec = ensure(state).famine[data.id];
      const rng = rngOf(state, 1);
      if (optionId === 'flee') {
        if (rng.chance(0.85)) {
          try { arrive(ctx, f.flee[0], { visa: data.id === 'irish' ? 'resident' : 'asylum', reason: f.name }); } catch { /* */ }
          return ctx.log(data.id === 'irish' ? 'Six weeks in steerage. Typhus took a fifth of the ship. Then the quay at New York, and a boarding house in the Five Points.' : `You got out: ${f.flee[1].toLowerCase()}.`, '🧳', 'warn');
        }
        if (rng.chance(0.4)) return ctx.die(`Died fleeing ${f.name}`);
        return ctx.log('You were turned back.', '🚫', 'bad');
      }
      if (optionId === 'sell') {
        rec.helped = true;
        ctx.spend(Math.max(0, Math.round((state.finances?.cash ?? 0) * 0.5)), 'Sold to buy food at famine prices', { allowDebt: false });
        return ctx.log('You sold what you had at a quarter of its worth, for food at four times the price. It kept you alive.', '🐄', 'warn');
      }
      if (optionId === 'relief') {
        rec.helped = true;
        return ctx.log(data.id === 'irish' ? 'Breaking stones on a road that goes nowhere, for fourpence a day. The soup kitchen at the end of it.' : 'You queued every day, and were counted, and fed a little.', '🍲', 'warn');
      }
      ctx.stat('health', -8);
      if (rng.chance(f.death * (state.character.age < 5 || state.character.age > 60 ? 2 : 1))) return ctx.die(`Starved in ${f.name}`);
      return ctx.log('You held on. Everyone in the house was thinner than you had ever seen a person.', '🥄', 'bad');
    },
    migrate(ctx, data, optionId) {
      const { state } = ctx;
      ensure(state).migrated = optionId === 'stay' ? 'stayed' : optionId;
      if (optionId === 'stay') return ctx.log('You stayed. Half the young people from your church went.', '🏡', 'info');
      try { changeRegion(ctx, optionId, 'You went north with a cardboard suitcase and a shoebox lunch of fried chicken.', { voluntary: true }); } catch { /* */ }
      ctx.stat('happiness', 4);
      return ctx.log({ chicago: 'The South Side: kitchenette apartments, the stockyards, Bronzeville. No "colored" signs, and a line you still couldn\'t cross.', detroit: 'Detroit: the foundry at the Rouge plant, the hottest job, the one they gave Black men. Paradise Valley on Saturday night.', nyc: 'Harlem: rent parties, the Savoy, the A train.', losangeles: 'Los Angeles: the shipyards, Central Avenue, and the restrictive covenants on the good houses.' }[optionId] ?? 'You went north.', '🏙️', 'good');
    },
    stasi(ctx, data, optionId) {
      const s = ensure(ctx.state);
      s.stasi = optionId === 'sign' ? 'signed' : 'refused';
      if (optionId === 'sign') { ctx.stat('stress', 8); return ctx.log('You signed. Every few weeks a meeting in a flat, and a report on who said what at the canteen.', '👂', 'warn'); }
      if (ctx.state.career?.job && rngOf(ctx.state, 3).chance(0.3)) ctx.emit('career:adjust', { performance: -15, boss: -20 });
      return ctx.log('You refused. Your promotion stalled, and your daughter\'s university place went to someone else.', '✋', 'warn');
    },
    samizdat(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You kept your head down.', '🤐', 'info');
      const rng = rngOf(state, 4);
      ctx.stat('happiness', 4);
      if (rng.chance(0.35)) {
        if (state.career?.job && rng.chance(0.6)) ctx.emit('career:resign', { reason: 'Dismissed for dissent' });
        return ctx.log(data.c === 'CZ' ? 'You signed. You lost your job and became a boiler-stoker, like half the Charter\'s philosophers.' : 'The secret police came for the typewriter. Interrogations, a file, a job as a night watchman.', '🔦', 'bad');
      }
      return ctx.log('You did it, and the knock never came.', '📄', 'good');
    },
  },
};
