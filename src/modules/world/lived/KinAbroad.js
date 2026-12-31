/**
 * A father, brother or son who went abroad to work: the Gulf boom, Germany's guest workers, the
 * Maghreb's road to France. (Signing such a contract yourself is ContractLabour's; family who
 * live abroad, visits and money sent are FamilyAbroad's, which this marks with person.livesIn.)
 *
 *   Turkey      Germany from the recruitment agreement of 30 October 1961 to the stop of November
 *               1973 (after it, only wives and children could follow); the summer drive home through
 *               Yugoslavia in a loaded Ford; the return bonus of 1983–84 (DM 10,500).
 *   Egypt       the Gulf, Libya and Iraq from 1974 (Sadat opened emigration); Iraq's Egyptians sent
 *               home by the 1990 invasion of Kuwait.
 *   Bangladesh  the Gulf from 1976 (the Bureau of Manpower, Employment and Training), Malaysia from
 *               the 1990s; the broker's fee, the kafala.
 *   Indonesia   Saudi Arabia (women as housemaids, from the 1980s) and Malaysia; the 2011 and 2015
 *               moratoriums on sending maids to Saudi Arabia and the Middle East.
 *   Morocco     France, Belgium and the Netherlands from the agreements of 1963–69.
 *   Algeria     France from 1946 (free movement for "French Muslims of Algeria") to the suspension
 *               of September 1973.
 * Remittances are in today's dollars and informal (Approximation: a few months of a local wage).
 *
 * state.livedDays.kin = { id, to, since, kind, until }
 */
import { yearNow } from '../Eras.js';
import { ageOf } from '../../people/People.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** country: [{ kind, to, from, to_, years, who, text, send, home }] */
const ROUTES = {
  TR: [{ kind: 'almanya', to: ['DE'], from: 1961, until: 1973, men: true, years: [8, 30], send: 1500,
    go: (n) => `${n} has signed on with the German Liaison Office in Istanbul: a medical, a number, and the train from Sirkeci to Munich. A "guest worker", for a year or two, he says.`,
    year: (n) => `${n} drove home from Germany for the summer through Yugoslavia, in a Ford with a television tied to the roof and presents for the whole street. "Almancı", the village calls him now.`,
    home: (n) => `${n} has come home from Germany for good, with savings, a pension claim and children who speak Turkish with a German accent.` }],
  EG: [{ kind: 'gulf', to: ['SA', 'KW', 'IQ', 'LY', 'AE'], from: 1974, until: 2026, men: true, years: [3, 12], send: 1200,
    go: (n, to) => `${n} has gone to work in ${to}: a contract through a sponsor, a passport taken "for safekeeping", and the family's hopes.`,
    year: (n) => `${n}'s money from the Gulf came through the bank: a second storey on the family house is going up, and there is a colour television.`,
    home: (n) => `${n} came home from the Gulf with a fridge, a fan and a new seriousness about religion, and bought a taxi.` }],
  BD: [{ kind: 'gulf', to: ['SA', 'AE', 'KW', 'QA', 'OM', 'MY'], from: 1976, until: 2026, men: true, years: [3, 10], send: 900,
    go: (n, to) => `${n} has gone to ${to}: the family sold land to pay the dalal (the broker) and the manpower agency, and he owes the rest.`,
    year: (n) => `${n} sent riyals home through the hundi man, faster than the bank. A tin roof became a brick house.`,
    home: (n) => `${n} is home from the Gulf, thinner, with a cassette player and a bad back. The land the family sold is not bought back.` }],
  ID: [{ kind: 'tki', to: ['SA', 'MY'], from: 1983, until: 2026, years: [2, 8], send: 800,
    go: (n, to) => `${n} has gone to ${to} as a migrant worker (TKI), through an agency that kept her in a training dormitory for months first.`,
    year: (n) => `${n} sent money home from abroad: a motorbike for the family, and school fees.`,
    home: (n) => `${n} has come home for good, and opened a small shop with what she saved.` }],
  MA: [{ kind: 'europe', to: ['FR', 'BE', 'NL'], from: 1963, until: 2026, men: true, years: [10, 30], send: 1200,
    go: (n, to) => `${n} has been recruited for the mines and factories of ${to}: a medical in Casablanca, a work contract, the boat from Tangier.`,
    year: (n) => `${n} came home from Europe for the summer by car across Spain, the boot full of presents.`,
    home: (n) => `${n} has retired home from Europe, to the house he built with every summer's savings.` }],
  DZ: [{ kind: 'france', to: ['FR'], from: 1946, until: 1973, men: true, years: [6, 30], send: 1200,
    go: (n) => `${n} has gone to France for work: the boat to Marseille, then the car factories of Billancourt or the building sites, and a room in a hostel or the shanty town at Nanterre.`,
    year: (n) => `${n}'s money order from France came: the whole family lives on it.`,
    home: (n) => `${n} has come home from France for good.` }],
};

const NAMES = { DE: 'Germany', SA: 'Saudi Arabia', KW: 'Kuwait', IQ: 'Iraq', LY: 'Libya', AE: 'the Emirates', QA: 'Qatar', OM: 'Oman', MY: 'Malaysia', FR: 'France', BE: 'Belgium', NL: 'the Netherlands' };
export const placeName = (id) => NAMES[id] ?? id;

/** One kin's journey a life, at most. Called once a year. */
export function kinTick(ctx, rng) {
  const { state } = ctx;
  const l = (state.livedDays ??= { seen: {} });
  const y = yearNow(state);
  const c = cc(state);
  const list = state.people?.list ?? [];
  if (l.kin) {
    const p = list.find((x) => x.id === l.kin.id);
    if (!p || !p.alive) { l.kin.done = true; return; }
    if (l.kin.done) return;
    const r = ROUTES[c]?.find((x) => x.kind === l.kin.kind);
    if (!r) return;
    const n = p.firstName;
    // Iraq's Egyptians, Kuwait's everyone: home in 1990.
    const sentHome = y === 1990 && ['IQ', 'KW'].includes(l.kin.to);
    const bonus = l.kin.kind === 'almanya' && (y === 1983 || y === 1984) && rng.chance(0.3);
    if (sentHome || bonus || y >= l.kin.until) {
      delete p.livesIn;
      l.kin.done = true;
      if (sentHome) return ctx.log(`${n} has come home from ${placeName(l.kin.to)} with nothing: Iraq invaded Kuwait, and the workers fled across the desert to Jordan, a million of them.`, '🏜️', 'warn');
      if (bonus) return ctx.log(`${n} took the German government's return bonus (DM 10,500 and his pension contributions back) and has come home for good.`, '🧳', 'info');
      return ctx.log(r.home(n), '🧳', 'info');
    }
    if (rng.chance(0.3)) {
      ctx.log(r.year(n), '💌', 'good');
      if (state.character.age >= 16) ctx.earn(Math.round(r.send * (0.5 + rng.next())), `Money from ${n} abroad`, { informal: true });
    }
    return;
  }
  const routes = (ROUTES[c] ?? []).filter((r) => y >= r.from && y <= r.until);
  if (!routes.length || !rng.chance(0.06)) return;
  const r = routes[0];
  // Turkey's guest workers in Germany: no new recruitment after November 1973.
  const who = list.filter((p) => p.alive && !p.livesIn && ['father', 'sibling', 'child', 'spouse', 'uncle'].includes(p.relation)
    && (!r.men || p.gender === 'male') && (r.men || p.gender === 'female') && ageOf(state, p) >= 20 && ageOf(state, p) <= 40);
  if (!who.length) return;
  const p = rng.pick(who);
  const to = rng.pick(r.to);
  p.livesIn = to;
  const stay = r.years[0] + Math.floor(rng.next() * (r.years[1] - r.years[0] + 1));
  l.kin = { id: p.id, to, since: y, kind: r.kind, until: y + stay };
  ctx.log(r.go(p.firstName, placeName(to)), '🧳', 'info');
}

/** For the card. */
export function kinStatus(state) {
  const k = state.livedDays?.kin;
  if (!k || k.done) return null;
  const p = (state.people?.list ?? []).find((x) => x.id === k.id);
  if (!p?.alive) return null;
  return { name: p.firstName, relation: p.relation, to: placeName(k.to), since: k.since };
}
