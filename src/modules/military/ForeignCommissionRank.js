/**
 * A contract commission in another country's forces, as a rank: that country's own rank word
 * (Gaashaanle Sare in the Somali National Army, Aqid in the Gulf, Colonel in Francophone and
 * Commonwealth armies, Coronel in Mozambique), its insignia, and the line it leaves in the
 * service record ("Gaashaanle Sare (Colonel), Somali National Army, 2009–2012 (contract)").
 *
 * Kept apart from ForeignCommission.js (the yearly logic) so the uniform and insignia views can
 * read it without pulling in migration, honours and the world.
 *
 * state.foreignCommission = { cc, grade, code, title, service, branch, fromAge, fromYear, until, source, consent, pay, paySource, ... }
 * state.military.foreignCommissions = [{ cc, code, title, service, fromYear, toYear, fromAge, toAge, source, honorary }]
 */
import { rankOf, rankTitles, branchOf } from './MilitaryEngine.js';
import { COUNTRIES } from '../world/Countries.js';
import { yearNow } from '../world/Eras.js';

const OFFICER_EN = ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'];

/**
 * The rank of a contract officer in `cc`'s army at a NATO-style officer grade (5 colonel, 6 to 8
 * the one- to three-star generals): { grade, code, title, service, branch }.
 */
export function commissionRank(cc, grade, branch = 'army') {
  const base = { nation: cc, branch, track: 'officer', grade };
  try {
    const titles = rankTitles(base) ?? [];
    // Soviet-pattern tables start at junior lieutenant and have no brigadier: one place up (Georgia's colonel is its seventh rank).
    if (/^junior lieutenant/i.test(titles[0] ?? '')) base.grade = Math.min(titles.length - 1, grade + 1);
    const r = rankOf(base);
    return { grade: base.grade, code: r.code, title: r.title, service: branchOf(base)?.name ?? `${COUNTRIES[cc]?.name ?? cc} Army`, branch };
  } catch {
    // No rank table for that force: the English rank, with the service's name.
    return { grade, code: `OF-${grade + 1}`, title: OFFICER_EN[grade] ?? 'Colonel', service: `${COUNTRIES[cc]?.demonym ?? COUNTRIES[cc]?.name ?? cc} Army`, branch };
  }
}

export const foreignCommission = (state) => state?.foreignCommission ?? null;

/** The commission as a service record, for the uniform: you wear that army's uniform and rank while you serve. */
export function commissionRecord(state) {
  const fc = foreignCommission(state);
  if (!fc) return null;
  return { nation: fc.cc, branch: fc.branch ?? 'army', track: 'officer', grade: fc.grade, rankCode: fc.code, rankTitle: fc.title, specialty: 'infantry', component: 'active', foreignCommission: true };
}

const span = (from, to) => (to == null ? `${from}–` : from === to ? `${from}` : `${from}–${to}`);
/** "Colonel, Somali National Army, 2009–2012 (contract)": every foreign commission, past and present. */
export function commissionLines(state) {
  const past = state?.military?.foreignCommissions ?? [];
  const fc = foreignCommission(state);
  // Still serving, or died in the post (the obituary): to this year.
  const all = [...past, ...(fc ? [{ ...fc, toYear: state.character?.alive === false ? yearNow(state) : null }] : [])];
  return all.map((c) => `${c.title}, ${c.service}, ${span(c.fromYear, c.toYear)} (contract${c.honorary ? '; rank held as honorary' : ''})`);
}
