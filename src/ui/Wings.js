/**
 * Wings: the badges of those who fly, drawn as their country and year gave them.
 *
 *   militaryWings({ cc, branch, role, yos }, year)   a service pilot's or aircrew's badge, or null
 *   jumpBadge(id, cc)                                 parachutist, air assault, pathfinder, freefall wings
 *   civilWings(kind, { initial, year })              an airline pilot's or cabin crew's wings
 *   astronautWings(color)                            wings over a shooting star in its ring
 *   wingCatalogue()                                   every variant (for the tests and the gallery)
 *
 * Dates (pilots): the US Army's Military Aviator badge (an eagle under a bar) from 1913 and its
 * shield wings from 1917 (kept by the Air Service, the Air Corps, the USAAF and the USAF after 1947),
 * the senior pilot's star from 1937 and the command pilot's wreath from 1943; the Navy's (and the
 * Marine Corps' and Coast Guard's) gold wings with the fouled anchor from 1917; the Royal Flying
 * Corps' wings from 1913 and the RAF's from 1918 (the RAAF 1921, RCAF 1924, RNZAF 1937, Indian Air
 * Force 1932, each with its own letters), the Fleet Air Arm's on the cuff from 1925 and the Army
 * flying badge from 1942; Prussia's Militär-Flugzeugführer-Abzeichen from 1913, the Luftwaffe's
 * wreath and eagle 1935-45, the Bundeswehr's wings from 1956; France's brevet de pilote militaire
 * from 1916; Russia's military pilot's badge from 1913, the Soviet one from 1918; Italy's crowned
 * wings to 1946. Aircrew: the RAF's half-wing brevets (O from 1918, AG from 1939, N, E, S and B from
 * 1942), American aircrew wings from 1942. Approximation: other countries' wings are drawn as
 * plain wings round a starred disc from 1918; the Luftwaffe's eagle is drawn without its swastika.
 */
/** Escape text for the drawing (kept local: ui/Insignia imports this file). */
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const INK = 'rgba(0,0,0,.42)';

/* ------------------------------------------------------------------ */
/* Drawing                                                              */
/* ------------------------------------------------------------------ */

const svg = (w, h, body, kind) => `<svg class="insignia-svg wings-svg" data-wing-kind="${esc(kind)}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
/** The left wing of a pair, root at x 32, tip at x 2 (64 × 20 box), with its rows of feathers. */
const HALF = 'M32 9 C26 5.6 16 3.6 2 4.4 C5 6.6 9 7.6 13 8.2 C9.4 8.7 7.2 9.5 5.6 10.6 C10 11.3 14 11.2 17 11 C14.6 12 13.2 12.8 12.2 14 C20 14 27 12.8 32 12.2 Z';
const FEATHERS = '<path d="M7 5.6 L29 8.6 M10 9.6 L29 10.6 M15.4 12.8 L29 11.8" stroke="rgba(0,0,0,.3)" stroke-width=".55" fill="none"/>';
const halfWing = (color) => `<path d="${HALF}" fill="${color}" stroke="${INK}" stroke-width=".45"/>${FEATHERS}`;
/** A pair of wings meeting at the centre of a 64 × 20 badge. */
const pair = (color) => `${halfWing(color)}<g transform="matrix(-1 0 0 1 64 0)">${halfWing(color)}</g>`;
/** A five-pointed star. */
const star = (cx, cy, r, fill, stroke = INK) => {
  const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.42 : r; return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`; });
  return `<polygon points="${p.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width=".3"/>`;
};
/** The US shield: a chief over vertical stripes. */
const shield = (color, s = 1) => `<g transform="translate(32 10) scale(${s}) translate(-32 -10)"><path d="M28.6 4.6 H35.4 V10.4 Q35.4 14.4 32 16 Q28.6 14.4 28.6 10.4 Z" fill="${color}" stroke="${INK}" stroke-width=".45"/><path d="M28.6 4.6 H35.4 V7.4 H28.6 Z" fill="rgba(0,0,0,.18)"/><path d="M30.3 7.4 V14.3 M32 7.4 V15.6 M33.7 7.4 V14.3" stroke="rgba(0,0,0,.28)" stroke-width=".5"/></g>`;
/** A fouled anchor behind the shield (the Navy, Marine Corps and Coast Guard). */
const anchor = (color) => `<path d="M32 1.6 V18.4 M28.2 3.4 H35.8 M26.2 14 Q32 19.8 37.8 14" stroke="${color}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M32 1.6 V18.4 M28.2 3.4 H35.8 M26.2 14 Q32 19.8 37.8 14" stroke="${INK}" stroke-width=".3" fill="none"/>`;
/** A crown: the Tudor (King's) crown's round arches to 1953, St Edward's dipped ones after. */
const crown = (cx, cy, color, year) => {
  // The arches over a crimson cap, a jewelled band, the orb and cross on top.
  const arch = year >= 1953 ? `M${cx - 4.2} ${cy + 3.4} Q${cx - 4.4} ${cy - 0.6} ${cx - 1.2} ${cy + 0.4} Q${cx} ${cy + 1} ${cx + 1.2} ${cy + 0.4} Q${cx + 4.4} ${cy - 0.6} ${cx + 4.2} ${cy + 3.4}` : `M${cx - 4.2} ${cy + 3.4} Q${cx - 4.4} ${cy - 0.4} ${cx} ${cy - 0.2} Q${cx + 4.4} ${cy - 0.4} ${cx + 4.2} ${cy + 3.4}`;
  return `<path d="${arch} Z" fill="#8b0a1d"/><path d="${arch} M${cx} ${cy + (year >= 1953 ? 0.9 : -0.2)} V${cy + 3.4}" fill="none" stroke="${color}" stroke-width=".9"/><rect x="${cx - 4.8}" y="${cy + 3.2}" width="9.6" height="1.7" rx=".4" fill="${color}" stroke="${INK}" stroke-width=".3"/><circle cx="${cx - 2.6}" cy="${cy + 4.05}" r=".4" fill="#8b0a1d"/><circle cx="${cx}" cy="${cy + 4.05}" r=".4" fill="#1d4fa8"/><circle cx="${cx + 2.6}" cy="${cy + 4.05}" r=".4" fill="#8b0a1d"/><circle cx="${cx}" cy="${cy - 0.9}" r=".8" fill="${color}"/><path d="M${cx} ${cy - 2.9} V${cy - 1.5} M${cx - 0.7} ${cy - 2.2} H${cx + 0.7}" stroke="${color}" stroke-width=".6"/>`;
};
/** A laurel wreath (a ring of leaves) round letters, on the cloth of the service. */
const wreath = (cx, cy, r, color, inner = '#1d2540') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${inner}" stroke="${color}" stroke-width="1.5"/>${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + 0.3; return `<ellipse cx="${(cx + r * Math.cos(a)).toFixed(2)}" cy="${(cy + r * Math.sin(a)).toFixed(2)}" rx=".9" ry=".45" fill="${color}" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(0)} ${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)})"/>`; }).join('')}`;
const letters = (cx, cy, text, color, size) => `<text x="${cx}" y="${cy}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}" font-family="serif">${esc(text)}</text>`;
const monogramSize = (t) => (t.length >= 4 ? 2.6 : t.length === 3 ? 3.2 : 4);

/** A Commonwealth pilot's wings: the crown (where the King or Queen reigned) over the wreath and letters, on pale-blue silk-embroidered wings. */
const commonwealthWings = (mono, year, { crowned = true, wing = '#e8ecf2', thread = GOLD, cloth = '#1d2540' } = {}) => svg(64, 20, `${pair(wing)}${wreath(32, 12.6, 4.9, thread, cloth)}${letters(32, 13.8 + (mono.length >= 3 ? 0 : 0.4), mono, '#e8ecf2', monogramSize(mono))}${crowned ? crown(32, 3, thread, year) : ''}`, 'commonwealth');
/** A half-wing aircrew brevet: the letter(s) in the wreath, one wing. */
const brevet = (mono, year, { crowned = true, wing = '#e8ecf2', thread = GOLD, cloth = '#1d2540' } = {}) => svg(46, 20, `<g transform="matrix(-1 0 0 1 46 0)">${halfWing(wing)}</g>${wreath(10, 12.6, 5.3, thread, cloth)}${letters(10, 14.4, mono, '#e8ecf2', mono.length > 1 ? 4.2 : 5.4)}${crowned ? crown(10, 3, thread, year) : ''}`, 'brevet');
/** American shield wings (silver), with the senior pilot's star or the command pilot's star in a wreath above. */
const usWings = (rating = 0) => svg(64, 20, `${pair(SILVER)}${shield(SILVER)}${rating >= 1 ? star(32, 2.2, 2, SILVER) : ''}${rating >= 2 ? '<path d="M28.6 3.6 Q32 0.2 35.4 3.6" fill="none" stroke="#9aa1ab" stroke-width=".9"/>' : ''}`, rating >= 2 ? 'us-command' : rating ? 'us-senior' : 'us');
/** American aircrew wings: silver, a disc where the pilot's shield is. */
const usAircrew = () => svg(64, 20, `${pair(SILVER)}<circle cx="32" cy="10" r="3.6" fill="${SILVER}" stroke="${INK}" stroke-width=".45"/>${shield(SILVER, 0.5)}`, 'us-aircrew');
/** The 1913 Military Aviator badge: a gilt bar, and an eagle hung beneath it holding signal flags. */
const militaryAviator = () => svg(64, 20, `<rect x="20" y="2" width="24" height="3" rx="1" fill="${GOLD}" stroke="${INK}" stroke-width=".4"/>${letters(32, 4.4, 'MILITARY AVIATOR', '#5a4410', 2.1)}<g transform="translate(16 7) scale(.5)">${pair(GOLD)}</g><circle cx="32" cy="12" r="1.6" fill="${GOLD}"/><path d="M27.5 15.5 h-2 v-2.4 h2 Z M36.5 15.5 h2 v-2.4 h-2 Z" fill="#b3202a" stroke="${INK}" stroke-width=".3"/><path d="M29 14 L27.5 15.2 M35 14 L36.5 15.2" stroke="${GOLD}" stroke-width=".6"/>`, 'us-1913');
/** Naval aviator's (or naval aircrew's) gold wings: the anchor behind the shield; aircrew a disc for the shield. */
const navalWings = (aircrew = false) => svg(64, 20, `${pair(GOLD)}${anchor(GOLD)}${aircrew ? `<circle cx="32" cy="10" r="3.4" fill="${GOLD}" stroke="${INK}" stroke-width=".45"/>` : shield(GOLD, 0.9)}`, aircrew ? 'naval-aircrew' : 'naval');
/** Prussia's pilot's badge (1913): an oval wreath under the crown, with an aeroplane across it. */
const imperialGerman = () => svg(64, 20, `<ellipse cx="32" cy="11" rx="12" ry="7.4" fill="none" stroke="${SILVER}" stroke-width="2" stroke-dasharray="1.6 .6"/>${crown(32, 3, SILVER, 1900)}<path d="M21 11.4 L43 10.2 M30 8.4 L31.6 13.8 M41 10.4 L42.4 8.6" stroke="#6b6f5e" stroke-width="1.3" stroke-linecap="round"/>`, 'de-1913');
/** The Luftwaffe's pilot's badge (1935-45): an oval oak-and-laurel wreath, a gilt eagle flying across it. */
const luftwaffe = (aircrew = false) => svg(64, 20, `<ellipse cx="32" cy="10" rx="12" ry="8" fill="none" stroke="${SILVER}" stroke-width="2.2" stroke-dasharray="1.8 .5"/><g transform="translate(20 4.4) scale(.375)">${pair(aircrew ? SILVER : GOLD)}</g><path d="M30.6 8.6 L33.4 8.6 L32.6 12.4 L31.4 12.4 Z" fill="${aircrew ? SILVER : GOLD}"/>${aircrew ? `<path d="M28 15 L31 12.6 L33 14 L36 11.6" stroke="${GOLD}" stroke-width=".9" fill="none"/>` : ''}`, aircrew ? 'luftwaffe-aircrew' : 'luftwaffe');
/** The Bundeswehr's wings (1956): the federal eagle on a disc between them; gold for pilots, silver for crews. */
const bundeswehr = (aircrew = false) => { const c = aircrew ? SILVER : GOLD; return svg(64, 20, `${pair(c)}<circle cx="32" cy="10" r="4.4" fill="${c}" stroke="${INK}" stroke-width=".45"/><path d="M29.2 8.6 L31 9.4 L32 7.4 L33 9.4 L34.8 8.6 L33.8 11.6 L32 13 L30.2 11.6 Z" fill="#1d1d1d"/>`, aircrew ? 'bw-aircrew' : 'bw'); };
/** France's brevet: gilt wings and a star in a laurel crown. */
const french = () => svg(64, 20, `${pair(GOLD)}${wreath(32, 10, 5, GOLD, 'rgba(0,0,0,0)')}${star(32, 10, 3.6, GOLD)}`, 'fr');
/** Russia's imperial pilot's badge (1913): gilt wings, crossed swords and a propeller. */
const imperialRussian = () => svg(64, 20, `${pair(GOLD)}<path d="M27 15 L37 4 M37 15 L27 4" stroke="${SILVER}" stroke-width="1.1"/><ellipse cx="32" cy="10" rx="1.2" ry="5.4" fill="#6b4a2b"/><circle cx="32" cy="10" r="1.3" fill="${GOLD}"/>`, 'ru-1913');
/** The Soviet military pilot's badge: silver wings, propeller and red star; Russia's after 1992 with the tricolour disc. */
const soviet = (y) => svg(64, 20, `${pair(SILVER)}<ellipse cx="32" cy="10" rx="1.3" ry="6.6" fill="#9aa1ab" stroke="${INK}" stroke-width=".3"/>${y >= 1992 ? '<circle cx="32" cy="10" r="3.8" fill="#fff" stroke="#888" stroke-width=".3"/><path d="M28.4 10 H35.6 V12.5 Q32 14.6 28.4 12.5 Z" fill="#c8102e"/><rect x="28.3" y="8.6" width="7.4" height="1.6" fill="#1d4fa8"/>' : star(32, 10, 4, '#c8102e')}`, y >= 1992 ? 'ru' : 'su');
/** Japan's wings: gilt, with the cherry blossom. */
const japanese = () => svg(64, 20, `${pair(GOLD)}${Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return `<circle cx="${(32 + 2.3 * Math.cos(a)).toFixed(2)}" cy="${(10 + 2.3 * Math.sin(a)).toFixed(2)}" r="1.8" fill="${GOLD}" stroke="${INK}" stroke-width=".3"/>`; }).join('')}<circle cx="32" cy="10" r="1.1" fill="#b3202a"/>`, 'jp');
/** Italy's gilt wings: under the royal crown to 1946, round the star of the Republic after. */
const italian = (y) => svg(64, 20, `${pair(GOLD)}${y < 1946 ? crown(32, 3.4, GOLD, 1900) : `${wreath(32, 10, 4.2, GOLD, '#22335e')}${star(32, 10, 3, GOLD)}`}`, y < 1946 ? 'it-royal' : 'it');
/** Everywhere else: wings round a starred disc, gilt for pilots and silver for crews. */
const generic = (aircrew = false) => { const c = aircrew ? SILVER : GOLD; return svg(64, 20, `${pair(c)}<circle cx="32" cy="10" r="4.2" fill="#22335e" stroke="${c}" stroke-width="1"/>${star(32, 10, 2.8, c)}`, aircrew ? 'generic-aircrew' : 'generic'); };

/* ------------------------------------------------------------------ */
/* Who wears what                                                       */
/* ------------------------------------------------------------------ */

const COMMONWEALTH = { GB: ['RAF', 1918], AU: ['RAAF', 1921], CA: ['RCAF', 1924], NZ: ['NZ', 1937], IN: ['IAF', 1932], ZA: ['SA', 1920], PK: ['PAF', 1947] };
/** Whether a crown sits on the wings (the realms; India's to 1950, South Africa's to 1961, Pakistan's to 1956). */
const crowned = (cc, y) => ({ IN: y < 1950, ZA: y < 1961, PK: y < 1956 })[cc] ?? true;
/** The half-wing letter for a Commonwealth aircrew trade in the year. */
const brevetLetter = (trade, y) => (trade === 'engineer' && y >= 1942 ? 'E' : y >= 1942 ? (trade === 'signaller' ? 'S' : trade === 'navigator' ? 'N' : 'AG') : y >= 1939 ? 'AG' : 'O');
const NAVAL = ['navy', 'marines', 'coastguard', 'noaa'];

/**
 * A service flyer's wings in the year, or null before there were any:
 * { svg, label, at: 'breast' | 'cuff' }. role is 'pilot' or 'aircrew' (trade: 'engineer' etc.);
 * yos the years flown (an American pilot's senior and command ratings).
 */
export function militaryWings({ cc = 'US', branch: br = 'airforce', role = 'pilot', trade = null, yos = 0 } = {}, y) {
  const crew = role === 'aircrew';
  // Outside America, marines and coastguards fly with the navy's air arm.
  const branch = cc !== 'US' && ['marines', 'coastguard'].includes(br) ? 'navy' : br;
  if (cc === 'US') {
    if (NAVAL.includes(branch)) {
      if (y < 1917 || (crew && y < 1942)) return null;
      return { svg: navalWings(crew), label: crew ? 'Naval Aircrew insignia' : branch === 'coastguard' ? 'Coast Guard aviator wings (naval aviator insignia)' : branch === 'noaa' ? 'NOAA aviator wings' : 'Naval Aviator insignia (gold wings)', at: 'breast' };
    }
    if (crew) return y >= 1942 ? { svg: usAircrew(), label: branch === 'airforce' && y >= 1947 ? 'Aircrew member badge' : 'Aircrew member wings', at: 'breast' } : null;
    if (y < 1913) return null;
    if (y < 1917) return { svg: militaryAviator(), label: 'Military Aviator badge', at: 'breast' };
    // Senior from 1937 (seven years as a pilot), command from 1943 (fifteen). Approximation: years in service stand for years rated.
    const rating = branch === 'army' && y < 1947 ? 0 : yos >= 15 && y >= 1943 ? 2 : yos >= 7 && y >= 1937 ? 1 : 0;
    const name = branch === 'army' && y >= 1947 ? 'Army Aviator badge' : y < 1947 ? 'Pilot wings' : 'Pilot badge';
    return { svg: usWings(rating), label: `${rating === 2 ? 'Command ' : rating ? 'Senior ' : ''}${rating ? name.replace(/^Pilot/, 'pilot').replace(/^Army Aviator/, 'Army aviator') : name}`, at: 'breast' };
  }
  if (COMMONWEALTH[cc]) {
    const [own, from] = COMMONWEALTH[cc];
    const crownOn = crowned(cc, y);
    // Before its own air force, a dominion's flyers wore the RFC's or the RAF's wings.
    const mono = y < 1918 ? 'RFC' : y < from ? 'RAF' : own;
    if (y < 1913) return null;
    if (branch === 'navy') {
      if (y < 1925) return null;
      return crew ? { svg: brevet('O', y, { crowned: crownOn, wing: GOLD }), label: 'Observer\'s wings (Fleet Air Arm)', at: 'cuff' } : { svg: svg(64, 20, `${pair(GOLD)}${anchor(GOLD)}${crownOn ? crown(32, 3, GOLD, y) : ''}`, 'faa'), label: 'Fleet Air Arm pilot\'s wings', at: 'cuff' };
    }
    if (branch === 'army' && y >= 1918) {
      if (y < 1942) return null;
      return { svg: svg(64, 20, `${pair('#9fc3ea')}<circle cx="32" cy="11" r="4.6" fill="#1d2540" stroke="${GOLD}" stroke-width=".8"/>${star(32, 11, 2.6, GOLD)}${crownOn ? crown(32, 3, GOLD, y) : ''}`, 'army-flying'), label: crew ? 'Army aircrewman\'s badge' : cc === 'GB' && y >= 1957 ? 'Army Air Corps pilot\'s wings' : 'Army flying badge', at: 'breast' };
    }
    if (crew) {
      if (y < 1918) return null;
      const l = brevetLetter(trade, y);
      return { svg: brevet(l, y, { crowned: crownOn }), label: `${{ O: 'Observer\'s', AG: 'Air gunner\'s', E: 'Flight engineer\'s', N: 'Navigator\'s', S: 'Signaller\'s' }[l]} brevet`, at: 'breast' };
    }
    return { svg: commonwealthWings(mono, y, { crowned: crownOn }), label: `${mono === 'RFC' ? 'Royal Flying Corps' : mono} pilot's wings`, at: 'breast' };
  }
  if (cc === 'DE' || cc === 'AT') {
    if (y < 1913 || (y >= 1919 && y < 1935) || (y >= 1946 && y < 1956)) return null;
    if (y < 1919) return crew ? null : { svg: imperialGerman(), label: 'Militär-Flugzeugführer-Abzeichen', at: 'breast' };
    if (y < 1946) return { svg: luftwaffe(crew), label: crew ? 'Fliegerschützenabzeichen (air gunner\'s badge)' : 'Flugzeugführerabzeichen (pilot\'s badge)', at: 'breast' };
    return { svg: bundeswehr(crew), label: crew ? 'Tätigkeitsabzeichen Luftfahrzeugbesatzung' : 'Tätigkeitsabzeichen Militärluftfahrzeugführer', at: 'breast' };
  }
  if (cc === 'FR') return y >= 1916 ? { svg: crew ? generic(true) : french(), label: crew ? 'Brevet de personnel navigant' : 'Brevet de pilote militaire', at: 'breast' } : null;
  if (cc === 'RU' || cc === 'UA' || cc === 'BY') {
    if (y < 1913) return null;
    if (y < 1918) return crew ? null : { svg: imperialRussian(), label: 'Military pilot\'s badge (Imperial)', at: 'breast' };
    return { svg: soviet(y), label: crew ? 'Aircrew badge' : 'Military pilot\'s badge', at: 'breast' };
  }
  if (cc === 'JP') return y >= 1920 && !(y >= 1946 && y < 1954) ? { svg: japanese(), label: crew ? 'Aircrew badge' : 'Pilot\'s badge', at: 'breast' } : null;
  if (cc === 'IT') return y >= 1913 ? { svg: crew ? generic(true) : italian(y), label: crew ? 'Aircrew badge' : 'Pilot\'s wings', at: 'breast' } : null;
  return y >= 1918 ? { svg: generic(crew), label: crew ? 'Aircrew wings' : 'Pilot wings', at: 'breast' } : null;
}

/* ------------------------------------------------------------------ */
/* Parachutists' and other qualification badges                         */
/* ------------------------------------------------------------------ */

/** When each country's parachutists got their badge (the US Army's 1941; others where they differ). */
export const JUMP_FROM = { US: 1941, GB: 1940, DE: 1937, AT: 1937, RU: 1931, UA: 1931, BY: 1931, FR: 1946, IT: 1938, JP: 1941 };
const canopy = (cx, cy, s, color) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-6 0 Q-6 -6.4 0 -6.4 Q6 -6.4 6 0 Q4.5 -1 3 0 Q1.5 -1 0 0 Q-1.5 -1 -3 0 Q-4.5 -1 -6 0 Z" fill="${color}" stroke="${INK}" stroke-width=".45"/><path d="M-6 0 L0 6 L6 0 M-3 0 L0 6 L3 0" stroke="${color}" stroke-width=".7" fill="none"/><path d="M-6 0 L0 6 L6 0 M-3 0 L0 6 L3 0" stroke="${INK}" stroke-width=".2" fill="none"/></g>`;
/** Wings curving up to a parachute (the American pattern), a star above for a senior jumper. */
const usJump = (senior = false, dagger = false) => svg(64, 20, `<g transform="translate(0 2) rotate(-8 32 10)">${halfWing(SILVER)}</g><g transform="translate(0 2) rotate(8 32 10) matrix(-1 0 0 1 64 0)">${halfWing(SILVER)}</g>${canopy(32, 9.6, 1, SILVER)}${dagger ? `<path d="M32 4 V17.6" stroke="#9aa1ab" stroke-width="1.1"/><path d="M30.4 6 H33.6" stroke="#9aa1ab" stroke-width=".8"/>` : ''}${senior ? star(32, 1.8, 1.7, SILVER) : ''}`, dagger ? 'us-freefall' : senior ? 'us-jump-senior' : 'us-jump');
/** The British parachute wings: a white parachute between pale-blue wings, on khaki. */
const gbJump = () => svg(64, 20, `<rect x="4" y="3" width="56" height="14" rx="7" fill="#8a7a4a"/><g transform="translate(6.4 1.4) scale(.8)">${pair('#9fc3ea')}</g>${canopy(32, 9.6, 0.9, '#f4f4f4')}`, 'gb-jump');
/** The Fallschirmschützenabzeichen: a diving eagle in an oval wreath. */
const deJump = () => svg(64, 20, `<ellipse cx="32" cy="10" rx="9" ry="8.4" fill="none" stroke="${SILVER}" stroke-width="2" stroke-dasharray="1.6 .5"/><path d="M26 4.6 L32 10 L38 4.6 L34 11.4 L32 16.6 L30 11.4 Z" fill="${GOLD}" stroke="${INK}" stroke-width=".4"/>`, 'de-jump');
/** The Soviet parachutist's badge: a parachute over a red star on a blue disc. */
const suJump = () => svg(64, 20, `<circle cx="32" cy="10" r="8.6" fill="#1f4fa8" stroke="${SILVER}" stroke-width="1"/>${canopy(32, 9.6, 0.95, '#f4f4f4')}${star(32, 15.6, 2, '#c8102e')}`, 'su-jump');
/** The French brevet parachutiste: a parachute between wings in a wreath, silver. */
const frJump = () => svg(64, 20, `<g transform="translate(6.4 1.4) scale(.8)">${pair(SILVER)}</g><circle cx="32" cy="10" r="7.6" fill="none" stroke="${SILVER}" stroke-width="1.4" stroke-dasharray="1.4 .5"/>${canopy(32, 9.8, 0.9, SILVER)}`, 'fr-jump');
/** The Air Assault badge (1974): a helicopter's front view on silver wings. */
const airAssault = () => svg(64, 20, `<g transform="translate(0 2) rotate(-6 32 10)">${halfWing(SILVER)}</g><g transform="translate(0 2) rotate(6 32 10) matrix(-1 0 0 1 64 0)">${halfWing(SILVER)}</g><rect x="22" y="2.2" width="20" height="1.2" fill="#6b7078"/><path d="M32 3.4 V5.4" stroke="#6b7078" stroke-width="1"/><path d="M27.6 6 H36.4 Q37.6 10.6 32 14.2 Q26.4 10.6 27.6 6 Z" fill="${SILVER}" stroke="${INK}" stroke-width=".5"/><path d="M29.4 7.4 H34.6 V10 H29.4 Z" fill="#6b7078"/>`, 'air-assault');
/** The Pathfinder badge: a winged torch (cloth). */
const pathfinder = () => svg(64, 20, `<rect x="16" y="3" width="32" height="15" rx="3" fill="#1f1f1f"/><g transform="translate(16 2.6) scale(.5)">${pair('#e2b52f')}</g><path d="M30.6 9 L33.4 9 L32.6 17 L31.4 17 Z" fill="#e2b52f"/><path d="M32 3.6 Q34.6 6 32 9 Q29.6 6.4 32 3.6 Z" fill="#e8772e"/>`, 'pathfinder');
/** The Combat Diver badge: a diving helmet on a wreath of silver. */
const diver = () => svg(64, 20, `<path d="M23 14 Q32 20 41 14" fill="none" stroke="${SILVER}" stroke-width="1.6"/><circle cx="32" cy="9" r="6" fill="${SILVER}" stroke="${INK}" stroke-width=".5"/><circle cx="32" cy="9" r="2.6" fill="#3a4a5a"/><rect x="27" y="14" width="10" height="3" rx="1" fill="${SILVER}" stroke="${INK}" stroke-width=".4"/>`, 'diver');
/** The Expert Infantryman Badge (1944): a musket on a blue bar, no wreath. */
const expert = () => svg(64, 20, `<rect x="14" y="6.6" width="36" height="7" rx="1.6" fill="#2456a6" stroke="${SILVER}" stroke-width=".8"/><path d="M18 10.6 H46 M42 10.6 L45 9" stroke="${SILVER}" stroke-width="1.4" stroke-linecap="round"/>`, 'eib');

/** A parachutist's or air-assault badge, drawn for the country (others than these copy the American pattern). */
export function jumpBadge(id, cc = 'US') {
  if (id === 'airAssault') return airAssault();
  if (id === 'pathfinder') return pathfinder();
  if (id === 'combatDiver') return diver();
  if (id === 'expertBadge') return expert();
  if (id === 'freefall') return usJump(true, true);
  if (id === 'jumpmaster') return usJump(true);
  if (['GB', 'CA', 'AU', 'NZ', 'IN', 'ZA', 'PK'].includes(cc)) return gbJump();
  if (cc === 'DE' || cc === 'AT') return deJump();
  if (['RU', 'UA', 'BY'].includes(cc)) return suJump();
  if (cc === 'FR') return frJump();
  return usJump();
}

/* ------------------------------------------------------------------ */
/* Civil wings                                                          */
/* ------------------------------------------------------------------ */

/**
 * An airline's wings: gold for its pilots, a smaller silver pair for its cabin crew, round a disc with
 * the company's initial. Approximation: every airline's are drawn alike (their real crests differ).
 */
export function civilWings(kind, { initial = '' } = {}) {
  const pilot = kind !== 'cabin';
  const c = pilot ? GOLD : SILVER;
  const body = pilot ? pair(c) : `<g transform="translate(9.6 3) scale(.7)">${pair(c)}</g>`;
  const mark = initial ? letters(32, 11.6, initial.slice(0, 1).toUpperCase(), c, 4.6) : star(32, 10, 2.6, c);
  return svg(64, 20, `${body}<circle cx="32" cy="10" r="${pilot ? 4.2 : 3.4}" fill="#1f2f55" stroke="${c}" stroke-width=".9"/>${mark}`, pilot ? 'airline' : 'cabin');
}

/** An astronaut's wings: wings round the shooting star through its ring (silver for a candidate's, gold once flown). */
export function astronautWings(color = GOLD) {
  return svg(64, 20, `${pair(color)}<ellipse cx="32" cy="10" rx="5.4" ry="3" fill="none" stroke="${color}" stroke-width="1" transform="rotate(-20 32 10)"/><path d="M32 18.6 L32 5" stroke="${color}" stroke-width="1"/>${star(32, 3.4, 2.6, color)}`, 'astronaut');
}

/** Every variant, for the tests and the gallery: [{ key, label, svg }]. */
export function wingCatalogue() {
  const out = [];
  const add = (key, w) => { if (w) out.push({ key, label: w.label ?? key, svg: w.svg ?? w }); };
  const YEARS = [1914, 1918, 1925, 1940, 1944, 1950, 1960, 1990, 2020];
  for (const cc of ['US', 'GB', 'CA', 'AU', 'NZ', 'IN', 'ZA', 'PK', 'DE', 'FR', 'RU', 'JP', 'IT', 'BR']) {
    for (const branch of ['army', 'navy', 'airforce', 'marines', 'coastguard']) {
      for (const role of ['pilot', 'aircrew']) {
        for (const y of YEARS) {
          for (const yos of cc === 'US' && role === 'pilot' && branch === 'airforce' ? [0, 8, 16] : [0]) {
            add(`${cc} ${branch} ${role} ${y}${yos ? ` ${yos}y` : ''}`, militaryWings({ cc, branch, role, trade: 'engineer', yos }, y));
          }
        }
      }
    }
  }
  for (const id of ['airborne', 'jumpmaster', 'freefall', 'airAssault', 'pathfinder', 'combatDiver', 'expertBadge']) add(`${id} US`, { label: id, svg: jumpBadge(id, 'US') });
  for (const cc of ['GB', 'DE', 'RU', 'FR']) add(`airborne ${cc}`, { label: 'airborne', svg: jumpBadge('airborne', cc) });
  add('airline pilot', { label: 'Airline pilot', svg: civilWings('pilot', { initial: 'P' }) });
  add('cabin crew', { label: 'Cabin crew', svg: civilWings('cabin', { initial: 'P' }) });
  add('astronaut', { label: 'Astronaut', svg: astronautWings() });
  return out;
}
