/**
 * Campus sub-panel (School tab): housing, Greek life, clubs, student
 * government, sports, parties, internships and return offers, mentors,
 * ROTC / academies, scholarships, probation and study abroad.
 */
import { universityOf } from '../../modules/education/Universities.js';
import { esc, money, button, card, chip, kv, select, disclosure } from '../Components.js';
import { CLUBS, ROOM_AND_BOARD, ROTC_BRANCHES, ACADEMIES, onCampus, internshipEligibility, internshipChance, rotcEligibility, rotcName, academyFor } from '../../modules/campus/index.js';
import { campusSocieties } from '../../modules/world/MilitaryLocal.js';
import { BRANCHES } from '../../modules/military/MilitaryEngine.js';
import { PROFESSION_LIST, PROFESSIONS, professionsFor } from '../../modules/career/JobTrees.js';
import { SCHOOLS, MAJORS } from '../../modules/education/Catalog.js';

export function campusView(state) {
  const c = state.campus;
  const e = state.education.enrolled;
  if (!c) return '';
  const age = state.character.age;
  if (!e) {
    const extras = [
      c.mentors.length ? `<h4 class="sub">Mentors</h4><ul class="history">${c.mentors.map((m) => `<li>🧑‍🏫 <b>${esc(m.name)}</b> · ${esc(m.employerName)}</li>`).join('')}</ul>` : '',
    ].join('');
    return extras ? card('Campus & Network', extras, { icon: '🎒' }) : '';
  }
  const residential = onCampus(state);
  const academy = c.academy ? { ...ACADEMIES[c.academy], name: academyFor(state, c.academy) } : null;
  const societies = campusSocieties(state.character.countryId);
  const scholarships = c.scholarships.map((s) => `<li>🏅 <b>${esc(s.name)}</b> — ${s.full ? 'full tuition' : `${money(s.annual)}/yr`}${s.minGpa ? ` <small>(keep ${s.minGpa.toFixed(1)} GPA)</small>` : ''}</li>`).join('');

  const status = kv([
    ['Housing', c.housing === 'dorm' ? `${academy ? 'Barracks' : 'Dorm'}${ROOM_AND_BOARD[e.schoolId] ? ` · ${money(ROOM_AND_BOARD[e.schoolId])}/yr room & board` : ''}` : 'Off campus'],
    ['Standing', c.probation ? '<span class="neg">Academic probation</span>' : c.conduct ? `<span class="neg">Disciplinary record (${c.conduct})</span>` : 'Good standing'],
    c.honors ? ['Honors College', 'Yes'] : null,
    c.greek ? [societies?.label ?? 'Greek life', `${esc(c.greek.name)}${c.greek.officer ? ` · ${esc(societies?.president ?? 'chapter president')}` : ''}`] : null,
    c.sport ? ['Varsity', `${esc(c.sport.name)}${c.sport.scholarship ? ' (scholarship)' : ''}`] : null,
    c.studentGov ? ['Student government', c.studentGov === 'president' ? 'Student body president' : 'Senator'] : null,
    c.rotc ? ['Officer programme', `${esc(rotcName(state, c.rotc.branch))} · year ${c.rotc.years}${c.rotc.contracted ? ' · contracted' : ''}`] : null,
    academy ? ['Academy', academy.name] : null,
    ['Résumé', `${c.resume} pts`],
  ]);

  const life = residential ? `<div class="action-grid">
      ${c.housing === 'dorm' ? (academy ? '' : button('📦 Move off campus', 'campus.moveOffCampus', { variant: 'small' })) : button('🛏️ Move into the dorms', 'campus.moveIntoDorm', { variant: 'small' })}
      ${academy || societies === null ? '' : c.greek ? button('🏛️ Deactivate', 'campus.leaveGreek', { variant: 'small' }) : button(`🏛️ ${esc(societies?.join ?? 'Rush Greek life')}`, 'campus.rush', { variant: 'small', disabled: Boolean(state.yearly['campus.rush']), hint: `${money(societies?.dues ?? 1500)}/yr dues · network · −GPA` })}
      ${c.sport ? button('🏟️ Quit the team', 'campus.quitTeam', { variant: 'small' }) : button(state.character.countryId && state.character.countryId !== 'US' ? '🏟️ Try out for the university team' : '🏟️ Try out for varsity', 'campus.tryOut', { variant: 'small', disabled: Boolean(state.yearly['campus.tryout']), hint: state.character.countryId && state.character.countryId !== 'US' ? 'Fitness 60+' : 'Fitness 60+; 80+ for scholarships' })}
    </div>` : '<p class="fine">Commuter / online students skip halls of residence, societies and university sport.</p>';

  const clubs = Object.entries(CLUBS).map(([id, cl]) => button(`${cl.icon} ${cl.name}`, 'campus.club', { arg: id, variant: c.clubs.includes(id) ? 'tiny on' : 'tiny', disabled: !c.clubs.includes(id) && c.clubs.length >= 2 })).join('');

  // Internships in fields that exist where you study (no U.S. Postal Service in Glasgow).
  const here = new Set(professionsFor(state).map((p) => p.id));
  const fields = PROFESSION_LIST.filter((p) => p.minAge <= 21 && here.has(p.id)).map((p) => PROFESSIONS[p.id] ?? p);
  const intern = internshipEligibility(state, 'tech');
  // Your major's fields first (a biology student looks at medicine, not tailoring), then the rest A–Z.
  const order = MAJORS[e.major]?.fields ?? [];
  const related = new Set(order);
  const rank = (p) => (related.has(p.id) ? order.indexOf(p.id) : order.length);
  const sorted = [...fields].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  const internForm = `<div class="enroll-form" data-collect-root>
      ${select('profession', sorted.map((p) => ({ value: p.id, label: `${related.has(p.id) ? '⭐ ' : ''}${p.icon} ${p.name} (${Math.round(internshipChance(state, p.id) * 100)}%)` })), { label: 'Field' })}
      ${button('📨 Apply for a summer internship', 'campus.applyInternship', { variant: 'small', collect: true, disabled: !intern.ok, hint: intern.ok ? 'Mentors and return offers' : intern.reason })}
    </div>`;
  const offers = c.offers.map((o) => `<li>📨 <b>${esc(o.employer.name)}</b> — return offer, honored at graduation</li>`).join('');
  const mentors = c.mentors.map((m) => `<li>🧑‍🏫 <b>${esc(m.name)}</b> · ${esc(m.employerName)}</li>`).join('');

  const rotcBranches = ROTC_BRANCHES.filter((b) => rotcEligibility(state, b).reason !== 'No university officer programme here: apply to the military academy' && rotcEligibility(state, b).reason !== 'Your country has no such branch');
  const rotc = !c.rotc && !academy && e.programId === 'bachelor' && rotcBranches.length ? `<div class="action-grid">${rotcBranches.map((b) => {
    const ok = rotcEligibility(state, b);
    return button(`${BRANCHES[b].icon} ${esc(rotcName(state, b))}`, 'campus.joinRotc', { arg: b, variant: 'small', disabled: !ok.ok, hint: ok.ok ? 'Scholarship chance; commission at graduation' : ok.reason });
  }).join('')}</div>` : c.rotc ? `<div class="toggle-row">${button('🚪 Quit the programme', 'campus.quitRotc', { variant: 'small danger', hint: c.rotc.contracted ? 'You will repay the scholarship' : 'No obligation yet' })}</div>` : '';

  return card(`Campus Life${universityOf(e.universityId)?.name ?? SCHOOLS[e.schoolId]?.name ? ` · ${esc(universityOf(e.universityId)?.name ?? SCHOOLS[e.schoolId].name)}` : ''}`, `
    ${status}
    ${scholarships ? `<h4 class="sub">Scholarships</h4><ul class="history">${scholarships}</ul>` : ''}
    ${life}
    <h4 class="sub">Clubs <small class="muted">(${c.clubs.length}/2)</small></h4><div class="toggle-row chips-row">${clubs}</div>
    <h4 class="sub">This year</h4><div class="action-grid">
      ${button('🗳️ Run for student government', 'campus.runForStudentGov', { variant: 'small', disabled: Boolean(state.yearly['campus.election']) || c.studentGov === 'president' || e.schoolId === 'online', hint: c.studentGov === 'senator' ? 'Run for president' : 'Senate seat' })}
      ${button('🎉 Party', 'campus.party', { variant: 'small', disabled: Boolean(state.yearly['campus.party']), hint: '+Happiness, −GPA; underage citations' })}
      ${button('✈️ Study abroad', 'campus.studyAbroad', { variant: 'small', disabled: Boolean(e.abroad) || e.yearsAttended < 1 || e.schoolId === 'online' || Boolean(academy), hint: '$9,000 · language and résumé' })}
      ${button('🤫 Buy an essay', 'campus.cheat', { variant: 'small danger', disabled: Boolean(state.yearly['campus.cheat']), hint: 'Plagiarism: failing grade or expulsion' })}
    </div>
    <h4 class="sub">Internships</h4>${internForm}
    ${offers ? `<ul class="history">${offers}</ul>` : ''}
    ${mentors ? `<h4 class="sub">Mentors</h4><ul class="history">${mentors}</ul>` : ''}
    ${rotc ? (c.rotc ? `<h4 class="sub">Officer programme</h4>${rotc}` : disclosure('campus.rotc', `🎖️ Officer programmes (${rotcBranches.length})`, `${rotc}<p class="fine">A scholarship pays tuition; you commission at graduation and owe years of service.</p>`)) : ''}
    ${academy ? `<p class="fine">${chip('Cadet', 'good')} You'll commission at graduation and owe 5 years of active duty. Leaving after year 2 means repaying the cost of your education.</p>` : ''}`, { icon: '🎒', accent: 'cyan' });
}
