/**
 * The other ways out of a marriage, and what a divorce cost you socially, by country and year.
 * (The divorce itself, its money, custody and alimony: PeopleEngine.divorce; the statute dates:
 * politics/StatuteBook.js DIVORCE_FROM and NO_FAULT_FROM.)
 *
 *   Where divorce was banned   a legal separation (live apart, never remarry); an annulment:
 *                 the Philippines' civil annulment (Family Code, 1988), Chile's notorious
 *                 "annulment" on a falsely sworn address (until the 2004 divorce law), a Church
 *                 tribunal's decree, which counted in law in Italy (Concordat, 1929) and Franco's
 *                 Spain but not in Ireland.
 *   Before 1857   in England a divorce took a private Act of Parliament: a few hundred ever, all
 *                 but four of them to husbands.
 *   Fault states  Americans before no-fault went to Reno for six weeks (Nevada's residency, from
 *                 1931) or, in the 1960s, flew to Ciudad Juárez for a one-day Mexican decree.
 *   Wives         in England 1857–1923 a wife had to prove adultery and more (cruelty, desertion).
 *   Religious     the get: a Jewish divorce the husband must give; a wife whose husband refuses is
 *                 an agunah, "chained" (in Israel, where only rabbinical courts divorce Jews, since
 *                 1995 the court can jail him). Talaq: a Muslim husband's repudiation; India's
 *                 instant triple talaq, struck down in 2017 and made a crime in 2019. Khula: a
 *                 wife's divorce by returning her dower (Pakistan's courts from 1967, Egypt's 2000 law).
 *   Stigma        the court reports in the papers, the Royal Enclosure at Ascot (closed to the
 *                 divorced until 1955), the divorcée talked about, Communion refused to the
 *                 remarried, the "broken home", Japan's batsu ichi.
 *
 * state.divorceWays = { seen: {} }; spouse.separated; ex.get = 'given' | 'refused'
 */
import { Random } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { TRADITIONS } from '../community/Religions.js';
import { spouseOf, minorChildren, living, clampRel } from './People.js';
import { divorce, DIVORCE_BAR } from './PeopleEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 52183) ^ (state.character.age * 619 + 0x2b9)) >>> 0);
const local = (state, n) => Math.round(n * priceLevel(state));
const slice = (state) => (state.divorceWays ??= { seen: {} });
const faithGroup = (state) => TRADITIONS[state.community?.faith?.traditionId]?.group ?? null;
const catholic = (state) => ['catholic', 'tradCatholic'].includes(state.community?.faith?.traditionId);
const WEST = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ', 'FR', 'DE', 'NL', 'BE', 'IT', 'ES', 'PT', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI'];

/**
 * Where Muslim personal law governs a Muslim's divorce: [from, to). Tunisia's Code of Personal
 * Status (1956) and Turkey's civil code (1926) put divorce in the courts. Approximation: Iran's and
 * Morocco's later court registration rules are left out; the Philippines from its 1977 Code of
 * Muslim Personal Laws.
 */
const MUSLIM_LAW = {
  IN: [1937, 9999], PK: [1947, 9999], BD: [1971, 9999], EG: [0, 9999], SA: [0, 9999], IR: [0, 9999], ID: [0, 9999], MY: [0, 9999], AE: [0, 9999],
  JO: [0, 9999], MA: [0, 9999], IQ: [0, 9999], SY: [0, 9999], KW: [0, 9999], QA: [0, 9999], NG: [0, 9999], SD: [0, 9999], AF: [0, 9999], DZ: [0, 9999],
  LY: [0, 9999], PH: [1977, 9999], TN: [0, 1956], TR: [0, 1926],
};
export function muslimLawHere(state) {
  const r = MUSLIM_LAW[cc(state)];
  const y = yearNow(state);
  return faithGroup(state) === 'Muslim' && Boolean(r) && y >= r[0] && y < r[1];
}

/** What is open to you now, for the view: { annul, separate, parliament, reno, mexico, talaq, triple, khula } (each a hint or false). */
export function waysOut(state) {
  const s = spouseOf(state);
  if (!s || !state.era) return {};
  const y = yearNow(state);
  const c = cc(state);
  const barred = DIVORCE_BAR.fn?.(state);
  const out = {};
  if (barred && !s.separated) out.separate = 'Live apart by court decree; neither may remarry';
  if (barred && c === 'GB' && y < 1857) out.parliament = `A private Act: ≈$${local(state, 120000).toLocaleString()}`;
  else if (barred) out.annul = annulment(state).hint;
  if (c === 'US' && y >= 1931 && y < 1970) out.reno = `Six weeks in Nevada · ≈$${local(state, 8000).toLocaleString()}`;
  if (c === 'US' && y >= 1960 && y < 1971) out.mexico = `A day in Ciudad Juárez · ≈$${local(state, 3000).toLocaleString()}`;
  if (muslimLawHere(state)) {
    if (state.character.gender === 'male') {
      out.talaq = c === 'PK' || c === 'BD' ? 'Notice to the union council; final after 90 days' : 'Pronounced once, final after the waiting period (iddat)';
      if (c === 'IN' && y < 2017) out.triple = 'Instant and final';
    } else out.khula = (c === 'PK' && y >= 1967) || (c === 'EG' && y >= 2000) ? 'From a court: give back your dower' : 'Only if your husband agrees';
  }
  return out;
}

function annulment(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'PH' && y >= 1988) return { odds: 0.6, cost: 10000, civil: true, hint: 'A civil annulment for "psychological incapacity": two years and lawyers', how: 'The court declared the marriage void for psychological incapacity' };
  if (c === 'CL') return { odds: 0.85, cost: 3000, civil: true, collusion: true, hint: 'Swear the registrar had the wrong address (both of you must agree)', how: 'Two witnesses swore you had lived elsewhere when you married, so the registrar had no jurisdiction. Everyone knew it was a fiction; the court granted it anyway' };
  const civil = (c === 'IT' && y >= 1929) || (c === 'ES' && y >= 1939);
  return { odds: 0.3, cost: 5000, civil, church: true, hint: civil ? 'A Church tribunal: its decree counts in law here' : 'A Church tribunal: it frees you in the Church\'s eyes only', how: 'The diocesan tribunal found the marriage null from the start' };
}

/** The shame of a divorce, by its day. [id, when(state, y, c), text] */
const STIGMA = [
  ['press', (s, y, c) => (c === 'GB' && y < 1926) || (c === 'US' && y < 1930), 'The court reports printed every detail of your divorce, under your name. Strangers know what was said in court.'],
  ['ascot', (s, y, c) => c === 'GB' && y < 1955 && s.people?.wealth === 'upper', 'A letter from the Ascot Office: as a divorced person you will not be admitted to the Royal Enclosure.'],
  ['divorcee', (s, y, c) => s.character.gender === 'female' && y >= 1900 && y < 1970 && WEST.includes(c), 'The wives on your street stopped asking you round. A divorcée, they say, is "fast", and after their husbands.'],
  ['india', (s, y, c) => ['IN', 'PK', 'BD'].includes(c) && y < 2005, 'In your parents\' circle a divorce is a disgrace the whole family carries. Your mother no longer goes to weddings.'],
  ['batsu', (s, y, c) => c === 'JP' && y >= 1992, 'Friends joke that you are batsu ichi now: one cross on the family register. It stings less than it would have.'],
  ['brokenHome', (s, y, c) => y >= 1950 && y < 1976 && WEST.includes(c) && minorChildren(s).length > 0, 'Your child\'s teacher wrote on the report that they come "from a broken home".'],
];

export function divorceWaysTick(ctx) {
  const { state } = ctx;
  const p = state.people;
  if (!p || !state.character.alive || !state.era) return;
  const rng = sideRng(state);
  const w = slice(state);
  const y = yearNow(state);
  const c = cc(state);
  // A Jewish divorce needs a get.
  if (['Jewish'].includes(faithGroup(state)) && !state.prompts.some((x) => x.type.startsWith('divorceWays.'))) {
    const ex = living(state).find((x) => x.relation === 'ex' && !x.get && x.endedAge != null && state.character.age - x.endedAge <= 1);
    if (ex) {
      const israel = c === 'IL' && y >= 1953;
      if (state.character.gender === 'male') {
        ctx.prompt({ type: 'divorceWays.get', icon: '📜', title: 'The Get', text: `${israel ? 'In Israel only the rabbinical court can divorce Jews. ' : ''}Until you give ${ex.firstName} a get before a beth din, she cannot remarry under Jewish law.`, data: { exId: ex.id }, options: [
          { id: 'give', label: '📜 Give the get' },
          { id: 'withhold', label: '✋ Withhold it as leverage', tone: 'danger' },
        ] });
      } else if (rng.chance((ex.relationship ?? 30) < 30 ? 0.3 : 0.06)) {
        ctx.prompt({ type: 'divorceWays.agunah', icon: '⛓️', title: 'He Will Not Give the Get', text: `${ex.firstName} refuses you a get. Without it you are an agunah, a "chained" wife: ${israel ? 'in Israel you cannot remarry at all' : 'no rabbi will marry you again'}, and any later children would carry the stigma.`, data: { exId: ex.id }, options: [
          { id: 'pay', label: '💵 Pay him what he asks', hint: `≈$${local(state, 20000).toLocaleString()}` },
          { id: 'court', label: israel && y >= 1995 ? '⚖️ Ask the rabbinical court for sanctions' : '📣 Ask the community and the rabbis to press him' },
          { id: 'wait', label: '⏳ Wait' },
        ] });
      } else ex.get = 'given';
    }
  }
  // Communion refused to the divorced and remarried (until Amoris laetitia, 2016, left it to pastors).
  if (catholic(state) && (p.divorces ?? 0) > 0 && spouseOf(state) && y < 2016 && !w.seen.communion) {
    w.seen.communion = true;
    ctx.log('The priest told you quietly: divorced and married again, you may not receive Communion.', '⛪', 'warn');
  }
  if (!(p.divorces > 0) || spouseOf(state) || !rng.chance(0.3)) return;
  const hit = STIGMA.find(([id, when]) => !w.seen[id] && when(state, y, c));
  if (hit) { w.seen[hit[0]] = true; ctx.stat('happiness', -2); ctx.log(hit[2], '🗞️', 'warn'); }
}

export const DivorceWaysActions = {
  /** A decree of judicial separation where there is no divorce. */
  separate(ctx) {
    const { state } = ctx;
    const s = spouseOf(state);
    if (!waysOut(state).separate) return ctx.toast('Not open to you', 'warn');
    ctx.spend(local(state, 4000), 'Legal separation', { allowDebt: true });
    s.separated = true;
    s.relationship = clampRel((s.relationship ?? 40) - 5);
    ctx.stat('stress', -8);
    ctx.log(`A decree of separation: you and ${s.firstName} live apart now. You are still married, and neither of you may marry again.`, '🏠', 'info');
  },
  annul(ctx) {
    const { state, rng } = ctx;
    const s = spouseOf(state);
    if (!waysOut(state).annul) return ctx.toast('Not open to you', 'warn');
    if (yearlyCount(state, 'divorceWays.try')) return ctx.toast('One petition a year', 'warn');
    bumpYearly(state, 'divorceWays.try');
    const a = annulment(state);
    ctx.spend(local(state, a.cost), a.church ? 'Church tribunal' : 'Annulment petition', { allowDebt: true });
    const odds = a.collusion && (s.relationship ?? 30) < 20 ? 0.3 : a.odds;
    if (!rng.chance(odds)) return ctx.log(a.collusion ? `${s.firstName} would not go along with it, and the petition failed.` : 'The petition was refused: the marriage stands.', '⚖️', 'bad');
    if (!a.civil) {
      s.separated = true;
      return ctx.log(`${a.how}. In the Church's eyes you were never married; in law you still are.`, '⛪', 'info');
    }
    ctx.log(`${a.how}.`, '⚖️', 'info');
    divorce(ctx, s, { kind: 'annulment', easy: true });
  },
  /** Before 1857: a private Act of Parliament. */
  parliament(ctx) {
    const { state, rng } = ctx;
    const s = spouseOf(state);
    if (!waysOut(state).parliament) return ctx.toast('Not open to you', 'warn');
    const cost = local(state, 120000);
    if (!ctx.spend(cost, 'A private divorce Act')) return ctx.toast(`About $${cost.toLocaleString()}: lawyers, a suit for criminal conversation, and the Act itself`, 'warn');
    const odds = state.character.gender === 'female' ? 0.05 : state.people.fault?.who === 'them' ? 0.75 : 0.35;
    if (!rng.chance(odds)) return ctx.log(state.character.gender === 'female' ? 'The Lords would not pass it. In a century and a half only four wives were ever granted a divorce Act.' : 'The bill failed in the Lords: the evidence of adultery was not thought strong enough.', '🏛️', 'bad');
    ctx.log('The Lords and the Commons passed your divorce Act, and it received the Royal Assent. The whole of society read the evidence.', '🏛️', 'info');
    divorce(ctx, s, { kind: 'act', easy: true });
  },
  /** A migratory divorce: 'reno' or 'mexico'. */
  migrate(ctx, where = 'reno') {
    const { state } = ctx;
    const s = spouseOf(state);
    const ways = waysOut(state);
    if (!ways[where]) return ctx.toast('Not open to you', 'warn');
    const cost = local(state, where === 'reno' ? 8000 : 3000);
    if (!ctx.spend(cost, where === 'reno' ? 'Six weeks in Reno' : 'A Mexican divorce')) return ctx.toast(`About $${cost.toLocaleString()}`, 'warn');
    ctx.log(where === 'reno' ? 'Six weeks at a dude ranch outside Reno to establish residence, a morning in the Washoe County courthouse on grounds of "mental cruelty", and it was done.' : 'A flight to El Paso, a taxi over the bridge to Ciudad Juárez, a signature before a Mexican judge, and home by dinner.', where === 'reno' ? '🎰' : '✈️', 'info');
    divorce(ctx, s, { easy: true });
  },
  /** A husband's talaq: 'single' or (India before 2017) 'triple'. */
  talaq(ctx, how = 'single') {
    const { state } = ctx;
    const s = spouseOf(state);
    const ways = waysOut(state);
    if (!ways.talaq || (how === 'triple' && !ways.triple)) return ctx.toast(cc(state) === 'IN' && yearNow(state) >= 2017 ? `Instant triple talaq is void${yearNow(state) >= 2019 ? ', and a crime punishable by three years in prison' : ' (Supreme Court, 2017)'}` : 'Not open to you', 'warn');
    ctx.log(how === 'triple' ? `"Talaq, talaq, talaq." Three words, and your marriage to ${s.firstName} was over that instant. She is owed her mahr and maintenance through the iddat, and no more.` : `You pronounced talaq once, before witnesses${['PK', 'BD'].includes(cc(state)) ? ', and sent written notice to the union council chairman; after ninety days of failed arbitration it was final' : ', and waited out the iddat'}.`, '📜', 'info');
    // Approximation: the wife takes her dower and the iddat's maintenance, not half the property
    // (India's courts widened "fair provision" from 2001).
    divorce(ctx, s, { kind: 'talaq', easy: true, share: cc(state) === 'IN' && yearNow(state) >= 2001 ? 0.2 : 0.1 });
  },
  /** A wife's khula. */
  khula(ctx) {
    const { state, rng } = ctx;
    const s = spouseOf(state);
    const hint = waysOut(state).khula;
    if (!hint) return ctx.toast('Not open to you', 'warn');
    if (yearlyCount(state, 'divorceWays.try')) return ctx.toast('Once a year', 'warn');
    bumpYearly(state, 'divorceWays.try');
    const court = hint.startsWith('From a court');
    if (!court && !rng.chance((s.relationship ?? 30) < 25 ? 0.25 : 0.5)) return ctx.log(`${s.firstName} refused to agree to a khula. You remain his wife.`, '⛓️', 'bad');
    ctx.spend(local(state, 5000), 'Dower returned', { allowDebt: true });
    divorce(ctx, s, { kind: 'khula', easy: true, share: 0 });
  },
};

export const DivorceWaysResolvers = {
  get(ctx, data, optionId) {
    const { state } = ctx;
    const ex = living(state).find((x) => x.id === data.exId);
    if (!ex) return;
    if (optionId === 'give') { ex.get = 'given'; ex.relationship = clampRel((ex.relationship ?? 30) + 8); return ctx.log(`Before three rabbis you dropped the get into ${ex.firstName}'s hands. She is free.`, '📜', 'info'); }
    ex.get = 'refused';
    ex.relationship = clampRel((ex.relationship ?? 30) - 25);
    ctx.stat('stress', 6);
    ctx.log(cc(state) === 'IL' && yearNow(state) >= 1995 ? 'You withheld the get. The rabbinical court suspended your driving licence and passport, and warned of prison.' : 'You withheld the get. The rabbi will not seat you, and people at shul turn away.', '✋', 'bad');
  },
  agunah(ctx, data, optionId) {
    const { state, rng } = ctx;
    const ex = living(state).find((x) => x.id === data.exId);
    if (!ex) return;
    if (optionId === 'pay') { ctx.spend(local(state, 20000), 'The price of a get', { allowDebt: true }); ex.get = 'given'; return ctx.log(`You paid ${ex.firstName} for your freedom. He gave the get.`, '📜', 'warn'); }
    if (optionId === 'court' && rng.chance(0.55)) { ex.get = 'given'; return ctx.log('The pressure worked: after months of it, he gave the get.', '📜', 'good'); }
    ex.get = 'refused';
    ctx.stat('happiness', -8);
    ctx.log('No get. You are chained to a man you are no longer married to.', '⛓️', 'bad');
  },
};

export const DivorceWaysModule = {
  id: 'divorceWays',
  order: 9.76,
  /** In England 1857–1923 a wife needed adultery and more (approximation: proven adultery stands in for both). */
  guard(state, actionId) {
    if (actionId !== 'people.fileForDivorce' || !state.era || cc(state) !== 'GB' || state.character.gender !== 'female') return null;
    const y = yearNow(state);
    if (y < 1857 || y >= 1923 || state.people?.fault?.who === 'them') return null;
    return 'Until 1923 a wife must prove her husband\'s adultery, and cruelty or desertion besides';
  },
  onAgeUp: divorceWaysTick,
  actions: DivorceWaysActions,
  resolvers: DivorceWaysResolvers,
};
