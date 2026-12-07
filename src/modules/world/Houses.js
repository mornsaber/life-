/**
 * Former ruling houses, and the monarchy as a question a country can reopen.
 *
 *   Houses       The dynasties that lost their thrones and kept their claims: Hohenzollern
 *                (Germany, 1918), Orléans (France, 1848), Savoy (Italy, 1946), Habsburg-Lorraine
 *                (Austria, 1918 — where using the title is still against the law), Romanov
 *                (Russia, 1917), Orléans-Braganza (Brazil, 1889) and the royal house of Romania
 *                (1947). The head of a house is a pretender: no state, but a court of sorts, a
 *                following, and dynastic orders to confer (a fons honorum).
 *   Restoration  Monarchists campaign; when support runs high enough, or a head of government
 *                calls one, the country votes. A yes brings the throne back — to the head of the
 *                house, who may be you.
 *   Abolition    A head of government in a monarchy can put a republic to the people. If it
 *                passes, the royal family becomes a former ruling house.
 *   Orders       Noble and royal birth opens the Order of Malta's Honour and Devotion grades
 *                (IntlOrgs.js) and the dynastic Sacred Military Constantinian Order of St George.
 *
 * state.house = { cc, name, surname, rank: 'head'|'heir'|'cadet', holderId, renounced, conferred, campaigns }
 * state.world.monarchists = { [cc]: support % }; state.world.restored = { [cc]: { year, house } }
 */
import { wageScale } from '../economy/EraEconomy.js';
import { regimeOf, setRegimeOverrides } from './Regimes.js';
import { addHonor, currentYear, yearlyCount, bumpYearly } from '../../core/State.js';
import { clamp, Random } from '../../core/Random.js';
import { CROWNS, ensureCrown, crownOf, monarchName } from './Crown.js';
import { OFFICES } from '../politics/Offices.js';
import { COUNTRIES } from './Countries.js';
import { living } from '../people/People.js';
import { arrive } from './Migration.js';

/** A house as it's named: "the House of Windsor", but "the Imperial House" (Japan's). */
export const houseTitle = (name) => { const n = String(name ?? '').replace(/^the /, ''); return /\bHouse$/.test(n) ? `the ${n}` : `the House of ${n}`; };

export const FORMER_HOUSES = {
  PT: { name: 'Braganza', surname: 'de Bragança', head: ['Duke of Braganza', 'Duchess of Braganza'], style: ['Prince', 'Princess'], fell: 1910, how: 'the 5 October Revolution', order: 'Order of Our Lady of the Conception', support: 3, legal: 'The Republic recognises no titles.' },
  TR: { name: 'Osman', surname: 'Osmanoğlu', head: ['Head of the House of Osman', 'Head of the House of Osman'], style: ['Şehzade', 'Sultan'], fell: 1922, how: 'the abolition of the sultanate', order: 'Order of the Medjidie', support: 2, legal: 'The family was exiled in 1924; titles have no legal standing.' },
  CN: { name: 'Aisin-Gioro', surname: 'Aisin-Gioro', head: ['Head of the Aisin-Gioro', 'Head of the Aisin-Gioro'], style: ['Prince', 'Princess'], fell: 1912, how: 'the Xinhai Revolution', order: 'Order of the Double Dragon', support: 1, legal: 'Titles were abolished with the empire.' },
  IR: { name: 'Pahlavi', surname: 'Pahlavi', head: ['Crown Prince of Iran', 'Crown Princess of Iran'], style: ['Prince', 'Princess'], fell: 1979, how: 'the Islamic Revolution', order: 'Order of the Lion and the Sun', support: 6, legal: 'The Islamic Republic recognises no titles.' },
  EG: { name: 'Muhammad Ali', surname: 'of Egypt', head: ['Head of the House of Muhammad Ali', 'Head of the House of Muhammad Ali'], style: ['Prince', 'Princess'], fell: 1953, how: 'the Free Officers\' revolution', order: 'Order of Muhammad Ali', support: 2, legal: 'Titles were abolished in 1953.' },
  GR: { name: 'Glücksburg', surname: 'de Grèce', head: ['Head of the Royal House of Greece', 'Head of the Royal House of Greece'], style: ['Prince', 'Princess'], fell: 1973, how: 'the colonels and the 1974 referendum', order: 'Order of the Redeemer', support: 10, legal: 'The Republic recognises no titles.' },
  ET: { name: 'Solomon', surname: 'of Ethiopia', head: ['Crown Prince of Ethiopia', 'Crown Princess of Ethiopia'], style: ['Prince', 'Princess'], fell: 1974, how: 'the Derg', order: 'Order of the Star of Ethiopia', support: 4, legal: 'Titles were abolished with the empire.' },
  AF: { name: 'Barakzai', surname: 'Barakzai', head: ['Head of the Royal House of Afghanistan', 'Head of the Royal House of Afghanistan'], style: ['Sardar', 'Princess'], fell: 1973, how: 'Daoud Khan\'s coup', order: 'Order of the Supreme Sun', support: 5, legal: 'Titles have no legal standing.' },
  LY: { name: 'Senussi', surname: 'al-Senussi', head: ['Crown Prince of Libya', 'Crown Princess of Libya'], style: ['Prince', 'Princess'], fell: 1969, how: 'Gaddafi\'s coup', order: 'Order of Idris I', support: 3, legal: 'Titles have no legal standing.' },
  IQ: { name: 'Hashim', surname: 'al-Hashimi', head: ['Head of the Royal House of Iraq', 'Head of the Royal House of Iraq'], style: ['Sharif', 'Sharifa'], fell: 1958, how: 'the 14 July Revolution', order: 'Order of the Two Rivers', support: 2, legal: 'Titles have no legal standing.' },
  KR: { name: 'Yi', surname: 'Yi', head: ['Head of the House of Yi', 'Head of the House of Yi'], style: ['Prince', 'Princess'], fell: 1910, how: 'annexation by Japan', order: 'Order of the Plum Blossom', support: 1, legal: 'The Republic recognises no titles.' },
  VN: { name: 'Nguyễn Phúc', surname: 'Nguyễn Phúc', head: ['Head of the Nguyễn Phúc', 'Head of the Nguyễn Phúc'], style: ['Prince', 'Princess'], fell: 1945, how: 'Bảo Đại\'s abdication', order: 'Order of the Dragon of Annam', support: 1, legal: 'Titles have no legal standing.' },
  MX: { name: 'Habsburg', surname: 'de Habsburgo', head: ['Head of the Imperial House of Mexico', 'Head of the Imperial House of Mexico'], style: ['Prince', 'Princess'], fell: 1867, how: 'the fall of the Second Empire', order: 'Order of Guadalupe', support: 1, legal: 'The Republic recognises no titles.' },
  NP: { name: 'Shah', surname: 'Shah', head: ['Head of the Shah dynasty', 'Head of the Shah dynasty'], style: ['Prince', 'Princess'], fell: 2008, how: 'the Constituent Assembly\'s vote', order: 'Order of Ojaswi Rajanya', support: 15, legal: 'The Republic recognises no titles.' },
  YE: { name: 'Hamid al-Din', surname: 'Hamid al-Din', head: ['Head of the House of Hamid al-Din', 'Head of the House of Hamid al-Din'], style: ['Sayf al-Islam', 'Princess'], fell: 1962, how: 'the 26 September Revolution', order: 'Order of the Glory', support: 2, legal: 'Titles have no legal standing.' },
  MM: { name: 'Konbaung', surname: 'Konbaung', head: ['Head of the Konbaung', 'Head of the Konbaung'], style: ['Prince', 'Princess'], fell: 1885, how: 'the British conquest of Mandalay', order: 'Order of the Golden Peacock', support: 1, legal: 'Titles have no legal standing.' },
  ES: { name: 'Bourbon', surname: 'de Borbón', head: ['Count of Barcelona', 'Countess of Barcelona'], style: ['Infante', 'Infanta'], fell: 1931, how: 'the Second Republic', order: 'Order of the Golden Fleece', support: 10, legal: 'Titles were not recognised under the Republic.' },
  DE: { name: 'Hohenzollern', surname: 'von Preußen', head: ['Prince of Prussia', 'Princess of Prussia'], style: ['Prince', 'Princess'], fell: 1918, how: 'the November Revolution', order: 'Order of the Black Eagle', support: 4, legal: 'Since 1919 a noble title is only part of the surname ("Prinz von Preußen").' },
  FR: { name: 'Orléans', surname: 'd\'Orléans', head: ['Count of Paris', 'Countess of Paris'], style: ['Prince', 'Princess'], fell: 1848, how: 'the February Revolution', order: 'Order of Saint Michael', support: 3, legal: 'The Republic recognises no titles; courtesy keeps them alive.' },
  IT: { name: 'Savoy', surname: 'di Savoia', head: ['Duke of Savoy', 'Duchess of Savoy'], style: ['Prince', 'Princess'], fell: 1946, how: 'the 1946 institutional referendum', order: 'Order of Saints Maurice and Lazarus', support: 8, legal: 'The Constitution recognises no titles of nobility.' },
  AT: { name: 'Habsburg-Lorraine', surname: 'Habsburg-Lothringen', head: ['Head of the House of Habsburg', 'Head of the House of Habsburg'], style: ['Archduke', 'Archduchess'], fell: 1918, how: 'the collapse of the Empire', order: 'Order of the Golden Fleece', support: 3, banned: true, legal: 'Austria abolished nobility in 1919: using the title at home is an offence (a fine).' },
  RU: { name: 'Romanov', surname: 'Romanov', head: ['Head of the Imperial House of Russia', 'Head of the Imperial House of Russia'], style: ['Grand Duke', 'Grand Duchess'], fell: 1917, how: 'the Revolution', order: 'Order of St Andrew the Apostle', support: 10, legal: 'The state recognises no titles; the Church and the émigrés do.' },
  BR: { name: 'Orléans-Braganza', surname: 'de Orléans e Bragança', head: ['Head of the Imperial House of Brazil', 'Head of the Imperial House of Brazil'], style: ['Prince', 'Princess'], fell: 1889, how: 'the coup that made the Republic', order: 'Order of the Rose', support: 7, legal: 'The Republic recognises no titles. (The 1993 plebiscite gave the monarchy 13%.)' },
  RO: { name: 'Romania', surname: 'of Romania', head: ['Custodian of the Crown', 'Custodian of the Crown'], style: ['Prince', 'Princess'], fell: 1947, how: 'the communist takeover', order: 'Order of the Crown of Romania', support: 22, legal: 'The family lives in the Elisabeta Palace, and is received by the state with courtesy.' },
};
const g = (state) => (state.character.gender === 'female' ? 1 : 0);
const RESTORE_THRESHOLD = 35;
/** A throne that fell in this life (not history's dated republics): its house can try to come back. */
export const fellInLife = (state, cc) => Boolean(CROWNS[cc] && state.world?.republics?.[cc] && !state.world.republics[cc].period);
/** Can this country's monarchy be restored: history's former houses, and thrones that fell in this life. */
export const restorable = (state, cc) => Boolean(FORMER_HOUSES[cc] || fellInLife(state, cc));
/** Where a house's support settles: history's figure, or (for a throne lost in this life) a fifth of the country. */
export function houseDefOf(state, cc) {
  if (FORMER_HOUSES[cc]) return FORMER_HOUSES[cc];
  const fellNow = state.world?.republics?.[cc]?.year;
  return { name: (state.house?.cc === cc ? state.house.name : null) ?? state.world?.crowns?.[cc]?.house?.replace(/^the /, '') ?? CROWNS[cc]?.houses?.[0] ?? 'the old royal house', fell: `The republic of ${fellNow ?? 'recent years'}`, how: 'deposed', support: 18 };
}
const baseSupport = (state, cc) => FORMER_HOUSES[cc]?.support ?? (fellInLife(state, cc) ? 18 : 0);
/** Seizing the throne back: a better chance the more of the country wants the house, and where the crown ruled until lately. */
export function reclaimOdds(state, cc) {
  const h = houseOf(state);
  const support = monarchistSupport(state, cc);
  const years = currentYear(state) - (state.world?.republics?.[cc]?.year ?? currentYear(state));
  const ruled = CROWNS[cc]?.executive ? 1 : 0.4;
  return clamp((0.05 + support / 120 + Math.min(10, h?.campaigns ?? 0) * 0.015) * ruled * (years <= 10 ? 1 : 0.6), 0.02, 0.6);
}
const ORIGINAL_HOUSES = ['DE', 'FR', 'IT', 'AT', 'RU', 'BR', 'RO'];

export const houseOf = (state) => (state.house && !state.house.renounced ? state.house : null);
/** Support for a monarchy: for a restoration where there's none, for keeping it where there is. */
export const CROWN_SUPPORT = { GB: 62, CA: 50, AU: 52, NZ: 55, JP: 80, SE: 72, NL: 70, ES: 55, NO: 75, DK: 80, BE: 55 };
export const monarchistSupport = (state, cc) => (state.world?.monarchists?.[cc] ?? (crownOf(state, cc) ? CROWN_SUPPORT[cc] ?? 55 : FORMER_HOUSES[cc]?.support ?? (state.world?.republics?.[cc] && CROWNS[cc] ? 18 : 0)));

/** Are you the head of government (or state) of a country? */
export function leads(state, cc) {
  const o = state.politics?.office;
  const def = o && OFFICES[o.id];
  if (!def || (def.country ?? 'US') !== cc) return false;
  return Boolean(def.headOfState || (def.leader && (def.level ?? 0) >= 5) || /_pm$|president$/.test(o.id));
}

/** The courtesy style of a member of the house: "Prince", "Archduchess", "Grand Duke". */
export function houseStyle(state) {
  const h = houseOf(state);
  if (!h) return null;
  return FORMER_HOUSES[h.cc]?.style?.[g(state)] ?? CROWNS[h.crownId]?.titles?.royal?.[g(state)] ?? null;
}

/** "Prince Georg von Preußen, Prince of Prussia" for a head; "Archduchess Maria Habsburg-Lothringen" for the rest. */
export function houseStyledName(state) {
  const h = houseOf(state);
  if (!h || state.royal) return null;
  const c = state.character;
  const def = FORMER_HOUSES[h.cc];
  const style = houseStyle(state);
  const base = `${style ? `${style} ` : ''}${c.firstName} ${c.lastName}`;
  return h.rank === 'head' ? `${base}, ${h.headTitle ?? def?.head?.[g(state)] ?? `Head of ${houseTitle(h.name)}`}` : base;
}

/** Born into a former ruling house (the start screen). */
function bornIntoHouse(state, rng) {
  const cc = state.character.countryId;
  const def = FORMER_HOUSES[cc];
  if (!def) return;
  const place = state.flags.houseStart;
  const parents = (state.people?.list ?? []).filter((p) => p.relation === 'father' || p.relation === 'mother');
  const holder = parents.find((p) => p.relation === 'father') ?? parents[0];
  state.house = { cc, name: def.name, surname: def.surname, rank: place === 'cadet' ? 'cadet' : 'heir', holderId: place === 'cadet' ? null : holder?.id ?? null, conferred: 0, campaigns: 0 };
  state.character.lastName = def.surname;
  for (const p of state.people?.list ?? []) if (['father', 'mother', 'sibling'].includes(p.relation)) p.lastName = def.surname;
  if (holder) {
    holder.title = def.style[holder.gender === 'female' ? 1 : 0];
    if (place !== 'cadet') holder.titles = [def.head[holder.gender === 'female' ? 1 : 0]];
  }
  const other = parents.find((p) => p !== holder);
  if (other?.gender === 'female') other.title = def.style[1];
  for (const s of (state.people?.list ?? []).filter((p) => p.relation === 'sibling')) s.title = def.style[s.gender === 'female' ? 1 : 0];
  state.character.style = { ...(state.character.style ?? {}), prefix: def.style[g(state)] };
  if (state.people) state.people.wealth = rng.chance(0.6) ? 'upper' : 'middle';
}

/* ------------------------------------------------------------------ */
/* Referendums                                                         */
/* ------------------------------------------------------------------ */

/** The throne comes back. The head of the house reigns — you, if it's yours. */
export function restore(ctx, cc) {
  const { state, rng } = ctx;
  // A throne that fell in this life (not one of history's former houses) comes back under its own house.
  const def = houseDefOf(state, cc);
  state.world.restored ??= {};
  state.world.restored[cc] = { year: currentYear(state), house: def.name };
  if (state.world.republics?.[cc]) delete state.world.republics[cc];
  if (state.world.juntas?.[cc]?.revolution) { delete state.world.juntas[cc]; setRegimeOverrides(state.world.juntas); }
  delete state.world.crowns?.[cc];
  const c = ensureCrown(state, cc);
  c.house = def.name;
  c.since = currentYear(state);
  c.crowned = false;
  const h = houseOf(state);
  const age = state.character.age;
  if (h && h.cc === cc) {
    const level = h.rank === 'head' ? 'heir' : h.rank === 'heir' ? 'heir' : 'grandchild';
    state.royal = { crownId: cc, level, working: true, reigning: h.rank === 'head', line: h.rank === 'head' ? 0 : h.rank === 'heir' ? 1 : rng.int(3, 9), popularity: 60, patronages: [], since: age };
    if (h.rank === 'head') {
      c.monarch = { name: state.character.firstName, gender: state.character.gender, age, number: 1, you: true };
      c.heir = { name: 'your eldest child', gender: 'male', age: Math.max(0, age - 28), relation: 'child' };
      state.royal.regnal = 1;
      state.character.style = { ...(state.character.style ?? {}), prefix: CROWNS[cc].titles.monarch[g(state)] };
    } else {
      const holder = state.people?.list.find((p) => p.id === h.holderId && p.alive !== false);
      if (holder) c.monarch = { name: holder.firstName, gender: holder.gender, age: Math.max(40, age + 28), number: 1 };
      if (h.rank === 'heir') c.heir = { name: state.character.firstName, gender: state.character.gender, age, relation: 'you', you: true };
      if (holder) holder.royal = 'monarch';
      state.character.style = { ...(state.character.style ?? {}), prefix: CROWNS[cc].titles.royal[g(state)] };
    }
    h.restored = true;
    // The first question of a restored reign: what kind of monarchy?
    if (h.rank === 'head') {
      ctx.prompt({
        type: 'houses.constitution', icon: '📜', title: 'The New Constitution',
        text: 'Parliament is drafting the restored kingdom\'s constitution. What powers will the throne keep?',
        options: [
          { id: 'constitutional', label: '🏛️ A constitutional monarchy', hint: 'Reign, not rule: the safest crown' },
          { id: 'executive', label: '⚖️ Real powers: appoint the government, veto laws', hint: 'Popular with your old supporters, dangerous with everyone else', tone: 'danger' },
        ],
        data: { cc },
      });
    }
    ctx.log(h.rank === 'head'
      ? `The monarchy is restored. ${def.fell} is undone: you are proclaimed ${monarchName(state, cc)}, and move into ${CROWNS[cc].palace}.`
      : `The monarchy is restored: your family reigns again, and you are a ${CROWNS[cc].titles.royal[g(state)].toLowerCase()} of a reigning house${h.rank === 'heir' ? ' — and heir to the throne' : ''}.`, '👑', 'milestone');
    ctx.stat('happiness', 15);
    return;
  }
  ctx.log(`The monarchy is restored: ${houseTitle(def.name)} returns to ${CROWNS[cc].palace}. ${monarchName(state, cc)} is head of state.`, '👑', 'milestone');
}

/** The crown goes: a republic. A reigning family becomes a former ruling house. */
export function abolish(ctx, cc, { period = false } = {}) {
  const { state } = ctx;
  const crownId = crownOf(state, cc);
  state.world.republics ??= {};
  state.world.republics[cc] = { year: currentYear(state) };
  // Where the crown ruled (an absolute or executive monarchy), the republic is a new government
  // altogether: free elections and a president (the same layer a won revolution sets).
  // (History's own dated republics carry their government in the period data instead.)
  if (!period && regimeOf(cc).kind !== 'democracy') {
    state.world.juntas ??= {};
    state.world.juntas[cc] = { since: currentYear(state), civilian: true, revolution: true };
    setRegimeOverrides(state.world.juntas);
    ctx.emit?.('world:regimeChanged', { cc });
  }
  if (state.world.suspendedParliament) delete state.world.suspendedParliament[cc];
  if (state.world.restored?.[cc]) delete state.world.restored[cc];
  const r = state.royal;
  if (r && r.crownId === crownId && (crownId === cc || CROWNS[crownId]?.realms?.[0] === cc)) {
    const c = state.world.crowns?.[crownId];
    const def = CROWNS[crownId];
    const head = r.reigning;
    state.house = { cc, name: c?.house?.replace(/^the /, '') ?? state.character.lastName, surname: state.character.lastName, rank: head ? 'head' : r.line === 1 ? 'heir' : 'cadet', holderId: null, conferred: 0, campaigns: 0, crownId, headTitle: `Head of the House of ${c?.house?.replace(/^the /, '') ?? state.character.lastName}`, deposed: currentYear(state) };
    state.character.formerRoyal = { crownId, level: r.level, year: currentYear(state), age: state.character.age, reigned: head, regnal: head ? monarchName(state, crownId) : null, deposed: true };
    state.royal = null;
    state.character.style = { ...(state.character.style ?? {}), prefix: def.titles.royal[g(state)], peerage: null };
    if (state.character.peerage?.kind === 'royal') delete state.character.peerage;
    (state.world.monarchists ??= {})[cc] = 30;
    ctx.log(REPUBLIC_NOTE, '🏛️', 'info');
    ctx.log(head ? 'The republic is proclaimed. You leave the palace as a private citizen — still, to your supporters, the rightful sovereign: head of a former ruling house.' : 'The republic is proclaimed. Your family is a former ruling house now: a claim, a following, no throne.', '🏛️', 'milestone');
    ctx.stat('happiness', -10);
    return;
  }
  // A crown ended by conquest (Burma 1885, Korea 1910) isn't a republic: the country is annexed.
  const name = COUNTRIES[cc]?.name ?? cc;
  // Only the crowns history ended by conquest: Burma (1885), Madagascar (1897), Korea (1910).
  const ANNEXED = { MM: 1885, MG: 1897, KR: 1910 };
  const annexed = period && Math.abs((ANNEXED[cc] ?? -99) - currentYear(state)) <= 2;
  const by = name.match(/ under ([A-Z]\w*) rule/)?.[1] ?? name.match(/^(British|French|German|Dutch|Portuguese|Italian|Belgian|Spanish|Japanese)\b/)?.[1];
  const land = name.replace(/ under [A-Z]\w* rule/, '').replace(/^(?:British|French|German|Dutch|Portuguese|Italian|Belgian|Spanish|Japanese) /, '');
  ctx.log(annexed ? `The monarchy is abolished: ${land} has been annexed${by ? ` by the ${by}` : ''}, and its ${cc === 'MG' ? 'queen' : cc === 'KR' ? 'emperor' : 'king'} deposed.` : period && /^(?:British|French|German|Dutch|Portuguese|Italian|Belgian|Spanish|Japanese)\b| under [A-Z]\w* rule/.test(name) ? `The monarchy in ${land} has come to an end.` : (/Republic\b/.test(name) ? `The monarchy is abolished: ${name} is proclaimed.` : `The republic is proclaimed: the monarchy in ${name} is abolished.`), '🏛️', 'milestone');
}
/** What the republic's head of state is, for the proclamation. */
export const REPUBLIC_NOTE = 'A President of the Republic replaces the Crown; the governors-general and the Crown\'s posts go with it.';

function referendumPrompt(ctx, cc, kind, called = false) {
  const { state } = ctx;
  if (state.prompts.some((p) => p.type === 'houses.referendum')) return;
  const def = houseDefOf(state, cc);
  ctx.prompt({
    type: 'houses.referendum', icon: '🗳️', title: kind === 'restore' ? 'A Referendum on the Monarchy' : 'A Republic Referendum',
    text: kind === 'restore'
      ? `${called ? 'Your government has called' : 'Monarchists gathered enough signatures for'} a referendum: should ${COUNTRIES[cc]?.name ?? cc} restore the monarchy under ${houseTitle(def.name)}? Polls put support near ${Math.round(monarchistSupport(state, cc))}%.`
      : `${called ? 'Your government has called' : 'The country votes in'} a referendum: should ${COUNTRIES[cc]?.name ?? cc} abolish the monarchy and become a republic?`,
    options: [
      { id: 'campaignYes', label: kind === 'restore' ? '👑 Campaign for the crown' : '🏛️ Campaign for a republic' },
      { id: 'campaignNo', label: kind === 'restore' ? '🏛️ Campaign to keep the republic' : '👑 Campaign for the crown' },
      { id: 'vote', label: '🗳️ Just vote' },
    ],
    data: { cc, kind, called },
  });
}

function resolveVote(ctx, { cc, kind, called }, optionId) {
  const { state, rng } = ctx;
  const push = { campaignYes: 0.03, campaignNo: -0.03 }[optionId] ?? 0;
  const lead = leads(state, cc) && called ? 0.06 : 0;
  const yes = kind === 'restore'
    ? clamp(monarchistSupport(state, cc) / 100 + rng.float(-0.06, 0.1) + push + lead, 0.02, 0.9)
    : clamp(1 - monarchistSupport(state, cc) / 100 - 0.08 + rng.float(-0.08, 0.08) + push + lead - (state.royal?.reigning ? (state.royal.popularity - 50) / 400 : 0), 0.1, 0.85);
  if (optionId !== 'vote') ctx.stat('stress', 3);
  if (kind === 'restore' && optionId === 'campaignNo') ctx.emit('dynastic:republican', { cc });
  if (yes > 0.5) {
    ctx.log(`The referendum passed with ${Math.round(yes * 100)}%.`, '🗳️', 'milestone');
    return kind === 'restore' ? restore(ctx, cc) : abolish(ctx, cc);
  }
  if (kind === 'restore') (state.world.monarchists ??= {})[cc] = Math.max(0, monarchistSupport(state, cc) - 8);
  if (called && leads(state, cc) && state.politics) state.politics.approval = Math.max(0, (state.politics.approval ?? 50) - 8);
  return ctx.log(`The referendum failed: ${Math.round(yes * 100)}% voted yes.`, '🗳️', 'info');
}

/* ------------------------------------------------------------------ */
/* The monarchy question in every crowned country                      */
/* ------------------------------------------------------------------ */

/**
 * Every realm polls on its monarchy. Support follows the monarch's popularity, the royal
 * family's scandals and the times; when it sinks far enough, republicans force a vote.
 */
function pollYear(ctx) {
  const { state, rng } = ctx;
  const w = (state.world.monarchists ??= {});
  const here = state.character.countryId ?? 'US';
  for (const [crownId, def] of Object.entries(CROWNS)) {
    if (def.restorable && !state.world.restored?.[crownId]) continue;
    for (const cc of def.realms ?? [crownId]) {
      if (state.world.republics?.[cc] || crownOf(state, cc) !== crownId) continue;
      const mine = state.royal?.crownId === crownId;
      const pop = mine ? state.royal.popularity ?? 60 : state.world.crowns?.[crownId]?.popularity ?? 60;
      const base = CROWN_SUPPORT[cc] ?? 55;
      const now = monarchistSupport(state, cc);
      // Opinion returns toward the country's settled view; the monarch's standing and the news move it.
      let v = now + (base - now) * 0.15 + (pop - 60) / 15 + rng.float(-2.5, 2.5);
      // A monarch who has prepared the heir leaves the country confident about the next reign.
      if (mine && state.royal.reigning) v += ((state.royal.heirReady ?? 30) - 40) / 120;
      // The long drift: realms far from the monarch's home drift away; the home country holds.
      if (cc !== crownId) v -= 0.4;
      if (rng.chance(0.04)) {
        const d = -rng.int(3, 8);
        v += d;
        if (cc === here) ctx.log(rng.pick(['A royal scandal: leaked letters, a lavish holiday, a cousin\'s business deals.', 'A documentary about the royal finances dominated the news for a week.', 'A royal interview went badly wrong.']) + ` Support for the monarchy fell to ${Math.round(clamp(v, 5, 95))}%.`, '📰', 'warn');
      }
      w[cc] = Math.round(clamp(v, 5, 95) * 10) / 10;
      // Republicans force the question.
      // Republicans force the question (rarely: a vote settles it for a generation).
      const last = state.world.lastMonarchyVote?.[cc] ?? -99;
      if (w[cc] < 38 && currentYear(state) - last >= 20 && rng.chance(0.05) && !state.world.pendingReferendum?.[cc]) {
        (state.world.lastMonarchyVote ??= {})[cc] = currentYear(state);
        if (cc !== crownId) (state.world.pendingReferendum ??= {})[cc] = currentYear(state) + 1;
        else if (cc === here && state.character.age >= 18) referendumPrompt(ctx, cc, 'republic');
        else if (1 - w[cc] / 100 - 0.08 + rng.float(-0.08, 0.08) > 0.5) abolish(ctx, cc);
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */

/** A restored throne with real powers is a target: unpopular, it can fall to a revolution. */
function restoredReignYear(ctx) {
  const { state, rng } = ctx;
  const r = state.royal;
  if (!r?.reigning || !state.world.restored?.[r.crownId]) return;
  if (r.executive && rng.chance(0.03 + Math.max(0, 50 - (r.popularity ?? 60)) / 500)) {
    ctx.log('Mass protests filled the capital for weeks; the army refused to clear the squares. Parliament voted to abolish the monarchy again.', '🔥', 'bad');
    abolish(ctx, r.crownId);
  }
}

function houseYear(ctx) {
  const { state, rng } = ctx;
  const h = houseOf(state);
  if (!h) return;
  const def = FORMER_HOUSES[h.cc];
  const age = state.character.age;
  // The claim passes when the head of the house dies.
  if (h.rank === 'heir' && h.holderId) {
    const holder = state.people?.list.find((p) => p.id === h.holderId);
    if (!holder || holder.alive === false) {
      h.rank = 'head';
      h.holderId = null;
      ctx.log(`Your father's death made you head of ${houseTitle(h.name)}${def ? `: ${def.head[g(state)]}` : ''}. Monarchists call you by a regnal name; the state calls you by your surname.`, '👑', 'milestone');
    }
  }
  // The house's own order, at 18.
  if (age === 18 && def?.order && !state.honors.some((x) => x.id === 'house.order')) {
    addHonor(state, { id: 'house.order', source: 'foreign', order: def.order, from: `${houseTitle(h.name)}`, name: `${state.character.gender === 'female' ? (h.rank === 'cadet' ? 'Dame' : 'Dame Grand Cross') : (h.rank === 'cadet' ? 'Knight' : 'Knight Grand Cross')} of the ${def.order} (dynastic)`, icon: '⚜️', prestige: 6, precedence: 12, citation: 'Conferred by the head of the house on coming of age.' });
  }
  // A family trust, where there's still money.
  if (age >= 18 && state.people?.wealth === 'upper') ctx.earn(ctx.today(h.rank === 'cadet' ? 15000 : 40000), `${houseTitle(h.name).replace(/^the /, '')} family trust`);
  // Austria: the 1919 law still applies to using the title at home.
  if (def?.banned && state.character.countryId === h.cc && age >= 18 && rng.chance(0.03)) {
    ctx.spend(ctx.today(rng.int(100, 1500)), 'Fine under the Nobility Abolition Act', { allowDebt: true });
    ctx.log('Someone reported you for using your title on an invitation. Under the 1919 law, a fine.', '⚖️', 'warn');
  }
}

function monarchistYear(ctx) {
  const { state, rng } = ctx;
  const w = (state.world.monarchists ??= {});
  // The houses added for historical lives drift on their own dice, so today's lives play as before.
  const side = new Random(((state.world?.seed ?? 1) * 92821 + currentYear(state) * 37 + 11) >>> 0);
  const fallen = Object.keys(state.world.republics ?? {}).filter((cc) => fellInLife(state, cc) && !FORMER_HOUSES[cc]);
  for (const cc of [...Object.keys(FORMER_HOUSES), ...fallen]) {
    if (state.world.restored?.[cc] || crownOf(state, cc)) continue;
    const base = baseSupport(state, cc);
    const dice = ORIGINAL_HOUSES.includes(cc) ? rng : side;
    w[cc] = Math.round(clamp((w[cc] ?? base) + (base - (w[cc] ?? base)) * 0.08 + dice.float(-1, 1), 0, 80) * 10) / 10;
  }
  // A government alarmed by the cause can ban the house's men from the country (Italy kept the Savoys out until 2002).
  const h = houseOf(state);
  if (h?.banned && state.character.age >= h.banned) {
    h.banned = null;
    ctx.log(`The exile law was repealed: ${houseTitle(h.name)} may come home.`, '🕊️', 'good');
  } else if (h && h.rank !== 'cadet' && !h.banned && restorable(state, h.cc) && !state.world.restored?.[h.cc] && monarchistSupport(state, h.cc) >= 20 && rng.chance(0.04)) {
    h.banned = state.character.age + 10;
    ctx.log(`Alarmed by the monarchist revival, parliament passed a law banning the head of ${houseTitle(h.name)} and their heirs from ${h.cc} for ten years.`, '🚫', 'bad');
    if (state.character.countryId === h.cc) arrive(ctx, 'CH', { visa: 'resident', reason: 'You went into exile in Switzerland, like many dethroned houses before you.' });
  }
  const cc = state.character.countryId;
  if (restorable(state, cc) && !state.world.restored?.[cc] && !crownOf(state, cc) && monarchistSupport(state, cc) >= RESTORE_THRESHOLD && rng.chance(0.15)) {
    if (state.character.age >= 18) referendumPrompt(ctx, cc, 'restore');
    else resolveVote(ctx, { cc, kind: 'restore', called: false }, 'vote');
  }
}

/* ------------------------------------------------------------------ */
/* Module                                                              */
/* ------------------------------------------------------------------ */

const catholic = (state) => ['catholic', 'tradCatholic'].includes(state.community?.faith?.traditionId);
export const nobleBorn = (state) => Boolean(houseOf(state) || state.royal || state.character.formerRoyal || state.noble || state.character.peerage);

export const HousesModule = {
  id: 'houses',
  order: 33.6,
  init(state, rng) {
    if (state.flags?.houseStart && !state.house && rng) bornIntoHouse(state, rng);
  },
  onAgeUp(engineCtx) {
    // A side stream: the monarchist tide doesn't reshuffle the rest of the life.
    const { state } = engineCtx;
    const rng = new Random(((state.world?.seed ?? 1) * 69069 + currentYear(state) * 257 + 0x40e) >>> 0);
    const ctx = { ...engineCtx, rng };
    if (state.flags?.houseStart && !state.house) bornIntoHouse(state, rng);
    houseYear(ctx);
    restoredReignYear(ctx);
    monarchistYear(ctx);
    pollYear(ctx);
  },
  actions: {
    /** Rally the monarchists: speeches, a newspaper, a march on the anniversary. */
    campaign(ctx) {
      const { state, rng } = ctx;
      const h = houseOf(state);
      if (!h || h.rank === 'cadet' || state.world.restored?.[h.cc] || state.character.age < 18) return ctx.toast('The head of the house (or the heir) leads the cause.', 'warn');
      if (h.banned) return ctx.toast(`The house is banned from ${h.cc} until ${h.banned}.`, 'warn');
      if (yearlyCount(state, 'houses.campaign')) return ctx.toast('Once a year', 'warn');
      if (!ctx.spend(Math.round(25000 * wageScale(ctx.state)), 'Monarchist campaign', { credit: true })) return ctx.toast(`The campaign needs $${Math.round(25000 * wageScale(ctx.state)).toLocaleString()}.`, 'warn');
      bumpYearly(state, 'houses.campaign');
      h.campaigns = (h.campaigns ?? 0) + 1;
      const w = (state.world.monarchists ??= {});
      ctx.stat('stress', 4);
      // Rallies can backfire: a gaffe, a brawl, an embarrassing guest.
      if (rng.chance(0.15)) {
        w[h.cc] = Math.round(clamp(monarchistSupport(state, h.cc) - rng.float(1, 4), 0, 80) * 10) / 10;
        ctx.stat('happiness', -5);
        return ctx.log(rng.pick(['A rally turned into a brawl with counter-protesters; the papers blamed you.', 'A supporter on your platform turned out to have extremist ties. The scandal ran for weeks.', 'Your speech was mocked as out of touch: "a pretender to the twentieth century".']) + ` Support for a restoration fell to ${w[h.cc]}%.`, '📣', 'bad');
      }
      const gain = rng.float(0.5, 3) + Math.max(0, (state.stats.looks - 60) / 40);
      w[h.cc] = Math.round(clamp(monarchistSupport(state, h.cc) + gain, 0, 80) * 10) / 10;
      return ctx.log(`You toured the provinces for the monarchist cause. Support for a restoration: ${w[h.cc]}%.`, '📣', 'good');
    },
    /** Confer the house's dynastic order on a supporter. */
    confer(ctx, personId) {
      const { state } = ctx;
      const h = houseOf(state);
      if (h?.rank !== 'head') return ctx.toast('Only the head of the house confers its orders.', 'warn');
      if (yearlyCount(state, 'houses.confer') >= 2) return ctx.toast('Twice a year', 'warn');
      bumpYearly(state, 'houses.confer');
      h.conferred = (h.conferred ?? 0) + 1;
      const order = FORMER_HOUSES[h.cc]?.order ?? `Order of ${houseTitle(h.name)}`;
      const p = personId ? houseConferOptions(state).find((x) => x.id === personId) : null;
      if (p) {
        p.houseOrder = order;
        p.relationship = Math.min(100, (p.relationship ?? 50) + 8);
        return ctx.log(`You invested ${p.firstName} ${p.lastName} in the ${order}.`, '⚜️', 'good');
      }
      (state.world.monarchists ??= {})[h.cc] = Math.min(80, monarchistSupport(state, h.cc) + 0.5);
      return ctx.log(`You invested a loyal supporter in the ${FORMER_HOUSES[h.cc]?.order ?? `order of ${houseTitle(h.name)}`}. They will hear no word against you.`, '⚜️', 'good');
    },
    /** Take the throne back by force: loyal regiments, the old guard, a night in the capital. */
    reclaim(ctx) {
      const { state, rng } = ctx;
      const h = houseOf(state);
      if (!h || h.rank !== 'head' || !fellInLife(state, h.cc) || state.world.restored?.[h.cc] || state.character.age < 18) return ctx.toast('The head of a house whose throne fell can try to take it back.', 'warn');
      if (h.banned) return ctx.toast(`You are banned from ${h.cc} until ${h.banned}.`, 'warn');
      if (h.reclaimAge != null && state.character.age - h.reclaimAge < 3) return ctx.toast('Your supporters need time to regroup after the last attempt.', 'warn');
      if (!ctx.spend(Math.round(500000 * wageScale(ctx.state)), 'Arms, officers and the cause', { credit: true })) return ctx.toast(`It takes $${Math.round(500000 * wageScale(ctx.state)).toLocaleString()} to buy the loyalty you need.`, 'warn');
      h.reclaimAge = state.character.age;
      ctx.stat('stress', 20);
      const odds = reclaimOdds(state, h.cc);
      if (rng.chance(odds)) {
        ctx.log('Loyal regiments seized the capital before dawn. By noon the provisional government had fled, and crowds waved the old flag outside the palace.', '⚔️', 'milestone');
        return restore(ctx, h.cc);
      }
      const w = (state.world.monarchists ??= {});
      w[h.cc] = Math.round(clamp(monarchistSupport(state, h.cc) - 8, 0, 80) * 10) / 10;
      h.banned = state.character.age + 15;
      ctx.log(`The attempt failed: the army stayed loyal to the republic. Your officers were arrested; you were expelled and banned from the country for fifteen years. Support for the house fell to ${w[h.cc]}%.`, '⛓️', 'bad');
      if (state.character.countryId === h.cc) arrive(ctx, 'CH', { visa: 'resident', reason: 'You fled into exile in Switzerland after the failed attempt.' });
      return undefined;
    },
    /** Give up the claim for yourself and your heirs. */
    renounce(ctx) {
      const { state } = ctx;
      const h = houseOf(state);
      if (!h) return undefined;
      h.renounced = true;
      state.character.style = { ...(state.character.style ?? {}), prefix: null };
      return ctx.log(`You renounced your rights in ${houseTitle(h.name)}, for yourself and your descendants.`, '📜', 'milestone');
    },
    /** Put the monarchy to the people, as head of government. */
    callRestoration(ctx) {
      const { state } = ctx;
      const cc = state.character.countryId;
      if (!restorable(state, cc) || state.world.restored?.[cc] || !leads(state, cc)) return ctx.toast('A head of government in a country with a former ruling house can call it.', 'warn');
      if (yearlyCount(state, 'houses.referendum')) return ctx.toast('One referendum a year', 'warn');
      bumpYearly(state, 'houses.referendum');
      return referendumPrompt(ctx, cc, 'restore', true);
    },
    callRepublic(ctx) {
      const { state } = ctx;
      const cc = state.character.countryId;
      if (!crownOf(state, cc) || !leads(state, cc)) return ctx.toast('A head of government in a monarchy can call it.', 'warn');
      if (yearlyCount(state, 'houses.referendum')) return ctx.toast('One referendum a year', 'warn');
      bumpYearly(state, 'houses.referendum');
      return referendumPrompt(ctx, cc, 'republic', true);
    },
    /** The Sacred Military Constantinian Order of St George: Catholic and (for the Justice grade) noble. */
    constantinian(ctx) {
      const { state, rng } = ctx;
      if (!catholic(state)) return ctx.toast('Catholics only', 'warn');
      if (state.honors.some((x) => x.id === 'house.constantinian')) return ctx.toast('Already a member', 'warn');
      if (state.character.age < 21 || yearlyCount(state, 'houses.constantinian')) return ctx.toast('From 21; one application a year', 'warn');
      bumpYearly(state, 'houses.constantinian');
      if (!ctx.spend(Math.round(2500 * wageScale(ctx.state)), 'Constantinian Order passage fee', { credit: true })) return ctx.toast(`The passage fee is $${Math.round(2500 * wageScale(ctx.state)).toLocaleString()}.`, 'warn');
      const noble = nobleBorn(state);
      if (!rng.chance(noble ? 0.8 : 0.3)) return ctx.log('The Order\'s delegation did not admit you this year.', '⚜️', 'bad');
      const name = `${noble ? (state.character.gender === 'female' ? 'Dame of Justice' : 'Knight of Justice') : (state.character.gender === 'female' ? 'Dame of Merit' : 'Knight of Merit')} of the Sacred Military Constantinian Order of St George`;
      addHonor(state, { id: 'house.constantinian', source: 'foreign', order: 'Sacred Military Constantinian Order of Saint George', from: 'the Royal House of Bourbon-Two Sicilies', name, icon: '⚜️', prestige: noble ? 8 : 5, precedence: 11, citation: noble ? 'Admitted in the noble class, on proofs of nobility.' : 'Admitted for merit.' });
      return ctx.log(`You were invested as a ${name}.`, '⚜️', 'honor');
    },
  },
  resolvers: {
    constitution(ctx, data, optionId) {
      const { state } = ctx;
      const r = state.royal;
      if (!r) return undefined;
      if (optionId === 'executive') {
        r.executive = true;
        r.popularity = Math.max(0, (r.popularity ?? 60) - 15);
        return ctx.log('The constitution gave the throne real powers: you appoint the prime minister and can veto laws. The republicans are already organising.', '⚖️', 'warn');
      }
      r.popularity = Math.min(100, (r.popularity ?? 60) + 8);
      return ctx.log('The constitution made you a constitutional monarch: a symbol above politics, like the crowns of Spain and Sweden.', '🏛️', 'good');
    },
    referendum(ctx, data, optionId) {
      return resolveVote(ctx, data, optionId);
    },
  },
};

/** Family and friends the head of a house can invest in its order. */
export const houseConferOptions = (state) => living(state).filter((p) => !p.houseOrder && ['spouse', 'child', 'sibling', 'friend', 'bestFriend', 'mother', 'father', 'mentor'].includes(p.relation)).slice(0, 10);

/** Living members of the family who carry the house's style. */
export const houseFamily = (state) => living(state).filter((p) => ['father', 'mother', 'sibling', 'child'].includes(p.relation) && p.title);
