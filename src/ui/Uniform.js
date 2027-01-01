/**
 * The uniform, the badges of rank held over a life, and the qualification badges earned.
 *
 *   uniformCard        a drawn figure in the uniform of the service and the day: scarlet before
 *                      khaki in Britain, Union blue then olive drab in America, the Kaiser's blue
 *                      then field grey, camouflage from the 1980s; a shako, a spiked helmet or a
 *                      kepi, a peaked cap, a beret; a skirt in a women's corps; the badge of rank on
 *                      the sleeve or shoulder, the ribbons and the qualification badges on the breast.
 *   insigniaHistoryCard  every rank held, with its badge as it was worn then, and the year.
 *   qualBadges         wings, the parachutist's badge, tabs: each from the year it was first awarded.
 */
import { armColour, armOf, ARM_NAMES } from '../modules/military/Formations.js';
import { patternOf, liveryFor } from './UniformPatterns.js';
import { esc, card, disclosure } from './Components.js';
import { militaryInsignia, jobInsignia, serviceBadge, volunteerInsignia, setBadgeYear } from './Insignia.js';
import { rankOf, branchOf } from '../modules/military/MilitaryEngine.js';
import { commissionRecord } from '../modules/military/ForeignCommissionRank.js';
import { QUALS } from '../modules/military/Schools.js';
import { yearNow, setEraYear, periodTitle } from '../modules/world/Eras.js';
import { getProfession } from '../modules/career/JobTrees.js';
import { workOutfit, jobDress, peakBraid, rankShare, assignmentOutfit } from './Workwear.js';
import { civilianSvg } from './Civilian.js';
import { volunteerDress } from './VolunteerDress.js';
import { departmentPatch } from './Badges.js';
import { addressOf, badgeTier } from '../modules/career/BadgeNumbers.js';
import { keepsakeJob, finalBadge } from '../modules/career/Keepsakes.js';
import { SERVICES as VOL_SERVICES } from '../modules/emergency/EmergencyEngine.js';
import { womensService } from '../modules/military/WomensServices.js';
import { emergent, techKnown, namedWars } from '../modules/industry/IndustryEngine.js';
import { COMMONWEALTH_FORCES } from './Insignia.js';
import { figureLook, headShift } from './Figure.js';
import { paradeBelt, paradeSword, ribbonsOnDuty, stripesOf, ribbonLayout, medalLayout } from './DressRules.js';
import { wornHonours } from './WornHonours.js';
import { medalArt } from './HonourPatterns.js';
import { arrange, neckSvg, sashSvg, starsSvg, heroSvg } from './NeckHonours.js';
import { shading, pockets } from './Tailoring.js';
import { overseasBars, serviceStripes, zoneMonths } from './ServiceStripes.js';
import { rankDressOf, rankCloth, rankFinish } from './RankDress.js';
import { militaryDress } from './MilitaryRankDress.js';
import { flyingRole as flyingRoleOf } from '../modules/military/EarnedWings.js';
import { earnedWings, wornWings, wingsLine } from './WornWings.js';
import { rankPlacement, drawRank } from './RankPlacement.js';
import { unshine } from './MetalFinish.js';
import { militaryWings, jumpBadge, civilWings, JUMP_FROM } from './Wings.js';
import { MOS } from '../modules/military/MOS.js';

/**
 * The job you dress for: your career's, or an elected office that is itself a uniformed post (the
 * county Sheriff resigns their deputy's job to take office, but wears the uniform and the star).
 * The office's stand-in job draws the uniform only: no pay, no ladder.
 */
/** Chevrons (an NCO's stripes) go on the sleeve; bars, pips, stars and slides on the shoulder or collar. */
/** Badges worn on the cap or helmet, not the breast: plates, cap badges and stars, cockades, the Polizeistern, the grenade. */
const CAP_BADGE = /plate|cap badge|cap star|cockade|Polizeistern|grenade|Volkspolizei star/i;
const CHEVRON = /M4 \d+(\.\d+)? L17 \d+(\.\d+)? L30/;
const OFFICE_DUTY = new WeakMap();
export function dutyJob(state) {
  const job = state?.career?.job;
  if (job) return job;
  const o = state?.politics?.office;
  if (o?.id !== 'sheriff') return null;
  const cached = OFFICE_DUTY.get(o);
  if (cached) return cached;
  const duty = { professionId: 'sheriff', levelId: 'undersheriff', title: 'Sheriff', baseTitle: 'Sheriff', track: 'mgmt', grade: 9, employer: { name: 'County Sheriff\'s Office', size: 'large' }, yearsAtEmployer: Math.max(0, (state.character.age ?? 0) - (o.startAge ?? state.character.age)), startAge: o.startAge, elected: true, virtual: true };
  OFFICE_DUTY.set(o, duty);
  return duty;
}


const born = (state) => state.character.birthYear ?? yearNow(state) - state.character.age;
const GOLD = '#d4a017';
const SILVER = '#c9ced6';

/* ------------------------------------------------------------------ */
/* Qualification badges                                                 */
/* ------------------------------------------------------------------ */

/** When each badge was first awarded (American dates; others near enough), and how it's drawn. */
const QUAL_BADGES = {
  airborne: { from: 1941, tech: 'aviation', label: 'Parachutist wings' },
  jumpmaster: { from: 1949, tech: 'aviation', label: 'Senior parachutist wings' },
  airAssault: { from: 1974, tech: 'jet', label: 'Air Assault badge' },
  rangerSchool: { from: 1950, tab: 'RANGER', label: 'Ranger tab' },
  pathfinder: { from: 1964, tech: 'aviation', label: 'Pathfinder badge' },
  freefall: { from: 1994, tech: 'jet', label: 'Freefall parachutist badge' },
  combatDiver: { from: 1964, label: 'Combat diver badge' },
  expertBadge: { from: 1944, label: 'Expert badge' },
};
const tab = (text, color = '#1f1f1f', fill = '#e2b52f') => `<svg class="insignia-svg" viewBox="0 0 64 18" width="64" height="18"><rect x="1" y="1" width="62" height="16" rx="3" fill="${color}"/><text x="32" y="13" font-size="10" font-weight="700" text-anchor="middle" fill="${fill}">${esc(text)}</text></svg>`;
/**
 * Who flies, from the military job: pilots and aviators wear pilots' wings, flight engineers and
 * aircrewmen aircrew wings; mechanics and air traffic controllers none. (Old saves without a job:
 * aviation officers are pilots, aviation enlisted aircrew.)
 */
export const flyingRole = flyingRoleOf;
/** The wings a tour earned, drawn as worn in the year (null if it earned none, or none yet existed). */
export function tourWings(state, t, year) {
  const fly = flyingRole(t);
  if (!fly) return null;
  const spec = { cc: t.nation ?? 'US', branch: t.branch, ...fly, yos: t.yearsOfService ?? 0 };
  const w = militaryWings(spec, year);
  // Where the world runs itself, flyers have wings once there is flight, whatever the calendar says:
  // their country's first pattern (or plain wings where its pattern's years fall in a gap).
  if (w || !live(state)) return w;
  return militaryWings(spec, Math.max(year, 1918)) ?? militaryWings({ ...spec, cc: 'XX' }, Math.max(year, 1918));
}

/** In a world that runs itself, a badge exists once what it needs is invented (wings with aviation, the helicopter's air-assault badge with the jet age); on history's dates, from its year. */
const live = (state) => Boolean(state.industry) && emergent(state);
const badgeExists = (state, b, year, from = b.from) => (live(state) ? !b.tech || techKnown(state, b.tech) : year >= from);

/** Badges earned in every spell of service: [{ label, svg, year }], each only once it existed. */
export function qualBadges(state) {
  const tours = [state.military?.service, ...(state.military?.history ?? [])].filter(Boolean);
  const y0 = born(state);
  const out = [];
  const seen = new Set();
  for (const t of tours) {
    for (const [id, age] of Object.entries(t.schools ?? {})) {
      const b = QUAL_BADGES[id];
      const year = y0 + age;
      if (!b || seen.has(id) || !badgeExists(state, b, year, id === 'airborne' ? JUMP_FROM[t.nation ?? 'US'] ?? b.from : b.from)) continue;
      seen.add(id);
      out.push({ id, label: QUALS[id]?.badge ?? b.label, svg: b.tab ? tab(b.tab) : jumpBadge(id, t.nation ?? 'US'), year });
    }
    // A combat infantryman's badge (from 1943), for infantry who served in combat.
    if (t.specialty === 'infantry' && (t.combatTours ?? 0) > 0 && !seen.has('cib') && !t.nation) {
      const year = Math.max(live(state) ? 0 : 1943, y0 + (t.startAge ?? t.joinedAge ?? 18));
      // Where the world runs itself, the badge comes after a great war has taught armies to honour the infantry.
      if (year <= yearNow(state) && (!live(state) || Object.values(namedWars(state)).some((w) => w.until != null && w.until <= yearNow(state)))) { seen.add('cib'); out.push({ label: 'Combat Infantryman Badge', svg: `<svg class="insignia-svg" viewBox="0 0 44 20" width="44" height="20"><rect x="2" y="5" width="40" height="9" rx="2" fill="#2456a6"/><path d="M8 10 H36" stroke="${SILVER}" stroke-width="2"/><path d="M4 16 Q22 22 40 16" fill="none" stroke="${SILVER}" stroke-width="1.5"/></svg>`, year }); }
    }
  }
  // Wings: every pair earned, with who awarded them, when and where the flying was taught (the record:
  // modules/military/EarnedWings.js; ui/WornWings.js). The first is "wings"; later pairs follow it.
  if (!live(state) || techKnown(state, 'aviation')) {
    earnedWings(state).forEach((e, i) => { const w = tourWings(state, { nation: e.cc === 'US' ? undefined : e.cc, branch: e.branch, mos: null, specialty: 'aviation', track: e.role === 'aircrew' ? 'enlisted' : 'officer' }, e.year); const svg = e.role === 'astronaut' ? wornWings(state, state.military?.service ?? state.military?.history?.at(-1), e.year).own?.svg : w?.svg; if (svg) out.push({ id: i ? `wings${i + 1}` : 'wings', label: wingsLine(e), svg, year: e.year, entry: e }); });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Service marks: what the sleeve says about the years                 */
/* ------------------------------------------------------------------ */

const markSvg = (w, body, h = 26) => `<svg class="insignia-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
/**
 * Marks of the record, from what you actually did: service stripes (hash marks, a stripe for each
 * three years of enlisted service in America; good-conduct chevrons, point up, for a British
 * private or lance corporal's four, eight and twelve years), wound stripes (one for each wound,
 * once a great war has made them a thing armies give), overseas bars (one a deployment), and the
 * long-service badge at fifteen years. Uniformed civilians wear service bars (one each five years).
 */
export function serviceMarks(state) {
  const out = [];
  const svc = state.military?.service ?? (state.military?.history ?? []).at(-1);
  if (svc) {
    const yos = svc.yearsOfService ?? 0;
    const cw = COMMONWEALTH_FORCES.includes(svc.nation ?? 'US') && svc.nation;
    if (svc.track === 'enlisted' && yos >= 3) {
      if (cw && (svc.grade ?? 0) <= 2 && yos >= 4) {
        const n = Math.min(3, Math.floor(yos / 4));
        out.push({ label: `Good-conduct chevrons (${n})`, svg: markSvg(30, Array.from({ length: n }, (_, i) => `<path d="M4 ${8 + i * 5} L15 ${16 + i * 5} L26 ${8 + i * 5}" fill="none" stroke="${GOLD}" stroke-width="2.6"/>`).join('')) });
      } else if (!cw) {
        // The American services count three years a stripe in the Army, four at sea (ui/ServiceStripes.js).
        const us = !svc.nation ? serviceStripes(svc, yearNow(state)) : null;
        const per = us?.n ? us.years / us.n : 3;
        const n = Math.min(10, us ? us.n : Math.floor(yos / 3));
        if (n) out.push({ label: `Service stripes: ${n * per} years`, svg: markSvg(16 + Math.min(5, n) * 5, Array.from({ length: Math.min(5, n) }, (_, i) => `<path d="M${4 + i * 5} 22 L${10 + i * 5} 4" stroke="${GOLD}" stroke-width="2.4"/>`).join('')) });
      }
    }
    const wounds = svc.wounds ?? 0;
    const woundsHonoured = live(state) ? Object.values(namedWars(state)).some((w) => w.from <= yearNow(state)) : yearNow(state) >= 1916;
    if (wounds > 0 && woundsHonoured) out.push({ label: `Wound stripe${wounds > 1 ? 's' : ''} (${wounds})`, svg: markSvg(8 + Math.min(4, wounds) * 6, Array.from({ length: Math.min(4, wounds) }, (_, i) => `<rect x="${4 + i * 6}" y="4" width="3" height="18" fill="${GOLD}"/>`).join('')) });
    // One overseas bar for each six months in a war zone (the US Army's; the gold chevrons of 1918).
    const ob = overseasBars(svc, yearNow(state));
    if (ob.n) out.push({ label: `Overseas ${ob.style === 'chevron' ? 'chevrons' : 'bars'} (${ob.n}): ${zoneMonths(svc)} months in a war zone`, svg: markSvg(30, Array.from({ length: Math.min(4, ob.n) }, (_, i) => (ob.style === 'chevron' ? `<path d="M5 ${9 + i * 5} L15 ${4 + i * 5} L25 ${9 + i * 5}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>` : `<rect x="3" y="${4 + i * 5}" width="24" height="3" fill="${GOLD}"/>`)).join('')) });
    if (yos >= 15) out.push({ label: 'Long-service badge', svg: markSvg(26, `<circle cx="13" cy="13" r="10" fill="none" stroke="${SILVER}" stroke-width="2"/><text x="13" y="17" font-size="10" text-anchor="middle" fill="${SILVER}">${Math.floor(yos / 5) * 5}</text>`) });
  }
  const job = dutyJob(state);
  if (job && serviceLike(job) && (job.yearsAtEmployer ?? 0) >= 5) {
    const n = Math.min(6, Math.floor(job.yearsAtEmployer / 5));
    out.push({ label: `Service bars: ${n * 5} years`, svg: markSvg(30, Array.from({ length: n }, (_, i) => `<rect x="3" y="${3 + i * 4}" width="24" height="2.4" fill="${GOLD}"/>`).join('')) });
  }
  return out;
}
const serviceLike = (job) => /police|sheriff|trooper|fire|ems|corrections|jail|gendarm|border|warden/i.test(getProfession(job.professionId)?.template ?? job.professionId ?? '');

/* ------------------------------------------------------------------ */
/* Badges of rank held                                                  */
/* ------------------------------------------------------------------ */

/** Every rank held, in uniform or a uniformed civilian service: [{ year, title, badge, where }], oldest first. */
/**
 * One rank held from `year` to `end`: its badge as first worn, and again each time the service changed
 * the pattern while you held it (the US Army's chevrons of 1920 and 1958, a police force's new
 * epaulettes): those rows carry `repattern`, the badge before (`was`) and the badge after.
 */
function repatterned(rows, { year, end, title, where, draw, skipBare = false }) {
  let badge = draw(year);
  if (badge || !skipBare) rows.push({ year, title, badge, where });
  for (let yy = year + 1; yy <= Math.min(end, year + 60); yy++) {
    const next = draw(yy);
    if (next && next !== badge) {
      rows.push({ year: yy, title, badge: next, was: badge, where, repattern: true });
      badge = next;
    }
  }
}

export function ranksHeld(state) {
  const y0 = born(state);
  const now = yearNow(state);
  const rows = [];
  const tours = [...(state.military?.history ?? []), ...(state.military?.service ? [state.military.service] : [])];
  try {
    for (const t of tours) {
      const where = (() => { try { return branchOf(t).name; } catch { return t.branch; } })();
      const list = t.ranks?.length ? t.ranks : t === state.military.service ? [{ title: rankOf(t).title, age: t.joinedAge ?? state.character.age, code: rankOf(t).code, branch: t.branch, nation: t.nation }] : t.rankCode ? [{ title: t.rankTitle, age: t.endAge, code: t.rankCode, branch: t.branch, nation: t.nation }] : [];
      list.forEach((r, i) => {
        const year = y0 + r.age;
        const draw = (yy) => { setEraYear(yy); setBadgeYear(yy); return r.code ? militaryInsignia(r.code, r.nation ?? t.nation ?? null, { branch: r.branch ?? t.branch, title: r.title }) : ''; };
        const end = y0 + (list[i + 1]?.age ?? (t === state.military.service ? state.character.age : t.endAge ?? r.age));
        repatterned(rows, { year, end, title: r.title, where, draw });
      });
    }
    const jobs = [...(state.career?.history ?? []), ...(dutyJob(state) ? [dutyJob(state)] : [])];
    for (const j of jobs) {
      const profession = getProfession(j.professionId);
      const rungs = (j.rungs ?? []).filter((r) => r.levelId);
      rungs.forEach((r, i) => {
        const year = y0 + r.age;
        const draw = (yy) => { setEraYear(yy); setBadgeYear(yy); return jobInsignia({ ...j, levelId: r.levelId }, profession, state.character.countryId ?? 'US') ?? ''; };
        const end = y0 + (rungs[i + 1]?.age ?? (j === dutyJob(state) ? state.character.age : j.endAge ?? r.age));
        repatterned(rows, { year, end, title: periodTitle(r.title, state.character.gender), where: j.employerName ?? j.employer?.name ?? profession?.name ?? '', draw, skipBare: true });
      });
    }
  } finally { setEraYear(now); setBadgeYear(null); }
  return rows.sort((a, b) => a.year - b.year);
}

/** The badge of the highest rank held in life (the last one worn), for the gravestone and the family tree. */
export function peakBadge(state) {
  try {
    const rows = ranksHeld(state).filter((r) => r.badge);
    const last = rows.at(-1);
    return last ? { svg: last.badge, label: last.title } : null;
  } catch { return null; }
}

/** The shield (or star, or fire badge) for the gravestone: the one you wore last, with how you were known. */
export function shieldOnStone(state) {
  try {
    const job = dutyJob(state);
    let a = null;
    try { a = job ? addressOf(state, job) : null; } catch { a = null; }
    if (job && a) { const b = serviceBadge(job, getProfession(job.professionId), state.character.countryId ?? 'US'); return b?.svg ? { svg: b.svg, label: a } : null; }
    const k = finalBadge(state);
    if (!k) return null;
    const b = serviceBadge(keepsakeJob(k), getProfession(k.professionId), k.country);
    return b?.svg ? { svg: b.svg, label: k.address } : null;
  } catch { return null; }
}

/** The badges kept in a drawer at home, oldest first (career/Keepsakes.js). */
export function keepsakeCard(state) {
  const ks = (state.keepsakes ?? []).filter((k) => k.kind === 'badge');
  if (!ks.length) return '';
  const cells = ks.map((k) => {
    let svg = '';
    try { svg = serviceBadge(keepsakeJob(k), getProfession(k.professionId), k.country)?.svg ?? ''; } catch { svg = ''; }
    return `<figure style="margin:0;text-align:center;width:84px">${svg}<figcaption class="fine">${esc(k.title)}<br><span class="muted">${esc(k.employer)} · to age ${k.age}</span></figcaption></figure>`;
  }).join('');
  return card('🗃️ Badges Kept', `<p class="fine muted">Each promotion retired a badge; you kept them.</p><div style="display:flex;flex-wrap:wrap;gap:.5rem">${cells}</div>`);
}

/** Specialist units wear a shoulder flash: police units (SWAT, K-9, traffic…) and fire service teams (hazmat, rope rescue…). */
const UNIT_FLASH = {
  k9: ['K-9', '#3a2a1a'], swat: ['SWAT', '#1a1a1a'], traffic: ['TRAFFIC', '#1d3a6b'], narcotics: null, gang: ['GANG UNIT', '#2a2a2a'], negotiator: ['CNT', '#3a2a5a'],
  sro: ['SRO', '#1d3a6b'], instructor: ['ACADEMY', '#2f4f3a'], ia: null, protection: ['PROTECTION', '#1a1a1a'],
  medic: ['MEDIC', '#2f6b3a'], hazmat: ['HAZMAT', '#b38a00'], techRescue: ['RESCUE', '#b3202a'], dive: ['DIVE', '#1d5a8b'], strike: ['STRIKE TEAM', '#8b3a1a'], training: ['TRAINING', '#2f4f3a'], union: null,
};
const flash = (word, color) => `<svg class="insignia-svg" viewBox="0 0 40 34" width="40" height="34" aria-hidden="true"><path d="M4 4 H36 V22 Q20 34 4 22 Z" fill="${color}" stroke="${GOLD}" stroke-width="1.2"/><text x="20" y="${word.length > 7 ? 16 : 17}" font-size="${word.length > 7 ? 5.2 : 7}" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">${esc(word)}</text></svg>`;
export function unitFlashes(state) {
  const ids = [state.police?.unit, ...Object.keys(state.fireLife?.teams ?? {})].filter(Boolean);
  // Plain-clothes work (narcotics, internal affairs) and union posts wear no flash.
  return ids.map((id) => UNIT_FLASH[id] && { id, svg: flash(...UNIT_FLASH[id]), label: UNIT_FLASH[id][0] }).filter(Boolean);
}
/** Promotion exams passed (the sergeants' and inspectors' exams, the lists, the concours). */
function examsPassed(state) {
  const out = [];
  const jobs = [...(state.career?.history ?? []), ...(dutyJob(state) ? [dutyJob(state)] : [])];
  const y0 = state.character.birthYear;
  for (const j of jobs) {
    const p = getProfession(j.professionId);
    for (const [levelId, age] of Object.entries(j.qualified ?? {})) {
      const level = p?.levels.find((l) => l.id === levelId);
      if (level) out.push({ year: y0 + age, label: `Qualified for ${periodTitle(j.titleMap?.[levelId] ?? level.title, state.character.gender, j.professionId)}` });
    }
  }
  return out.sort((a, b) => a.year - b.year);
}

export function insigniaHistoryCard(state) {
  const rows = ranksHeld(state);
  const quals = qualBadges(state);
  const marks = serviceMarks(state);
  let sb = null;
  try { const j = dutyJob(state); if (j && !state.military?.service) sb = serviceBadge(j, getProfession(j.professionId), state.character.countryId ?? 'US'); } catch { sb = null; }
  const flashes = unitFlashes(state);
  const exams = examsPassed(state);
  if (!rows.length && !quals.length && !marks.length && !sb && !flashes.length && !exams.length) return '';
  // The strip: every badge worn, oldest first, with the year it went up (a rank held twice shows once per promotion).
  const worn = rows.filter((r, i) => r.badge && (r.repattern || !(i && rows[i - 1].title === r.title && rows[i - 1].where === r.where)));
  const strip = worn.length >= 2 ? `<ol class="rank-strip" aria-label="Ranks held">${worn.map((r) => `<li title="${esc(r.title)} · ${esc(r.where)}"><span class="badge">${r.badge}</span><small><b>${r.year}</b><br>${r.repattern ? '<i>new pattern</i>' : esc(r.title.length > 22 ? `${r.title.slice(0, 20)}…` : r.title)}</small></li>`).join('')}</ol>` : '';
  const list = rows.map((r) => (r.repattern ? `<li class="region-row"><span>${r.was || '<span class="muted">—</span>'} → ${r.badge} <b>${esc(r.title)}</b>: new insignia</span><small>${r.year} · the pattern changed, the rank didn't</small></li>` : `<li class="region-row"><span>${r.badge || '<span class="muted">—</span>'} <b>${esc(r.title)}</b></span><small>${r.year} · ${esc(r.where)}</small></li>`)).join('');
  const q = quals.map((b) => `<li class="region-row"><span>${b.svg} ${esc(b.label)}</span><small>${b.year}</small></li>`).join('');
  return card('Badges of Rank', () => `${strip}${list ? `<ul class="history">${list}</ul>` : ''}${q ? `<h4 class="sub">Qualification badges</h4><ul class="history">${q}</ul>` : ''}${marks.length ? `<h4 class="sub">Service marks</h4><ul class="history">${marks.map((m) => `<li class="region-row"><span>${m.svg} ${esc(m.label)}</span></li>`).join('')}</ul>` : ''}${flashes.length ? `<h4 class="sub">Unit flashes</h4><ul class="history">${flashes.map((f) => `<li class="region-row"><span>${f.svg} ${esc(f.label)}</span><small>worn on the shoulder</small></li>`).join('')}</ul>` : ''}${exams.length ? `<h4 class="sub">Promotion exams passed</h4><ul class="history">${exams.map((e) => `<li class="region-row"><span>📝 ${esc(e.label)}</span><small>${e.year}</small></li>`).join('')}</ul>` : ''}${sb ? `<h4 class="sub">Service badge</h4><ul class="history"><li class="region-row"><span>${sb.svg} ${esc(sb.label)}</span><small>${sb.note ? esc(sb.note) : 'not a rank'}</small></li></ul>` : ''}<p class="fine">Rank insignia as worn in their year, with each change of pattern while you held a rank; badges and marks apart.</p>`, { icon: '🎖️', summary: rows.length ? esc(rows.at(-1).title) : '' });
}

/* ------------------------------------------------------------------ */
/* The uniform                                                           */
/* ------------------------------------------------------------------ */

/**
 * Parade (and mess) dress by country and year: the colours actually worn, and a trouser stripe only
 * where there was one. The US Army's olive drab and "pinks" (to 1954), Army Green (to 2015) and the
 * blue ASU (2008–20), then "pinks and greens" again; Britain's scarlet, then No. 1 blues; Germany's
 * Prussian blue, field grey, then Bundeswehr grey; Soviet khaki (sea-green for officers' parade dress);
 * France's horizon blue after 1915 and khaki after 1945; the olive of India, China and Japan's JSDF.
 */
function dressCloth(cc, branch, y, civil, officer = false) {
  if (civil === 'police' || civil === 'fire' || civil === 'ems') return { coat: '#141b30', legs: '#141b30', stripe: civil === 'fire' ? '#c0242f' : null };
  if (['navy', 'coastguard'].includes(branch)) return { coat: '#141b30', legs: '#141b30' };
  if (branch === 'airforce') {
    if (y < 1920) return { coat: '#8a7a4a', legs: '#8a7a4a' };
    if (cc === 'US') return y < 1947 ? { coat: '#5e5e36', legs: '#9a8c74' } : { coat: '#22356b', legs: '#22356b' };
    if (cc === 'DE' && y < 1946) return { coat: '#5c6a7a', legs: '#5c6a7a' };
    if (cc === 'RU') return { coat: '#2f3f5b', legs: '#2f3f5b', stripe: officer && y >= 1943 ? '#3a7ab8' : null };
    return { coat: '#4b5f83', legs: '#4b5f83' };
  }
  if (branch === 'marines' && cc === 'US') return { coat: '#141b30', legs: '#3b5a8c', stripe: '#b3202a' };
  const COMMONWEALTH = ['GB', 'CA', 'AU', 'NZ'];
  if (COMMONWEALTH.includes(cc)) return y < 1914 ? { coat: '#b3202a', legs: '#1d1d2b', stripe: '#b3202a' } : y < 1946 ? { coat: '#8a7a4a', legs: '#8a7a4a' } : { coat: '#1d2540', legs: '#1d2540', stripe: '#b3202a' };
  if (cc === 'IN' || cc === 'PK' || cc === 'BD') return y < 1914 ? { coat: '#b3202a', legs: '#1d1d2b' } : y < 1947 ? { coat: '#8a7a4a', legs: '#8a7a4a' } : { coat: '#5a5a3a', legs: '#5a5a3a' };
  if (cc === 'US') {
    if (y < 1902) return { coat: '#22335e', legs: '#5b7fb0', stripe: officer ? GOLD : null };
    if (y < 1954) return { coat: '#5e5e36', legs: officer ? '#9a8c74' : '#5e5e36' };
    if (y < 2008) return { coat: '#4a5233', legs: '#4a5233' };
    if (y < 2020) return { coat: '#1f2a44', legs: '#2f4a7a', stripe: GOLD };
    return { coat: '#4f5a3f', legs: '#8c7a62' };
  }
  if (cc === 'DE' || cc === 'AT') return y < 1910 ? { coat: '#2a3a5e', legs: '#1d1d22', stripe: '#b3202a' } : y < 1946 ? { coat: '#6b6f5e', legs: '#6b6f5e', stripe: officer ? '#b3202a' : null } : { coat: '#5f6355', legs: '#3a3c36' };
  if (cc === 'FR') return y < 1915 ? { coat: '#2a3a66', legs: '#b3202a' } : y < 1945 ? { coat: '#7b8aa3', legs: '#7b8aa3' } : { coat: '#8a7a4a', legs: '#8a7a4a' };
  if (cc === 'RU' || cc === 'UA' || cc === 'BY') return y < 1917 ? { coat: '#2f3f2f', legs: '#2f3f2f', stripe: '#b3202a' } : y < 1992 ? { coat: officer && y >= 1958 ? '#3e5a5b' : '#5b6340', legs: officer && y >= 1958 ? '#3e5a5b' : '#5b6340', stripe: officer ? '#b3202a' : null } : { coat: '#3f4a3a', legs: '#3f4a3a', stripe: officer ? '#b3202a' : null };
  if (cc === 'JP') return y < 1946 ? { coat: '#7a6a3a', legs: '#7a6a3a' } : { coat: '#3f4f3a', legs: '#3f4f3a' };
  if (cc === 'CN' || cc === 'KP' || cc === 'VN') return { coat: '#4f5a3a', legs: '#4f5a3a', stripe: cc === 'KP' ? '#b3202a' : null };
  return y < 1914 ? { coat: '#1d2540', legs: '#1d2540', stripe: '#b3202a' } : { coat: '#4f5a3a', legs: '#4f5a3a' };
}
/** What parade dress adds: medals in place of ribbons, white gloves, a sword for officers, the trouser stripe. */
function dressExtras(state, officer, c, civil, { cc = state.character.countryId ?? 'US', branch = null, drop = 0, skirt = false } = {}) {
  // Full-size medals replace the ribbon bar: four to a row across the left breast (inside x 62–79),
  // each on its own ribbon with the disc below; further rows hang below the first (ui/DressRules.js
  // medalLayout). In their order of wear, the senior nearest the centre of the chest.
  // As worn this year (ui/WornHonours.js): a period pattern's own ribbon and badge, drawn small.
  // Neck badges, a grand cross's sash and breast stars, and the Gold Stars, each where it is worn (ui/NeckHonours.js).
  const placed = arrange(wornHonours(state, cc));
  const order = placed.breast;
  const mounted = medalLayout(order.length);
  const medals = mounted.at.map(({ x, y: yy }, i) => {
    const h = order[i];
    // medalArt draws in a 20×34 box with a 12-wide ribbon from x 4: scaled so the ribbon is 3.6 wide; a neck badge hangs on the bar like the rest.
    if (h.pattern) return `<g data-medal="${i}"><title>${esc(h.name ?? '')}</title><g data-pattern="${esc(h.pattern.family ?? '')}" transform="translate(${(x - 1.2).toFixed(2)} ${yy}) scale(.3)">${medalArt({ ...h.pattern, badge: { ...h.pattern.badge, neck: false } })}</g></g>`;
    const ribbon = stripeRects(stripesOf(h), x, yy, 3.6, 3.4);
    return `<g data-medal="${i}"><title>${esc(h.name ?? '')}</title>${ribbon}<circle cx="${(x + 1.8).toFixed(2)}" cy="${(yy + 5.2).toFixed(2)}" r="1.65" fill="${/gold|Cross|Star/i.test(h.name ?? '') ? GOLD : SILVER}" stroke="rgba(0,0,0,.35)" stroke-width=".3"/></g>`;
  }).join('') + moreMark(mounted);
  const y = yearNow(state);
  const rule = { officer, civil };
  // The sword hangs at the left hip (the viewer's right), its hilt just inside the gloved hand, from
  // the slings of the belt: a black scabbard with gilt mounts in the navies, steel or brown leather elsewhere.
  const kind = paradeBelt(cc, branch, y, rule);
  const naval = ['navy', 'coastguard'].includes(branch);
  const scabbard = naval ? '#141414' : kind === 'samBrowne' ? '#6b3e1e' : SILVER;
  const sword = paradeSword(cc, branch, y, rule)
    ? `<path d="M79.6 96 L83.6 101 M79.6 96 L84.8 108" stroke="${kind === 'samBrowne' ? '#6b3e1e' : '#141414'}" stroke-width=".7"/><path d="M83 95.6 L89.4 142" stroke="${scabbard}" stroke-width="2.2" stroke-linecap="round"/><path d="M88.9 138.4 L89.5 142.6" stroke="${GOLD}" stroke-width="2.4"/><path d="M82 87.6 L82.8 94.6" stroke="${naval ? '#f2efe6' : '#2a2a2a'}" stroke-width="1.6" stroke-linecap="round"/><path d="M79.6 95 Q82.6 97 85.6 95.2" stroke="${GOLD}" stroke-width="1.3" fill="none"/>${GLOVE(86)}`
    : '';
  // (A skirt has no seams to stripe: the WRAC's and the WAC's parade skirts were plain.)
  const stripe = c.stripe && !skirt ? `<rect x="56" y="104" width="2" height="48" fill="${c.stripe}"/><rect x="62" y="104" width="2" height="48" fill="${c.stripe}"/>` : '';
  // The cross-strap runs from the right shoulder (the viewer's left) to the left hip.
  const strap = (col) => `<path d="M46 46.5 L79 95" stroke="${col}" stroke-width="2.4"/><rect x="40" y="94" width="40" height="3" fill="${col}"/><rect x="58.6" y="94.2" width="2.8" height="2.6" fill="none" stroke="${GOLD}" stroke-width=".5"/>`;
  const belt = kind === 'samBrowne' ? strap('#6b3e1e')
    : kind === 'policeSam' ? strap(['US', 'CA'].includes(cc) ? '#141414' : '#6b3e1e')
      : kind === 'white' ? '<rect x="40" y="94" width="40" height="3" fill="#f4f4f4"/>' : '';
  const medalsEnd = 53.5 + drop + Math.ceil(Math.max(1, mounted.at.length) / (order.length > 8 ? 5 : 4)) * 8.6 + 1.6;
  return `${sashSvg(placed.sash)}${belt}<g transform="translate(0 ${drop.toFixed(2)})">${medals}</g>${starsSvg(placed.stars, order.length ? medalsEnd : 66)}${sword}${stripe}`;
}
/** A white-gloved hand (outlined, so it shows on a white page). */
const GLOVE = (cx) => `<circle cx="${cx}" cy="96.6" r="4.7" fill="#fafafa" stroke="rgba(0,0,0,.28)" stroke-width=".5"/>`;
/** The count of the honours a full rack has no room for, under it ("+3"). */
function moreMark({ at, more }) {
  if (!more || !at.length) return '';
  const last = at.at(-1);
  return `<text data-more="${more}" x="79" y="${(last.y + (last.h ?? 7.6) + 2.6).toFixed(2)}" font-size="2.6" text-anchor="end" fill="#e8e8e8" stroke="rgba(0,0,0,.45)" stroke-width=".15" font-family="sans-serif">+${more}</text>`;
}
/** A ribbon's stripes, each as wide as its share, across a box. */
function stripeRects(stripes, x, y, w, h) {
  const total = stripes.reduce((s, [, n]) => s + n, 0) || 1;
  let at = x;
  return stripes.map(([col, n]) => { const sw = (w * n) / total; const r = `<rect x="${at.toFixed(2)}" y="${y}" width="${(sw + 0.02).toFixed(2)}" height="${h}" fill="${col}"/>`; at += sw; return r; }).join('');
}
/** The cloth of the service in the year. */
/**
 * Police uniforms of their country and day: Prussian blue, then the green of the Schutzpolizei (1919) and
 * the Bundesländer, blue again from 2005; the militsiya's grey-blue (1958–2011); khaki in South Asia;
 * the Policía Armada's grey-brown in Spain (to 1986); Britain's black wicking shirts from the 2000s;
 * light-blue shirts in Australia and New Zealand; China's olive (to 1999); navy elsewhere.
 */
function policeCloth(cc, y) {
  const navy = { coat: '#1d2540', legs: '#1d2540' };
  if (['GB', 'IE'].includes(cc)) return y >= 2005 ? { coat: '#16161a', legs: '#16161a', vest: true } : navy;
  if (['AU', 'NZ'].includes(cc)) return y >= 1980 ? { coat: '#7a9cc6', legs: '#1d2540' } : navy;
  if (['DE', 'AT'].includes(cc)) return y < 1919 ? { coat: '#22335e', legs: '#1d1d22' } : y < 1976 ? { coat: '#3d5a40', legs: '#3d5a40' } : y < 2005 ? { coat: '#4a5e3e', legs: '#4a5e3e' } : { coat: '#22355f', legs: '#22355f' };
  if (cc === 'RU') return y < 1918 ? { coat: '#1d1d1d', legs: '#1d1d1d' } : y < 1958 ? { coat: '#2f3f5f', legs: '#2f3f5f' } : y < 2011 ? { coat: '#4b5a6b', legs: '#3b4757' } : { coat: '#2b3550', legs: '#2b3550' };
  if (['IN', 'PK', 'BD', 'LK', 'NP'].includes(cc)) return { coat: '#bba070', legs: '#bba070' };
  if (cc === 'ES') return y >= 1941 && y < 1986 ? { coat: '#6b5d45', legs: '#6b5d45' } : navy;
  if (cc === 'CN') return y >= 1984 && y < 1999 ? { coat: '#3f4f35', legs: '#3f4f35' } : navy;
  if (cc === 'JP') return y < 1946 ? { coat: '#16161a', legs: '#16161a' } : navy;
  if (cc === 'IT') return { coat: '#2a3f6a', legs: '#2a3f6a' };
  if (['US', 'CA'].includes(cc)) return y >= 1950 ? { coat: '#1f2a44', legs: '#1f2a44', tie: y < 1995 } : navy;
  return navy;
}

/**
 * Combat dress by its pattern of the day: { base, spots, shape }. America's woodland (1981), the Army's grey
 * UCP (2005) and OCP (2015, the Air Force's from 2018), the Marines' MARPAT (2002) and the Air Force's ABU
 * (2007); Britain's DPM (from the 1960s) and MTP (2010); Germany's Flecktarn (1990); a woodland elsewhere.
 * The colours are a drawing's, not a dye chart.
 */
function camoPattern(cc, branch, y) {
  const woodland = { base: '#6b7a4f', spots: ['#3f4a2f', '#6b5236', '#1f2418'], shape: 'blob' };
  if (cc === 'US') {
    if (branch === 'marines' && y >= 2002) return { base: '#5f6b48', spots: ['#3b4a2e', '#86805a', '#2a2a20'], shape: 'pixel' };
    // The Marines' ERDL "leaf" pattern (Vietnam, 1968, worn until woodland in 1981) and the P44 "frogskin" of the Pacific (1943–45).
    if (branch === 'marines' && y >= 1968 && y < 1981) return { base: '#6f7d4a', spots: ['#2f4a24', '#7a5a34', '#1d1d16'], shape: 'blob' };
    if (branch === 'marines' && y >= 1943 && y < 1946) return { base: '#7a8a5a', spots: ['#4f6a38', '#8a6e48', '#3a4a2a'], shape: 'fleck' };
    if (branch === 'airforce' && y >= 2007 && y < 2018) return { base: '#8a8a78', spots: ['#5a5f4e', '#a9a38c', '#3f4236'], shape: 'pixel' };
    if ((branch === 'army' && y >= 2015) || (branch === 'airforce' && y >= 2018)) return { base: '#a39b74', spots: ['#6f6d4a', '#4f4a35', '#c2b58a'], shape: 'blob' };
    if (branch === 'army' && y >= 2005) return { base: '#8e9285', spots: ['#6b6f63', '#b0ad9c', '#5a5c52'], shape: 'pixel' };
    return woodland;
  }
  if (cc === 'GB') return y >= 2010 ? { base: '#a39b74', spots: ['#6f6d4a', '#4f4a35', '#c2b58a'], shape: 'blob' } : { base: '#7a8256', spots: ['#5a3e28', '#2a2a1e', '#4f5a36'], shape: 'blob' };
  if (['DE', 'AT'].includes(cc) && y >= 1990) return { base: '#6f7a52', spots: ['#3a4a2a', '#2a2418', '#7a5a34'], shape: 'fleck' };
  return woodland;
}
/** A woman's service dress where the men's everyday wear was combat dress (see uniformSvg). */
function womensServiceCloth(cc, branch, y) {
  if (cc === 'US' && branch === 'marines') return { coat: '#4b5a3d', legs: '#4b5a3d' };
  const c = cloth(cc, branch, Math.min(y, 1984));
  return c.camo ? { coat: '#5e5e36', legs: '#5e5e36' } : c;
}
function cloth(cc, branch, y, civil) {
  if (civil === 'police') return policeCloth(cc, y);
  // Prison officers and customs officers: their own dark uniforms and peaked caps (not a constable's helmet).
  if (civil === 'prison') return ['GB', 'IE', 'AU', 'NZ'].includes(cc) ? { coat: '#18181f', legs: '#18181f' } : { coat: '#1f2a44', legs: '#1f2a44' };
  if (civil === 'customs') return { coat: '#1a2238', legs: '#1a2238' };
  // Ambulance crews: navy (and a peaked cap) until the green of the 2000s in Britain; navy elsewhere.
  if (civil === 'ems' && ['DE', 'AT', 'CH'].includes(cc) && y >= 1990) return { coat: '#c8202a', legs: '#c8202a' };
  if (civil === 'ems') return ['GB', 'IE', 'AU', 'NZ', 'ZA'].includes(cc) && y >= 2000 ? { coat: '#2f6b3a', legs: '#2f6b3a' } : { coat: '#1f2f4f', legs: '#1f2f4f' };
  // Turnout gear: America's tan Nomex from the 1980s; elsewhere dark kit with reflective bands (fireStripes).
  if (civil === 'fire') return ['US', 'CA'].includes(cc) && y >= 1985 ? { coat: '#b59a5a', legs: '#b59a5a', turnout: true } : { coat: '#1b2233', legs: '#1b2233', turnout: y >= 1990 };
  if (['navy', 'coastguard'].includes(branch)) return y < 1857 ? { coat: '#2a3550', legs: '#e8e4d8' } : { coat: '#1d2b4f', legs: '#1d2b4f' };
  // The first airmen wore their army's khaki (the RFC, and the RAF to 1920); the Luftwaffe its blue-grey.
  if (branch === 'airforce' && y < 1920) return { coat: '#8a7a4a', legs: '#8a7a4a' };
  if (branch === 'airforce' && cc === 'DE' && y < 1956) return { coat: '#5c6a7a', legs: '#5c6a7a' };
  // Soviet airmen wore the Army's olive with sky-blue piping and tabs (the blue tunic came with the Russian Air Force of the 1990s).
  if (branch === 'airforce' && ['RU', 'UA', 'BY'].includes(cc)) return y >= 1935 && y < 1992 ? { coat: '#5b6340', legs: '#3a3f35' } : { coat: y < 1935 ? '#3f4f6b' : '#2f3f5b', legs: '#2f3f5b' };
  if (branch === 'airforce') return y < 1947 && cc === 'US' ? { coat: '#6b6b3a', legs: '#6b6b3a' } : cc === 'US' ? { coat: '#2f4d7a', legs: '#2f4d7a' } : { coat: '#5b6f8f', legs: '#5b6f8f' };
  const camo = y >= 1985;
  if (cc === 'GB' || ['AU', 'NZ', 'CA', 'IN'].includes(cc)) return y < 1902 ? { coat: '#b3202a', legs: '#1d1d2b' } : camo ? { coat: '#6b7a4f', legs: '#6b7a4f', camo: true } : { coat: '#8a7a4a', legs: '#8a7a4a' };
  if (cc === 'DE') return y < 1910 ? { coat: '#2a3a5e', legs: '#1d1d22' } : y < 1956 ? { coat: '#6b6f5e', legs: '#6b6f5e' } : camo ? { coat: '#5f6b4f', legs: '#5f6b4f', camo: true } : { coat: '#5f6355', legs: '#5f6355' };
  if (cc === 'FR') return y < 1915 ? { coat: '#2a3a66', legs: '#b3202a' } : y < 1945 ? { coat: '#7b8aa3', legs: '#7b8aa3' } : camo ? { coat: '#6b7a4f', legs: '#6b7a4f', camo: true } : { coat: '#7a7a4a', legs: '#7a7a4a' };
  if (cc === 'RU') return { coat: y < 1917 ? '#3f4a3a' : '#5b6340', legs: '#3a3f35', camo: camo && y >= 1990 };
  if (cc === 'JP') return { coat: y < 1945 ? '#7a6a3a' : '#5f6b4f', legs: y < 1945 ? '#7a6a3a' : '#5f6b4f' };
  // US Marines in the field: forest-green wool and khaki (1912), herringbone utilities in sage green (1941), the frogskin
  // reversible in the Pacific (1943–45), OG-107 sateen (1958), ERDL (1968), woodland (1981), MARPAT (2002).
  if (cc === 'US' && branch === 'marines' && y >= 1912 && y < 1985) {
    if ((y >= 1943 && y < 1946) || y >= 1968) return { coat: '#6b7a4f', legs: '#6b7a4f', camo: true };
    return y < 1941 ? { coat: '#4f5a3a', legs: '#4f5a3a' } : y < 1958 ? { coat: '#6e7656', legs: '#6e7656' } : { coat: '#4f5232', legs: '#4f5232' };
  }
  // America and the rest: Union blue, then olive drab, then camouflage.
  return y < 1902 ? { coat: '#22335e', legs: '#5b7fb0' } : camo ? { coat: '#6b7a4f', legs: '#6b7a4f', camo: true } : { coat: '#5e5e36', legs: '#5e5e36' };
}
/**
 * Police headgear of the day: Britain's top hat (to 1863) then the custodian helmet for constables; the
 * Pickelhaube (to 1919) and shako (to 1970) in Germany; the kepi in France and Imperial Japan; America's
 * helmets and bell-crowned caps before the peaked cap.
 */
function policeHat(cc, y, officer, cap, female = false) {
  // Policewomen never wore the custodian helmet or the Pickelhaube: a brimmed felt hat (from 1915),
  // then a bowler-style cap with a peak (from the 1970s).
  if (female) return y < 1970 ? `<path d="M48 33 Q48 20 60 20 Q72 20 72 33 Z" fill="#1d2540"/><path d="M41 33 Q60 29 79 33 Q60 38 41 33 Z" fill="#1d2540"/><rect x="48" y="30" width="24" height="2.4" fill="#141414"/>` : `<path d="M47 34 Q47 19 60 19 Q73 19 73 34 Z" fill="#1d2540"/><rect x="47" y="30" width="26" height="4" fill="${['GB', 'IE', 'AU', 'NZ'].includes(cc) && y >= 1972 ? '#e8e8e8' : '#141414'}"/><path d="M48 34 Q60 39 72 34 Z" fill="#141414"/>`;
  const custodian = `<path d="M46 34 Q46 10 60 8 Q74 10 74 34 Z" fill="#1d2540"/><circle cx="60" cy="9" r="2.4" fill="${SILVER}"/><text x="60" y="27" font-size="8" text-anchor="middle" fill="${SILVER}">✶</text>`;
  const topHat = `<rect x="49" y="6" width="22" height="26" rx="1" fill="#16161a"/><rect x="45" y="30" width="30" height="4" rx="1" fill="#16161a"/>`;
  const pickel = `<path d="M44 34 Q44 16 60 14 Q76 16 76 34 Z" fill="#1d1d1d"/><path d="M60 14 L60 4" stroke="${SILVER}" stroke-width="3"/><circle cx="60" cy="24" r="4" fill="${SILVER}"/>`;
  const shako = `<path d="M47 34 L49 12 H71 L73 34 Z" fill="#2f4f3a"/><rect x="46" y="30" width="28" height="4" fill="#1d1d1d"/><circle cx="60" cy="22" r="3" fill="${SILVER}"/>`;
  const kepi = (band) => `<path d="M47 34 L49 16 Q60 13 71 16 L73 34 Z" fill="#1d2540"/><rect x="47" y="28" width="26" height="4" fill="${band}"/><path d="M47 34 Q60 39 73 34 Z" fill="#1d1d1d"/>`;
  // Australia's forces moved to the peaked cap in the 1940s, New Zealand's by about 1960 (approximate): with the chequered band.
  if ((cc === 'AU' && y >= 1947) || (cc === 'NZ' && y >= 1960)) return cap('#1d2540', '#e8e8e8');
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc) && !officer) return y < 1863 ? topHat : custodian;
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc) && y < 1863) return topHat;
  if (['DE', 'AT'].includes(cc)) return y < 1919 ? pickel : y < 1970 ? shako : y < 2005 ? cap('#2f4f3a', '#2f4f3a') : cap('#22355f', '#22355f');
  if (['FR', 'BE'].includes(cc) || (cc === 'JP' && y < 1946)) return kepi(cc === 'FR' && y >= 1900 ? '#c0242f' : SILVER);
  if (cc === 'US' && y < 1900) return officer ? cap('#1d2540', GOLD) : custodian;
  return cap('#1d2540', officer ? GOLD : '#1d2540');
}
/**
 * Firefighters' helmets of the day: Britain's brass (to the cork helmets of 1937, then the yellow of the
 * 1980s); the American leather "New Yorker", black for firefighters and white for chiefs; France's
 * polished casque until the Gallet of 1985; elsewhere red, then yellow.
 */
function fireHelmet(cc, y, officer) {
  const crest = (fill, comb = '#7a5a10') => `<path d="M40 34 Q42 14 60 12 Q78 14 80 34 Z" fill="${fill}"/><path d="M60 12 V30" stroke="${comb}" stroke-width="2"/>`;
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc)) return y < 1937 ? crest(GOLD) : y < 1985 ? crest(officer ? '#f2f2f2' : '#1a1a1a', '#555') : crest(officer ? '#f2f2f2' : '#e8c21a', '#555');
  // The American leather (later composite) helmet: a high dome, the brim swept round and down at the
  // back, and the company's leather frontpiece; it sits on the brow, clear of the eyes.
  if (cc === 'US' || cc === 'CA') {
    const shell = officer ? '#f2f2f2' : '#1a1a1a';
    return `<path d="M35 32 Q60 26 85 32 Q86 35 82 35 Q60 30 38 35 Q34 35 35 32 Z" fill="${officer ? '#ddd' : '#111'}"/><path d="M42 32 Q41 13 60 11 Q79 13 78 32 Q60 28 42 32 Z" fill="${shell}"/><path d="M60 11 V28" stroke="${officer ? '#cfcfcf' : '#333'}" stroke-width="1.2"/><path d="M54 14 H66 L65 26 Q60 28 55 26 Z" fill="${GOLD}" stroke="#7a5a10" stroke-width=".5"/>`;
  }
  if (cc === 'FR') return crest(y < 1985 ? '#d8d8d8' : '#c9c9c9', '#888');
  return crest(y < 1960 ? GOLD : y < 1990 ? '#c0242f' : '#e8c21a');
}
/** Braid on a peaked cap for seniority, and the red band of the British staff (only on peaked caps). */
function seniorCap(hat, senior, redBand) {
  if (!hat.includes('M48 36 Q60 42 72 36 Z')) return hat;
  const banded = redBand ? hat.replace(/(<rect x="48" y="31" width="24" height="5" fill=")[^"]+"/, '$1#b3202a"') : hat;
  return senior ? banded + peakBraid(senior) : banded;
}
/**
 * A woman's hat at sea, in place of the sailor's cap or the officer's peaked cap: America's navy-blue
 * brimmed hat with its upturned brim (the Yeomen (F) of 1917, the WAVES and SPARS, the women's
 * combination hat after), and the Wren officer's tricorne (1939 on, the Commonwealth's women's navies
 * likewise). A Wren rating keeps the round cap with its tally (from 1942; approximation before). ''
 * where the navy's own headdress stands.
 */
function womensNavalHat(cc, y, officer) {
  if (cc === 'US' && y >= 1917) return '<path d="M47 33 Q47 21 60 20 Q73 21 73 33 Z" fill="#1d2b4f"/><rect x="47" y="29" width="26" height="3.6" fill="#141414"/><path d="M42 33.6 Q44 28.8 48 31 H72 Q76 28.8 78 33.6 Q60 37.6 42 33.6 Z" fill="#1d2b4f" stroke="rgba(0,0,0,.35)" stroke-width=".4"/>';
  if (officer && ['GB', 'CA', 'AU', 'NZ', 'ZA', 'IN'].includes(cc) && y >= 1939) return '<path d="M47 33 Q47 20 60 19 Q73 20 73 33 Z" fill="#1d2540"/><path d="M40.6 30 Q44 25.6 50 28.2 Q60 25.4 70 28.2 Q76 25.6 79.4 30 L76.4 35 Q60 38.4 43.6 35 Z" fill="#1d2540" stroke="rgba(0,0,0,.4)" stroke-width=".5"/>';
  return '';
}
/** The headdress of the day. */
function headdress(cc, branch, y, officer, civil, female = false) {
  const cap = (crown, band, peak = '#1d1d1d') => `<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="${crown}"/><rect x="48" y="31" width="24" height="5" fill="${band}"/><path d="M48 36 Q60 42 72 36 Z" fill="${peak}"/>`;
  if (civil === 'police') return policeHat(cc, y, officer, cap, female);
  // Women prison and customs officers wore the policewoman's hat, not the men's peaked cap.
  if ((civil === 'prison' || civil === 'customs') && female) return policeHat(cc, y, officer, cap, true);
  if (civil === 'prison' || civil === 'customs') return cap(civil === 'prison' ? '#18181f' : '#1a2238', officer ? GOLD : '#141414');
  if (civil === 'fire') return fireHelmet(cc, y, officer);
  if (civil === 'fireDress') return cap(officer ? '#f2f2f2' : '#141b30', officer ? GOLD : '#141414');
  if (civil === 'fireDressDark') return cap('#1b2233', GOLD);
  if (civil === 'ems') return y < 1990 ? cap('#1f2f4f', '#1f2f4f') : '';
  const womens = female && ['navy', 'coastguard'].includes(branch) ? womensNavalHat(cc, y, officer) : '';
  if (womens) return womens;
  if (['navy', 'coastguard'].includes(branch)) return officer || y < 1880 ? cap('#1d2b4f', GOLD) : (cc === 'US' ? `<path d="M48 35 L49 23 Q60 19 71 23 L72 35 Z" fill="#f4f1ea" stroke="#cfcac0" stroke-width=".6"/><rect x="45" y="31" width="30" height="4.5" rx="2" fill="#f4f1ea" stroke="#cfcac0" stroke-width=".6"/>` : `<ellipse cx="60" cy="27" rx="15" ry="5" fill="${y >= 1956 ? '#f4f1ea' : '#1d1d2b'}"/><path d="M47 27 L48 35 H72 L73 27 Z" fill="#1d1d2b"/><rect x="48" y="31" width="24" height="3" fill="#1d1d1d"/><text x="60" y="33.6" font-size="2.6" text-anchor="middle" fill="${GOLD}">H.M.S.</text>`);
  if (y < 1870) return `<rect x="47" y="8" width="26" height="26" rx="2" fill="#1d1d22"/><rect x="47" y="30" width="26" height="4" fill="${GOLD}"/><circle cx="60" cy="18" r="3" fill="${GOLD}"/>`;
  if (y < 1902 && cc === 'DE') return `<path d="M44 34 Q44 16 60 14 Q76 16 76 34 Z" fill="#1d1d1d"/><path d="M60 14 L60 4" stroke="${GOLD}" stroke-width="3"/><circle cx="60" cy="24" r="4" fill="${GOLD}"/>`;
  if (y < 1902 && ['FR', 'US'].includes(cc)) return `<path d="M46 34 L48 14 Q60 10 72 14 L74 34 Z" fill="${cc === 'FR' ? '#b3202a' : '#22335e'}"/><rect x="45" y="31" width="30" height="4" fill="#1d1d1d"/>`;
  // France's army: the officers' kepi (navy, black band, gold braid); the Foreign Legion's white kepi for the
  // legionnaire; the navy beret for the rest of the ranks after 1945 (the kepi before).
  if (cc === 'FR' && (branch === 'army' || branch === 'marines') && y >= 1900) {
    const kepi = (crown, band, braid) => `<path d="M48 34 L50 17 Q60 14 70 17 L72 34 Z" fill="${crown}"/><rect x="48" y="29" width="24" height="5" fill="${band}"/>${braid ? `<path d="M50 21 H70" stroke="${braid}" stroke-width=".9"/><path d="M49 25 H71" stroke="${braid}" stroke-width=".9"/>` : ''}<path d="M47 34 Q60 39 73 34 Z" fill="#141414"/>`;
    if (officer) return kepi('#1d2540', '#141414', GOLD);
    if (branch === 'marines') return kepi('#f4f4f2', '#1d2540', null);
    if (y < 1945) return kepi(y < 1915 ? '#b3202a' : '#7b8aa3', '#1d2540', null);
    return `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="#1d2540"/><rect x="47" y="32" width="24" height="2.4" rx="1" fill="#3a2a1a"/>`;
  }
  // Berets for the ranks: the British and Commonwealth armies, the Bundeswehr, the French and Benelux;
  // elsewhere every rank wears the peaked cap (the JSDF, the Soviet and Chinese armies, Korea).
  if (y >= 1980 && !officer && !['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'DE', 'FR', 'BE', 'NL', 'IT', 'US'].includes(cc)) return branch === 'airforce' && !['RU', 'CN', 'KP', 'VN'].includes(cc) ? cap('#3c4a66', '#1d2540') : cap('#4f5a3a', '#3a3a2a');
  // The US Army enlisted man's garrison cap with his service uniform, piped in his branch colour (1940s to 2001).
  if (cc === 'US' && branch === 'army' && !officer && y >= 1942 && y < 1980) return `<path d="M48 35 L49 21 H71 L72 35 Z" fill="${y >= 1957 ? '#4f5a3a' : '#7a6a48'}"/><path d="M48 35 Q60 40 72 35 Z" fill="#3f4a2f"/>`;
  // The Air Force's flight cap and the Marines' garrison cap: the black beret of 2001 was the Army's alone.
  if (cc === 'US' && branch !== 'army' && !officer && y >= 1980) return `<path d="M48 35 L49 21 H71 L72 35 Z" fill="${branch === 'airforce' ? '#2f4a7a' : '#4f5a3a'}"/><path d="M48 35 Q60 40 72 35 Z" fill="${branch === 'airforce' ? '#22385e' : '#3f4a2f'}"/>`;
  if (y >= 1980 && !officer && cc !== 'US' && ['GB', 'CA', 'AU', 'NZ', 'NL', 'IN', 'PK'].includes(cc) && (branch === 'marines' || branch === 'airforce')) return `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="${branch === 'marines' ? '#2f5a2a' : '#3c4a66'}"/><rect x="47" y="32" width="24" height="2.4" rx="1" fill="#3a2a1a"/>`;
  if (y >= 1980 && !officer) return cc === 'US' && y < 2001 ? `<path d="M48 35 L49 21 H71 L72 35 Z" fill="${y >= 1985 ? '#5a6648' : '#4f5a3a'}"/><path d="M48 35 Q60 40 72 35 Z" fill="#3f4a2f"/>` : `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="${cc === 'GB' ? '#2f2f5f' : '#1d1d1d'}"/><rect x="47" y="32" width="24" height="2.4" rx="1" fill="#3a2a1a"/>`;
  // Air forces in blue: the RAF's blue-grey from 1920 (and the Commonwealth's), the US Air Force's blue from 1949.
  if (branch === 'airforce' && ((cc === 'US' && y >= 1949) || (cc !== 'US' && y >= 1920 && !['RU', 'CN', 'KP', 'VN'].includes(cc)))) return cap(cc === 'US' ? '#2f4a7a' : '#3c4a66', officer ? GOLD : '#1d2540');
  return cap(y < 1945 ? '#6b6b3a' : '#4f5a3a', officer ? GOLD : '#3a3a2a');
}

/**
 * The cap badge, by country, service and era (drawn small at the front of the cap): the US Army's
 * eagle for officers and the disc for enlisted, the Navy's crest, the Marines' eagle, globe and
 * anchor; the British and Commonwealth crown over the regiment's badge; the German cockade (with the
 * eagle 1935–45, the oak wreath after 1956); the Red Army's star (the double eagle from 1994); the
 * PLA's "八一" star; the Imperial Japanese star and the JSDF's cherry blossom; elsewhere the
 * national cockade.
 */
const COCKADE = { IT: ['#009246', '#fff', '#ce2b37'], ES: ['#c60b1e', '#ffc400', '#c60b1e'], NL: ['#ff7f00', '#ff7f00', '#ff7f00'], PL: ['#fff', '#dc143c', '#fff'], IN: ['#ff9933', '#fff', '#138808'], PK: ['#fff', '#01411c', '#01411c'], BR: ['#009c3b', '#ffdf00', '#002776'], MX: ['#006847', '#fff', '#ce1126'], TR: ['#e30a17', '#fff', '#e30a17'], IL: ['#0038b8', '#fff', '#0038b8'], KR: ['#cd2e3a', '#fff', '#0047a0'], IE: ['#169b62', '#fff', '#ff883e'], GR: ['#0d5eaf', '#fff', '#0d5eaf'] };
export function capBadge(cc, branch, y, officer, corps = null) {
  const at = (inner) => `<g transform="translate(60 17)">${inner}</g>`;
  const star = (r, fill, rim = null) => `<path d="M0 ${-r} L${r * 0.29} ${-r * 0.31} L${r * 0.95} ${-r * 0.31} L${r * 0.47} ${r * 0.12} L${r * 0.59} ${r * 0.81} L0 ${r * 0.38} L${-r * 0.59} ${r * 0.81} L${-r * 0.47} ${r * 0.12} L${-r * 0.95} ${-r * 0.31} L${-r * 0.29} ${-r * 0.31} Z" fill="${fill}"${rim ? ` stroke="${rim}" stroke-width=".5"` : ''}/>`;
  const disc = (fill, inner = '') => `<circle r="3.4" fill="${fill}"/>${inner}`;
  const eagle = (fill) => `<path d="M0 -3 L1.2 -1 L4.5 -2.4 L2.4 0.6 L1 0.4 L0 3 L-1 0.4 L-2.4 0.6 L-4.5 -2.4 L-1.2 -1 Z" fill="${fill}"/>`;
  const crown = (fill) => `<path d="M-3.4 -1 L-3.4 -4.2 L-1.7 -2.6 L0 -4.6 L1.7 -2.6 L3.4 -4.2 L3.4 -1 Z" fill="${fill}"/>`;
  const anchor = (fill) => `<path d="M0 -3.6 V3 M-2.6 0.8 Q0 4.2 2.6 0.8 M-1.6 -2.4 H1.6" stroke="${fill}" stroke-width=".9" fill="none"/><circle cy="-4" r=".8" fill="none" stroke="${fill}" stroke-width=".6"/>`;
  const cockade = (rings) => rings.map((c, i) => `<circle r="${3.4 - i * 1.1}" fill="${c}"/>`).join('');
  const naval = ['navy', 'coastguard'].includes(branch);
  const COMMONWEALTH = ['GB', 'CA', 'AU', 'NZ', 'ZA'];
  if (COMMONWEALTH.includes(cc)) {
    if (naval) return at(`${crown(GOLD)}${anchor(GOLD)}`);
    if (branch === 'airforce') return at(`${crown(GOLD)}${eagle(officer ? GOLD : '#c9ced6')}`);
    // The regiment's own badge under the crown (the corps's mark where we know it).
    return at(`${crown(officer ? GOLD : SILVER)}<g transform="translate(0 1.6) scale(.55)">${corps ? corps.badge(officer ? GOLD : SILVER) : `<circle r="4" fill="none" stroke="${officer ? GOLD : SILVER}" stroke-width="1.4"/>`}</g>`);
  }
  if (cc === 'US') {
    if (branch === 'marines') return at(`<circle r="2.4" fill="none" stroke="${officer ? GOLD : '#1d1d1d'}" stroke-width=".8"/>${anchor(officer ? GOLD : '#1d1d1d')}<path d="M-2.4 -3.4 L0 -2.2 L2.4 -3.4" stroke="${officer ? GOLD : '#1d1d1d'}" stroke-width=".7" fill="none"/>`);
    if (naval) return officer ? at(`${anchor(GOLD)}${eagle(SILVER)}`) : '';
    if (branch === 'airforce') return at(officer ? `${eagle(SILVER)}<circle r="4" fill="none" stroke="${SILVER}" stroke-width=".5"/>` : disc(SILVER, eagle('#9aa3ad')));
    return at(officer ? eagle(GOLD) : disc(GOLD, eagle('#a87d10')));
  }
  if (cc === 'DE' || cc === 'AT') {
    if (y < 1919) return at(cockade(['#000', '#fff', '#b3202a']));
    if (y >= 1935 && y < 1946) return at(`${eagle(officer ? '#d9d9d9' : SILVER)}<g transform="translate(0 3.2) scale(.45)">${cockade(['#000', '#fff', '#b3202a'])}</g>`);
    if (y >= 1956) return at(`${cockade(['#000', '#dd0000', '#ffce00'])}<path d="M-4 2 Q0 5 4 2" stroke="${officer ? GOLD : SILVER}" stroke-width=".8" fill="none"/>`);
    return at(cockade(['#000', '#dd0000', '#ffce00']));
  }
  if (['RU', 'UA', 'BY', 'KZ'].includes(cc)) {
    if (y < 1918) return at(`<ellipse rx="2.6" ry="3.4" fill="#e8a20c"/><ellipse rx="1.6" ry="2.4" fill="#111"/><ellipse rx=".7" ry="1.2" fill="#e8a20c"/>`);
    if (y < 1994 || cc !== 'RU') return at(star(3.6, '#c8102e', officer ? GOLD : null));
    return at(`${star(3.4, '#c8102e', GOLD)}<path d="M-4.4 3 Q0 6 4.4 3" stroke="${GOLD}" stroke-width=".7" fill="none"/>`);
  }
  if (['CN', 'KP', 'VN'].includes(cc)) return at(`${star(3.8, '#c8102e', GOLD)}<text y="1.2" font-size="2.6" text-anchor="middle" fill="${GOLD}" font-weight="700">${cc === 'CN' ? '八一' : ''}</text>`);
  if (cc === 'JP') return y < 1946 ? at(naval ? anchor(GOLD) : star(3.2, GOLD)) : at(`<circle r="1.2" fill="${GOLD}"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-2.2" rx="1.2" ry="1.7" fill="${officer ? GOLD : SILVER}" transform="rotate(${a})"/>`).join('')}`);
  if (cc === 'FR' || cc === 'BE') return at(naval ? anchor(GOLD) : `<circle cy="1.4" r="2.2" fill="${GOLD}"/><path d="M-1.4 0 Q-2 -3 0 -4.6 Q2 -3 1.4 0 Z" fill="${GOLD}"/>`);
  if (naval) return at(anchor(GOLD));
  if (COCKADE[cc]) return at(cockade(COCKADE[cc]));
  return at(star(3.2, officer ? GOLD : SILVER));
}

/**
 * Combat dress headgear: the patrol cap, the beret or the field cap, the same for every rank. The US
 * Army's BDU cap (1981), its black beret (2001–11), then the patrol cap again; British and
 * Commonwealth berets in the regiment's colour; the Bundeswehr's and the French berets; the Soviet
 * pilotka; elsewhere a field cap.
 */
function fieldCap(cc, branch, y) {
  const patrol = (fill, dark) => `<path d="M48 35 L49 21 H71 L72 35 Z" fill="${fill}"/><path d="M48 35 Q60 40 72 35 Z" fill="${dark}"/>`;
  const beret = (fill) => `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="${fill}"/><rect x="47" y="32" width="24" height="2.4" rx="1" fill="#3a2a1a"/>`;
  const pilotka = (fill) => `<path d="M46 34 L50 24 L70 24 L74 34 Z" fill="${fill}"/><path d="M50 24 L60 27 L70 24" stroke="rgba(0,0,0,.3)" stroke-width=".6" fill="none"/>`;
  if (cc === 'US') {
    if (branch === 'marines') return `<path d="M47 35 L48 22 L60 20 L72 22 L73 35 Z" fill="#5a6648"/><path d="M47 35 Q60 40 73 35 Z" fill="#3f4a2f"/>`;
    if (branch === 'airforce') return patrol(y >= 2018 ? '#8a8466' : '#6a6f66', '#4a4f46');
    return y >= 2001 && y < 2011 ? beret('#1d1d1d') : patrol(y >= 2011 ? '#8a8466' : '#5a6648', '#3f4a2f');
  }
  // The Royal Marines' (and the Commonwealth's commandos') green beret.
  if (['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'NL'].includes(cc) && branch === 'marines') return beret('#2f5a2a');
  if (['GB', 'CA', 'AU', 'NZ', 'IN', 'PK'].includes(cc)) return beret(branch === 'airforce' ? '#4b5f83' : cc === 'GB' ? '#2f2f5f' : cc === 'AU' ? '#3a4a2a' : '#2f3a2a');
  if (['DE', 'FR', 'BE', 'NL', 'IT', 'ES'].includes(cc)) return beret(cc === 'FR' ? '#1d2540' : '#1d1d1d');
  if (['RU', 'UA', 'BY', 'CN', 'KP', 'VN'].includes(cc)) return pilotka('#5b6340');
  return patrol('#5a6648', '#3f4a2f');
}
/**
 * On combat dress, rank goes subdued: dark brown in place of gold, black in place of silver (the
 * American rule from 1968, so a second lieutenant's bar is brown and a first lieutenant's black, a
 * major's leaf brown and a lieutenant colonel's black). Approximation: other armies' subdued rank is
 * drawn by the same rule, where many simply embroider every rank in black or khaki.
 */
const subdued = (svg) => unshine(svg).replace(/#(d4a017|e0c060|ffd700|e8c21a|7e5a06|8a6a16|8a7000|80680a)\b/gi, '#5a4220').replace(/#(c9ced6|c0c0c0|d9d9d9|f2f2f2|fff|ffffff|6f7783|6e6e6e|7a7a7a)\b/gi, '#2a2a1f');
/* Where rank goes on combat dress (the chest tab, the collar, the shoulders): ui/RankPlacement.js. */
/** Armies that pipe the shoulder strap in the arm-of-service colour (Waffenfarbe): Germany, Austria, Russia and the Soviet bloc. */
const PIPED = ['DE', 'AT', 'RU', 'UA', 'BY', 'PL', 'CZ', 'HU', 'BG', 'RO'];

/** The corps you serve in: its colour (piping on the shoulder strap) and its cap badge. */
export const CORPS = {
  infantry: { name: 'Infantry', colour: '#2e5aac', badge: (c) => `<path d="M-5 5 L5 -5 M5 5 L-5 -5" stroke="${c}" stroke-width="1.6"/>` },
  engineer: { name: 'Engineers', colour: '#b3202a', badge: (c) => `<path d="M-5 4 V-3 H-3 V-5 H-1 V-3 H1 V-5 H3 V-3 H5 V4 Z" fill="${c}"/>` },
  aviation: { name: 'Aviation', colour: '#e8b923', badge: (c) => `<path d="M0 0 Q-4 -3 -7 -1 Q-4 1 0 1 Q4 1 7 -1 Q4 -3 0 0 Z" fill="${c}"/><circle cx="0" cy="0" r="1.4" fill="${c}"/>` },
  medic: { name: 'Medical', colour: '#7a1f3d', badge: (c) => `<path d="M0 -6 V6 M-3 -3 Q0 -1 3 -3 M-3 1 Q0 3 3 1" stroke="${c}" stroke-width="1.3" fill="none"/>` },
  medical: { name: 'Medical', colour: '#7a1f3d', badge: (c) => `<path d="M0 -6 V6 M-3 -3 Q0 -1 3 -3 M-3 1 Q0 3 3 1" stroke="${c}" stroke-width="1.3" fill="none"/>` },
  intel: { name: 'Intelligence', colour: '#2f6b3a', badge: (c) => `<circle cx="0" cy="0" r="4" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="0" cy="0" r="1.4" fill="${c}"/>` },
  cyber: { name: 'Signals', colour: '#3a7ab8', badge: (c) => `<path d="M-5 3 L-1 -1 L1 1 L5 -3" stroke="${c}" stroke-width="1.6" fill="none"/>` },
  logistics: { name: 'Logistics', colour: '#1f6f8b', badge: (c) => `<circle cx="0" cy="0" r="4.5" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="2 1.2"/>` },
  legal: { name: 'Legal', colour: '#4b2a7a', badge: (c) => `<path d="M-5 -2 H5 M0 -5 V5 M-4 -2 L-5 2 H-3 Z M4 -2 L5 2 H3 Z" stroke="${c}" stroke-width="1" fill="${c}"/>` },
  chaplain: { name: 'Chaplains', colour: '#222', badge: (c) => `<path d="M0 -5 V5 M-3 -2 H3" stroke="${c}" stroke-width="1.6"/>` },
  publicHealth: { name: 'Public Health', colour: '#7a1f3d', badge: (c) => `<path d="M0 -5 V5 M-3 -2 H3" stroke="${c}" stroke-width="1.6"/>` },
  science: { name: 'Science', colour: '#5a5a5a', badge: (c) => `<circle cx="0" cy="0" r="1.6" fill="${c}"/><ellipse cx="0" cy="0" rx="5" ry="2" fill="none" stroke="${c}"/>` },
};

/** The uniform as worn (service dress) or, with { dress: true }, for parades, weddings, medal ceremonies and funerals. */
/**
 * Fit a badge (an <svg> with its own width and height) into a box on the figure, centred, keeping its
 * proportions: so chevrons sit on the sleeve and pips on the shoulder strap, however wide the badge.
 */
function fitInto(badge, x, y, w, h) {
  const m = /<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"/.exec(badge ?? '');
  if (!m) return '';
  const bw = Number(m[1]); const bh = Number(m[2]);
  const k = Math.min(w / bw, h / bh);
  const dx = x + (w - bw * k) / 2; const dy = y + (h - bh * k) / 2;
  return `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${k.toFixed(3)})">${badge}</g>`;
}

/**
 * When women in each service stopped wearing the skirt as everyday uniform: slacks came in as an
 * option in the 1970s and became standard issue over the following decade or two (the skirt lives
 * on longer in dress uniform). Fire services issued women trousers from the start (turnout gear),
 * but a firewoman's parade dress kept the skirt into the 1990s. Ambulancewomen wore the skirt with the
 * service's tunic until trousers became issue (America's EMTs of the 1970s; Britain's crews in the
 * 1980s). `civil` is the rest of the uniformed civilian world (post, railways, transit, customs,
 * airports, security, hospitals and the professions): slacks became usual for women in the later
 * 1970s. Approximation: forces and firms moved over a decade or more; these are typical years.
 */
const TROUSERS_FROM = {
  army: { US: 1981, GB: 1990, CA: 1985, AU: 1986, NZ: 1986, '*': 1985 },
  navy: { US: 1975, GB: 1993, CA: 1985, AU: 1988, '*': 1985 },
  marines: { US: 1978, '*': 1985 },
  airforce: { US: 1976, GB: 1990, '*': 1985 },
  coastguard: { US: 1975, '*': 1985 },
  police: { US: 1972, GB: 1995, CA: 1980, AU: 1985, NZ: 1985, IE: 1990, FR: 1975, DE: 1975, JP: 1993, IN: 1975, '*': 1985 },
  fire: { '*': 0 },
  ems: { US: 1972, '*': 1980 },
  civil: { US: 1975, '*': 1978 },
};
/** Services whose parade dress kept the skirt after trousers came in on duty, until about this year. */
const DRESS_SKIRT_UNTIL = { fire: 1995 };
/** Whether a woman's uniform this year (and service) comes with a skirt. Dress uniform keeps it a generation longer. */
export function skirtWorn(cc, service, y, dress = false) {
  const t = TROUSERS_FROM[service] ?? TROUSERS_FROM.army;
  const from = t[cc] ?? t['*'];
  if (dress && DRESS_SKIRT_UNTIL[service]) return y < DRESS_SKIRT_UNTIL[service];
  return y < from + (dress && from > 0 ? 25 : 0);
}
/** The wearer (skin, hair by sex, age, era and regulation, beard, dastar or hijab, build and height): ui/Figure.js. */
/**
 * The women's cut of work clothes and volunteer dress. Where an outfit says nothing of skirt or trousers
 * (`skirt` undefined), a woman wears the skirt until her service's trousers came in (skirtWorn): a
 * postwoman, a conductress, a customs officer, a doctor under her white coat, a barrister under her
 * gown, a special constable or a Red Cross ambulance driver. Trades, sport and outdoor work, where
 * women wore overalls, breeches or slacks from the first (the munitions girls, the Land Army, the
 * aviatrix), keep the trousers; and the trouser stripes go from under a skirt.
 */
const TROUSERED = new Set(['aviation', 'charterAviation', 'coalMining', 'svalbardCoal', 'ironworking', 'carpentry', 'craneOperator', 'lineworker', 'oilGas', 'welding', 'trades', 'plumbing', 'hvac', 'automotive', 'transitMaintenance', 'renewableEnergy', 'manufacturing', 'publicWorks', 'waterUtility', 'dot', 'docks', 'steamRailway', 'fishing', 'whaling', 'hudsonsBay', 'klondike', 'sheepStation', 'antarctic', 'athletics', 'fitness', 'negroLeagues', 'colonialTroops', 'gurkhaContingent', 'swissGuard', 'privateMilitary', 'spaceIndustry', 'forester', 'gameWarden', 'lamplighter', 'blacksmith', 'agriculture', 'armed', 'tactical', 'bortac', 'cert', 'rescue', 'hazmat', 'air']);
/** The service whose trousers rule a volunteer's dress (none for fire, rescue and the hills: slacks or turnout from the first). */
/** The paid service whose rules say where a volunteer's rank is worn (collar brass for an American fire officer). */
const VOL_PLACE = { fire: 'fire', wildland: 'fire', police: 'police', ambulance: 'ems' };
const VOL_CUT = { police: 'police', ambulance: 'ems', redcross: 'civil', auxiliary: 'civil', cap: 'civil', mrc: 'civil' };
/** Overalls and dungarees (kind 'work') that stay trousers where the same trade's uniform takes the skirt. */
const OVERALLS = new Set(['railroad', 'merchantMarine']);
/** A plain rect drawn on the trouser legs: a seam stripe (the letter carrier's), or a pattern below the skirt's hem. */
const LEG_RECT = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*\/>/g;
const onLegs = (x, y, w, h) => x >= 40 && x + w <= 80 && ((y >= 102 && h >= 40) || (y >= 134 && y < 152));
function womensCut(work, { female, key, service, cc, y, dress, volunteer = false }) {
  if (!work || !female || !service) return work;
  // A volunteer's work kit (a flight suit, a tabard, the SES overalls) stays as it is; only the service uniform takes the skirt.
  const trousered = TROUSERED.has(key) || (work.kind === 'work' && (volunteer || OVERALLS.has(key)));
  const skirt = work.skirt ?? (!trousered && skirtWorn(cc, service, y, dress));
  if (!skirt) return work;
  const strip = (svg) => (typeof svg === 'string' ? svg.replace(LEG_RECT, (m, x, yy, w, h) => (onLegs(+x, +yy, +w, +h) ? '' : m)) : svg);
  return { ...work, skirt: true, over: strip(work.over), ...(work.gala ? { gala: { ...work.gala, over: strip(work.gala.over) } } : {}) };
}

/** The kind of uniformed service a job is (police, fire, ambulance), or null. Civilian staff wear none. */
const civilOf = (pid) => (!pid || /Civilian|policeStaff|crimeScene/.test(pid) ? null : /police|sheriff|constable|trooper|marshal|corrections|jail|prison|gendarm|borderPatrol/i.test(pid) ? 'police' : /fire/i.test(pid) ? 'fire' : /^ems$|privateEms/i.test(pid) ? 'ems' : null);
/** Whether the day job has a uniform or work clothes of its own. */
export const jobHasUniform = (state) => { const job = dutyJob(state); if (!job) return false; const pid = getProfession(job.professionId)?.template ?? job.professionId; return Boolean(civilOf(pid) || workOutfit(state, job)); };
/**
 * Which uniform to draw: a volunteer service's (\`volunteer\`), the services' (\`mode: 'military'\`), the day
 * job's (\`mode: 'job'\`), or by default the one you wear now: full-time service first, then a job with a
 * uniform of its own, and only then the uniform you last wore in the services.
 */
export function uniformSvg(state, { dress = false, volunteer = null, small = false, mode = null } = {}) {
  // A volunteer service's own uniform (the résumé, the service card): its rank, not the day job's.
  const vol = volunteer;
  const svc = vol || mode === 'job' ? null : state.military?.service ?? null;
  const fullTime = svc?.component === 'active';
  const job0 = vol || mode === 'military' ? null : dutyJob(state);
  const jobDressed = Boolean(job0 && (mode === 'job' || !fullTime) && jobHasUniform(state));
  const last = vol || mode === 'job' || (jobDressed && mode !== 'military') ? null : svc ?? commissionRecord(state) ?? (state.military?.history ?? []).at(-1) ?? null;
  const job = last && !jobDressed ? null : job0;
  const pid = job ? getProfession(job.professionId)?.template ?? job.professionId : null;
  const civil = !last && pid ? civilOf(pid) : null;
  const y = yearNow(state);
  // Within the "police" family, prison officers and (outside America) customs officers dress their own way.
  const khaki = ['IN', 'PK', 'BD', 'LK', 'NP'].includes(state.character.countryId ?? 'US');
  const look = civil === 'police' && /^(corrections|jail|federalPrisons|privatePrisons)$/.test(pid ?? '') && (state.character.countryId ?? 'US') !== 'US' && !khaki ? 'prison'
    : civil === 'police' && pid === 'borderPatrol' && (state.character.countryId ?? 'US') !== 'US' && !khaki ? 'customs'
      // American and Canadian firefighters wear a peaked cap with Class A dress, not the helmet.
      : civil === 'fire' && dress && ['US', 'CA'].includes(state.character.countryId ?? 'US') ? 'fireDress' : civil;
  // A posting within the rank (detectives, traffic, the dog section, the armed unit, rescue, hazmat, the air ambulance) brings its own kit.
  // Detectives' ranks are plain-clothes posts: the CID suit, whatever the assignment.
  const plainRank = civil === 'police' && /^(detective|seniorDetective|detSergeant|detLieutenant|detCaptain|investigator|majorCrimes)$/.test(job?.acting?.levelId ?? job?.levelId ?? '');
  const posting = !vol && !last && civil && (job?.assignment?.id || plainRank) && !dress ? assignmentOutfit(job.assignment?.id ?? 'cid', { y, cc: state.character.countryId ?? 'US', female: state.character.gender === 'female', coat: cloth(state.character.countryId ?? 'US', null, y, civil).coat, service: civil }) : null;
  // (The rank's title and the parade dress travel with the request: ui/VolunteerDress.js.)
  const volReq = vol ? { title: VOL_SERVICES[vol.serviceId]?.ranks[vol.rankIndex]?.title ?? '', ...vol, ...(dress ? { dress: true } : {}) } : null;
  const work = womensCut(vol ? volunteerDress(state, volReq, y) : posting ?? (!last && !civil ? jobDress(state, job) : null), {
    female: state.character.gender === 'female', key: vol ? vol.serviceId : posting ? job?.assignment?.id ?? 'cid' : pid,
    service: vol ? VOL_CUT[vol.serviceId] ?? null : posting ? civil : 'civil', cc: vol ? vol.cc ?? state.character.countryId ?? 'US' : state.character.countryId ?? 'US', y, dress: dress && Boolean(vol || posting), volunteer: Boolean(vol),
  });
  // Dress drawn on the civilian figure (ui/WorkDress.js): business dress, and the trades' kit on ordinary clothes.
  if (work?.civilian && !(dress && work.gala)) return civilianSvg(state, { plan: work.civilian, small }).replace('class="civilian-svg"', 'class="uniform-svg"').replace('role="img"', `role="img" data-work-dress="${work.kind}"`);
  if (!last && !civil && !work) return '';
  const cc = vol ? vol.cc ?? state.character.countryId ?? 'US' : last?.nation ?? (last ? 'US' : state.character.countryId ?? 'US');
  const branch = last?.branch ?? null;
  // Where rank is worn: in a police, fire or ambulance service chevrons (to sergeant) go on both sleeves
  // and the bars, leaves and stars of lieutenant and up on the shoulders; elsewhere by track.
  const officer = last ? last.track !== 'enlisted' : work ? work.rank === 'shoulder' : civil && job ? badgeTier(job.acting?.levelId ?? job.levelId) === 'command' : ['mgmt'].includes(job?.track);
  // Seniority on the cap: a row of gold on the peak for field and senior officers, two for generals,
  // admirals and chiefs; red cap band and collar tabs for the British pattern's colonels and generals.
  let senior = 0;
  try {
    if (civil && job) { const f = rankShare(job); senior = f >= 0.95 ? 2 : f >= 0.7 ? 1 : 0; }
  } catch { senior = 0; }
  // American and Canadian police on duty have gone without the peaked cap since the 1990s, whatever
  // the rank; it comes out for parades, funerals and ceremonies (dress uniform).
  const bareheaded = civil === 'police' && !dress && ['US', 'CA'].includes(cc) && y >= 1995;
  const female = state.character.gender === 'female';
  const wearer = figureLook(state, { y, cc, branch, regulated: last ? (['navy', 'coastguard'].includes(branch) ? 'navy' : 'military') : civil ?? (work && work.kind !== 'work' ? 'work' : null), hatOn: work ? Boolean(dress && work.gala ? work.gala.hat : work.hat) : !bareheaded, cloth: work?.coat ?? cloth(cc, branch, y, civil).coat });
  const skin = wearer.skin;
  // American and Canadian fire chiefs work in the station uniform (white shirt, tie, the chief's cap), not turnout gear.
  const stationChief = civil === 'fire' && !dress && !work && !last && y >= 1950 && /^(battalion|division|deputyChief|unitChief|district|chief(_cmd\d)?)$/.test(job?.acting?.levelId ?? job?.levelId ?? '');
  const whiteShirt = stationChief && ['US', 'CA'].includes(cc);
  let c = work ? { coat: work.coat, legs: work.legs } : dress ? dressCloth(cc, branch, y, civil, officer) : whiteShirt ? { coat: '#f4f4f2', legs: '#141b30', tie: true } : stationChief ? { coat: '#1b2233', legs: '#1b2233', tie: true } : cloth(cc, branch, y, look);
  // The Border Patrol's green.
  if (pid === 'borderPatrol' && !dress && cc === 'US') c = { coat: '#46603f', legs: '#46603f' };
  // Sheriffs' deputies: tan shirts and green trousers from the 1950s.
  if (pid === 'sheriff' && !dress && cc === 'US' && y >= 1950) c = { coat: '#c2a878', legs: '#3b4a33' };
  // American corrections officers: grey shirt and navy trousers from the 1970s (police blue before).
  const jailer = /^(corrections|jail|federalPrisons|privatePrisons)$/.test(pid ?? '');
  if (jailer && !dress && cc === 'US' && y >= 1975) c = { coat: '#7d838c', legs: '#22283a' };
  const rd = rankDressOf(state, job, { last, vol, civil, look, pid, work, dress, cc, y }); if (rd) { c = rankCloth(c, rd); senior = 0; }
  // Rangers, wardens and foresters: their own uniform (Workwear.js), with the service's patch, badge and years.
  const ranger = !last && /^(parkService|gameWarden|forester)$/.test(pid ?? '') && Boolean(work);
  // Navies and air forces wear their own badge; the army its corps' colour and badge.
  const corps = last && branch === 'army' ? CORPS[last.specialty] ?? null : null;
  // The arm's colour (Waffenfarbe, Soviet piping, American branch colours), for every arm, not only those with a badge.
  const armHex = last && branch === 'army' && !c.camo ? armColour(last.nation ?? (cc === 'US' ? null : cc), armOf(last), y)?.hex ?? corps?.colour ?? null : null;
  // A woman whose service still put her in a skirt wore service dress, not the men's combat dress: the
  // Women Marines never wore the Pacific frogskin or the ERDL of Vietnam, nor the WRAC DPM before 1990.
  if (female && c.camo && last && !work && skirtWorn(cc, branch, y)) c = womensServiceCloth(cc, branch, y);
  const skirt = work ? Boolean(work.skirt) : female && skirtWorn(cc, civil ?? branch, y, dress) && !c.camo;
  // Combat dress: no shoulder straps, piping, gold buttons or cap badge braid; rank subdued where worn so.
  const field = Boolean(c.camo) && !dress && !work && !civil && Boolean(last);
  // How the uniform changes with rank, by country, service and era (ui/MilitaryRankDress.js).
  const md = last && !work ? militaryDress({ rec: last, current: last === svc, cc, y, dress, field, skirt, arm: armHex, coat: c.coat, legs: c.legs }) : null;
  if (md?.cloth) c = { ...c, ...md.cloth };
  // The badge of rank: on the sleeve for those below officer, on the shoulder for officers.
  let badge = '';
  try {
    badge = last ? (svc ? militaryInsignia(rankOf(svc).code, svc.nation ?? null, { branch: svc.branch, title: rankOf(svc).title }) : militaryInsignia(last.rankCode, last.nation ?? null, { branch: last.branch, title: last.rankTitle })) : jobInsignia(job.acting?.levelId ? { ...job, levelId: job.acting.levelId } : job, getProfession(job.professionId), state.character.countryId ?? 'US');
  } catch { badge = ''; }
  if (vol) { try { badge = volunteerInsignia(vol.serviceId, vol.rankIndex, cc, volReq.title); } catch { badge = ''; } }
  if (field && badge && (cc === 'US' ? y >= 1968 : y >= 1990)) badge = subdued(badge);
  // The WRNS wore their rank in light blue (the curl a diamond) until the 1990s, not the navy's gold.
  const wrns = last?.female && /Women's Royal (Australian )?(Naval|Canadian Naval|New Zealand Naval)? ?Service|Women's Royal Naval Service/.test(womensService(last.nation ?? 'US', last.branch, y)?.name ?? '');
  if (wrns && badge) badge = badge.replace(/#d4a017/gi, '#7fb2e0');
  // Where rank is worn, by service, country and era (ui/RankPlacement.js): shoulder straps, sleeves,
  // cuffs, collar points, the chest tab of combat dress, the fire helmet; with the collar's own brass.
  const cutCollar = { high: 'stand', open: 'open', shirt: 'shirt' }[rd?.cut] ?? null;
  const placement = rankPlacement({ cc: md?.capCc ?? cc, service: last ? (branch === 'guard' ? 'army' : branch ?? 'army') : civil ?? (vol ? VOL_PLACE[vol.serviceId] : null) ?? 'work', y, officer: Boolean(officer), flag: ['general', 'marshal'].includes(md?.band), field, dress, worn: /data-worn="(\w+)"/.exec(badge)?.[1] ?? null, chevron: CHEVRON.test(badge), collar: field ? 'field' : md?.spec?.collar ?? cutCollar ?? (civil ? 'shirt' : 'closed'), turnout: Boolean(c.turnout), vest: Boolean(c.vest), mdCuff: md?.rankAt === 'cuff' });
  const straps = '';
  // A volunteer's work kit (a SAR jacket, a CERT vest, a patroller's parka) carries the rank as a tab on the chest; a helmet's colour stays on the helmet.
  const volChest = Boolean(vol && work && !work.rank && !work.long && vol.serviceId !== 'fire' && badge && !/data-worn="helmet"/.test(badge));
  const rankOn = (b) => (volChest ? (b ? `<g data-vol-rank="chest">${fitInto(b, 42.6, 51.6, 12.4, 8)}</g>` : '') : work?.rank === 'cuff' ? (b ? `${fitInto(b, 28.4, 82, 11.2, 7)}${fitInto(b, 80.4, 82, 11.2, 7)}` : '') : work?.rank === 'cap' ? (b ? fitInto(b, 50, 20, 20, 5) : '') : work && !work.rank ? ''
    : drawRank(b, placement, { coat: c.coat, metal: rd?.buttons ?? GOLD, arm: armHex, corpsBadge: corps?.badge ?? null, straps: !field, piping: armHex && !field && PIPED.includes(cc) && y >= 1902 ? armHex : null, hatLocal: wearer.hatLocal ?? null }));
  // The service badge (not rank) on the breast, or the cap plate on the cap.
  let sb = null;
  try { sb = !last && job ? serviceBadge(job, getProfession(job.professionId), state.character.countryId ?? 'US') : null; } catch { sb = null; }
  const sbSvg = sb && !work?.noBadge ? (work?.badgeAt === 'belt' ? `<rect x="40" y="88" width="42" height="3.5" fill="#1d1d1d"/>${fitInto(sb.svg, 46, 84, 8, 10)}` : CAP_BADGE.test(sb.label) ? (work && !work.hat ? '' : fitInto(sb.svg, 51, 20, 18, 5)) : /badge-svg/.test(sb.svg) ? fitInto(sb.svg, 42.5, 51, 11, 13) : fitInto(sb.svg, 44, 53, 9, 10)) : '';
  // Long-service stripes on the left cuff (the viewer's right): one for every five years in a police or
  // fire department (gold from sergeant up), and the US enlisted services' hash marks (ui/ServiceStripes.js:
  // three years in the Army, four in the sea services). Overseas service bars, one for each six months in a
  // war zone, on the right cuff (the left before 1951; the gold chevrons of 1918). Not on combat dress.
  const usMil = last && !field && !work ? serviceStripes(last === svc ? svc : last, y) : { n: 0 };
  // (An American and Canadian custom: not on turnout gear or a stab vest.)
  const civilN = (civil || ranger) && job && (!work || work.rank) && ['US', 'CA'].includes(cc) && (dress || !(c.turnout || c.vest)) ? Math.min(6, Math.floor((job.yearsAtEmployer ?? 0) / 5)) : 0;
  const stripeN = usMil.n ? Math.min(8, usMil.n) : civilN;
  const stripeCol = usMil.n ? usMil.colour : /gold/i.test(sb?.label ?? '') ? GOLD : SILVER;
  const hash = (i) => `<path d="M90.4 ${(89.6 - i * 2.3).toFixed(2)} L81 ${(85.2 - i * 2.3).toFixed(2)}" stroke="${stripeCol}" stroke-width="1.3" stroke-linecap="square"/>`;
  const osb = last && !field && !work ? overseasBars(last === svc ? svc : last, y) : { n: 0 };
  const osbAbove = 84.4 - (stripeN ? stripeN * 2.3 + 1.6 : 0);
  const osbBars = !osb.n ? '' : osb.style === 'chevron'
    ? Array.from({ length: Math.min(6, osb.n) }, (_, i) => `<path d="M82.4 ${(osbAbove + 1.8 - i * 2.2).toFixed(2)} L85.8 ${(osbAbove - i * 2.2).toFixed(2)} L89.2 ${(osbAbove + 1.8 - i * 2.2).toFixed(2)}" stroke="${osb.colour}" stroke-width="1.1" fill="none"/>`).join('')
    : Array.from({ length: Math.min(8, osb.n) }, (_, i) => { const x = osb.sleeve === 'right' ? 31.2 : 82.8; const yy = (osb.sleeve === 'right' ? 83.4 : osbAbove + 1) - i * 1.9; return `<rect x="${x}" y="${yy.toFixed(2)}" width="6" height="1.05" rx=".2" fill="${osb.colour}" stroke="rgba(0,0,0,.35)" stroke-width=".15"/>`; }).join('');
  const stripes = `${stripeN ? `<g data-service-stripes="${stripeN}">${Array.from({ length: stripeN }, (_, i) => hash(i)).join('')}</g>` : ''}${osb.n ? `<g data-overseas-bars="${osb.n}" data-osb-style="${osb.style}" data-osb-sleeve="${osb.sleeve}">${osbBars}</g>` : ''}`;
  // Patrol dress: the duty belt and holster (police, from 1900; not on parade).
  // Inside the walls a corrections officer carries no gun: radio, cuffs and keys. Law-enforcement rangers armed from 1976.
  const holster = '<rect x="74" y="88" width="5.5" height="10" rx="1" fill="#141414"/>';
  const dutyBelt = (civil === 'police' && !work && !dress && y >= 1900) || (ranger && pid !== 'forester' && !dress && y >= 1976) ? `<rect x="40" y="88" width="42" height="3.6" fill="#141414"/>${jailer ? '<rect x="74" y="88" width="3" height="5" rx="1" fill="#2a2a2a"/><circle cx="78" cy="92" r="1.6" fill="none" stroke="#b8b8b8" stroke-width=".7"/>' : holster}<rect x="42" y="88" width="4" height="7" rx="1" fill="#2a2a2a"/>` : '';
  // The department's shoulder patch (American and Canadian forces from the 1950s, most others from the 1990s).
  const patchOn = (civil || ranger) && job && (!work || work.rank) && (['US', 'CA'].includes(state.character.countryId ?? 'US') ? y >= 1955 : y >= 1995);
  const patchKind = pid === 'sheriff' || pid === 'constable' ? 'sheriff' : jailer ? 'corrections' : pid === 'borderPatrol' ? 'border' : pid === 'parkService' ? 'ranger' : pid === 'gameWarden' ? 'warden' : pid === 'forester' ? 'forester' : civil;
  const patch = patchOn ? departmentPatch(job.employer?.name, patchKind) : '';
  const patches = patch ? `${fitInto(patch, 29, 46.5, 10, 9.5)}${fitInto(patch, 81, 46.5, 10, 9.5)}` : '';
  // Wings (or, for those who never flew, the parachutist's or air-assault badge) above the ribbons on
  // the left breast, one badge only, in the pattern of the year; a Fleet Air Arm flyer's on the left
  // cuff above the lace, a British-pattern parachutist's on the right sleeve. An airline's on its crews'.
  const qb = last && !field ? qualBadges(state) : [];
  // The wings the tour's uniform carries, by its service's rules (ui/WornWings.js): its own (or a transfer's,
  // or the astronaut's) on the left breast; one foreign pair over the right pocket where allowed.
  const ww = last && !field && (!live(state) || techKnown(state, 'aviation')) ? wornWings(state, last, y) : null;
  const flown = ww?.own ?? null;
  const jumpQ = !flown ? qb.find((b) => ['freefall', 'jumpmaster', 'airborne', 'airAssault'].includes(b.id)) : null;
  const sleeveJump = jumpQ && ['airborne', 'jumpmaster'].includes(jumpQ.id) && ['GB', 'CA', 'AU', 'NZ', 'IN', 'ZA', 'PK'].includes(cc);
  const wingSvg = work?.wings && !field ? civilWings(work.wings, { initial: job?.employer?.name ?? '' }) : flown?.svg ?? (jumpQ && !sleeveJump ? jumpQ.svg : '');
  const wingAt = !wingSvg ? (sleeveJump ? 'sleeve' : null) : flown?.at === 'cuff' && md?.rankAt === 'cuff' ? 'cuff' : 'breast';
  const kindOf = (w) => /data-wing-kind="([^"]*)"/.exec(w)?.[1] ?? 'badge';
  // The honours as worn; a Hero's Gold Star above everything on the left breast (not on combat dress).
  const wornAll = wornHonours(state, cc);
  const placed = arrange(wornAll);
  const hero = !field && (!work || dress) ? heroSvg(placed.heroes) : { svg: '', h: 0 };
  const wings = wingAt === 'breast' ? `<g data-wings="${kindOf(wingSvg)}">${fitInto(wingSvg, 62.4, 52.2 + hero.h, 16.6, 4.8)}</g>`
    : wingAt === 'cuff' ? `<g data-wings="${kindOf(wingSvg)}">${fitInto(wingSvg, 80.6, 75.2, 10.6, 3.6)}</g>`
      : wingAt === 'sleeve' ? `<g data-wings="${kindOf(jumpQ.svg)}">${fitInto(jumpQ.svg, 28.8, 49.2, 10.6, 4)}</g>` : '';
  // With wings on the breast, the ribbons (or medals) start below them.
  const wingDrop = (top) => (wingAt === 'breast' ? Math.max(0, 57.8 + hero.h - top) : hero.h ? Math.max(0, 52.6 + hero.h - top) : 0);
  // Ribbons on the left breast, three to a row (four beyond nine: ui/DressRules.js ribbonLayout).
  // (Not on a stab vest or fire kit: ribbons go on the tunic.)
  // (On parade, full-size medals are worn instead: dressExtras.)
  const worn = wornAll.filter((h) => !placed.heroes.includes(h));
  const rack = ribbonLayout(worn.length);
  // Kept on the chest (inside x 62–79) and below the shoulder strap; the senior ribbon at the top,
  // nearest the centre of the chest; a part-filled top row centred over the one below, as racks are worn.
  const ribbons = (work && !work.ribbons) || field || (dress && !work) || (!dress && (c.vest || c.turnout)) || (!dress && !ribbonsOnDuty(civil, cc)) ? ''
    : `<g transform="translate(0 ${wingDrop(rack.at[0]?.y ?? 60).toFixed(2)})">${rack.at.map(({ x, y: yy, w, h }, i) => `<g data-ribbon="${i}"><title>${esc(worn[i].name ?? '')}</title>${stripeRects(stripesOf(worn[i]), x, yy, w, h)}</g>`).join('')}${moreMark(rack)}</g>`;
  const pat = c.camo ? camoPattern(cc, branch, y) : null;
  if (pat) c = { ...c, coat: pat.base, legs: pat.base };
  const spots = [[48, 52, 6], [66, 70, 5], [54, 86, 7], [72, 92, 5], [50, 120, 6], [68, 130, 5], [60, 60, 4], [45, 100, 4], [75, 112, 4], [58, 138, 4]];
  const camo = pat ? spots.map(([x, yy, r], i) => { const f = pat.spots[i % pat.spots.length]; return pat.shape === 'pixel' ? `<rect x="${x - r * 0.7}" y="${yy - r * 0.5}" width="${r * 1.4}" height="${r}" fill="${f}" opacity=".8"/><rect x="${x - r * 0.2}" y="${yy + r * 0.3}" width="${r * 0.8}" height="${r * 0.6}" fill="${f}" opacity=".8"/>` : pat.shape === 'fleck' ? `<circle cx="${x}" cy="${yy}" r="${r * 0.45}" fill="${f}" opacity=".85"/><circle cx="${x + 3}" cy="${yy + 2}" r="${r * 0.3}" fill="${f}" opacity=".85"/>` : `<ellipse cx="${x}" cy="${yy}" rx="${r}" ry="${r * 0.7}" fill="${f}" opacity=".75"/>`; }).join('') : '';
  // Bare hands at work; white gloves on parade.
  const hand = dress && !work ? '#fafafa' : skin;
  // Pockets on a service-dress tunic: four on an army's or air force's, the skirt pair on a naval officer's reefer and a dress tunic.
  const pocketKind = field || c.camo || (work && !dress) ? null
    : md ? (md.spec.collar === 'square' || md.spec.battledress ? null : ['navy', 'coastguard'].includes(branch) ? 'lower' : 'four')
      : dress && !work && civil ? (civil === 'police' ? 'four' : 'lower') : null;
  const tailored = `${shading({ skirt, female: female && !work })}${pockets(pocketKind, { button: md || civil !== 'police' ? GOLD : SILVER })}`;
  // Where a shirt is worn over trousers (a sheriff's tan over green, a lieutenant's white shirt), the skirt is
  // cut from the trousers' cloth; a servicewoman's skirt matches her tunic (the WAC officer's olive drab,
  // not the men's pinks; the Women Marines' dark blue, not the men's sky-blue trousers).
  const skirtCloth = last ? c.coat : c.legs ?? c.coat;
  const legs = skirt ? `<path d="M44 104 L76 104 L80 134 L40 134 Z" fill="${skirtCloth}"/><rect x="47" y="134" width="8" height="18" fill="${wearer.hosiery}"/><rect x="65" y="134" width="8" height="18" fill="${wearer.hosiery}"/>` : `<rect x="45" y="104" width="13" height="48" fill="${c.legs}"/><rect x="62" y="104" width="13" height="48" fill="${c.legs}"/>`;
  const turbanHat = wearer.turban ? `${wearer.turban}${last ? `<g transform="translate(0 9)">${capBadge(md?.capCc ?? cc, branch, y, officer, corps)}</g>` : ''}` : null;
  return rankFinish(rd, `<svg class="uniform-svg" viewBox="0 0 120 160" width="${small ? 75 : 150}" height="${small ? 100 : 200}" role="img" aria-label="Uniform"><g data-build="${wearer.build}" data-height="${wearer.height}"${wearer.outer ? ` transform="${wearer.outer}"` : ''}>
    ${legs}<rect x="44" y="152" width="14" height="6" rx="2" fill="#1d1d1d"/><rect x="62" y="152" width="14" height="6" rx="2" fill="#1d1d1d"/>
    <path d="M40 46 Q60 38 80 46 L82 106 L38 106 Z" fill="${c.coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5" stroke-linejoin="round"/>${work?.long ? `<path d="M38 104 L82 104 L${skirt ? 84 : 86} 140 L${skirt ? 36 : 34} 140 Z" fill="${c.coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5"/>` : ''}${wearer.belly(c.coat)}${camo}
    ${hand === skin ? `<circle cx="34" cy="96.6" r="4.7" fill="${skin}"/><circle cx="86" cy="96.6" r="4.7" fill="${skin}"/>` : `${GLOVE(34)}${GLOVE(86)}`}
    <path d="M40.6 45.8 Q31.4 46 29 52.6 L28.6 93 L39.6 93 L40.4 52 Z" fill="${c.coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5" stroke-linejoin="round"/><path d="M79.4 45.8 Q88.6 46 91 52.6 L91.4 93 L80.4 93 L79.6 52 Z" fill="${c.coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5" stroke-linejoin="round"/>${tailored}<path d="M40.4 52 L39.6 93 M79.6 52 L80.4 93" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>
    ${(work && !work.buttons) || field || md ? md?.under ?? '' : [60, 70, 80, 90].map((yy) => `<circle cx="60" cy="${yy}" r="1.4" fill="${work?.buttons ?? GOLD}"/>`).join('')}${dress && !work ? dressExtras(state, officer, c, civil, { cc, branch, drop: wingDrop(53.5), skirt }) : ''}
    <rect x="54" y="36" width="12" height="8" fill="${skin}"/>${work ? (dress && work.gala ? work.gala.over : work.over) : ''}<g data-hair="${wearer.style}" data-beard="${wearer.beard}"${wearer.headLocal ? ` transform="${wearer.headLocal}"` : ''}>${wearer.back}<circle cx="60" cy="30" r="11" fill="${skin}"/>${wearer.front}<circle cx="56" cy="31" r="1.1" fill="#2a1d14"/><circle cx="64" cy="31" r="1.1" fill="#2a1d14"/><path d="M57 35.5 Q60 37.3 63 35.5" stroke="${wearer.mouth}" stroke-width=".9" fill="none" stroke-linecap="round"/>${wearer.face}</g>
    <g transform="translate(0 -9)"><g${wearer.hatLocal ? ` transform="${wearer.hatLocal}"` : ''}>${turbanHat ?? (work ? (dress && work.gala ? work.gala.hat : work.hat) : (bareheaded ? '' : field ? fieldCap(cc, branch, y) : `${(md?.hat ?? String)(seniorCap(headdress(cc, branch, y, civil === 'fire' && ['GB', 'IE', 'AU', 'NZ'].includes(cc) && /^(lieutenant|captain)$/.test(job?.acting?.levelId ?? job?.levelId ?? '') ? false : officer, whiteShirt ? 'fireDress' : stationChief ? 'fireDressDark' : look, female), senior, false))}${last ? `<g transform="translate(0 9)">${capBadge(md?.capCc ?? cc, branch, y, officer, corps)}</g>` : ''}`))}</g></g>
    ${ribbons}${wings}${ww?.foreign ? `<g data-wings-foreign="${kindOf(ww.foreign.svg)}">${fitInto(ww.foreign.svg, 42.2, 53.4, 14.4, 4.2)}</g>` : ''}
    ${armHex && !field && cc === 'US' && !officer && !work && y >= 1942 && y < 2001 ? `<g transform="translate(0 -9)"><g${wearer.hatLocal ? ` transform="${wearer.hatLocal}"` : ''}><path d="M48.6 22 H71.4" stroke="${armHex}" stroke-width="1.6"/><path d="M48.6 22 L48 35" stroke="${armHex}" stroke-width="1"/></g></g>` : ''}
    ${!work && !dress && c.tie ? '<path d="M58.6 45 L61.4 45 L62 62 L60 65 L58 62 Z" fill="#141414"/>' : ''}${!work && !dress && c.vest ? '<path d="M43 50 Q60 45 77 50 L77 90 L43 90 Z" fill="#0c0c0e"/><rect x="46" y="58" width="28" height="5" fill="#2a2a2a"/><text x="60" y="62.2" font-size="4" text-anchor="middle" fill="#d8d8d8" font-family="sans-serif">POLICE</text><rect x="43" y="84" width="34" height="2" fill="#d8e03a" opacity=".85"/>' : ''}${!work && !dress && c.turnout ? `<g fill="${c.coat === '#b59a5a' ? '#d8e03a' : '#e8d21a'}" opacity=".9"><rect x="40" y="92" width="42" height="2.6"/><rect x="40" y="98" width="42" height="1.4" fill="#c9ced6"/><rect x="28" y="82" width="12" height="2.4"/><rect x="80" y="82" width="12" height="2.4"/><rect x="45" y="136" width="13" height="2.4"/><rect x="62" y="136" width="13" height="2.4"/></g>` : ''}${dutyBelt}${stripes}${straps}${sbSvg}${patches}${!last && !vol && !patch ? unitFlashes(state).slice(0, 1).map((f) => fitInto(f.svg, 28.8, 48.5, 10.4, 7)).join('') : ''}${md?.over ?? ''}${rankOn(badge)}${hero.svg}${dress && !work && !field ? neckSvg(placed.neck) : ''}
  </g></svg>`);
}

/**
 * The uniform as a portrait for the profile picture: head, cap and shoulders with the rank and
 * badges on them, cropped from the full figure. Only the uniform you wear now (in the services, or
 * a job with one): not one you used to wear. '' when you're not in uniform.
 */
export function uniformPortrait(state, { past = false } = {}) {
  if (state.character.age < 16 || state.legal?.incarceration || (!state.character.alive && !past)) return '';
  const svc = state.military?.service;
  if (!svc && !jobHasUniform(state) && !(past && state.military?.history?.length)) return '';
  let svg = '';
  try { svg = uniformSvg(state); } catch { svg = ''; }
  if (!svg) return '';
  return svg.replace(/class="uniform-svg" viewBox="0 0 120 160" width="\d+" height="\d+"/, `class="uniform-svg avatar-uniform" viewBox="31 ${+(3 + headShift(state)).toFixed(2)} 58 58" width="100%" height="100%"`).replace('aria-label="Uniform"', 'aria-label="In uniform"');
}

/**
 * The portrait for a life's end: the highest uniformed post it held (a job with a uniform, or the
 * services), drawn as it was worn. '' for a life never in uniform.
 */
export function lifePortrait(state) {
  const job = dutyJob(state);
  const jobs = [...(state.career?.history ?? []), ...(job ? [job] : [])].sort((a, b) => (b.peakGrade ?? b.grade ?? 0) - (a.peakGrade ?? a.grade ?? 0));
  const alive = { ...state.character, alive: true };
  const legal = { ...(state.legal ?? {}), incarceration: null };
  for (const j of jobs) {
    const fake = { ...state, character: alive, legal, career: { ...state.career, job: { ...j, employer: j.employer ?? { name: j.employerName } } }, military: { ...state.military, service: null, history: [] } };
    let p = '';
    try { p = jobHasUniform(fake) ? uniformPortrait(fake) : ''; } catch { p = ''; }
    if (p) return p;
  }
  if (state.military?.service || state.military?.history?.length) {
    try { return uniformPortrait({ ...state, character: alive, legal, career: { ...state.career, job: null } }, { past: true }); } catch { return ''; }
  }
  return '';
}

/** Your other uniforms, as small figures: the reserve's (when the day job has its own), and each volunteer service's. */
function otherUniforms(state, jobDressed) {
  const out = [];
  const svc = state.military?.service;
  if (jobDressed && svc) {
    let cap = '';
    try { cap = `${rankOf(svc).title}, ${branchOf(svc).name}${svc.component === 'reserve' ? ' (reserve)' : ''}`; } catch { cap = 'The services'; }
    out.push([uniformSvg(state, { mode: 'military', small: true }), cap]);
  }
  const em = state.emergency ?? {};
  for (const [id, m] of Object.entries(em)) {
    if (!m || id === 'history' || !VOL_SERVICES[id]) continue;
    const svcDef = VOL_SERVICES[id];
    let title = '';
    try { title = svcDef.ranks[m.rankIndex]?.title ?? ''; } catch { title = ''; }
    out.push([uniformSvg(state, { volunteer: { serviceId: id, rankIndex: m.rankIndex, top: svcDef.ranks.length - 1 }, small: true }), `${title}${title ? ', ' : ''}${m.unit ?? svcDef.name}`]);
  }
  return out.filter(([svg]) => svg);
}

export function uniformCard(state) {
  const svcNow = state.military?.service ?? null;
  const job0 = dutyJob(state) ?? null;
  // The uniform you wear now: full-time service first, then a job with a uniform of its own, then the one you last wore.
  const jobDressed = Boolean(job0 && svcNow?.component !== 'active' && jobHasUniform(state));
  const svg = uniformSvg(state);
  const others = otherUniforms(state, jobDressed);
  if (!svg && !others.length) return '';
  const pidC = job0 ? getProfession(job0.professionId)?.template ?? job0.professionId : null;
  const civilC = jobDressed ? civilOf(pidC) : null;
  const postingC = civilC && job0?.assignment?.id ? assignmentOutfit(job0.assignment.id, { y: yearNow(state), cc: state.character.countryId ?? 'US', female: state.character.gender === 'female', service: civilC }) : null;
  const svcAny = svcNow ?? commissionRecord(state) ?? (state.military?.history ?? []).at(-1) ?? null;
  // No uniform and no service: the job's ordinary dress (business or working clothes), with any gala dress.
  const own = !jobDressed && !svcAny && job0 ? jobDress(state, job0) : null;
  const work = jobDressed ? postingC ?? (civilC ? null : workOutfit(state, job0)) : own;
  const parade = svg && (!work || work.gala) ? uniformSvg(state, { dress: true }) : '';
  const svc = jobDressed || own ? null : svcAny;
  let caption = '';
  try { caption = svc ? `${svcNow ? rankOf(svc).title : svc.rankTitle}, ${branchOf(svc).name}` : job0?.title ?? ''; } catch { caption = ''; }
  const corps = svc?.female ? womensService(svc.nation ?? 'US', svc.branch, yearNow(state)) : null;
  const armC = svc?.branch === 'army' ? armColour(svc.nation ?? null, armOf(svc), yearNow(state)) : null;
  const shown = armC && (PIPED.includes(svc.nation ?? 'US') || (!svc.nation && !['officer', 'warrant'].includes(svc.track) && yearNow(state) >= 1942 && yearNow(state) < 2001));
  const arm = shown ? { name: `${ARM_NAMES[armOf(svc)] ?? 'Your arm'} (${armC.name})`, colour: armC.hex, where: PIPED.includes(svc.nation ?? 'US') ? 'the piping on your shoulder straps' : 'the piping on your garrison cap' } : null;
  const job = jobDressed ? job0 : null;
  let sb = null; let rank = '';
  try { if (job) { const p = getProfession(job.professionId); const cc = state.character.countryId ?? 'US'; sb = serviceBadge(job, p, cc); rank = jobInsignia(job, p, cc) ?? ''; } } catch { sb = null; }
  let address = null;
  try { address = job ? addressOf(state, job) : null; } catch { address = null; }
  const patchShown = civilC && job && (!work || work.rank) && (['US', 'CA'].includes(state.character.countryId ?? 'US') ? yearNow(state) >= 1955 : yearNow(state) >= 1995);
  const extra = job ? `${address ? `<p class="fine"><b>On the radio and at roll call:</b> “${esc(address)}”</p>` : ''}${patchShown ? `<p class="fine"><b>Shoulder patch:</b> ${departmentPatch(job.employer?.name, pidC === 'sheriff' ? 'sheriff' : civilC)} ${esc(job.employer?.name ?? '')}</p>` : ''}${civilC && ['US', 'CA'].includes(state.character.countryId ?? 'US') && (job.yearsAtEmployer ?? 0) >= 5 ? `<p class="fine"><b>Service stripes:</b> ${Math.min(6, Math.floor((job.yearsAtEmployer ?? 0) / 5))} on the cuff, one for every five years.</p>` : ''}` : '';
  const parts = job ? `${extra}<p class="fine"><b>Rank insignia:</b> ${rank || '<span class="muted">none at this grade</span>'}${sb ? ` · <b>Service badge:</b> ${sb.svg} ${esc(sb.label)}${sb.note ? ` <span class="muted">(${esc(sb.note.replace(/\.$/, ''))})</span>` : ''}` : ''}</p><p class="fine muted">Rank changes with each promotion; the service badge says who you serve with and stays the same.</p>` : '';
  const pair = svg ? `<figure style="margin:0;text-align:center">${svg}<figcaption class="fine">${work ? (work.gala ? 'On duty' : work.kind === 'vestments' ? 'As worn' : 'At work') : 'Service dress'}</figcaption></figure>${parade ? `<figure style="margin:0;text-align:center">${parade}<figcaption class="fine">${work ? esc(work.galaName ?? 'Gala dress') : 'Parade dress'}</figcaption></figure>` : ''}` : '';
  const main = svg ? `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap">${pair}<div><b>${esc(caption)}</b>${parts}<p class="fine">${work ? `${esc(work.note)} ` : ''}${own ? '' : `${svcNow || job ? 'As you wear it now' : 'As you last wore it'}, in ${esc((!svc && job && liveryFor(job, yearNow(state))) || patternOf(svc?.nation ?? state.character.countryId ?? 'US', svc ? svc.branch : pidC ?? 'civil', yearNow(state)))}${corps ? ` (${esc(corps.name)})` : ''}.`}</p>${arm ? `<p class="fine"><span style="display:inline-block;width:.9em;height:.9em;border-radius:2px;background:${arm.colour};vertical-align:middle"></span> ${esc(arm.name)}: your arm's colour, ${arm.where}.</p>` : ''}${serviceMarks(state).length ? `<p class="fine">${serviceMarks(state).map((m) => m.svg).join(' ')}</p>` : ''}</div></div>` : '';
  const row = `<div class="uniform-row" style="display:flex;gap:.75rem;flex-wrap:wrap;align-items:flex-start">${others.map(([fig, cap]) => `<figure style="margin:0;text-align:center;width:96px">${fig}<figcaption class="fine" style="overflow-wrap:anywhere">${esc(cap)}</figcaption></figure>`).join('')}</div>`;
  // Beside the uniform you wear now, the others fold away (a figure each): one tap shows them.
  const rest = !others.length ? '' : svg ? disclosure('uniform.others', `Your other uniforms`, row, { count: others.length }) : `<h4 class="sub">Your uniforms</h4>${row}`;
  const title = work ? (work.kind === 'own' ? 'Dress for Work' : work.kind === 'vestments' ? 'Vestments' : work.kind === 'work' ? 'Work Clothes' : 'Uniform') : others.length && !svg ? 'Uniforms' : 'Uniform';
  return card(others.length && svg ? (title === 'Uniform' ? 'Uniforms' : `${title} & Uniforms`) : title, main + rest, { icon: work ? (work.kind === 'own' ? '💼' : work.kind === 'vestments' ? '⛪' : work.kind === 'work' ? '🧥' : '👔') : '🪖' });
}
