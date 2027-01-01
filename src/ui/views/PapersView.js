/**
 * The papers in your wallet and in the drawer: each drawn small, as its issuer made it in its year
 * (the works pass, the photo badge on a clip, the smartcard on a lanyard, the warrant card in its
 * wallet, the brass lamp check, the ration book, the certificate with its seal). Tap one to see it
 * large; tap again to put it back.
 *
 *   Your Papers    folded sections for work, competencies, volunteer service and personal papers
 *                  (modules/life/Papers.js says what you hold).
 *   Old Papers     the archive, folded: passes stamped VOID, passports with the corners cut,
 *                  lapsed tickets, discharge papers, the papers of a state that is gone.
 */
import { esc, card, disclosure } from '../Components.js';
import { flagImg } from '../Flags.js';
import { currentPapers, oldPapers } from '../../modules/life/Papers.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { euMemberIn } from '../../modules/world/EuMembership.js';
import { yearNow } from '../../modules/world/Eras.js';
import { PROFESSIONS } from '../../modules/career/JobTrees.js';
import { serviceBadge } from '../Insignia.js';
import { volunteerEmblem } from '../VolunteerDress.js';

/** Passport covers of their day: burgundy in the EU from 1985, America's blue from 1976. */
export function passportColour(cc, y, kind) {
  if (kind === 'diplomatic') return '#5a1020';
  if (kind === 'official') return '#1c3a5e';
  if (kind === 'laissezPasser') return '#1f6fb5';
  if (cc === 'US') return y < 1926 ? '#6b5a3a' : y < 1976 ? '#24553a' : '#1b2a4a';
  if (cc === 'GB') return y >= 1988 && y < 2020 ? '#6b1a2a' : '#152241';
  if (euMemberIn(cc, y) && y >= 1985) return '#6b1a2a';
  return { JP: '#7a1f2b', IN: '#1d2c55', CN: '#7a1f2b', BR: '#1d2c55', AU: '#1d2c55', CA: '#1d2c55', NZ: '#111', CH: '#b01b1b', RU: '#7a1f2b', MX: '#1f4d2b', ZA: '#1f4d2b', NG: '#1f4d2b' }[cc] ?? '#3a2a2a';
}

const STYLE = `<style>
.pp-grid{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;margin:.3rem 0}
.pp-thumb{width:128px;font-size:6px;flex:0 0 auto}
.pp-thumb[open]{width:100%;max-width:340px;font-size:13px;flex-basis:100%}
.pp-thumb>summary{list-style:none;cursor:zoom-in}
.pp-thumb[open]>summary{cursor:zoom-out}
.pp-thumb>summary::-webkit-details-marker{display:none}
.pp-cap{font-size:11px;line-height:1.25;margin-top:3px;opacity:.85;overflow-wrap:anywhere}
.pp-art{position:relative;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.3);color:#1b1b1b;font-family:system-ui,sans-serif}
.pp-art b{font-weight:700}
.pp-stamp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-14deg);border:.25em solid #b3141a;color:#b3141a;font:800 1.9em/1 Arial,sans-serif;padding:.15em .4em;letter-spacing:.08em;opacity:.78;white-space:nowrap;border-radius:.2em}
</style>`;

/** The photograph of its day: sepia before 1950, black and white to the 1970s, then colour. */
function photo(y, w = '24%') {
  const [bg, fg] = y < 1950 ? ['#d9c7a3', '#6d5a3c'] : y < 1975 ? ['#d4d4d4', '#555'] : ['#cfe0ef', '#5b6f86'];
  return `<svg viewBox="0 0 20 25" style="width:${w};flex:0 0 auto;border-radius:.25em;background:${bg}" aria-hidden="true"><circle cx="10" cy="9.5" r="4.6" fill="${fg}"/><path d="M2 25 Q2 16 10 16 Q18 16 18 25 Z" fill="${fg}"/></svg>`;
}
const seal = (txt, gold = '#b8902a') => `<svg viewBox="0 0 20 20" style="width:2.6em;height:2.6em;flex:0 0 auto" aria-hidden="true"><circle cx="10" cy="10" r="9.2" fill="#fff" stroke="${gold}" stroke-width="1.2"/><circle cx="10" cy="10" r="6.6" fill="none" stroke="${gold}" stroke-width=".5" stroke-dasharray="1 .6"/><text x="10" y="11.8" font-size="${Math.min(5, 14 / Math.max(1, String(txt).length))}" font-weight="800" text-anchor="middle" fill="#1d2c55" font-family="Georgia,serif">${esc(txt)}</text></svg>`;
const chip = '<div style="position:absolute;right:8%;top:38%;width:11%;aspect-ratio:1.3;border-radius:.3em;background:linear-gradient(135deg,#e8d27a,#b38e2a);box-shadow:inset 0 0 0 .12em rgba(0,0,0,.25)"></div>';
const rows = (lines) => lines.filter(([, v]) => v != null && v !== '').map(([k, v]) => `<div>${k ? `<span style="opacity:.6">${esc(k)}</span> ` : ''}<b>${esc(v)}</b></div>`).join('');
const stampOf = (p) => ({ void: 'VOID', dismissed: 'VOID', surrendered: 'SURRENDERED', superseded: p.kind === 'passport' || p.kind === 'natid' ? 'CANCELLED' : 'SUPERSEDED', expired: p.kind === 'passport' || p.kind === 'natid' ? 'CANCELLED' : 'EXPIRED', renounced: 'CANCELLED', revoked: 'REVOKED', lapsed: 'LAPSED', suspended: 'SUSPENDED', exchanged: 'EXCHANGED', discharged: 'CANCELLED', gone: 'INVALID' }[p.why] ?? '');
/** A pale cover takes dark print (the buff ration book); a dark one gold. */
const light = (hex) => { const m = /^#([0-9a-f]{6})$/i.exec(hex ?? ''); if (!m) return false; const n = parseInt(m[1], 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
/** Old passports and identity cards come back with a corner cut off. */
const clipped = (p) => p.why && ['passport', 'natid', 'dl'].includes(p.kind) && ['superseded', 'expired', 'renounced', 'gone', 'exchanged'].includes(p.why);

/** One paper, drawn (with its badge or emblem where there is one). */
export function drawPaper(p, { y, emblem = '' } = {}) {
  const yr = p.from ?? p.since ?? y;
  const flag = COUNTRIES[p.cc] ? flagImg(p.cc) : '';
  const stamp = stampOf(p) ? `<div class="pp-stamp">${stampOf(p)}</div>` : '';
  const clip = clipped(p) ? 'clip-path:polygon(0 0,82% 0,100% 22%,100% 100%,0 100%);' : '';
  const head = `<div style="display:flex;align-items:center;gap:.4em;font-weight:700;font-size:1em;letter-spacing:.03em;text-transform:uppercase">${flag}<span>${esc(p.head)}</span></div>${p.sub ? `<div style="font-size:.8em;opacity:.75">${esc(p.sub)}</div>` : ''}`;
  const note = p.note ? `<div style="font-size:.75em;opacity:.7;margin-top:.3em">${esc(p.note)}</div>` : '';
  const d = p.design;
  if (d === 'passport') {
    return `<div class="pp-art" style="${clip}width:70%;aspect-ratio:.71;border-radius:.5em;background:${passportColour(p.cc, yr, p.sub)};color:#e8c96a;font-family:Georgia,serif;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:.6em;box-shadow:inset -.4em 0 0 rgba(0,0,0,.25)"><div style="font-size:1em;text-transform:uppercase;letter-spacing:.06em">${esc(p.head)}</div><div style="font-size:2.4em">${flag || '🛂'}</div><div style="font-size:.9em;text-transform:uppercase;letter-spacing:.1em">${p.sub === 'ordinary' || !p.sub ? 'Passport' : esc(p.sub)}</div>${stamp}</div>`;
  }
  if (d === 'booklet') {
    const ink = light(p.bg) ? '#2a2418' : '#efe2b8';
    return `<div class="pp-art" style="${clip}width:72%;aspect-ratio:.7;border-radius:.35em;background:${p.bg ?? '#5a4a3a'};color:${ink};font-family:Georgia,serif;padding:1.2em .8em;text-align:center;box-shadow:inset -.4em 0 0 rgba(0,0,0,.22)"><div style="font-size:.9em;opacity:.85">${flag}</div><div style="font-weight:700;font-size:1.15em;margin:.5em 0">${esc(p.head)}</div>${p.sub ? `<div style="font-size:.8em;opacity:.85">${esc(p.sub)}</div>` : ''}<div style="font-size:.78em;margin-top:.8em;text-align:left">${rows(p.lines ?? [])}</div>${note}${stamp}</div>`;
  }
  if (d === 'tally') {
    const no = p.lines?.[0]?.[1] ?? '';
    return `<div class="pp-art" style="width:56%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f1d98a,#b8892e 60%,#7d5a18);display:grid;place-items:center;color:#4a3208;font:800 2.6em/1 Georgia,serif;box-shadow:inset 0 0 0 .12em #7d5a18"><div style="position:absolute;top:8%;left:44%;width:12%;aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 .08em #7d5a18"></div><span>${esc(no)}</span><div style="position:absolute;bottom:16%;width:100%;text-align:center;font-size:.24em;letter-spacing:.05em">${esc(String(p.head).toUpperCase().slice(0, 28))}</div>${stamp}</div>`;
  }
  if (d === 'cert' || d === 'indenture' || d === 'paper') {
    const parch = d === 'paper' ? (p.bg ?? '#efe6c8') : '#f6efd9';
    const edge = d === 'indenture' ? 'clip-path:polygon(0 6%,8% 0,16% 6%,24% 0,32% 6%,40% 0,48% 6%,56% 0,64% 6%,72% 0,80% 6%,88% 0,100% 6%,100% 100%,0 100%);padding-top:1.6em;' : '';
    const frame = d === 'cert' ? 'outline:.18em double #8a6a2a;outline-offset:-.6em;' : 'border:.08em solid rgba(0,0,0,.25);';
    const wax = d === 'cert' && p.kind !== 'degree' ? '' : d === 'cert' ? '<div style="position:absolute;right:8%;bottom:8%;width:12%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#d4453c,#8a1a14)"></div>' : '';
    const sideSeal = p.seal || p.kind === 'birth' || p.kind === 'marriage' || p.kind === 'discharge' || p.kind === 'longservice' ? seal(p.seal ?? (p.cc ?? '')) : '';
    return `<div class="pp-art" style="${clip}${edge}${frame}width:100%;aspect-ratio:1.38;background:${parch};padding:1.1em 1.3em;border-radius:.2em;font-family:Georgia,serif;text-align:${d === 'cert' ? 'center' : 'left'}"><div style="display:flex;gap:.6em;align-items:center;justify-content:${d === 'cert' ? 'center' : 'flex-start'}">${sideSeal}<div>${p.icon ? `<span aria-hidden="true">${p.icon}</span> ` : ''}<span style="font-weight:700;font-size:1.15em">${esc(p.head)}</span>${p.sub ? `<div style="font-size:.8em;font-style:italic;opacity:.8">${esc(p.sub)}</div>` : ''}</div></div><div style="font-size:.85em;margin-top:.6em;line-height:1.4">${rows(p.lines ?? [])}</div>${p.stamps ? stampsRow(p.stamps) : ''}${note}${wax}${stamp}</div>`;
  }
  if (d === 'ssn') {
    return `<div class="pp-art" style="width:100%;aspect-ratio:1.9;border-radius:.3em;background:repeating-linear-gradient(45deg,#dfe9f4 0 .3em,#cfdcec .3em .6em);padding:.8em 1em;text-align:center;font-family:Georgia,serif"><div style="font-weight:700;letter-spacing:.12em;color:#1d3a6a">SOCIAL SECURITY</div>${p.sub ? `<div style="font-size:.55em;color:#8a1a14;letter-spacing:.05em">${esc(p.sub)}</div>` : ''}<div style="font:700 1.5em/1.4 'Courier New',monospace;margin-top:.4em">${esc(p.lines?.[0]?.[1] ?? '')}</div><div style="font-size:.85em">${esc(p.lines?.[1]?.[1] ?? '')}</div>${stamp}</div>`;
  }
  if (d === 'badge') {
    // The photo badge on a clip, worn on the breast pocket.
    return `<div class="pp-art" style="width:62%;aspect-ratio:.64;border-radius:.5em;background:${p.bg ?? '#f4f4f0'};padding:1.6em .7em .7em;text-align:center"><div style="position:absolute;top:.5em;left:38%;width:24%;height:.6em;border-radius:.3em;background:#aaa;box-shadow:inset 0 0 0 .1em #777"></div>${p.stripe ? `<div style="position:absolute;left:0;right:0;top:2.2em;height:.5em;background:${p.stripe}"></div>` : ''}<div style="font-weight:700;font-size:.95em;margin:.4em 0">${esc(p.head)}</div><div style="display:flex;justify-content:center">${photo(yr, '62%')}</div><div style="font-size:.85em;margin-top:.4em;line-height:1.3">${rows(p.lines ?? [])}</div>${p.seal ? `<div style="display:flex;justify-content:center;margin-top:.3em">${seal(p.seal)}</div>` : ''}${stamp}</div>`;
  }
  if (d === 'wallet') {
    // The badge wallet: the badge on one side, the warrant or ID card on the other.
    const badgeSide = emblem ? `<div style="width:42%;display:grid;place-items:center;background:#3b2818;border-radius:.4em 0 0 .4em">${emblem.replace(/width="\d+" height="\d+"/, 'style="width:80%;height:auto"')}</div>` : '';
    return `<div class="pp-art" style="${clip}width:100%;aspect-ratio:1.55;display:flex;border-radius:.5em;background:#4a3322;padding:.5em;gap:.4em">${badgeSide}<div style="flex:1;background:#f3f0e6;border-radius:.3em;padding:.6em .7em;font-size:.9em">${head}<div style="display:flex;gap:.5em;margin-top:.4em">${photo(yr, '32%')}<div style="font-size:.85em;line-height:1.3">${rows(p.lines ?? [])}</div></div>${note}</div>${stamp}</div>`;
  }
  // The plastic card: 85.6 × 54 mm, as its country coloured it; a chip and a lanyard slot on a smartcard.
  const smart = d === 'smart' || d === 'piv';
  const slot = smart && ['workid', 'serviceid', 'clearance', 'railpass', 'milid', 'vol'].includes(p.kind) ? '<div style="position:absolute;top:.45em;left:43%;width:14%;height:.55em;border-radius:.3em;background:rgba(0,0,0,.28)"></div>' : '';
  const side = emblem ? `<div style="width:22%;flex:0 0 auto;display:grid;place-items:center">${emblem.replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto"')}</div>` : p.seal ? seal(p.seal) : '';
  return `<div class="pp-art" style="${clip}width:100%;aspect-ratio:1.586;border-radius:.9em;padding:${slot ? '1.2em' : '.8em'} 1em .8em;background:${p.bg ?? (smart ? 'linear-gradient(135deg,#f7f9fc,#dfe7f1)' : 'linear-gradient(135deg,#f3f1ea,#dcd8cc)')}">${slot}${p.stripe ? `<div style="position:absolute;left:0;right:0;bottom:0;height:12%;background:${p.stripe}"></div>` : ''}${head}<div style="display:flex;gap:.7em;margin-top:.5em">${photo(yr)}<div style="font-size:.85em;line-height:1.35;flex:1">${rows(p.lines ?? [])}</div>${side}</div>${smart ? chip : ''}${p.stamps ? stampsRow(p.stamps) : ''}${note}${stamp}</div>`;
}
/** A row of dues or contribution stamps, one for each year paid. */
const stampsRow = (n) => `<div style="display:flex;flex-wrap:wrap;gap:.2em;margin-top:.4em">${Array.from({ length: n }, (_, i) => `<span style="width:1.3em;height:1.5em;background:${['#c14a3a', '#3a6ac1', '#3a9a5a', '#a07a2a'][i % 4]};border:.1em dashed #fff;outline:.06em solid rgba(0,0,0,.3)"></span>`).join('')}</div>`;

/** Why it left your wallet, in words. */
const WHY = { void: 'stamped void when you left', dismissed: 'taken back when you were dismissed', surrendered: 'surrendered when you left', superseded: 'replaced by a newer one', expired: 'expired', renounced: 'cancelled: no longer your country', revoked: 'revoked', lapsed: 'lapsed', suspended: 'suspended', exchanged: 'exchanged for a licence abroad', discharged: 'handed in at discharge', gone: 'the state that issued it is gone', divorced: 'divorced: the decree is filed with it', widowed: 'widowed', ended: 'rationing ended', abolished: 'abolished', returned: 'handed back at the lamp room', earlier: 'an earlier certificate', agedOut: 'past the age of call-up', left: 'you left the service', kept: 'kept', retired: 'put away' };

function thumb(p, state, { old = false } = {}) {
  const y = yearNow(state);
  let emblem = '';
  if (!old) {
    try {
      if ((p.kind === 'warrant' || p.kind === 'serviceid') && p.group === 'work' && state.career?.job) emblem = serviceBadge(state.career.job, PROFESSIONS[state.career.job.professionId], p.cc)?.svg ?? '';
      if (p.svc) emblem = volunteerEmblem(state, p.svc, p.rankIndex ?? 0)?.svg ?? '';
    } catch { emblem = ''; }
  }
  const years = old ? `${p.from ?? p.since ?? ''}${p.to && p.to !== (p.from ?? p.since) ? `–${p.to}` : ''}` : (p.from ?? p.since ?? '');
  const count = p.count > 1 ? ` ×${p.count}` : '';
  const cap = `<div class="pp-cap"><b>${esc(p.head)}</b>${count}${years !== '' ? ` · ${esc(years)}` : ''}${old && WHY[p.why] ? `<br><small>${esc(WHY[p.why])}</small>` : ''}</div>`;
  return `<details class="pp-thumb"><summary aria-label="${esc(p.head)}: tap to see it large">${drawPaper(p, { y, emblem })}${cap}</summary></details>`;
}
const SHOWN = 6;
function grid(list, state, key, opts) {
  const first = list.slice(0, SHOWN).map((p) => thumb(p, state, opts)).join('');
  const rest = list.slice(SHOWN);
  return `<div class="pp-grid">${first}</div>${rest.length ? disclosure(`${key}.more`, `${rest.length} more`, () => `<div class="pp-grid">${rest.map((p) => thumb(p, state, opts)).join('')}</div>`) : ''}`;
}

const GROUPS = [
  ['work', '🪪 Work', 'Passes, warrant cards and service IDs'],
  ['competency', '📜 Tickets and licences', 'Your trade and profession'],
  ['volunteer', '🚒 Volunteer service', 'Membership, certificates, long service'],
  ['personal', '🗂️ Personal papers', 'Birth, marriage, the state and the library'],
];

/** The sections added to Your Papers: each folded, drawn only when opened. '' when you hold none. */
export function morePapers(state) {
  const held = state.papers?.held ?? {};
  const list = currentPapers(state).filter((p) => p.group !== 'wallet').map((p) => ({ ...p, from: held[p.key]?.from ?? p.since ?? null }));
  if (!list.length) return '';
  const secs = GROUPS.map(([g, label]) => {
    const mine = list.filter((p) => p.group === g);
    return mine.length ? disclosure(`papers.${g}`, label, () => grid(mine, state, `papers.${g}`), { count: mine.length }) : '';
  }).join('');
  return `${STYLE}${secs}`;
}

/** The archive: what you no longer hold, newest first, folded. '' while there's nothing in it. */
export function oldPapersCard(state) {
  // Renewals of the same paper fold into one: the newest, how many, and since when.
  const old = [];
  const same = new Map();
  for (const p of oldPapers(state)) {
    const k = `${p.key}|${p.head}|${p.why}`;
    const had = same.get(k);
    if (had) { had.count += 1; if (p.from != null) had.from = Math.min(had.from ?? p.from, p.from); continue; }
    const q = { ...p, count: 1 };
    same.set(k, q);
    old.push(q);
  }
  if (!old.length) return '';
  return card('Old Papers', () => `${STYLE}${grid(old, state, 'papers.old', { old: true })}<p class="fine">Expired, superseded and surrendered papers, kept in a drawer. Tap one to see it large.</p>`, { icon: '🗃️', open: false, summary: `${old.length} paper${old.length === 1 ? '' : 's'}` });
}
