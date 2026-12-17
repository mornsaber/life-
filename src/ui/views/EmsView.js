/** Life on the ambulance on the Career tab: agency, shift, assignments, calls. */
import { postingTiles, postingNow } from './CareerDepthView.js';
import { linkedShown } from '../../modules/career/Assignments.js';
import { esc, button, card, chip, kv, meter, disclosure } from '../Components.js';
import { eraNote } from '../../modules/publicsafety/ServiceEras.js';
import { safetyNow } from '../../modules/publicsafety/SafetyModel.js';
import { AGENCIES, SHIFTS, ASSIGNMENTS, CE_HOURS, EMS_PROFESSIONS, agencyEligibility, assignmentEligibility, emsPayAdjust, shiftAllowed, emsSector, CONTRACTS, canBid } from '../../modules/ems/EmsLife.js';

export function emsCard(state) {
  const job = state.career.job;
  const e = state.ems;
  if (!EMS_PROFESSIONS.includes(job?.professionId) || !e) return '';
  const sector = emsSector(job);
  const a = AGENCIES[e.agency];
  const sh = SHIFTS[e.shift] ?? SHIFTS['24-48'];
  const moved = Boolean(state.yearly['ems.agency']);
  const bid = Boolean(state.yearly['ems.shift']);
  const agencies = Object.entries(AGENCIES).filter(([, x]) => x.sector === sector).map(([id, x]) => {
    const c = agencyEligibility(state, id);
    return button(`${x.icon} ${x.name}`, 'emsLife.agency', { arg: id, variant: e.agency === id ? 'small on' : 'small', disabled: e.agency === id || moved || !c.ok, hint: c.ok ? `Pay ×${x.pay} · ${x.desc}` : c.reason });
  }).join('');
  const shifts = Object.entries(SHIFTS).map(([id, x]) => button(`${x.icon} ${x.name}`, 'emsLife.shift', { arg: id, variant: e.shift === id ? 'small on' : 'small', disabled: e.shift === id || bid || !shiftAllowed(state, id), hint: shiftAllowed(state, id) ? `Pay ×${x.pay} · ${x.desc}` : 'Not offered by your agency' })).join('');
  // Postings and special assignments share one section; tactical medicine shows once, as the posting.
  const post = postingNow(state);
  const postTiles = postingTiles(state);
  const dup = linkedShown(state, 'ems');
  const assignments = Object.entries(ASSIGNMENTS).filter(([id]) => !dup.includes(id) || (e.assignments?.[id] && !job.assignment)).map(([id, x]) => {
    const on = Boolean(e.assignments?.[id]);
    const ok = assignmentEligibility(state, id);
    const blocked = !on && !ok.ok;
    const why = ok.ok ? x.desc : ok.reason;
    return button(`${x.icon} ${on ? '✓ ' : ''}${x.name}`, 'emsLife.assignment', { arg: id, variant: on ? 'small on' : 'small', disabled: blocked, hint: blocked ? why : `${x.pay ? `+$${x.pay.toLocaleString()}/yr · ` : ''}${x.desc}` });
  }).join('');
  const burn = e.burnout ?? 0;
  const tally = [
    ['🚑', 'runs', e.calls], ['💓', 'saves', e.saves], ['👶', e.babies === 1 ? 'baby delivered' : 'babies delivered', e.babies], ['💉', 'Narcan given', e.narcan], ['🚌', 'MCIs', e.mci], ['🕯️', 'critical incidents', e.incidents],
  ].filter(([, , n]) => n).map(([i, l, n]) => chip(`${i} ${Number(n).toLocaleString()} ${l}`)).join(' ');
  return card('On the Ambulance', `${kv([
    ['Sector', sector === 'public' ? '🏛️ Public — civil service, union, pension' : '🏢 Private — more overtime, 401(k), no pension'],
    ['Agency', a ? `${a.icon} ${esc(a.name)}` : 'Choosing…'],
    ['Shift', `${sh.icon} ${esc(sh.name)}`],
    ['The job now', esc(eraNote(state, 'ems'))],
    safetyNow(state) ? ['Calls here', safetyNow(state).calls > 1.3 ? 'very busy' : safetyNow(state).calls > 0.9 ? 'busy' : 'quieter than most'] : null,
    ['Pay vs. base', `×${emsPayAdjust(state).toFixed(2)}`],
    ['Recertification', `${Math.min(e.ce ?? 0, CE_HOURS)}/${CE_HOURS} CE hours${e.ceDueAge ? ` · due at ${e.ceDueAge}` : ''}`],
  ])}
    ${meter(burn, { max: 100, label: 'Burnout', suffix: '/100', tone: burn >= 70 ? 'bad' : burn >= 45 ? 'mid' : 'good' })}
    ${meter(Math.min(e.ce ?? 0, CE_HOURS), { max: CE_HOURS, label: 'Continuing education', suffix: ` / ${CE_HOURS} h`, tone: (e.ce ?? 0) >= CE_HOURS ? 'good' : 'mid' })}
    ${tally ? `<div class="chip-row">${tally}</div>` : ''}
    <div class="action-grid">
      ${button('⏰ Pick up overtime', 'emsLife.overtime', { variant: 'small', disabled: (state.yearly['ems.overtime'] ?? 0) >= (sector === 'private' ? 3 : 2), hint: 'Time-and-a-half; more burnout' })}

      ${button('🫂 Stress debriefing', 'emsLife.cism', { variant: 'small', disabled: Boolean(state.yearly['ems.cism']), hint: 'Less trauma and burnout' })}
    </div>
    ${disclosure('ems.agency', `Agency${moved ? ' (moved this year)' : ''}`, `<div class="toggle-row">${agencies}</div>`, { count: a ? a.name : 'choose' })}
    ${disclosure('ems.shift', `Shift bid${bid ? ' (bid this year)' : ''}`, `<div class="toggle-row">${shifts}</div>`, { count: sh.name })}
    ${disclosure('ems.assign', 'Postings & special assignments', `${post.line}${postTiles ? `<h4 class="sub">Postings <small class="muted">(full-time, one at a time)</small></h4><div class="toggle-row">${postTiles}</div>` : ''}<h4 class="sub">Special assignments <small class="muted">(alongside your shifts, up to two)</small></h4><div class="toggle-row">${assignments}</div><p class="fine">A posting changes your work, never your rank. The tactical posting puts you on the tactical medic assignment too.</p>`, { count: post.name ?? `${Object.keys(e.assignments ?? {}).length} of 2 assignments` })}
    ${canBid(state) ? disclosure('ems.contracts', 'Interfacility contracts', `<div class="toggle-row">${Object.entries(CONTRACTS).map(([id, c]) => { const held = e.contracts?.[id]; return button(`${c.icon} ${held ? '✓ ' : ''}${c.name}`, 'emsLife.bid', { arg: id, variant: held ? 'small on' : 'small', disabled: Boolean(held) || Boolean(state.yearly['ems.bid']), hint: held ? `Yours until age ${held}` : `${c.desc} · +${Math.round(c.share * 100)}% of salary a year` }); }).join('')}</div><p class="fine">Bid for one contract a year against rival companies; each runs three years, then goes back out to bid. Miss response times and you pay penalties.</p>`, { count: `${Object.keys(e.contracts ?? {}).length} held` }) : ''}
    <p class="fine">EMT → Paramedic → Critical Care → Flight. Recertify every two years. Years on the ambulance count toward PA school, and paramedics get a year off nursing school.</p>`, { icon: '🚑', accent: 'red' });
}
