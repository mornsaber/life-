/** Police and fire on the Career tab. */
import { postingParts, postingTiles, postingNow } from './CareerDepthView.js';
import { linkedShown } from '../../modules/career/Assignments.js';
import { uniformPortrait } from '../Uniform.js';
import { toneFrom } from '../../modules/people/SkinTone.js';
import { optionOfDay } from '../../modules/world/Eras.js';
import { esc, button, card, chip, kv, disclosure } from '../Components.js';
import { areaOk, AREAS, SHIFTS as PSHIFTS, UNITS, BUREAUS, isCop, unitEligibility, unitName, bureauName, isDetective } from '../../modules/publicsafety/PoliceLife.js';
import { STATIONS, SHIFTS as FSHIFTS, TEAMS, MAX_TEAMS, teamName, isFirefighter, stationEligibility, teamEligibility, stationsFor } from '../../modules/publicsafety/FireLife.js';
import { nextExam, REACHABLE, systemOf, examName, schoolEligibility } from '../../modules/publicsafety/CivilService.js';
import { eraNote } from '../../modules/publicsafety/ServiceEras.js';
import { safetyNow } from '../../modules/publicsafety/SafetyModel.js';
import { crewNow } from '../../modules/publicsafety/Crew.js';
import { addressOf } from '../../modules/career/BadgeNumbers.js';
import { militaryInsignia, jobInsignia, serviceBadge } from '../Insignia.js';
import { getProfession } from '../../modules/career/JobTrees.js';
import { forensicsNow, FORENSICS } from '../../modules/publicsafety/DetectiveCases.js';
import { DOCTRINES, doctrinesNow, echelonOf } from '../../modules/military/Doctrine.js';
import { ranksOf } from '../../modules/military/MilitaryEngine.js';
import { periodRank } from '../../modules/world/Eras.js';
import { serviceOfJob } from '../../modules/publicsafety/Uniformed.js';
import { onProtection, principalThreat } from '../../modules/publicsafety/ProtectionDuty.js';

/** The town's level of crime, fire or calls, against ten years ago. */
function townLevel(state, key, noun) {
  const s = safetyNow(state);
  if (!s) return null;
  const v = s[key];
  const word = v > 1.5 ? 'very high' : v > 1.15 ? 'high' : v > 0.85 ? 'about average' : v > 0.6 ? 'low' : 'very low';
  const was = s.was?.[key];
  const trend = was == null || Math.abs(v - was) < 0.08 ? '' : v > was ? ' · rising' : ' · falling';
  return [`${noun} here`, `${word}${trend}`];
}
/** The service's money this year. */
function budgetRow(state, service) {
  const b = state.serviceBudget?.[service];
  if (b == null) return null;
  return ['Budget', b < 0.88 ? '<span class="neg">cuts: closures and no overtime</span>' : b < 0.97 ? 'tight' : b > 1.1 ? 'flush: new stations and kit' : 'as usual'];
}

const n = (x) => Number(x ?? 0).toLocaleString();

const HOW = {
  list: 'Civil-service rule: you sit a written exam and an oral board, and promotions go down the ranked list. The list expires after three years.',
  qualify: 'Pass the exam to qualify, then a selection board picks from those qualified when a post comes up.',
  rankExam: 'Every rank has its own written exam, and most candidates fail it. Pass, and you can be promoted when a post opens.',
  concours: 'A competitive exam with a fixed number of places. Win one and you go to the school for a year, then take the rank.',
  track: 'Careers run in tracks. Within yours you rise by seniority and appraisal; the next track needs selection and a degree.',
};

function examBlock(state, job, action) {
  const sys = systemOf(job, state);
  if (sys.kind === 'committee') return `<h4 class="sub">Promotion</h4><p class="fine">A departmental promotion committee goes by seniority. There's no exam: you wait your turn.</p>`;
  if (job.schooling) return `<h4 class="sub">In training</h4><p class="fine">You take your new rank at age ${job.schooling.until}.</p>`;
  const next = nextExam(job, state);
  if (!next) return '';
  const e = job.promoList?.[next.id];
  const taken = Boolean(state.yearly['cs.exam']);
  const school = ['concours', 'track'].includes(sys.kind) ? schoolEligibility(state, job) : { ok: true };
  const name = examName(state, job, next);
  return `<h4 class="sub">Next: ${esc(next.title)}</h4>
    <p class="fine">${e ? `You're <b>#${e.rank}</b> on the ${esc(next.title.toLowerCase())}'s list (score ${e.score}), which expires at ${e.expiresAge}. Promotions go down the list as seats open; you're promoted at #${REACHABLE}.` : `${esc(HOW[sys.kind] ?? '')} <b>${esc(name.charAt(0).toUpperCase() + name.slice(1))}</b>.`}</p>
    <div class="action-grid">${button(sys.kind === 'track' ? '📝 Apply for selection' : '📝 Sit the exam', action, { arg: 'self', variant: 'small', disabled: taken || !school.ok, hint: school.ok ? 'Your smarts and record decide the score' : school.reason })}${button('📚 Prep course + exam ($800)', action, { arg: 'prep', variant: 'small', disabled: taken || !school.ok, hint: '+10 points' })}</div>`;
}

/** The posting's name for the collapsed section's count. */
const postingCount = (state, def) => { const n = def.name(state).replace(/^the /, ''); return n.charAt(0).toUpperCase() + n.slice(1); };

export function policeCard(state) {
  const job = state.career.job;
  const p = state.police;
  if (!isCop(job) || !p) return '';
  const area = AREAS[p.area] ?? AREAS.downtown;
  const unit = UNITS[p.unit];
  const detective = isDetective(job);
  const areas = Object.entries(AREAS).filter(([id]) => areaOk(state, id).ok).map(([id, a]) => button(`${a.icon} ${a.name}`, 'police.area', { arg: id, variant: p.area === id ? 'small on' : 'small', disabled: p.area === id || Boolean(state.yearly['police.area']), hint: a.desc })).join('');
  const shifts = Object.entries(PSHIFTS).map(([id, s]) => button(`${s.icon} ${s.name}`, 'police.shift', { arg: id, variant: p.shift === id ? 'small on' : 'small', disabled: p.shift === id || Boolean(state.yearly['police.shift']), hint: s.pay > 1 ? `+${Math.round((s.pay - 1) * 100)}% differential` : '' })).join('');
  // Postings and specialty units are one list: a unit that is also a posting (K-9, SWAT, traffic, the academy) shows once, as the posting.
  const posts = postingParts(state);
  const dupUnits = linkedShown(state, 'police');
  const postTiles = postingTiles(state);
  const units = Object.entries(UNITS).filter(([id]) => !dupUnits.includes(id) || (p.unit === id && !job.assignment)).filter(([id, u]) => optionOfDay(state, { ...u, name: unitName(state, id) ?? u.name })).filter(([id, u]) => !u.minSize || unitEligibility(state, id).reason !== 'Only large forces have this unit').map(([id, u]) => {
    const on = p.unit === id;
    const ok = unitEligibility(state, id);
    return button(`${u.icon} ${on ? '✓ ' : ''}${esc(unitName(state, id))}`, 'police.unit', { arg: id, variant: on ? 'small on' : 'small', disabled: !on && (!ok.ok || Boolean(state.yearly['police.unit'])), hint: on ? 'Return to patrol' : ok.ok ? `${u.pay ? `+$${n(u.pay)}/yr · ` : ''}${u.desc}` : ok.reason });
  }).join('');
  const bureaus = detective ? Object.entries(BUREAUS).map(([id, b]) => button(`${b.icon} ${esc(bureauName(state, id))}`, 'police.bureau', { arg: id, variant: p.bureau === id ? 'small on' : 'small', disabled: p.bureau === id || p.brady, hint: b.desc })).join('') : '';
  const tally = [['📞', 'calls', p.calls], ['🔗', 'arrests', p.arrests], ['📜', 'commendations', p.commendations], ['📄', 'complaints', p.complaints], ['✋', 'uses of force', p.uof], ['🔫', 'shootings', p.ois], ['🤕', 'injuries', p.injuries]].filter(([, , v]) => v).map(([i, l, v]) => chip(`${i} ${n(v)} ${l}`)).join(' ');
  return card('On the Street', `${kv([
    ['Assignment', `${area.icon} ${esc(area.name)}${posts.cur ? ` · ${posts.cur.def.icon} ${esc(postingCount(state, posts.cur.def))}` : unit ? ` · ${unit.icon} ${esc(unitName(state, p.unit))}` : ''}${p.bureau ? ` · ${BUREAUS[p.bureau].icon} ${esc(bureauName(state, p.bureau))}` : ''}`],
    ['Shift', `${PSHIFTS[p.shift]?.icon ?? ''} ${esc(PSHIFTS[p.shift]?.name ?? 'Days')}`],
    ['The job now', esc(eraNote(state, 'police'))],
    townLevel(state, 'crime', 'Crime'),
    budgetRow(state, 'police'),
    p.brady ? ['Brady list', '<span class="neg">Yes — your credibility can be attacked in every case</span>'] : null,
  ])}
    ${tally ? `<div class="chip-row">${tally}</div>` : ''}
    <div class="action-grid">
      ${button('🦺 Work off-duty details', 'police.details', { variant: 'small', disabled: Boolean(state.yearly['police.details']), hint: 'Paid security and traffic posts: $9k–26k' })}
      ${button('🫂 Peer support', 'police.peer', { variant: 'small', disabled: Boolean(state.yearly['police.peer']), hint: 'Less trauma and stress' })}
    </div>
    ${examBlock(state, job, 'police.exam')}
    ${disclosure('police.units', 'Postings & specialty units', `${posts.cur ? `<p class="fine">${posts.cur.def.icon} Posted to <b>${esc(postingCount(state, posts.cur.def))}</b> since age ${job.assignment.since}. Your rank and badge stay the same.</p>` : ''}<div class="toggle-row">${postTiles}${units}</div><p class="fine">A posting or unit changes the work (and sometimes the title), never your rank. You hold one at a time; tap yours to return to general duties.</p>`, { count: posts.cur ? postingCount(state, posts.cur.def) : unit ? unitName(state, p.unit) : 'General duties' })}
    ${bureaus ? disclosure('police.bureaus', 'Detective bureau', `<div class="toggle-row">${bureaus}</div>`, { count: p.bureau ? bureauName(state, p.bureau) : 'choose' }) : ''}
    ${disclosure('police.where', 'Precinct & shift', `<div class="toggle-row">${areas}</div><div class="toggle-row">${shifts}</div>`, { count: area.name })}
    <p class="fine">Calls you'll remember come as decisions. Complaints, uses of force and an honest report all go in your file; lying in one can put you on the prosecutor's Brady list.</p>`, { icon: '🚓', accent: 'blue' });
}

export function fireCard(state) {
  const job = state.career.job;
  const f = state.fireLife;
  if (!isFirefighter(job) || !f) return '';
  const st = STATIONS[f.station] ?? STATIONS[stationsFor(job.professionId)[0]];
  // Only the stations your city actually has.
  const stations = Object.entries(STATIONS).filter(([, st]) => optionOfDay(state, st)).filter(([id]) => stationsFor(job.professionId).includes(id) && !/doesn't have one|this size|dense city/.test(stationEligibility(state, id).reason ?? '')).map(([id, s]) => {
    const ok = stationEligibility(state, id);
    return button(`${s.icon} ${s.name}`, 'fireLife.station', { arg: id, variant: f.station === id ? 'small on' : 'small', disabled: f.station === id || !ok.ok || Boolean(state.yearly['fire.station']), hint: ok.ok ? s.desc : ok.reason });
  }).join('');
  const shifts = Object.entries(FSHIFTS).map(([id, s]) => button(`${s.icon} ${s.name}`, 'fireLife.shift', { arg: id, variant: f.shift === id ? 'small on' : 'small', disabled: f.shift === id || Boolean(state.yearly['fire.shift']), hint: s.desc })).join('');
  // Postings and special teams share one section; a team that is also a posting (hazmat, rescue, training) shows once, as the posting.
  const post = postingNow(state);
  const postTiles = postingTiles(state);
  const dupTeams = linkedShown(state, 'fire');
  const teams = Object.entries(TEAMS).filter(([id]) => !dupTeams.includes(id) || (f.teams[id] && !job.assignment)).filter(([, t]) => optionOfDay(state, t)).filter(([id]) => !/Not an? .* team/.test(teamEligibility(state, id).reason ?? '')).map(([id, t]) => {
    const on = Boolean(f.teams[id]);
    const ok = teamEligibility(state, id);
    return button(`${t.icon} ${on ? '✓ ' : ''}${esc(teamName(state, id))}`, 'fireLife.team', { arg: id, variant: on ? 'small on' : 'small', disabled: !on && !ok.ok, hint: on ? 'Leave the team' : ok.ok ? `${t.pay ? `+$${n(t.pay)}/yr · ` : ''}${t.desc}` : ok.reason });
  }).join('');
  const tally = [['🚒', 'runs', f.runs], ['🔥', 'working fires', f.fires], ['🙌', 'saves', f.saves], ['🌲', 'strike-team deployments', f.strikeTeams], ['🤕', 'injuries', f.injuries]].filter(([, , v]) => v).map(([i, l, v]) => chip(`${i} ${n(v)} ${l}`)).join(' ');
  return card('The Firehouse', `${kv([
    ['Station', `${st.icon} ${esc(st.name)}${post.name ? ` · ${post.icon} ${esc(post.name)}` : ''}`],
    ['The job now', esc(eraNote(state, 'fire'))],
    townLevel(state, 'fire', 'Fires'),
    budgetRow(state, 'fire'),
    ['Schedule', `${FSHIFTS[f.shift]?.icon ?? ''} ${esc(FSHIFTS[f.shift]?.name ?? '24/48')}`],
    ['Teams', Object.keys(f.teams).map((id) => `${TEAMS[id].icon} ${esc(teamName(state, id))}`).join(', ') || 'None'],
    ['Smoke exposure', `${f.exposure} · ${f.decon ? '🧼 clean-cab practices' : '<span class="neg">no decon</span>'}`],
  ])}
    ${tally ? `<div class="chip-row">${tally}</div>` : ''}
    <div class="action-grid">
      ${button(f.decon ? '🧼 Decon: on' : '🧼 Start clean-cab decon', 'fireLife.decon', { variant: f.decon ? 'small on' : 'small', hint: 'Cuts long-term cancer risk' })}
      ${button('🩺 Annual cancer screening', 'fireLife.screening', { variant: 'small', disabled: Boolean(state.yearly['fire.screen']), hint: 'Catch it early' })}
      ${button(f.sideJob ? '🧰 Side business: on' : '🧰 Start a side business', 'fireLife.sideJob', { variant: f.sideJob ? 'small on' : 'small', hint: '$12k–32k on your days off; more stress' })}
    </div>
    ${examBlock(state, job, 'fireLife.exam')}
    ${disclosure('fire.teams', 'Postings & special teams', `${post.line}${postTiles ? `<h4 class="sub">Postings <small class="muted">(full-time, one at a time)</small></h4><div class="toggle-row">${postTiles}</div>` : ''}<h4 class="sub">Special teams <small class="muted">(on top of your company, up to ${MAX_TEAMS})</small></h4><div class="toggle-row">${teams}</div><p class="fine">A posting changes your work (and sometimes your title), never your rank. A posting to rescue, hazmat or training puts you on that team too.</p>`, { count: post.name ?? `${Object.keys(f.teams).length} of ${MAX_TEAMS} teams` })}
    ${disclosure('fire.station', 'Station & schedule', `<div class="toggle-row">${stations}</div><div class="toggle-row">${shifts}</div>`, { count: st.name })}
    <p class="fine">Most runs are medical; fires are rarer and decide careers. Firefighters get cancer at higher rates — decon and screening help, and presumptive-cancer laws cover treatment.</p>`, { icon: '🚒', accent: 'red' });
}

/** Your crew: the people you serve with, your partner, and the names on the wall. */
/**
 * A colleague's badge of rank: years in, as your service ranks them (a rookie's none; a few years
 * a senior hand's; a decade a sergeant's), on your country's pattern, as drawn for you.
 */
function crewBadge(state, c, m) {
  const years = Math.max(0, (state.character.birthYear + state.character.age) - m.joined);
  try {
    if (c.service === 'military') {
      const svc = state.military?.service;
      if (!svc) return '';
      const grade = m.promoted ? 4 : Math.min(5, Math.floor(years / 3));
      return militaryInsignia(`${svc.nation ? 'OR' : 'E'}-${grade + 1}`, svc.nation ?? null, { branch: svc.branch }) || '';
    }
    const job = state.career?.job;
    const profession = job ? getProfession(job.professionId) : null;
    const levels = (profession?.levels ?? []).filter((l) => l.track !== 'mgmt');
    if (!levels.length) return '';
    const level = levels[Math.min(levels.length - 1, Math.floor(years / 6))];
    return jobInsignia({ ...job, levelId: level.id }, profession, state.character.countryId ?? 'US') || '';
  } catch { return ''; }
}

/** How a colleague is addressed, with their own badge (rank, number by their seniority), or ''. */
/** A crew member's own post: the same job as yours, at the rank their years would bring. */
function theirJob(state, c, m) {
  if (c.service === 'military' || m.civilian) return null;
  const job = state.career?.job;
  const profession = job ? getProfession(job.professionId) : null;
  const levels = (profession?.levels ?? []).filter((l) => l.track !== 'mgmt');
  if (!levels.length) return null;
  const years = Math.max(0, (state.character.birthYear + state.character.age) - m.joined);
  const level = levels[Math.min(levels.length - 1, Math.floor(years / 6))];
  return { profession, years, theirs: { ...job, levelId: level.id, title: level.title, acting: null, assignment: null, yearsAtEmployer: years, yearsInLevel: years % 6, startAge: m.joined } };
}
/** Their face, in the uniform of their rank (ui/Uniform.js), or nothing. */
function crewFace(state, c, m) {
  try {
    const t = theirJob(state, c, m);
    if (!t) return '';
    const who = { ...state, character: { ...state.character, firstName: m.firstName, lastName: m.lastName, gender: m.gender, skinTone: m.skinTone ?? toneFrom(state.character.countryId ?? 'US', m.id) }, career: { ...state.career, job: t.theirs }, military: { ...state.military, service: null, history: [] }, honors: [], emergency: {} };
    const svg = uniformPortrait(who);
    return svg ? `<span class="crew-face">${svg}</span>` : '';
  } catch { return ''; }
}
function crewAddress(state, c, m) {
  if (c.service === 'military') return '';
  try {
    const t = theirJob(state, c, m);
    if (!t) return '';
    const { profession, theirs } = t;
    const a = addressOf({ character: { lastName: m.lastName, countryId: state.character.countryId } }, theirs);
    const b = serviceBadge(theirs, profession, state.character.countryId ?? 'US');
    return `${b ? `<span style="display:inline-block;vertical-align:middle;width:16px">${b.svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="16" height="19"')}</span>` : ''}${a ? ` <small>“${esc(a)}”</small>` : ''}`;
  } catch { return ''; }
}

export function crewCard(state) {
  const c = crewNow(state);
  if (!c) return '';
  const rows = c.members.map((m) => `<li>${crewFace(state, c, m)}${m.civilian ? '' : crewBadge(state, c, m)} ${c.tempers[m.temper]?.icon ?? '👤'} <b>${esc(m.firstName)} ${esc(m.lastName)}</b>${m.civilian ? ` <small>🗂️ ${esc(m.civilian)} (civilian)</small>` : crewAddress(state, c, m)} <small>${esc(c.tempers[m.temper]?.label ?? '')} · ${Math.max(0, (state.character.birthYear + state.character.age) - m.joined)} years in${m.id === c.partner?.id ? ' · <b>your partner</b>' : ''} · trust ${Math.round(m.trust)}</small></li>`).join('');
  const wall = c.wall.length ? `<p class="fine">🕯️ On the wall at ${esc(c.house)}: ${c.wall.map((x) => `${esc(x.name)} (${x.year}, ${esc(x.how)})`).join('; ')}.</p>` : '';
  return card(`${c.unit.replace(/^./, (x) => x.toUpperCase())}`, `<ul class="history">${rows}</ul>${wall}`, { icon: '👥' });
}

/** The detective's case book: open and cold cases, the science of the day, the syndicate. */
export function caseBookCard(state) {
  const i = state.investigations;
  if (!i || !isCop(state.career?.job) || (!i.open.length && !i.cold.length && !i.solved)) return '';
  const open = i.open.map((c) => `<li>📂 <b>${esc(c.victim)}</b> <small>${esc(c.kind)} · since ${c.year} · ${c.leads} leads${c.evidence ? ' · lab evidence' : ''}</small></li>`).join('');
  const cold = i.cold.map((c) => `<li>🧊 ${esc(c.victim)} <small>${esc(c.kind)} · ${c.year}</small></li>`).join('');
  const science = forensicsNow(state).map((id) => `${FORENSICS[id].icon} ${FORENSICS[id].name}`).join(' · ');
  return card('Case Book', `${kv([
    ['Solved', String(i.solved)],
    ['The science', science || 'None: witnesses and what they say'],
    i.syndicate ? ['The syndicate', `🕴️ ${esc(i.syndicate.boss)} · your case: ${'📒'.repeat(Math.min(3, i.syndicate.evidence)) || 'nothing yet'}`] : null,
  ])}${open ? `<ul class="history">${open}</ul>` : ''}${cold ? `<p class="fine">Cold cases:</p><ul class="history">${cold}</ul>` : ''}`, { icon: '🕵️' });
}

/** How your army fights now, what you command, and your operations. */
export function doctrineCard(state) {
  const svc = state.military?.service;
  if (!svc) return '';
  const known = doctrinesNow(state);
  const now = known.reduce((b, id) => (DOCTRINES[id].age > DOCTRINES[b].age ? id : b), 'line');
  const ops = (svc.command?.ops ?? []).slice(-5).reverse().map((o) => `<li>${o.result === 'taken' ? '🏴' : '💀'} ${o.year}: ${esc(DOCTRINES[o.doctrine]?.name ?? '')} <small>${esc(o.echelon)}${o.war ? ` · ${esc(o.war)}` : ''}</small></li>`).join('');
  return card('Doctrine', `${kv([
    ['How the army fights', `${DOCTRINES[now].icon} ${esc(DOCTRINES[now].name)}`],
    ['You command', esc({ rifleman: 'yourself', section: 'a section', platoonSergeant: 'a platoon (as sergeant)', specialist: 'a specialist team', platoon: 'a platoon', company: 'a company', battalion: 'a battalion', brigade: 'a brigade', division: 'a division', theatre: 'a theatre' }[echelonOf(svc)] ?? '')],
  ])}${ops ? `<ul class="history">${ops}</ul>` : ''}`, { icon: '🗺️' });
}

/**
 * The codex: every rank of your service, its badge and its code, with the ones you have worn marked.
 */
export function insigniaCodexCard(state) {
  // Badge and title side by side, even at phone width: a fixed badge box, then the title.
  const row = (badge, title, code, held, now) => `<li class="region-row codex-row"${now ? ' style="font-weight:700"' : ''}><span style="display:flex;align-items:center;gap:.55rem;min-width:0"><span class="codex-badge" style="flex:0 0 46px;display:flex;justify-content:center">${badge || '<small class="muted" style="white-space:nowrap">—</small>'}</span><span class="codex-title" style="min-width:0">${esc(title)}</span></span><small>${esc(code)}${now ? ' · now' : held ? ' · ✔' : ''}</small></li>`;
  try {
    const svc = state.military?.service;
    if (svc) {
      const ladders = ranksOf(svc);
      const held = new Set((svc.ranks ?? []).map((r) => r.code));
      const now = `${svc.nation ? (svc.track === 'enlisted' ? 'OR' : 'OF') : svc.track === 'officer' ? 'O' : svc.track === 'warrant' ? 'W' : 'E'}-${svc.grade + 1}`;
      const part = (track, label) => {
        const titles = ladders[track] ?? [];
        if (!titles.length) return '';
        const prefix = svc.nation ? (track === 'enlisted' ? 'OR' : 'OF') : { enlisted: 'E', warrant: 'W', officer: 'O' }[track];
        if (svc.nation && track === 'warrant') return '';
        const items = titles.map((t, i) => {
          const code = `${prefix}-${i + 1}`;
          const title = periodRank(svc.nation, svc.branch, track, i, t);
          return row(militaryInsignia(code, svc.nation ?? null, { branch: svc.branch, title }), title, code, held.has(code) && track === svc.track, code === now && track === svc.track);
        }).join('');
        return `<h4 class="sub">${label}</h4><ul class="history">${items}</ul>`;
      };
      return card('Insignia Codex', `${part('enlisted', 'Enlisted')}${part('warrant', 'Warrant officers')}${part('officer', 'Officers')}<p class="fine">Every rank of your service as it is worn this year.</p>`, { icon: '📖', summary: `${ladders.enlisted.length + ladders.officer.length + (ladders.warrant?.length ?? 0)} ranks` });
    }
    const job = state.career?.job;
    if (!job || !serviceOfJob(job)) return '';
    const profession = getProfession(job.professionId);
    const levels = profession?.levels ?? [];
    if (!levels.length) return '';
    const cc = state.character.countryId ?? 'US';
    const held = new Set([...(job.rungs ?? []).map((r) => r.levelId), ...(state.career.history ?? []).filter((h) => h.professionId === job.professionId).flatMap((h) => (h.rungs ?? []).map((r) => r.levelId))]);
    const badges = levels.map((l) => ({ l, b: jobInsignia({ ...job, levelId: l.id }, profession, cc) }));
    const sb = serviceBadge(job, profession, cc);
    if (!badges.some((x) => x.b) && !sb) return '';
    const items = badges.map(({ l, b }) => row(b, job.titleMap?.[l.id] ?? l.title, l.track === 'mgmt' ? 'command' : '', held.has(l.id), l.id === job.levelId)).join('');
    const none = !badges.some((x) => x.b);
    return card('Insignia Codex', `${sb ? `<p>${sb.svg} <b>Service badge:</b> ${esc(sb.label)} <small class="muted">${sb.note ? `${esc(sb.note)} ` : ''}Worn at every grade; not a rank.</small></p>` : ''}${none ? '<p class="fine">This service wears no rank insignia: grades show on paper, not on the uniform.</p>' : `<h4 class="sub">Rank insignia</h4><ul class="history">${items}</ul>`}<p class="fine">As worn this year. A dash: no rank insignia at that grade (the plain uniform).</p>`, { icon: '📖', summary: `${levels.length} ranks` });
  } catch { return ''; }
}

/** Protection work: your principal, the danger to them, and your record. */
export function principalCard(state) {
  if (!onProtection(state) || !state.protectionDuty?.principal) return '';
  const d = state.protectionDuty;
  const t = principalThreat(state);
  return card('Your Principal', kv([
    ['Protecting', esc(d.principal.name)],
    ['Threat to them', `${t >= 60 ? '<span class="neg">High</span>' : t >= 35 ? 'Real' : 'Low'} <small class="muted">(${t})</small>`],
    ['On the detail since', `age ${d.assignedAge ?? d.since}`],
    d.saves ? ['Times you shielded them', d.saves] : null,
    d.injuries ? ['Wounded on duty', d.injuries] : null,
  ].filter(Boolean)), { icon: '🕴️', summary: esc(d.principal.kind) });
}
