/**
 * Under one roof: who lives with whom, by country and era. Old age's own side (the eldest son's
 * house at 72, filial-support tribunals, care homes) is people/AgeingEras.js and
 * people/OldAgeOfTheDay.js; care of a frail parent is people/ElderCare.js; the kommunalka is
 * realestate/HousingOfTheDay.js; the lodger of a hard year is life/Household.js. This module is the
 * household itself, across a life:
 *
 *   The norm here   the Indian joint family (the karta, the Hindu undivided family, the bride who
 *                   moves in; thinning in the cities); the Chinese, Korean and Taiwanese patrilocal
 *                   household and filial piety; Japan's ie under the Meiji Civil Code (1898 to
 *                   1947) and the chōnan's duty after it; the stem family of the European farm;
 *                   the nuclear family of north-west Europe and America, with the Victorian lodger
 *                   and live-in servants, the postwar suburb and the boomerang kids after 2008;
 *                   the Soviet grandmother who raised the children; the Gulf family compound.
 *   Choices         move in with your in-laws on marriage, where that is the custom; take in a
 *                   widowed parent (or build a granny flat, where and when there were such
 *                   things); move out when it gets too much.
 *   What it does    shared costs, a grandmother to mind the baby, friction with a mother-in-law
 *                   (worst where the bride lives with her husband's mother), and the sandwich
 *                   generation's squeeze.
 *
 * state.underRoof = { seen: { [id]: year }, joint: { since, side: 'his'|'yours', tension } | null,
 *                     takenIn: [personId], flat: bool, widowedParent: personId | null, shared,
 *                     taken: { tension } | null (friction with a parent taken in), pendingMarriage }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { ageOf } from './People.js';
import { ancestryOf, birthCountry } from './Ancestry.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 8111) ^ (state.character.age * 397 + 0x2c9)) >>> 0);
const ur = (state) => (state.underRoof ??= { seen: {}, joint: null, takenIn: [], flat: false, widowedParent: null, shared: 0 });
const once = (state, id) => { const u = ur(state); if (u.seen[id]) return false; u.seen[id] = yearNow(state); return true; };
const kin = (state) => (state.people?.list ?? []).filter((p) => p.alive);
const spouseOf = (state) => kin(state).find((p) => p.relation === 'spouse');
const parents = (state) => kin(state).filter((p) => ['mother', 'father'].includes(p.relation));
const youngKids = (state, under) => kin(state).filter((p) => p.relation === 'child' && ageOf(state, p) >= 0 && ageOf(state, p) < under && !p.livesIn);
const female = (state) => state.character.gender === 'female';

const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
const EAST_ASIA = ['CN', 'KR', 'TW', 'HK', 'VN'];
const SOUTH_EUROPE = ['IT', 'ES', 'PT', 'GR', 'MT'];
const STEM = ['AT', 'DE', 'CH', 'FR', 'IE', 'NO', 'SE', 'FI', 'PL', 'CZ', 'HU', 'SI'];
const NUCLEAR = ['US', 'GB', 'CA', 'AU', 'NZ', 'NL', 'BE', 'DK', 'IS'];
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD'];
const GULF = ['SA', 'AE', 'KW', 'QA', 'BH', 'OM'];
const MENA = ['EG', 'TR', 'IR', 'IQ', 'JO', 'LB', 'SY', 'MA', 'DZ', 'TN', 'LY', 'YE', 'IL', 'PS', 'AF'];
const LATAM = ['MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'VE', 'EC', 'BO', 'PY', 'UY', 'CU', 'DO', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'PR', 'JM', 'HT', 'TT'];
const BRITISH = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];

/**
 * The household norm here and now.
 *   kind       a short id; name/text for the card
 *   patrilocal a bride is expected to move into her husband's parents' house
 *   tension    how much a mother-in-law and a daughter-in-law under one roof clash (0–1)
 *   filial     how strongly a grown child is expected to take in an old parent (0–1)
 * Approximation: one national norm, with a rough city/countryside split in a few places; class,
 * region and faith varied it a great deal.
 */
export function roofNorm(c, y) {
  if (SOUTH_ASIA.includes(c)) {
    const city = y >= 1991; // Approximation: liberalisation and the flat in the city taken as the turning point.
    return { kind: 'joint', name: 'The joint family', patrilocal: true, tension: 0.8, filial: 0.9,
      text: city
        ? 'The joint family under the karta, the eldest man, still holds in the towns and villages; in the cities more couples set up a flat of their own, near enough for Sunday and for the parents to move in later.'
        : 'Three generations under one roof: the brothers, their wives and children round one kitchen, the karta (the eldest man) holding the purse. A bride leaves her parents\' house for her husband\'s.' };
  }
  if (c === 'JP') {
    if (y < 1948) return { kind: 'ie', name: 'The ie (the house)', patrilocal: true, tension: 0.85, filial: 0.95,
      text: y >= 1898 ? 'Under the Meiji Civil Code (1898) the ie is the family: a household head (koshu) on the register, the eldest son (chōnan) his heir, and his bride (yome) living with his parents and serving his mother.' : 'The house goes to the eldest son, who stays; his brothers leave; his bride lives with his parents.' };
    return { kind: 'chonan', name: y < 1990 ? 'The eldest son\'s house' : 'Two-household homes', patrilocal: y < 1980, tension: 0.7, filial: y < 1990 ? 0.7 : 0.4,
      text: y < 1990 ? 'The new Civil Code (1 January 1948) abolished the ie, but the chōnan still lives with his parents and his wife still nurses them at the end.' : 'Fewer old people live with a child each decade: the "two-generation house" (nisetai jūtaku), with two kitchens under one roof, is the compromise.' };
  }
  if (EAST_ASIA.includes(c)) {
    const late = c === 'CN' ? 1980 : c === 'KR' ? 1990 : 1985;
    return { kind: 'patrilocal', name: c === 'CN' && y >= 1980 ? 'Four grandparents, two parents, one child' : 'The son\'s household', patrilocal: y < late, tension: 0.75, filial: y < late ? 0.9 : 0.6,
      text: c === 'CN' && y >= 1980
        ? 'Filial piety (xiao) still binds, but the one-child family (1980–2015) made the "4-2-1" household: grandparents who move in to raise the only grandchild while the parents work.'
        : c === 'KR' && y >= 1960 && y < 2008
          ? 'The eldest son (jangnam) heads the family register under the hoju system and is expected to keep his parents; his wife joins his household.'
          : 'Filial piety (xiao, hyo): the eldest son keeps his parents under his roof, his bride joins them, and the old are fed first.' };
  }
  if (GULF.includes(c)) return { kind: 'compound', name: y >= 1960 ? 'The family compound' : 'The family house', patrilocal: true, tension: 0.5, filial: 0.95,
    // Approximation: oil wealth reached ordinary households from about the 1960s (later in Oman).
    text: y >= 1960 ? 'Your grandfather\'s villa and his sons\' villas behind one wall, round a courtyard and a majlis; a bride moves into her husband\'s family\'s house, and nobody\'s parents go into a home.' : 'A courtyard house of mud brick and coral stone: the extended family, the women\'s rooms, and the elders\' word final.' };
  if (MENA.includes(c)) return { kind: 'extended', name: 'The extended family', patrilocal: y < 1980, tension: 0.6, filial: 0.85,
    text: 'Sons bring their brides home or build a floor on top of their father\'s house; the old are kept by their children, and a care home is a shame.' };
  if (SOVIET.includes(c) && y >= 1925) return { kind: 'babushka', name: 'Three generations in two rooms', patrilocal: false, tension: 0.6, filial: 0.8,
    text: y < 1991 ? 'With both parents at work and a flat a waiting list away, the babushka moved in and raised the children; a married couple often lived years with one set of parents.' : 'Flats are scarce and wages thin: young couples still live with a set of parents, and the grandmother still does the school run.' };
  if (SOUTH_EUROPE.includes(c)) return { kind: 'south', name: y >= 1980 ? 'Home until marriage' : 'The family house', patrilocal: false, tension: 0.4, filial: 0.75,
    text: y >= 1980 ? 'Grown children live at home until they marry, often past thirty, and settle round the corner from their mother afterwards.' : 'Married children live in the family house or the next street; the grandmother keeps the kitchen and the children.' };
  if (LATAM.includes(c)) return { kind: 'extended', name: 'La familia', patrilocal: false, tension: 0.4, filial: 0.75,
    text: 'A grandmother, an aunt and a cousin in the house as often as not; children stay until they marry, and a new couple starts out in a room at the parents\'.' };
  if (STEM.includes(c) && y < 1950) return { kind: 'stem', name: 'The stem family', patrilocal: true, tension: 0.55, filial: 0.8,
    // Le Play's famille souche (1855): one heir stays on the farm with his parents; his siblings leave.
    text: 'On the farm one heir stays, marries and works the land under his parents\' eye; they keep the best room and a written right to their keep (the Altenteil, the kår, the "west room") until they die.' };
  if (BRITISH.includes(c) && y < 1914) return { kind: 'victorian', name: 'The Victorian household', patrilocal: false, tension: 0.3, filial: 0.6,
    text: 'Couples set up house of their own on marriage, as north-west Europeans long had; under the roof besides the family are the servants who live in, or a lodger in the back room.' };
  if (c === 'US' && y >= 1946 && y < 1975) return { kind: 'suburb', name: 'The nuclear family', patrilocal: false, tension: 0.3, filial: 0.35,
    text: 'Mother, father and the children in a house of their own: the postwar suburb, the GI Bill mortgage, and Grandma on the telephone, not upstairs.' };
  if (c === 'US' && y >= 2008) return { kind: 'boomerang', name: 'The boomerang years', patrilocal: false, tension: 0.3, filial: 0.4,
    // Pew (2016): living with parents became the most common arrangement for 18–34s for the first time since about 1880.
    text: 'After the 2008 crash grown children came home; by 2016 more young adults lived with their parents than with a partner, and the multigenerational household was back to one American in five.' };
  if (NUCLEAR.includes(c) || STEM.includes(c) || BRITISH.includes(c)) return { kind: 'nuclear', name: 'A home of your own', patrilocal: false, tension: 0.3, filial: y < 1950 ? 0.6 : 0.35,
    text: y < 1950 ? 'Couples set up house of their own on marriage; a widowed mother came to live with a married daughter.' : 'Each generation in its own home: old people live alone or in a home, and grown children leave in their late teens or twenties.' };
  return { kind: 'extended', name: 'The extended family', patrilocal: true, tension: 0.5, filial: 0.8,
    // Approximation: elsewhere (sub-Saharan Africa, South-East Asia) a generic extended household.
    text: 'Kin share a compound or a house: grandparents, uncles and cousins, children raised by whoever is home, and the old kept by their children.' };
}
export const roofNormHere = (state) => roofNorm(cc(state), yearNow(state));

/** Black American and Latino families in America kept the extended household when most others dropped it (Pew, 1980–2020). */
function extendedAmerican(state) {
  if (cc(state) !== 'US') return null;
  let a = null;
  try { a = ancestryOf(state); } catch { a = null; }
  if (a === 'black') return 'black';
  if (LATAM.includes(birthCountry(state))) return 'latino'; // Approximation: Latino taken as born in Latin America.
  return null;
}

/** The granny flat of its day, where there was one: { name, cost } in today's dollars, or null. */
export function grannyFlatHere(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'GB' && y >= 1980) return { name: 'a granny annexe', cost: 70000 }; // Approximation: planning consent for annexes became common in the 1980s.
  if (c === 'US' && y >= 2017) return { name: 'an ADU (a backyard cottage)', cost: 150000 }; // California's ADU laws took effect in 2017; other states followed.
  if (['AU', 'NZ'].includes(c) && y >= 1975) return { name: 'a granny flat', cost: 90000 }; // Approximation: relocatable granny flats from the mid-1970s.
  if (c === 'CA' && y >= 2009) return { name: 'a laneway house', cost: 120000 }; // Vancouver allowed laneway houses from 2009.
  if (c === 'JP' && y >= 1975) return { name: 'a two-household house (nisetai jūtaku)', cost: 120000 };
  return null;
}

/** An old person's pension, roughly when one existed, so a parent who moves in pays their way. */
const pensionNow = (c, y) => y >= 1960 || (c === 'DE' && y >= 1891) || (['GB', 'NZ', 'AU', 'DK'].includes(c) && y >= 1910) || (c === 'US' && y >= 1940);

/** Who is under your roof now: [{ who, note }] for the card. */
export function householdNow(state) {
  const u = state.underRoof;
  const rows = [];
  const s = spouseOf(state);
  if (u?.joint) rows.push({ who: u.joint.side === 'his' ? `${s?.firstName ? `${s.firstName}'s` : 'Your husband\'s'} parents` : 'Your parents', note: u.joint.side === 'his' ? 'you moved in with them when you married' : `${s?.firstName ?? 'your spouse'} moved in with your family` });
  else if (state.housing?.withParents && state.character.age >= 18) rows.push({ who: 'Your parents', note: 'you live at home' });
  for (const id of u?.takenIn ?? []) {
    const p = kin(state).find((x) => x.id === id);
    if (p) rows.push({ who: `${p.firstName} (${ageOf(state, p)})`, note: u.flat ? 'in the granny flat' : 'lives with you' });
  }
  return rows;
}

function roofYear(ctx, rng) {
  const { state } = ctx;
  const u = ur(state);
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const norm = roofNorm(c, y);
  u.takenIn = u.takenIn.filter((id) => kin(state).some((p) => p.id === id));
  if (!u.takenIn.length) u.flat = false;
  if (u.joint && !spouseOf(state)) u.joint = null; // widowed or divorced: the arrangement ends with the marriage.

  // Childhood: the household you grew up in.
  if (age === 6 && once(state, 'childhood')) {
    const grand = kin(state).some((p) => p.relation === 'grandparent');
    const ext = extendedAmerican(state);
    const w = state.people?.wealth ?? 'middle';
    if (norm.kind === 'victorian') ctx.log(w === 'upper' ? 'The house is full: Papa, Mama, the children, and below stairs a cook, a housemaid and a nursemaid who sleeps beside the nursery.' : w === 'middle' ? 'There is a maid-of-all-work, fourteen and from the country, who sleeps in the attic and is up before anyone to black the grate.' : 'Mother lets the back room to a lodger: his rent pays the coal, and he takes his supper with the family.', w === 'low' ? '🛏️' : '🧹', 'info');
    else if (ext === 'black' && grand) ctx.log('Grandmother\'s house is where everyone ends up: cousins for the summer, an aunt between jobs, Sunday dinner for twelve. In hard times kin take each other in.', '🏠', 'good');
    else if (ext === 'latino' && grand) ctx.log('Your abuela lives with you, and an uncle sleeps on the couch until he finds work. The house is loud and never empty.', '🏠', 'good');
    else if (['joint', 'ie', 'patrilocal', 'compound', 'stem', 'babushka'].includes(norm.kind) && grand) ctx.log(`${norm.name}: ${norm.text}`, '🏡', 'info');
    else if (norm.kind === 'suburb') ctx.log('A house of your own in a new suburb: your own room, a yard, and grandparents who come for Thanksgiving.', '🏘️', 'info');
  }

  // Coparceners and the karta: the Hindu undivided family (taxed as its own person from 1922).
  const faith = state.community?.faith?.traditionId;
  const huf = c === 'IN' && (!faith || ['hindu', 'sikh', 'buddhist', 'jain'].includes(faith));
  if (huf && age === 18 && (!female(state) || y >= 2005) && once(state, 'coparcener')) {
    ctx.log(female(state) ? 'Since the Hindu Succession (Amendment) Act of 2005 a daughter is a coparcener of the joint family by birth, like a son: you have a share in the ancestral property and can ask for a partition.' : 'You are a coparcener of the Hindu undivided family by birth: a share in the ancestral property, though the karta manages it all.', '📜', 'info');
  }

  // Grown and still at home.
  if (state.housing?.withParents && age >= 26 && age <= 34 && !u.joint && once(state, 'stillHome')) {
    if (['IT'].includes(c) && y >= 1990) ctx.log(y >= 2007 ? 'The papers call people like you mammoni, and since a minister\'s remark in 2007 bamboccioni (big babies). Your mother still irons your shirts.' : 'Mammone, your friends tease: still at home past twenty-five. So are they.', '🍝', 'info');
    else if (['ES', 'PT', 'GR'].includes(c) && y >= 1990) ctx.log('Like most people your age here you still live with your parents: wages are low, flats are dear, and nobody thinks it strange.', '🛋️', 'info');
    else if (c === 'JP' && y >= 1997) ctx.log('A "parasite single" (a sociologist\'s phrase of 1997): you live rent-free with your parents and spend your salary on yourself.', '🛋️', 'info');
    else if (c === 'KR' && y >= 2000) ctx.log('One of the "kangaroo tribe": still in your parents\' pocket, and their flat, past thirty.', '🦘', 'info');
    else if (c === 'US' && y >= 2008) ctx.log('A boomerang kid: one of millions of young Americans back in their childhood bedroom since the crash. Your parents say they don\'t mind.', '🪃', 'info');
    else if (['GB', 'IE', 'AU', 'NZ', 'CA'].includes(c) && y >= 2010) ctx.log('The Bank of Mum and Dad: rents and house prices being what they are, you are still at home, saving for a deposit.', '🏦', 'info');
  }

  // Married and living with the in-laws (or they with yours).
  if (u.pendingMarriage) {
    const s = spouseOf(state);
    delete u.pendingMarriage;
    const ownParents = parents(state).length > 0;
    if (s && norm.patrilocal && (female(state) || ownParents) && !state.housing?.properties?.some((p) => p.use === 'primary') && !state.prompts.some((p) => p.type === 'underRoof.inLaws')) {
      const bride = female(state);
      ctx.prompt({
        type: 'underRoof.inLaws', icon: '🏡', title: bride ? 'Your Husband\'s Family\'s House' : 'Bringing Your Bride Home',
        text: bride
          ? `Here a bride moves into her husband's parents' house. ${s.firstName}'s mother is waiting, and has views on how her kitchen is run.`
          : `Here a new wife joins her husband's family. ${s.firstName} would move in with your parents; your mother is already planning.`,
        data: { side: bride ? 'his' : 'yours' },
        options: [
          { id: 'move', label: bride ? '🧳 Move in with his family' : '🏡 Bring your wife home', hint: 'Shared costs, help with the children, and a mother-in-law' },
          { id: 'own', label: '🔑 Set up on your own', hint: norm.filial > 0.8 ? 'Not what is done; the family will mind' : 'A place of your own, paid for alone' },
        ],
      });
      return;
    }
  }

  // A widowed parent.
  if (u.widowedParent) {
    const p = kin(state).find((x) => x.id === u.widowedParent);
    u.widowedParent = null;
    if (p && ageOf(state, p) >= 60 && age >= 21 && !state.housing?.withParents && !u.takenIn.includes(p.id) && !(u.joint?.side === 'yours') && !state.prompts.some((q) => q.type === 'underRoof.widowed')) {
      const flat = grannyFlatHere(state);
      const owns = state.housing?.properties?.some((x) => x.use === 'primary');
      const cost = flat ? ctx.today(flat.cost) : 0;
      ctx.prompt({
        type: 'underRoof.widowed', icon: '🫖', title: `${p.firstName}, On Their Own`,
        text: `${p.firstName} is a widow${p.gender === 'female' ? '' : 'er'} now, ${ageOf(state, p)}, rattling round an empty house. ${norm.filial >= 0.8 ? 'Here a parent comes to live with a child: anything else would be talked about.' : 'Some families take a widowed parent in; most here visit.'}`,
        data: { who: p.id },
        options: [
          { id: 'take', label: '🏠 Take them in', hint: 'Company, help with the children, and less room' },
          ...(flat && owns ? [{ id: 'flat', label: `🏡 Build ${flat.name} ($${cost.toLocaleString()})`, hint: 'Close, but a door of their own', disabled: (state.finances?.cash ?? 0) < cost }] : []),
          { id: 'visit', label: '🚗 They stay put; you visit', hint: norm.filial >= 0.8 ? 'Your relatives will have something to say' : 'Independence, for now' },
        ],
      });
      return;
    }
  }

  // China's elderly-rights law (amended, in force July 2013) tells children who live apart to visit "often".
  if (c === 'CN' && y >= 2013 && age >= 25 && parents(state).some((p) => ageOf(state, p) >= 60) && !u.takenIn.length && !state.housing?.withParents && once(state, 'cnVisits')) {
    ctx.log('The amended Law on the Protection of the Rights and Interests of the Elderly is in force: children who live apart from their parents must visit or call on them "often". Your mother read it out to you on the phone.', '📞', 'info');
  }
  // Korea's hoju (family-head) register was abolished from 1 January 2008.
  if (c === 'KR' && y === 2008 && age >= 18 && once(state, 'hoju')) ctx.log('The hoju system is gone: from this year each person has their own family-relations register, not a line under a male household head.', '📋', 'info');
  if (c === 'JP' && y === 1948 && age >= 12 && once(state, 'ieEnds')) ctx.log('The new Civil Code is in force: the ie and the household head are abolished, and brothers and sisters inherit equally. In the village nothing much changes yet.', '📜', 'info');

  // Living together, year by year.
  const takenIn = u.takenIn.map((id) => kin(state).find((p) => p.id === id)).filter(Boolean);
  const together = Boolean(u.joint) || takenIn.length > 0;
  if (!together) { u.shared = 0; return; }
  // Shared costs. Approximation: rent itself is not moved; this line stands for the shared rent, food and fuel.
  const share = (u.joint ? 3000 : 0) + takenIn.reduce((s, p) => s + (pensionNow(c, y) ? 1500 : -1500) * (ageOf(state, p) >= 65 ? 1 : 0.5), 0);
  u.shared = ctx.today(share);
  if (u.shared > 0) ctx.earn(u.shared, 'Shared household costs', { ssCovered: false });
  else if (u.shared < 0) ctx.spend(-u.shared, 'Keeping a parent', { allowDebt: true });

  // Grandparents mind the children.
  if (youngKids(state, 6).length) {
    ctx.stat('stress', -2);
    if (once(state, 'grannyCare')) ctx.log(y >= 1950 ? 'With a grandparent in the house there is someone to mind the baby: you went back to work without paying for childcare.' : 'Grandmother minds the baby while you work, as grandmothers always have.', '👵', 'good');
  }
  // The sandwich generation (a term from 1981): children and a parent to look after at once.
  if (takenIn.length && kin(state).some((p) => p.relation === 'child' && ageOf(state, p) < 18) && age >= 35) {
    ctx.stat('stress', 2);
    if (y >= 1981 && once(state, 'sandwich')) ctx.log('The sandwich generation, the magazines call it: homework at one end of the table and your parent\'s pills at the other.', '🥪', 'warn');
  }
  // Friction: a mother-in-law and a daughter-in-law in one kitchen.
  const s = spouseOf(state);
  const tension = u.joint ? norm.tension : takenIn.length ? norm.tension * 0.4 : 0;
  if (rng.chance(0.35 * tension)) {
    const j = u.joint ?? (u.taken = u.taken ?? { tension: 0 });
    j.tension = (j.tension ?? 0) + 1;
    ctx.stat('stress', 3);
    if (s) s.relationship = Math.max(0, (s.relationship ?? 50) - 2);
    if (j.tension === 1) ctx.log(u.joint?.side === 'his' ? 'Your mother-in-law reorganised your cupboards and told the neighbours you can\'t cook rice.' : u.joint ? `Your mother and ${s?.firstName ?? 'your wife'} have stopped speaking at dinner; you are the go-between.` : 'Three generations and one bathroom: tempers are short this year.', '😤', 'warn');
    if (j.tension >= 3 && !u.seen.moveOut && !state.prompts.some((q) => q.type === 'underRoof.moveOut')) {
      once(state, 'moveOut');
      ctx.prompt({
        type: 'underRoof.moveOut', icon: '🚪', title: 'Too Many Under One Roof',
        text: u.joint ? 'The rows are every week now. A place of your own would mean rent, and a family that says you abandoned them.' : `Your ${takenIn[0]?.gender === 'female' ? 'mother' : 'father'} and your household are wearing each other out.`,
        data: {},
        options: [
          { id: 'stay', label: '🤝 Stay and make it work', hint: 'Patience, and the money it saves' },
          { id: 'out', label: u.joint ? '🔑 Move out' : '🏥 Find them somewhere else', hint: u.joint ? 'Peace, and your own rent' : 'A flat nearby or a home' },
        ],
      });
    }
  } else if (!u.joint && !takenIn.length) u.taken = null;
}

export const UnderOneRoofResolvers = {
  inLaws(ctx, data, optionId) {
    const { state } = ctx;
    const u = ur(state);
    const s = spouseOf(state);
    const norm = roofNormHere(state);
    if (optionId === 'move') {
      u.joint = { since: state.character.age, side: data.side, tension: 0 };
      ctx.stat('happiness', 1);
      return ctx.log(data.side === 'his' ? 'You moved into your husband\'s family\'s house with your trunk, and began to learn his mother\'s ways.' : `${s?.firstName ?? 'Your wife'} moved into your family's house. Your mother handed her an apron.`, '🧳', 'info');
    }
    for (const p of parents(state)) p.relationship = Math.max(0, (p.relationship ?? 50) - (norm.filial > 0.8 ? 8 : 3));
    if (s && data.side === 'his' && norm.filial > 0.8) s.relationship = Math.max(0, (s.relationship ?? 50) - 5);
    ctx.log(norm.filial > 0.8 ? 'You set up on your own. The family took it as a slight, and said so at every festival.' : 'You set up on your own, and visit on Sundays.', '🔑', 'info');
  },
  widowed(ctx, data, optionId) {
    const { state } = ctx;
    const u = ur(state);
    const p = kin(state).find((x) => x.id === data.who);
    if (!p) return;
    const norm = roofNormHere(state);
    if (optionId === 'flat') {
      const flat = grannyFlatHere(state);
      if (!flat || !ctx.spend(ctx.today(flat.cost), `Building ${flat.name}`)) return ctx.toast('Not enough money', 'warn');
      u.takenIn.push(p.id);
      u.flat = true;
      p.relationship = Math.min(100, (p.relationship ?? 50) + 8);
      return ctx.log(`${p.firstName} moved into ${flat.name} at the bottom of the garden: a door of their own and you a shout away.`, '🏡', 'good');
    }
    if (optionId === 'take') {
      u.takenIn.push(p.id);
      p.relationship = Math.min(100, (p.relationship ?? 50) + 10);
      ctx.stat('happiness', 2);
      return ctx.log(`${p.firstName} moved in with you, with the good china and the photographs.`, '🏠', 'good');
    }
    if (norm.filial >= 0.8) p.relationship = Math.max(0, (p.relationship ?? 50) - 6);
    ctx.log(`${p.firstName} stays in the old house. You ring every Sunday and go round when you can.`, '🚗', 'info');
  },
  moveOut(ctx, data, optionId) {
    const { state } = ctx;
    const u = ur(state);
    if (optionId === 'stay') { ctx.stat('stress', 2); if (u.joint) u.joint.tension = 0; return ctx.log('You stayed. Some weeks are better than others.', '🤝', 'info'); }
    const s = spouseOf(state);
    if (u.joint) {
      u.joint = null;
      if (s) s.relationship = Math.min(100, (s.relationship ?? 50) + 6);
      for (const p of parents(state)) p.relationship = Math.max(0, (p.relationship ?? 50) - 5);
      ctx.stat('stress', -6);
      return ctx.log('You moved out to a place of your own. The rent hurts; the quiet doesn\'t.', '🔑', 'good');
    }
    const p = kin(state).find((x) => x.id === u.takenIn[0]);
    u.takenIn = u.takenIn.slice(1);
    u.taken = null;
    if (p) p.relationship = Math.max(0, (p.relationship ?? 50) - 8);
    ctx.stat('stress', -5);
    ctx.log(yearNow(state) >= 1950 ? `${p?.firstName ?? 'Your parent'} moved to a flat of their own nearby, and later spoke of a home.` : `${p?.firstName ?? 'Your parent'} went to live with your sister instead.`, '🚪', 'info');
  },
};

export const UnderOneRoofModule = {
  id: 'underRoof',
  order: 9.67,
  resolvers: UnderOneRoofResolvers,
  setup(engine) {
    engine.bus.on('people:married', ({ ctx }) => { if (ctx?.state) ur(ctx.state).pendingMarriage = true; });
    engine.bus.on('people:died', ({ ctx, person }) => {
      if (!ctx?.state || !['mother', 'father'].includes(person?.relation)) return;
      const other = parents(ctx.state).find((p) => p.id !== person.id);
      if (other) ur(ctx.state).widowedParent = other.id;
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || !state.character.alive || !state.people) return;
    roofYear(ctx, sideRng(state));
  },
};
