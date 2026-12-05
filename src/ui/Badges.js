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
