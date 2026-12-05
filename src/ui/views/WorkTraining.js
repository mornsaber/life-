/**
 * Work training and qualifications on the Licences tab, beside the credential registry: the courses
 * and examinations of your profession (career/Vocations.js: a detective's course, advanced life
 * support, the bar's practice courses) and the services' schools (military/Schools.js: professional
 * military education and qualification courses with their badges). Each shows done, needed next, and
 * open now, with the same buttons as on the Career and Military tabs.
 */
import { esc, button, card, chip } from '../Components.js';
import { packFor, peekVocation, courseOptions, courseCurrent, nameOf, VOCATIONS } from '../../modules/career/Vocations.js';
import { QUALS, schoolName, schoolEligibility, passOdds, requiredPme, hasSchool, qualBadge, allSchoolsFor } from '../../modules/military/Schools.js';
import { branchOf } from '../../modules/military/MilitaryEngine.js';

const cap = (n) => { const t = String(n ?? '').replace(/^(a|an|the) /i, ''); return t.charAt(0).toUpperCase() + t.slice(1); };

function professionRows(state) {
  const pack = packFor(state);
  const out = [];
  if (pack) {
    const v = peekVocation(state, pack);
    for (const { course, reason } of courseOptions(state, pack)) {
      const current = courseCurrent(state, pack, course);
      const required = Boolean(course.required?.length || course.gateGrade || course.gateMgmt);
      const renewDue = current && course.renew && state.character.age >= v.courses[course.id] + course.renew - 1;
      const status = current ? `✅ ${course.renew ? `current until age ${v.courses[course.id] + course.renew}` : 'done'}` : v.inCourse?.id === course.id ? '⏳ in training' : required ? '⚠️ required for promotion' : '';
      out.push(`<li class="cert">${course.icon ?? '📘'} <b>${esc(cap(nameOf(state, course)))}</b> <small class="muted">${status}</small>${!current || renewDue ? ` ${button(current ? 'Renew' : 'Take it', 'vocation.course', { arg: `${pack.id}:${course.id}`, variant: 'tiny', disabled: Boolean(reason), hint: reason ?? '' })}` : ''}</li>`);
    }
  }
  // Courses finished in earlier fields stay on the record.
  for (const p of Object.values(VOCATIONS)) {
    if (p === pack || !state.vocation?.[p.id]?.courses) continue;
    for (const [id, age] of Object.entries(state.vocation[p.id].courses)) {
      const c = (p.courses ?? []).find((x) => x.id === id);
      if (c) out.push(`<li class="cert">${c.icon ?? '📘'} ${esc(cap(nameOf(state, c)))} <small class="muted">✅ ${esc(p.name)}, age ${age}</small></li>`);
    }
  }
  return out;
}

function serviceRows(state) {
  const svc = state.military?.service ?? null;
  const past = state.military?.history ?? [];
  const out = [];
  if (svc) {
    const need = requiredPme(svc);
    let titleNext = '';
    try { titleNext = need ? branchOf(svc)[svc.track]?.[need.forGrade] ?? '' : ''; } catch { titleNext = ''; }
    for (const id of Object.keys(svc.schools ?? {})) out.push(`<li class="cert">${QUALS[id]?.icon ?? '🎓'} ${esc(schoolName(svc, id))} <small class="muted">✅ ${QUALS[id] ? esc(qualBadge(svc, id)) : 'done'}</small></li>`);
    const row = (id, label) => {
      const check = schoolEligibility(state, id);
      return `<li class="cert">${QUALS[id]?.icon ?? '🎓'} <b>${esc(schoolName(svc, id))}</b> <small class="muted">${label}${check.ok ? ` · ${Math.round(passOdds(state, id) * 100)}% to pass` : ` · ${esc(check.reason)}`}</small> ${button('Attend', 'military.attendSchool', { arg: id, variant: 'tiny', disabled: !check.ok })}</li>`;
    };
    if (need && !hasSchool(svc, need.id)) out.push(row(need.id, `⚠️ required before ${esc(titleNext)}`));
    for (const id of allSchoolsFor(svc).filter((x) => QUALS[x] && !hasSchool(svc, x) && schoolEligibility(state, x).ok)) out.push(row(id, `earns the ${esc(qualBadge(svc, id))}`));
  } else {
    const done = Object.assign({}, ...past.map((h) => h.schools ?? {}));
    const last = past.at(-1);
    for (const id of Object.keys(done)) out.push(`<li class="cert">${QUALS[id]?.icon ?? '🎓'} ${esc(last ? schoolName(last, id) : QUALS[id]?.name ?? id)} <small class="muted">✅ ${QUALS[id] && last ? esc(qualBadge(last, id)) : 'done'} (in service)</small></li>`);
  }
  return out;
}

/** The card, or '' when there's nothing to show. */
export function workTrainingCard(state) {
  let prof = []; let mil = [];
  try { prof = professionRows(state); } catch { prof = []; }
  try { mil = serviceRows(state); } catch { mil = []; }
  if (!prof.length && !mil.length) return '';
  const pack = packFor(state);
  const svc = state.military?.service;
  let branch = '';
  try { branch = svc ? branchOf(svc).name : ''; } catch { branch = ''; }
  return card('Work Training & Qualifications', `<p class="fine">Courses and schools that belong to the job rather than the licence registry: what you've passed, what the next rank needs, and what you can start now.</p>
    ${prof.length ? `<h4 class="sub">${pack ? `🎓 ${esc(pack.name)}: courses & examinations` : '🎓 Courses from earlier work'}</h4><ul class="certs">${prof.join('')}</ul>` : ''}
    ${mil.length ? `<h4 class="sub">🎖️ ${branch ? `${esc(branch)}: schools & qualifications` : 'Service schools & qualifications'}</h4><ul class="certs">${mil.join('')}</ul>` : ''}
    ${svc ? `<p class="fine">${chip('🪖 Military tab')} has the full schools list.</p>` : ''}`, { icon: '🎓' });
}
