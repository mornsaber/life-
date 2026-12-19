/**
 * Breast badges: the metal badge worn over the heart, the badge you show at a door.
 *
 *   City police        the shield with the eagle on top (New York's pattern): silver for patrol
 *                      officers, gold from sergeant up and for detectives (the "gold shield"), the
 *                      rank on the ribbon, the shield number on the panel. Chiefs' have no number.
 *   Sheriffs           the seven-pointed star with ball tips.
 *   State troopers     a tall shield with "STATE POLICE".
 *   Corrections, probation, campus, transit, airport police, game wardens, Border Patrol: the shield
 *                      with the service's word.
 *   Fire               the Maltese cross (the fire service's badge since the 1870s), silver for
 *                      firefighters, gold for officers.
 *   EMS                a shield with the blue Star of Life (from 1973).
 *   Britain and the Commonwealth: the Brunswick star helmet plate with the crown (from the 1870s);
 *   elsewhere the police cap star with the country's word for police.
 *
 * Numbers are fixed for the job (from the employer and the year you joined), not redrawn each year.
 */
const SILVER = { fill: '#c9ced6', edge: '#6d737c', deep: '#9aa1ab' };
const GOLD = { fill: '#d4a017', edge: '#7a5a10', deep: '#b0850f' };
const INK = '#1d2540';
const box = (w, h, body) => `<svg class="insignia-svg badge-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
const fit = (word, width, max = 5) => Math.min(max, (width / Math.max(1, word.length)) * 1.6).toFixed(2);
const text = (x, y, word, size, fill = INK, weight = 800) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="middle" fill="${fill}" font-family="Arial, sans-serif">${word}</text>`;

/** A spread eagle, small, for the top of a shield. */
const eagle = (m, cx = 20, y = 1) => `<path d="M${cx} ${y + 2} Q${cx - 2.6} ${y + 2.4} ${cx - 3} ${y + 5} Q${cx - 7} ${y + 1} ${cx - 12} ${y + 2.6} Q${cx - 8} ${y + 4.4} ${cx - 6.5} ${y + 7.5} Q${cx - 3} ${y + 7} ${cx} ${y + 9} Q${cx + 3} ${y + 7} ${cx + 6.5} ${y + 7.5} Q${cx + 8} ${y + 4.4} ${cx + 12} ${y + 2.6} Q${cx + 7} ${y + 1} ${cx + 3} ${y + 5} Q${cx + 2.6} ${y + 2.4} ${cx} ${y + 2} Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".5"/><circle cx="${cx}" cy="${y + 1.8}" r="1.3" fill="${m.fill}" stroke="${m.edge}" stroke-width=".4"/>`;

/** The city police shield: eagle, scalloped shield, rank ribbon, seal, number panel. */
/**
 * The rank device on a badge's centre (the hierarchy at a glance): chevrons for a sergeant, one bar a
 * lieutenant, two a captain, an oak leaf a major or battalion chief, stars for the chiefs.
 */
export function rankDevice(device, cx, cy, color) {
  if (!device) return '';
  const [kind, n] = [device.replace(/\d+$/, ''), Number(device.match(/\d+$/)?.[0] ?? 1)];
  if (kind === 'chev') return Array.from({ length: n }, (_, i) => `<path d="M${cx - 3} ${cy - 1 + i * 1.6} L${cx} ${cy - 2.6 + i * 1.6} L${cx + 3} ${cy - 1 + i * 1.6}" stroke="${color}" stroke-width=".9" fill="none"/>`).join('');
  if (kind === 'bar') return Array.from({ length: n }, (_, i) => `<rect x="${cx - 1.1 + (i - (n - 1) / 2) * 2.4}" y="${cy - 2.6}" width="1.4" height="5.2" fill="${color}"/>`).join('');
  if (kind === 'leaf') return `<path d="M${cx} ${cy - 3} Q${cx + 2.6} ${cy} ${cx} ${cy + 3} Q${cx - 2.6} ${cy} ${cx} ${cy - 3} Z" fill="${color}"/>`;
  if (kind === 'star') {
    const w = 2.2; const x0 = cx - ((n - 1) * w) / 2;
    return Array.from({ length: n }, (_, i) => `<path d="${starPath(x0 + i * w, cy, n > 3 ? 1.1 : 1.4)}" fill="${color}"/>`).join('');
  }
  return '';
}
const starPath = (x, y, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.42 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`); } return `M${p.join(' L')} Z`; };
/** The ribbon's enamel: blue for the line, black for supervisors, red for command. */
const RIBBON = { line: INK, supervisor: '#111', command: '#7a1520' };

export function policeShield({ gold = false, rank = 'POLICE', number = null, word = 'POLICE', eagleTop = true, device = null, tier = 'line' } = {}) {
  const m = gold ? GOLD : SILVER;
  const top = eagleTop ? 9 : 2;
  const body = `M7 ${top + 3} Q13 ${top} 20 ${top + 1.5} Q27 ${top} 33 ${top + 3} Q36 ${top + 6} 35 ${top + 12} Q36 ${top + 26} 20 46 Q4 ${top + 26} 5 ${top + 12} Q4 ${top + 6} 7 ${top + 3} Z`;
  const ribbonY = top + 5.5;
  const sealY = top + 17;
  return box(40, 48, `${eagleTop ? eagle(m) : ''}
    <path d="${body}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".9"/>
    <path d="${body}" fill="none" stroke="${m.deep}" stroke-width="1.6" transform="translate(20 ${top + 20}) scale(.84) translate(-20 -${top + 20})"/>
    <path d="M8 ${ribbonY - 3} Q20 ${ribbonY - 5} 32 ${ribbonY - 3} L31 ${ribbonY + 2} Q20 ${ribbonY} 9 ${ribbonY + 2} Z" fill="${RIBBON[tier] ?? INK}"/>
    ${text(20, ribbonY + 0.6, rank, fit(rank, 20, 3.6), m.fill)}
    <circle cx="20" cy="${sealY}" r="6.2" fill="${m.deep}" stroke="${m.edge}" stroke-width=".6"/>
    <circle cx="20" cy="${sealY}" r="4.6" fill="${INK}"/>
    ${device ? rankDevice(device, 20, sealY, m.fill) : text(20, sealY + 1.3, word === 'POLICE' ? '★' : word.slice(0, 1), 3.8, m.fill)}
    ${number != null ? `<rect x="12" y="${sealY + 8}" width="16" height="6" rx="1" fill="${INK}"/>${text(20, sealY + 12.6, String(number), 4.6, m.fill)}` : text(20, sealY + 12, word, fit(word, 18, 3.2), INK)}`);
}

/** The sheriff's seven-pointed star, ball-tipped. */
export function sheriffStar({ gold = false, rank = 'DEPUTY', word = 'SHERIFF', number = null, device = null } = {}) {
  const m = gold ? GOLD : SILVER;
  // The Sheriff's own star says SHERIFF once, with the county beneath (not SHERIFF twice).
  if (rank === word && number == null) word = 'COUNTY';
  const pts = []; const tips = [];
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 7;
    const r = i % 2 ? 9 : 19;
    pts.push(`${(20 + r * Math.cos(a)).toFixed(2)},${(22 + r * Math.sin(a)).toFixed(2)}`);
    if (!(i % 2)) tips.push(`<circle cx="${(20 + 19.6 * Math.cos(a)).toFixed(2)}" cy="${(22 + 19.6 * Math.sin(a)).toFixed(2)}" r="1.6" fill="${m.fill}" stroke="${m.edge}" stroke-width=".4"/>`);
  }
  return box(40, 44, `<polygon points="${pts.join(' ')}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${tips.join('')}
    <circle cx="20" cy="22" r="8.4" fill="${INK}"/>${device ? rankDevice(device, 20, 18.6, m.fill) : ''}${text(20, device ? 23.4 : 20.6, rank, fit(rank, 13, 2.6), m.fill)}${text(20, device ? 27 : 25.4, number != null ? `No. ${number}` : word, fit(number != null ? `No. ${number}` : word, 13, 2.6), m.fill)}`);
}

/** The fire service's Maltese cross. */
export function fireCross({ gold = false, rank = 'FIREFIGHTER', number = null, word = 'FIRE DEPT', device = null } = {}) {
  const m = gold ? GOLD : SILVER;
  const arm = (r) => `<path d="M20 22 L13 5 Q20 8 27 5 Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8" transform="rotate(${r} 20 22)"/>`;
  return box(40, 44, `${[0, 90, 180, 270].map(arm).join('')}
    <circle cx="20" cy="22" r="8" fill="${m.deep}" stroke="${m.edge}" stroke-width=".6"/><circle cx="20" cy="22" r="6.4" fill="#b3202a"/>
    ${device ? rankDevice(device, 20, 19.2, '#fff') : ''}${text(20, device ? 24 : 21.4, rank, fit(rank, 11, 2.6), '#fff')}${number != null ? text(20, 26.4, String(number), 3, '#fff') : device ? '' : text(20, 25.4, word.split(' ')[0], 3, '#fff')}`);
}

/** EMS: a shield with the blue Star of Life. */
export function emsShield({ gold = false, rank = 'EMT', number = null, device = null } = {}) {
  const m = gold ? GOLD : SILVER;
  const star = [0, 60, 120].map((r) => `<rect x="18.6" y="${device ? 13.5 : 12}" width="2.8" height="${device ? 12 : 14}" rx=".5" fill="#1f5fb4" transform="rotate(${r} 20 ${device ? 19.5 : 19})"/>`).join('');
  return box(40, 44, `<path d="M6 6 Q20 2 34 6 Q36 26 20 42 Q4 26 6 6 Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".9"/>${star}<path d="M20 13 V25" stroke="#fff" stroke-width=".7"/>${device ? rankDevice(device, 20, 8.4, m.edge) : ''}
    <rect x="9" y="28" width="22" height="5.4" rx="1" fill="${INK}"/>${text(20, 32.2, number != null ? `${rank} ${number}` : rank, fit(`${rank} ${number ?? ''}`, 20, 3.4), m.fill)}`);
}

/** The Brunswick star helmet plate, with the crown above (Britain and the Commonwealth). */
export function brunswickStar({ crown = true, number = null, word = 'POLICE' } = {}) {
  const m = SILVER;
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const r = i % 2 ? 11 : 17;
    pts.push(`${(20 + r * Math.cos(a)).toFixed(2)},${(27 + r * Math.sin(a)).toFixed(2)}`);
  }
  const crownSvg = crown ? `<path d="M13 9 L14 3 L17 6 L20 2 L23 6 L26 3 L27 9 Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".5"/><rect x="13" y="8.6" width="14" height="2" fill="${m.deep}"/>` : '';
  return box(40, 46, `${crownSvg}<polygon points="${pts.join(' ')}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".7"/>
    <circle cx="20" cy="27" r="7.6" fill="${INK}"/><circle cx="20" cy="27" r="5.6" fill="none" stroke="${m.fill}" stroke-width=".6"/>
    ${text(20, 26.4, word, fit(word, 10, 2.6), m.fill)}${number != null ? text(20, 30.2, String(number), 2.8, m.fill) : ''}`);
}

/** The police cap star of continental Europe and elsewhere, with the country's word for police. */
export function capStar({ gold = false, word = 'POLICE' } = {}) {
  const m = gold ? GOLD : SILVER;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 8 : 17;
    pts.push(`${(20 + r * Math.cos(a)).toFixed(2)},${(21 + r * Math.sin(a)).toFixed(2)}`);
  }
  return box(40, 40, `<polygon points="${pts.join(' ')}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/><circle cx="20" cy="21" r="7" fill="#2f6b3a"/>${text(20, 22.4, word, fit(word, 12, 2.8), '#fff')}`);
}

/* ---- Department shoulder patches ---------------------------------------------------- */
const PATCH_COLOURS = [['#1d2b5a', '#d4a017'], ['#0f3d2e', '#e8e2c8'], ['#5a1420', '#e8c34a'], ['#202020', '#c9ced6'], ['#123a6b', '#f2f2f2'], ['#3b2a5a', '#d9b44a'], ['#7a1c1c', '#f2f2f2'], ['#1f4f6f', '#f0c040']];
const hashOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
/**
 * A department's shoulder patch: its own shape and colours, its place name over the service's emblem.
 * Drawn from the department's name, so a merger or a rename brings a new patch.
 */
export function departmentPatch(name, service = 'police') {
  const n = String(name ?? 'Department');
  const h = hashOf(n);
  const [bg, fg] = PATCH_COLOURS[h % PATCH_COLOURS.length];
  const shape = (h >>> 4) % 4;
  // The place the patch names: what follows "City of" / "de" / "do" ("the City of New York", "de
  // Guadalajara"), else the name with its service words taken out (English, Spanish, Portuguese).
  // Articles and connectors stay inside a place (Los Angeles, Rio de Janeiro), trimmed only at the ends.
  const SERVICE = /^(Police|Policía|Policia|Polícia|Fire|Rescue|Department|Dept\.?|Service|Services|Brigade|Constabulary|County|Sheriff'?s|Office|Ambulance|EMS|Bureau|Corrections?|Correctional|Prisons?|Patrol|Border|National|Nacional|Park|Parks|Forest|Wildlife|Fish|Game|Royal|Botanic|Gardens|Heroico|Cuerpo|Bomberos|Bombeiros|Corpo|Militar|Municipal|Guarda|Civil|Metropolitana|Metropolitan|Oficial|Voluntarios|&)$/i;
  const LINK = /^(of|the|and|de|del|do|da|dos|das|des|du|y|e)$/i;
  const base = n.replace(/\s*[—–].*$/, '').replace(/\([^)]*\)/g, ' ').trim();
  const placeWords = (t) => {
    const w = t.split(/\s+/).filter((x) => x && !SERVICE.test(x));
    while (w.length && LINK.test(w[0])) w.shift();
    while (w.length && LINK.test(w.at(-1))) w.pop();
    return w;
  };
  const after = /\b(?:City of|Town of|County of|de|del|do|da)\s+(?:the\s+|la\s+|el\s+)?(?:City of\s+|Ciudad de\s+|Cidade de\s+|Ciudad Autónoma de\s+)?(.+)$/i.exec(base)?.[1];
  const named = after ? placeWords(after) : [];
  // (A name that is all service words — the Metropolitan Police — keeps its own first words.)
  const place = (named.length ? named : placeWords(base).length ? placeWords(base) : base.split(/\s+/).slice(0, 1)).slice(0, 3).join(' ').toUpperCase() || 'CITY';
  const word = { fire: 'FIRE', ems: 'EMS', sheriff: 'SHERIFF', corrections: 'CORRECTIONS', border: 'BORDER PATROL', ranger: 'PARK RANGER', warden: 'GAME WARDEN', forester: 'FOREST SERVICE' }[service] ?? 'POLICE';
  const outline = [
    'M3 4 H33 V26 Q33 36 18 42 Q3 36 3 26 Z',
    'M3 12 Q3 2 18 2 Q33 2 33 12 V40 H3 Z',
    'M18 2 A19 19 0 1 1 17.9 2 Z',
    'M3 8 Q18 0 33 8 V34 Q18 44 3 34 Z',
  ][shape];
  // Rangers and wardens wear a tree (or the arrowhead's sequoia and bison, reduced to a pine); the others a star.
  const pine = `<path d="M18 17 L23 25 H20.5 L24 31 H12 L15.5 25 H13 Z" fill="${fg}"/><rect x="17" y="31" width="2" height="3" fill="${fg}"/>`;
  const emblem = ['ranger', 'warden', 'forester'].includes(service) ? pine : service === 'fire'
    ? `<path d="M18 25 L14 17 Q18 19 22 17 Z M18 25 L14 33 Q18 31 22 33 Z M18 25 L10 21 Q12 25 10 29 Z M18 25 L26 21 Q24 25 26 29 Z" fill="${fg}"/>`
    : service === 'ems'
      ? [0, 60, 120].map((r) => `<rect x="17" y="18" width="2" height="14" fill="${fg}" transform="rotate(${r} 18 25)"/>`).join('')
      : `<path d="M18 18 L19.8 23 L25 23 L20.8 26 L22.4 31 L18 28 L13.6 31 L15.2 26 L11 23 L16.2 23 Z" fill="${fg}"/>`;
  // Text fitted to the width each shape has at that height (bold capitals run about 0.72 em wide):
  // a long place name goes on two lines, and anything still too wide is squeezed to fit, never cut off.
  const TOP_W = [29, 27, 30, 28][shape];
  const [botY, BOT_W] = [[35, 17], [38, 28], [36.5, 22], [37, 24]][shape];
  const fit = (t, x, y, w, max) => {
    const sz = Math.min(max, w / Math.max(1, t.length * 0.72));
    const wide = t.length * 0.72 * sz > w;
    return `<text x="${x}" y="${y}" font-size="${sz.toFixed(2)}" font-weight="800" text-anchor="middle" fill="${fg}" font-family="Arial, sans-serif"${wide ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ''}>${t}</text>`;
  };
  const words = place.split(' ');
  const split = place.length > 11 && words.length > 1
    ? (() => { let best = 1, gap = Infinity; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < gap) { gap = d; best = i; } } return [words.slice(0, best).join(' '), words.slice(best).join(' ')]; })()
    : null;
  const placeSvg = split ? `${fit(split[0], 18, 10.2, TOP_W - 2, 3.8)}${fit(split[1], 18, 14.6, TOP_W, 3.8)}` : fit(place, 18, 13.5, TOP_W, 4.6);
  return `<svg class="insignia-svg patch-svg" viewBox="0 0 36 44" width="36" height="44" aria-hidden="true"><path d="${outline}" fill="${bg}" stroke="${fg}" stroke-width="1.6"/>
    ${placeSvg}${emblem}
    ${fit(word, 18, botY, BOT_W, 3.6)}</svg>`;
}

/* ---- Continental police badges ------------------------------------------------------- */
/** Germany's Polizeistern (West German states from the 1950s): an eight-pointed star, the state arms in the middle. */
export function polizeistern({ gold = false, blue = false } = {}) {
  const m = gold ? GOLD : SILVER;
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const r = i % 2 ? 9 : 17;
    pts.push(`${(20 + r * Math.cos(a)).toFixed(2)},${(21 + r * Math.sin(a)).toFixed(2)}`);
  }
  const field = blue ? '#1f3f7a' : '#2f6b3a';
  return box(40, 40, `<polygon points="${pts.join(' ')}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/><ellipse cx="20" cy="21" rx="7" ry="8.5" fill="${field}" stroke="${m.edge}" stroke-width=".6"/><path d="M20 15 L22.5 19 L26 18.5 L23.5 22 L25 26 L20 24 L15 26 L16.5 22 L14 18.5 L17.5 19 Z" fill="${m.fill}"/>`);
}
/** France's Police nationale (1966): the RF monogram in a wreath of oak and laurel. */
export function rfWreath({ gold = false } = {}) {
  const m = gold ? GOLD : SILVER;
  const leaves = (side) => Array.from({ length: 6 }, (_, i) => { const a = (side * (200 - i * 26) * Math.PI) / 180; const x = 20 + 14 * Math.cos(a); const y = 21 + 14 * Math.sin(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="1.6" fill="${m.fill}" stroke="${m.edge}" stroke-width=".4" transform="rotate(${(side * (200 - i * 26) + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');
  return box(40, 40, `<circle cx="20" cy="21" r="10" fill="#1d2540"/>${leaves(1)}${leaves(-1)}${text(20, 24.5, 'RF', 9, m.fill)}<rect x="13" y="33" width="14" height="3" fill="#1d4fa0"/><rect x="17.7" y="33" width="4.6" height="3" fill="#f2f2f2"/><rect x="22.3" y="33" width="4.7" height="3" fill="#c0242f"/>`);
}
/** The flaming grenade of the gendarmeries and the Carabinieri, with a monogram on the ball. */
export function flamingGrenade({ gold = false, mark = '' } = {}) {
  const m = gold ? GOLD : SILVER;
  return box(40, 40, `<path d="M20 4 Q24 10 21 14 Q27 10 28 16 Q25 15 23 18 Q30 16 26 22 L14 22 Q10 16 17 18 Q15 15 12 16 Q13 10 19 14 Q16 10 20 4 Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".6"/><circle cx="20" cy="28" r="9" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${mark ? text(20, 30.8, mark, 7, m.edge) : ''}`);
}
/** Italy's Polizia di Stato (1981): the eagle with the RI shield under a turreted crown. */
export function itEagle({ gold = true } = {}) {
  const m = gold ? GOLD : SILVER;
  return box(40, 40, `<path d="M3 16 Q10 10 16 15 L20 12 L24 15 Q30 10 37 16 Q31 17 27 22 L24 21 L20 33 L16 21 L13 22 Q9 17 3 16 Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".6"/><rect x="15" y="4" width="10" height="5" fill="${m.fill}" stroke="${m.edge}" stroke-width=".5"/><path d="M15 4 V2.5 H17 V4 M19 4 V2.5 H21 V4 M23 4 V2.5 H25 V4" stroke="${m.edge}" stroke-width=".6" fill="none"/><path d="M16 14 H24 V22 Q20 26 16 22 Z" fill="#1d2540"/>${text(20, 21, 'RI', 5, m.fill)}`);
}
/** The Soviet militsiya's cap cockade: a red star on a gold oval with rays (to 1991); Russia's militsiya then kept the oval, with the tricolour. */
export function militsiyaCockade({ soviet = true } = {}) {
  const rays = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return `<line x1="${(20 + 9 * Math.cos(a)).toFixed(1)}" y1="${(21 + 12 * Math.sin(a)).toFixed(1)}" x2="${(20 + 13 * Math.cos(a)).toFixed(1)}" y2="${(21 + 17 * Math.sin(a)).toFixed(1)}" stroke="${GOLD.fill}" stroke-width="1"/>`; }).join('');
  const centre = soviet ? '<path d="M20 13 L22.2 18.8 L28.3 18.8 L23.4 22.4 L25.2 28.2 L20 24.6 L14.8 28.2 L16.6 22.4 L11.7 18.8 L17.8 18.8 Z" fill="#c8102e"/>' : '<rect x="15" y="15" width="10" height="4" fill="#f2f2f2"/><rect x="15" y="19" width="10" height="4" fill="#1c3f94"/><rect x="15" y="23" width="10" height="4" fill="#d52b1e"/>';
  return box(40, 40, `${rays}<ellipse cx="20" cy="21" rx="9" ry="12" fill="${GOLD.deep}" stroke="${GOLD.edge}" stroke-width=".8"/>${centre}`);
}
