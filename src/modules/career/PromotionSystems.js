/**
 * How people were promoted, country by country, where it wasn't simply merit and a vacancy.
 *
 *   Japan     nenkō joretsu: the seniority ladder of the big firms and the ministries (1955–2000s).
 *             You rise with your entry cohort; a mid-career hire starts behind it; at fifty-five
 *             the ones who didn't make director get the "window seat" (madogiwa-zoku).
 *   Germany   the Meisterbrief: to run a workshop or train apprentices in a skilled trade you need
 *             a master craftsman's certificate (the Handwerksordnung, 1935/1953; eased in 2004).
 *   The bloc  the nomenklatura: posts above a certain level are on the Party's list, filled by
 *             its personnel department, not by the firm.
 *   France    the grandes écoles and the grands corps: the top of the state and the big firms
 *             goes to énarques and polytechniciens.
 * (Caste reservations in India are world/Standing.js; quotas and ceilings by descent too.)
 */
import { PROMO_FACTORS, addLevelGate } from './CareerEngine.js';
import { yearNow } from '../world/Eras.js';
import { partyHere } from '../politics/CommunistParty.js';
import { UNIVERSITIES } from '../education/Universities.js';

const cc = (state) => state.character.countryId ?? 'US';
const big = (job) => ['large', 'enterprise', 'mega'].includes(job?.employer?.size) || job?.sector !== 'private';

/** Japan: years with the firm, against the years your cohort has. */
export function nenkoFactor(state, job, target) {
  const y = yearNow(state);
  if (cc(state) !== 'JP' || y < 1955 || y >= 2010 || !big(job) || !target?.grade) return 1;
  const years = job.yearsAtEmployer ?? 0;
  const expected = Math.max(0, (target.grade - 2) * 3);
  // The window seat: past 55, a manager who didn't make director stays where he is.
  if (state.character.age >= 55 && target.grade >= 7) return 0.3;
  if (!expected) return 1;
  return Math.max(0.35, Math.min(1.5, years / expected));
}

/** Germany: the skilled trades' master rungs need a Meisterbrief. */
const TRADES = ['trades', 'plumbing', 'hvac', 'welding', 'carpentry', 'automotive', 'blacksmith', 'baking', 'tailoring', 'shoemaking', 'cosmetology'];
const MASTER_RUNG = /master|meister|proprietor|owner/i;
export function meisterGate(state, level) {
  const y = yearNow(state);
  if (cc(state) !== 'DE' || y < 1935 || y >= 2004 || !MASTER_RUNG.test(level?.title ?? '')) return [];
  const job = state.career?.job;
  if (!job || !TRADES.includes(job.professionId)) return [];
  const held = Object.keys(state.credentials?.held ?? {}).some((id) => /indentures|master|meister/i.test(id));
  return held ? [] : ['A Meisterbrief (the master craftsman\'s examination)'];
}

/** The nomenklatura: the Party's list decides the top posts. */
export function nomenklaturaGate(state, level) {
  if (!partyHere(state) || (level?.grade ?? 0) < 6 || !['mgmt', 'exec'].includes(level?.track) && !(level?.abilities ?? []).includes('budget')) return [];
  return state.cpc?.status === 'member' ? [] : ['Party membership (the post is on the nomenklatura)'];
}

/** France: énarques and polytechniciens at the top of the state and the big firms. */
let GRANDES = null;
const grandes = () => (GRANDES ??= new Set(Object.values(UNIVERSITIES).filter((u) => u.country === 'FR' && u.type === 'elite').map((u) => u.id)));
export function grandesEcolesFactor(state, job, target) {
  if (cc(state) !== 'FR' || yearNow(state) < 1945 || (target?.grade ?? 0) < 8 || !big(job)) return 1;
  const elite = (state.education?.degrees ?? []).some((d) => grandes().has(d.universityId));
  return elite ? 1.3 : 0.45;
}

PROMO_FACTORS.push(nenkoFactor, grandesEcolesFactor);
addLevelGate((state, level) => [...meisterGate(state, level), ...nomenklaturaGate(state, level)]);

export const PromotionSystemsModule = { id: 'promotionSystems', order: 9.5 };
