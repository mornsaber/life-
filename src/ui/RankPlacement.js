/**
 * Where the badge of rank is worn, by service, country and era: pure rules (data), read by
 * ui/Uniform.js, which draws the badge at the places named. Kept apart so it can be checked.
 *
 *   rankPlacement(k)  { at: [places], collar, brass, stellette, spiegel, petlitsy, helmet, applied }
 *     at        where the badge goes, in order (it is drawn at every one):
 *               'shoulder' (shoulder straps, epaulettes, boards and slides), 'sleeve' (the upper
 *               arms: chevrons), 'cuff' (lace and rings), 'collar' (both collar points or tabs),
 *               'chest' (the centre tab of combat dress); [] when the rank is shown elsewhere
 *     collar    the collar the collar badges sit on: 'open' | 'stand' | 'closed' | 'shirt' | 'field'
 *     brass     America's collar brass: 'US' on the upper lapels (officers) or discs (enlisted), and
 *               the branch below; 'marines' the eagle, globe and anchor
 *     stellette Italy's five-pointed stars on the collar, every rank, since 1871
 *     spiegel   the Bundeswehr's collar patches (Kragenspiegel) with their double bars
 *     petlitsy  the Soviet (and Russian) collar tabs on the service coat, with their button
 *     helmet    the fire helmet's front piece carries the rank (on turnout gear)
 *
 *   k: { cc (the pattern: a colony wears its ruler's), service ('army' | 'navy' | 'airforce' |
 *        'marines' | 'coastguard' | 'police' | 'fire' | 'ems' | 'work'), y, officer, flag, field,
 *        dress, worn (the badge's own mark: 'collar' | 'cuff' | 'shoulder' | 'chest'), chevron,
 *        collar (the coat's collar), turnout, vest, mdCuff (ui/MilitaryRankDress put rank on the cuff) }
 *
 * Sources and approximations: AR 670-1 and its forerunners (shoulder straps to 1902, shoulder loops
 * after; subdued rank on the collar of combat dress 1968–2005, the ACU's centre tab from 2005, the
 * Air Force's from 2018); the British Army's MTP chest rank slide (2010) and the rank slide on the
 * epaulettes of police shirts (British forces from the 1990s: approximate); American police and fire
 * officers' collar brass on the uniform shirt (from the 1950s: approximate, departments vary);
 * Commonwealth air force officers' rank on the cuff of service dress; the Imperial Japanese Army's
 * rank on the collar from 1938 (shoulder boards before); the Red Army's collar tabs to 1943.
 */
const CW = ['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'ZA', 'LK', 'IE', 'HK', 'SG', 'MY', 'NG', 'KE', 'GH', 'JM', 'MT'];
const CROWN_POLICE = ['GB', 'IE', 'AU', 'NZ', 'HK', 'SG', 'MY', 'KE', 'NG', 'GH', 'JM', 'BS', 'MT', 'CY', 'ZA'];
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'UZ', 'AZ', 'AM', 'KG', 'TJ', 'GE', 'MD', 'TM'];
const CIVIL = ['police', 'fire', 'ems'];
const MIL = ['army', 'navy', 'airforce', 'marines', 'coastguard', 'spaceforce'];
const mil = (k) => MIL.includes(k.service);
const ground = (k) => ['army', 'marines'].includes(k.service);

/** Each rule: [name, when(k), set(k)]; later rules override earlier ones, key by key. */
export const PLACEMENT_RULES = [
  ['officers\' rank on the shoulders (straps, loops, boards, epaulettes), the ranks\' chevrons on both upper sleeves', () => true, (k) => ({ at: k.officer || (!mil(k) && !k.chevron) ? ['shoulder'] : ['sleeve'] })],
  ['a shoulder board or slide is worn on the shoulder, whatever the rank', (k) => k.worn === 'shoulder', () => ({ at: ['shoulder'] })],
  ['a badge marked for the upper arm is worn there (the Bavarian Feuerwehr\'s, below the arm badge)', (k) => k.worn === 'sleeve', () => ({ at: ['sleeve'] })],
  ['a collar tab or gorget patch is worn on both collar points', (k) => k.worn === 'collar', () => ({ at: ['collar'] })],
  ['cuff lace and rings are worn on both cuffs', (k) => k.worn === 'cuff' || k.mdCuff, () => ({ at: ['cuff'] })],
  ['the Imperial Japanese Army wore rank on shoulder boards until the collar patches of 1938', (k) => k.cc === 'JP' && ground(k) && k.y < 1938 && k.worn === 'collar', () => ({ at: ['shoulder'] })],
  ['French officers: rank galons on the cuffs of the vareuse until after the Second World War (approximation: to 1945; shoulder fourreaux after)', (k) => k.cc === 'FR' && ground(k) && k.officer && !k.flag && k.y < 1946 && !k.field, () => ({ at: ['cuff'] })],
  ['Commonwealth air force officers: rank lace on the cuffs of service dress (from 1920)', (k) => CW.includes(k.cc) && k.service === 'airforce' && k.officer && k.y >= 1920 && !k.field, () => ({ at: ['cuff'] })],

  /* ---- Combat dress ---- */
  ['US combat dress: subdued rank on both collar points (1968; the Air Force kept its sleeves)', (k) => k.field && k.cc === 'US' && k.y >= 1968 && k.service !== 'airforce', () => ({ at: ['collar'], collar: 'field' })],
  ['US combat dress: the centre chest tab (the Army\'s ACU, 2005; the Marines keep the collar; the Air Force\'s OCP, 2018)', (k) => k.field && k.cc === 'US' && ((['army', 'navy'].includes(k.service) && k.y >= 2005) || (k.service === 'airforce' && k.y >= 2018)), () => ({ at: ['chest'] })],
  ['Commonwealth combat dress: the chest rank slide (MTP and its cousins, c. 2010)', (k) => k.field && CW.includes(k.cc) && k.y >= 2010, () => ({ at: ['chest'] })],
  ['French and Italian combat dress: the chest tab (approximation: from the 1990s)', (k) => k.field && ['FR', 'IT'].includes(k.cc) && k.y >= 1990, () => ({ at: ['chest'] })],
  ['German and Soviet-pattern combat dress: rank on the shoulder straps for every rank', (k) => k.field && (['DE', 'AT'].includes(k.cc) || SOVIET.includes(k.cc)) && k.worn !== 'collar', () => ({ at: ['shoulder'] })],

  /* ---- Police, fire and ambulance ---- */
  ['American police and fire officers: collar brass on the uniform shirt, both collar points (from the 1950s; approximate)', (k) => CIVIL.includes(k.service) && ['US', 'CA'].includes(k.cc) && k.y >= 1950 && !k.chevron && k.officer && !k.vest && (!k.dress || k.service === 'fire'), () => ({ at: ['collar'], collar: 'shirt' })],
  ['British-pattern police: every rank on the epaulettes of the shirt (from the 1990s; approximate), the tunic\'s sleeves on parade', (k) => k.service === 'police' && CROWN_POLICE.includes(k.cc) && k.y >= 1995 && !k.dress, () => ({ at: ['shoulder'] })],
  ['American firefighters in turnout gear: rank on the helmet (its colour and front piece), not the coat', (k) => k.service === 'fire' && ['US', 'CA'].includes(k.cc) && k.turnout, () => ({ at: [], helmet: true })],

  /* ---- Collar badges that are not rank ---- */
  ['US Army: collar brass, "U.S." and the branch (1902; discs for the enlisted from 1926)', (k) => k.cc === 'US' && k.service === 'army' && k.y >= 1902 && !k.field && ['open', 'stand'].includes(k.collar), (k) => ({ brass: k.officer ? 'US' : k.y >= 1926 ? 'disc' : 'US' })],
  ['US Marines: the eagle, globe and anchor on the collar', (k) => k.cc === 'US' && k.service === 'marines' && k.y >= 1920 && !k.field && ['open', 'stand'].includes(k.collar), () => ({ brass: 'marines' })],
  ['Italy: the stellette on the collar of every rank (1871)', (k) => k.cc === 'IT' && mil(k) && k.y >= 1871, () => ({ stellette: true })],
  ['the Bundeswehr: Kragenspiegel with double bars on the service coat (1956; generals\' gold on red)', (k) => k.cc === 'DE' && ground(k) && k.y >= 1956 && !k.field && k.collar === 'open', (k) => ({ spiegel: k.flag ? 'general' : 'line' })],
  ['Soviet and Russian service dress: the collar tabs in the arm\'s colour (1943), a general\'s gorget instead', (k) => SOVIET.includes(k.cc) && k.service === 'army' && k.y >= 1943 && !k.field && !k.flag && ['open', 'stand'].includes(k.collar), () => ({ petlitsy: true })],
];

/** The places for one badge of rank on one uniform. */
export function rankPlacement(k) {
  const out = { at: [], collar: k.collar ?? 'closed', brass: null, stellette: false, spiegel: null, petlitsy: false, helmet: false, applied: [] };
  for (const [name, when, set] of PLACEMENT_RULES) {
    if (!when(k)) continue;
    Object.assign(out, set(k));
    out.applied.push(name);
  }
  return out;
}

/**
 * Where each place is on the 120×160 figure: boxes [x, y, w, h, angle] for each side (the wearer's
 * right first). Collar points follow the cut of the collar; the shoulder sits along the strap.
 */
export const COLLAR_AT = {
  open: [[50.3, 44.2, 4.4, 3.2, -58], [65.3, 44.2, 4.4, 3.2, 58]],
  stand: [[53.6, 40.6, 4.2, 3.4, 0], [62.2, 40.6, 4.2, 3.4, 0]],
  closed: [[53.4, 42.2, 4.4, 3.2, 32], [62.2, 42.2, 4.4, 3.2, -32]],
  shirt: [[53.5, 42.7, 4.6, 3.4, 44], [61.9, 42.7, 4.6, 3.4, -44]],
  field: [[51.4, 43.2, 4.6, 3.4, 30], [64, 43.2, 4.6, 3.4, -30]],
};
export const PLACE_AT = {
  shoulder: [[41.6, 44.6, 9.6, 6.2, -15], [68.8, 44.6, 9.6, 6.2, 15]],
  sleeve: [[28.6, 56, 10.8, 13, 0], [80.6, 56, 10.8, 13, 0]],
  cuff: [[28.6, 80, 11, 12, 0], [80.4, 80, 11, 12, 0]],
  chest: [[54.5, 52, 11, 11, 0]],
};

/* ------------------------------------------------------------------ */
/* Drawing                                                              */
/* ------------------------------------------------------------------ */
const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const EDGE = 'rgba(0,0,0,.4)';
const r2 = (n) => Math.round(n * 100) / 100;

/** Fit a badge (an <svg> with its own width and height) into a box, centred and turned about the box's centre. */
export function fitTurned(badge, [x, y, w, h, angle = 0]) {
  const m = /<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"/.exec(badge ?? '');
  if (!m) return '';
  const bw = Number(m[1]); const bh = Number(m[2]);
  const k = Math.min(w / bw, h / bh);
  const dx = x + (w - bw * k) / 2; const dy = y + (h - bh * k) / 2;
  const inner = `<g transform="translate(${r2(dx)} ${r2(dy)}) scale(${k.toFixed(3)})">${badge}</g>`;
  return angle ? `<g transform="rotate(${angle} ${r2(x + w / 2)} ${r2(y + h / 2)})">${inner}</g>` : inner;
}

/** Shoulder straps (loops, epaulettes) on both shoulders, buttoned at the neck end. */
export const strapsSvg = (coat, metal = GOLD) => `<g data-straps="1"><path d="M41 47.2 L51.4 44.4 Q53 45.5 52 47.5 L42 50.9 Z" fill="${coat}" stroke="${EDGE}" stroke-width=".5" stroke-linejoin="round"/><path d="M79 47.2 L68.6 44.4 Q67 45.5 68 47.5 L78 50.9 Z" fill="${coat}" stroke="${EDGE}" stroke-width=".5" stroke-linejoin="round"/><circle cx="50.8" cy="46" r=".8" fill="${metal}" stroke="${EDGE}" stroke-width=".25"/><circle cx="69.2" cy="46" r=".8" fill="${metal}" stroke="${EDGE}" stroke-width=".25"/></g>`;

/** A shirt's collar points, for the brass on them. */
const shirtPoints = (coat) => `<path d="M53.6 41.8 L58.2 44.4 L55.6 48.4 Z M66.4 41.8 L61.8 44.4 L64.4 48.4 Z" fill="${coat}" stroke="${EDGE}" stroke-width=".45" stroke-linejoin="round"/>`;

/** A five-pointed star as a polygon (for the collar badges drawn here). */
const star5 = (cx, cy, r, c) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180; const rr = i % 2 ? r * 0.42 : r; return `${r2(cx + rr * Math.cos(a))},${r2(cy + rr * Math.sin(a))}`; }).join(' ')}" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".15"/>`;

/** The collar's non-rank badges: American brass, Italian stars, German patches, Soviet tabs. */
function collarExtras(pl, { arm, corpsBadge }) {
  const [L, R] = COLLAR_AT[pl.collar] ?? COLLAR_AT.closed;
  const mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2, b[4]];
  let out = '';
  if (pl.brass) {
    // Upper lapels: "U.S." (officers) or the disc; lower: the branch (officers and enlisted alike).
    const stand = pl.collar === 'stand';
    const up = stand ? [[56.2, 42.4], [63.8, 42.4]] : [[52.4, 50.6], [67.6, 50.6]];
    const low = stand ? [[54.2, 42.5], [65.8, 42.5]] : [[54.4, 55.6], [65.6, 55.6]];
    out += `<g data-collar-brass="${pl.brass}">`;
    for (const [x, y] of up) {
      out += pl.brass === 'marines'
        ? `<g transform="translate(${x} ${y})"><circle r="1.25" fill="none" stroke="${GOLD}" stroke-width=".45"/><path d="M0 -1.7 V1.6 M-1.1 .9 Q0 2.1 1.1 .9 M-1.6 -1.9 Q0 -1.2 1.6 -1.9" stroke="${GOLD}" stroke-width=".35" fill="none"/></g>`
        : pl.brass === 'disc' ? `<circle cx="${x}" cy="${y}" r="1.35" fill="${GOLD}" stroke="#7e5a06" stroke-width=".25"/><path d="M${x - 0.7} ${y - 0.2} h1.4" stroke="#7e5a06" stroke-width=".3"/>`
          : `<path d="M${x - 1.6} ${y - 0.8} v1.1 q0 .6 .55 .6 q.55 0 .55 -.6 v-1.1 M${x + 1.6} ${y - 0.6} q-.3 -.3 -.7 -.2 q-.5 .2 -.2 .6 q.7 .3 .5 .7 q-.3 .3 -.8 0" stroke="${GOLD}" stroke-width=".42" fill="none" stroke-linecap="round"/>`;
    }
    if (corpsBadge && pl.brass !== 'marines') for (const [x, y] of low) out += `<g transform="translate(${x} ${y}) scale(.3)">${pl.brass === 'disc' ? `<circle r="4.6" fill="${GOLD}"/>${corpsBadge('#5a4206')}` : corpsBadge(GOLD)}</g>`;
    out += '</g>';
  }
  if (pl.stellette) out += `<g data-stellette="1">${[L, R].map((b) => { const [x, y] = mid(b); return star5(x, y, 1.35, SILVER); }).join('')}</g>`;
  if (pl.spiegel) {
    const ground = pl.spiegel === 'general' ? '#b3202a' : arm ?? '#3c4a36';
    const line = pl.spiegel === 'general' ? GOLD : SILVER;
    out += `<g data-kragenspiegel="${pl.spiegel}">${[L, R].map((b) => { const [x, y, a] = mid(b); return `<g transform="rotate(${a} ${x} ${y})"><rect x="${r2(x - 2.4)}" y="${r2(y - 1.5)}" width="4.8" height="3" rx=".5" fill="${ground}" stroke="rgba(0,0,0,.3)" stroke-width=".2"/>${pl.spiegel === 'general' ? `<path d="M${r2(x - 1.8)} ${y} q.6 -1 1.2 0 t1.2 0 t1.2 0" stroke="${line}" stroke-width=".4" fill="none"/>` : `<path d="M${r2(x - 1.9)} ${r2(y - 0.7)} h3.8 M${r2(x - 1.9)} ${r2(y + 0.7)} h3.8" stroke="${line}" stroke-width=".5"/><path d="M${r2(x - 1.9)} ${r2(y - 0.7)} h3.8 M${r2(x - 1.9)} ${r2(y + 0.7)} h3.8" stroke="${ground}" stroke-width=".16"/>`}</g>`; }).join('')}</g>`;
  }
  if (pl.petlitsy) {
    const ground = arm ?? '#8a1d2a';
    out += `<g data-petlitsy="1">${[L, R].map((b, i) => { const [x, y, a] = mid(b); const k = i ? -1 : 1; return `<g transform="rotate(${a} ${x} ${y})"><path d="M${r2(x - 2.4 * k)} ${r2(y - 1.5)} H${r2(x + 2.4 * k)} L${r2(x + 1.8 * k)} ${r2(y + 1.5)} H${r2(x - 2.4 * k)} Z" fill="${ground}" stroke="${GOLD}" stroke-width=".25"/><circle cx="${r2(x - 0.6 * k)}" cy="${y}" r=".65" fill="${GOLD}"/></g>`; }).join('')}</g>`;
  }
  return out;
}

/**
 * The badge of rank drawn at each of its places, with the straps it sits on, the collar's own badges
 * and the fire helmet's front piece. `coat` is the coat's colour (for straps and shirt collars); `piping`
 * the arm's colour round the straps.
 */
export function drawRank(badge, pl, { coat, metal = GOLD, arm = null, corpsBadge = null, straps = true, piping = null, hatLocal = null } = {}) {
  let out = '';
  if (straps && pl.at.includes('shoulder')) out += strapsSvg(coat, metal);
  // The strap piped in the arm's colour (Waffenfarbe; the Soviet and Warsaw Pact armies).
  if (piping && (pl.at.includes('shoulder') || !straps)) out += `<path d="M41 47.2 L51.4 44.4 Q53 45.5 52 47.5 L42 50.9 Z M79 47.2 L68.6 44.4 Q67 45.5 68 47.5 L78 50.9 Z" fill="none" stroke="${piping}" stroke-width=".9" stroke-linejoin="round"/>`;
  if (pl.at.includes('collar') && pl.collar === 'shirt') out += shirtPoints(coat);
  out += collarExtras(pl, { arm, corpsBadge });
  if (badge) {
    for (const place of pl.at) {
      const boxes = place === 'collar' ? COLLAR_AT[pl.collar] ?? COLLAR_AT.closed : PLACE_AT[place] ?? [];
      // The chest tab: a hook-and-loop patch of the uniform's cloth, edged, with the rank on it.
      const tab = place === 'chest' ? boxes.map(([x, y, w, h]) => `<rect x="${r2(x + 1.2)}" y="${r2(y - 0.6)}" width="${r2(w - 2.4)}" height="${r2(h + 1.2)}" rx=".6" fill="${coat}" stroke="rgba(0,0,0,.35)" stroke-width=".45"/>`).join('') : '';
      out += `<g data-rank-at="${place}">${tab}${boxes.map((b) => fitTurned(badge, place === 'chest' ? [b[0] + 1.8, b[1] + 0.4, b[2] - 3.6, b[3] - 0.8, 0] : b)).join('')}</g>`;
    }
    // On the helmet's leather front piece: the rank device on a black boss, as the frontpiece's centre carries it.
    if (pl.helmet) {
      const front = `<ellipse cx="60" cy="11.6" rx="3.6" ry="3.2" fill="#141414" stroke="${GOLD}" stroke-width=".35"/>${fitTurned(badge, [57, 9.1, 6, 5, 0])}`;
      // (In the hat's own frame, so it follows the head: written with a comma, not the cap wrapper's exact string.)
      out += `<g data-rank-at="helmet">${hatLocal ? `<g transform="translate(0,-9)"><g transform="${hatLocal}"><g transform="translate(0,9)">${front}</g></g></g>` : front}</g>`;
    }
  }
  return out;
}
