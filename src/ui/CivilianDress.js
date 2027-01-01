/**
 * What a person wears in their own clothes, as a plan the drawing (ui/Civilian.js) follows: by era
 * (1800 to today), country and culture, class, sex, age and occasion. No drawing here: just the
 * garments, their cut and colours, and a name for each look.
 *
 *   dressPlan({ y, cc, female, age, tier, occasion, key, trad, group })
 *     tier      'rags' | 'working' | 'middle' | 'upper'
 *     occasion  'everyday' | 'best' (Sunday best) | 'school' (a school uniform where worn) | 'prison'
 *   returns { id, name, top, sleeves, neck, legs, skirt, shoes, hat, veil, extras: [...] }
 *
 * Sources for the dates: the fashion histories of the V&A and the Met's Costume Institute, and the
 * dress laws the game already tells (life/DressOfTheDay.js). Where a look was a share of a people,
 * not a rule, a steady roll per person decides (Approximation: the shares are broad guesses).
 */

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
/** A steady roll in [0, 1) for this person and this question. */
export const roll = (key, what) => (hash(`${key}:${what}`) % 10007) / 10007;
const pick = (key, what, list) => list[Math.floor(roll(key, what) * list.length) % list.length];

/* ------------------------------------------------------------------ cloth */
const rgb = (h) => { const x = h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h; return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

const C = {
  suit: ['#1c1c22', '#262b40', '#2e2f33', '#3a2e24', '#33363d'],
  work: ['#5b4a36', '#6b5a3e', '#4d4a40', '#58524a', '#4a3f33'],
  shirt: '#f2eee4',
  linen: '#e9e1cf',
  gown1800: ['#f4f0e6', '#e8e4f0', '#efe6d2', '#dfe8ee'],
  gown1850: ['#5b2a4a', '#2f4a3a', '#2a3a5a', '#6a3a2a', '#4a3a5a', '#7a5a3a', '#3a4f5a'],
  print: ['#6a6a7a', '#7a5a4a', '#4f5f6f', '#6f4f4f', '#5f6a4f'],
  edwardian: ['#2a2a35', '#3a3f5a', '#4a3a3a', '#5a5a4a'],
  twenties: ['#d8c6a8', '#2a2a2a', '#a8b8c8', '#c89a9a', '#7a9a7a', '#b89ac8'],
  thirties: ['#3a4a6a', '#6a3a4a', '#2f5a4a', '#7a6a5a', '#1f1f2a', '#8a5a6a'],
  forties: ['#4a5a3a', '#5a4a3a', '#3a4a5a', '#7a3a3a', '#6a6a5a'],
  fifties: ['#c0392b', '#2e86c1', '#e3b23c', '#48c9b0', '#e8a0a8', '#1f3a93'],
  sixties: ['#f4f4f4', '#f39c12', '#e74c3c', '#27ae60', '#16a0a0', '#8e44ad', '#111111'],
  seventies: ['#a0522d', '#d2691e', '#6b8e23', '#b8860b', '#8b4513', '#cd853f', '#7a2e3a'],
  eighties: ['#c0392b', '#1f3a93', '#151515', '#8e44ad', '#16a085', '#e84393'],
  nineties: ['#2d3436', '#636e72', '#5a4fcf', '#00a383', '#a33030', '#3a3a4a'],
  now: ['#2d3436', '#0984e3', '#d63031', '#e0b04a', '#e17055', '#636e72', '#74a9ef', '#4a6a4a'],
  denim: '#3b5b8a',
  shell: [['#6c2bd9', '#00b3b3'], ['#e6007e', '#1a1aff'], ['#00a86b', '#ffcc00'], ['#1f3a93', '#e84393']],
  bright: ['#c0392b', '#e67e22', '#f1c40f', '#1f6f8b', '#117a65', '#6c3483', '#d4ac0d', '#2e86c1'],
  sari: [['#c0392b', '#f1c40f'], ['#117a65', '#e6b422'], ['#6c3483', '#f5b041'], ['#1f6f8b', '#f4d03f'], ['#e67e22', '#7b241c'], ['#d35480', '#f4d03f']],
  mao: ['#2b4a7a', '#4a5560', '#4a5a3a'],
  soviet: ['#4a4f5a', '#3f4a3f', '#5a5048', '#3a4258'],
};
const decadePalette = (y) => (y < 1830 ? C.gown1800 : y < 1900 ? C.gown1850 : y < 1920 ? C.edwardian : y < 1930 ? C.twenties : y < 1940 ? C.thirties : y < 1950 ? C.forties : y < 1960 ? C.fifties : y < 1970 ? C.sixties : y < 1980 ? C.seventies : y < 1990 ? C.eighties : y < 2000 ? C.nineties : C.now);

/* ------------------------------------------------------------------ where the West's clothes were worn */
const WESTERN = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'ZA', 'FR', 'BE', 'NL', 'DE', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI', 'IS', 'LU', 'IT', 'ES', 'PT', 'GR', 'AR', 'UY', 'CL', 'BR', 'IL'];
const SOVIET = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'TJ', 'KG', 'TM'];
const EAST_BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'DD', 'AL', 'RS', 'HR', 'SI', 'BA', 'MK', 'ME', 'YU'];
const CENTRAL_ASIA = ['UZ', 'TJ', 'KG', 'KZ', 'TM'];
const GULF = ['SA', 'AE', 'KW', 'QA', 'OM', 'BH', 'YE'];
const LEVANT = ['IQ', 'SY', 'JO', 'LB', 'PS'];
const MAGHREB = ['MA', 'DZ', 'TN', 'LY'];
const SAHEL = ['SN', 'ML', 'GN', 'GM', 'MR', 'NE', 'BF', 'TD'];
const EAST_AFRICA = ['KE', 'TZ', 'UG', 'RW', 'BI', 'MZ', 'MW', 'ZM', 'ZW', 'SO'];
const OTHER_WEST_AFRICA = ['CI', 'CM', 'BJ', 'TG', 'SL', 'LR', 'CD', 'CG', 'GA', 'AO'];
const ANDES = ['PE', 'BO', 'EC'];
const PACIFIC = ['WS', 'TO', 'FJ', 'PG', 'VU', 'SB'];
/** Where children went to school in a uniform, and from when (Approximation: the common case, not every school). */
export function schoolUniformKind(cc, y, female, { catholic = false, district = false } = {}) {
  if (cc === 'JP' && y >= 1925) return female ? 'sailorFuku' : 'gakuran';
  if (['GB', 'IE', 'AU', 'NZ', 'ZA'].includes(cc) && y >= 1920) return female ? (y < 1965 ? 'gymslip' : 'pleatedBlazer') : 'blazer';
  if (cc === 'FR' && y < 1968 && y >= 1850) return 'smockBlouse';
  if (['IN', 'PK', 'BD', 'LK', 'NG', 'GH', 'KE', 'UG', 'TZ'].includes(cc) && y >= 1930) return female ? 'pinafore' : 'khakiShorts';
  if (cc === 'KR' && y >= 1945 && (y < 1983 || y >= 1986)) return female ? 'krGirl' : 'gakuran';
  if (cc === 'DD' && y >= 1952 && y < 1990) return 'pioneer';
  // The Soviet school uniform (1948–1992): the girls' brown dress and apron, the boys' grey (then blue) suit.
  if (['RU', 'UA', 'BY'].includes(cc) && y >= 1948 && y < 1993) return female ? 'sovietApron' : 'sovietBoy';
  if (cc === 'US' && catholic) return female ? 'plaidJumper' : 'parochial';
  if (cc === 'US' && district && y >= 1994) return 'polo';
  return null;
}

/* ------------------------------------------------------------------ the plan */
const base = () => ({ id: 'plain', name: '', top: { c: C.shirt }, sleeves: 'long', neck: 'collar', legs: { kind: 'trousers', c: C.suit[0] }, skirt: null, shoes: 'black', hat: null, veil: null, extras: [] });

/** The Western fashions, for men. fy: the year the clothes belong to (older people dress as they always have). */
function westMan(p, fy, { age, tier, occasion, key, young, cc }) {
  const best = occasion === 'best' || tier === 'upper';
  const suit = pick(key, `suit${Math.floor(fy / 10)}`, C.suit);
  const work = pick(key, `work${Math.floor(fy / 10)}`, C.work);
  const hatsOn = fy < 1965;
  p.shoes = tier === 'working' && fy < 1940 ? 'boots' : 'black';
  if (fy < 1830) {
    if (tier === 'working' && !best) {
      // The countryman's smock frock (England), or a labourer's jacket and breeches.
      if (['GB', 'IE'].includes(cc) && roll(key, 'smock') < 0.5) Object.assign(p, { id: 'smockFrock', name: 'a smock frock and gaiters', top: { c: '#d9ceb2', long: 128 }, neck: 'collarless', legs: { kind: 'breeches', c: '#6b5a3e' }, hat: { kind: 'lowHat', c: '#3a3026' }, extras: ['smocking'] });
      else Object.assign(p, { id: 'labourer1800', name: 'a coarse jacket, waistcoat and knee breeches', top: { c: work }, neck: 'kerchief', vest: mix(work, '#000000', 0.2), legs: { kind: 'breeches', c: mix(work, '#000000', 0.25) }, hat: { kind: 'lowHat', c: '#3a3026' } });
    } else Object.assign(p, { id: 'tailcoat', name: 'a tailcoat, a high collar and a cravat', top: { c: pick(key, 'tc', ['#1f2a44', '#2a3a2a', '#3a2a2a', '#1c1c22']), tails: true }, neck: 'cravat', vest: pick(key, 'tv', ['#e9dfc6', '#d9c9a0', '#f2eee4']), legs: { kind: fy < 1815 ? 'breeches' : 'trousers', c: fy < 1815 ? '#e0d6bc' : '#cdbf9e' }, shoes: fy < 1815 ? 'black' : 'boots', hat: { kind: 'topHat', c: '#1a1a1a' } });
    return p;
  }
  if (fy < 1900) {
    if (tier === 'working' && !best) {
      const smock = ['GB', 'IE'].includes(cc) && fy < 1880 && roll(key, 'smock') < 0.35;
      if (smock) Object.assign(p, { id: 'smockFrock', name: 'a smock frock, the farm labourer\'s', top: { c: '#d9ceb2', long: 128 }, neck: 'collarless', legs: { kind: 'trousers', c: '#6b5a3e' }, hat: { kind: 'lowHat', c: '#3a3026' }, extras: ['smocking'] });
      else Object.assign(p, { id: 'fustian', name: 'a fustian jacket, waistcoat and corduroys', top: { c: pick(key, 'fus', ['#6b5a3e', '#5b4a36', '#5a5a4a']), open: true }, neck: 'kerchief', vest: mix(work, '#000000', 0.3), legs: { kind: 'trousers', c: '#7a6a4f' }, hat: fy >= 1860 ? { kind: 'flatCap', c: pick(key, 'cap', ['#3a3a3a', '#4a4030', '#2e2e34']) } : { kind: 'lowHat', c: '#3a3026' } });
    } else if (best || fy < 1865 || roll(key, 'frock') < 0.35) Object.assign(p, { id: 'frockCoat', name: 'a frock coat, waistcoat and top hat', top: { c: suit, long: 128 }, neck: fy < 1860 ? 'stock' : 'lapelsTie', vest: roll(key, 'vestc') < 0.5 ? suit : '#6a5a4a', tie: '#111', legs: { kind: 'trousers', c: fy < 1860 && roll(key, 'check') < 0.4 ? '#8a8070' : mix(suit, '#888', 0.15) }, hat: { kind: 'topHat', c: '#151515' }, extras: tier === 'upper' ? ['watchChain'] : [] });
    else Object.assign(p, { id: 'sackSuit', name: 'a lounge suit and a bowler', top: { c: suit }, neck: 'lapelsTie', vest: suit, tie: pick(key, 'tie', ['#111', '#5a1a1a', '#1a2a4a']), legs: { kind: 'trousers', c: suit }, hat: { kind: 'bowler', c: '#1a1a1a' }, extras: ['watchChain'] });
    return p;
  }
  if (fy < 1920) {
    if (tier === 'working' && !best) Object.assign(p, { id: 'workman1900', name: 'a collarless shirt, waistcoat and a flat cap', top: { c: work, open: true }, neck: 'collarless', vest: mix(work, '#000000', 0.3), legs: { kind: 'trousers', c: mix(work, '#000000', 0.15) }, hat: { kind: 'flatCap', c: pick(key, 'cap', ['#3a3a3a', '#4a4030', '#2e2e34']) }, extras: ['sleevesRolled'] });
    else Object.assign(p, { id: 'threePiece1900', name: 'a three-piece lounge suit and a starched collar', top: { c: suit }, neck: 'lapelsTie', vest: suit, tie: pick(key, 'tie', ['#111', '#5a1a1a', '#1a2a4a']), legs: { kind: 'trousers', c: suit }, hat: { kind: roll(key, 'boater') < 0.35 ? 'boater' : roll(key, 'homburg') < 0.4 ? 'homburg' : 'bowler', c: '#1a1a1a' }, extras: ['watchChain'] });
    return p;
  }
  if (fy < 1946) {
    const util = cc === 'GB' && fy >= 1941 && tier !== 'upper';
    if (tier === 'working' && !best) Object.assign(p, { id: 'workman1930', name: 'a jacket, open collar and a flat cap', top: { c: work, open: true }, neck: 'collar', vest: roll(key, 'v30') < 0.5 ? mix(work, '#000000', 0.25) : null, legs: { kind: 'trousers', c: mix(work, '#000000', 0.2) }, hat: { kind: 'flatCap', c: pick(key, 'cap', ['#3a3a3a', '#4a4030']) } });
    else if (young && fy >= 1925 && fy < 1932 && roll(key, 'bags') < 0.4) Object.assign(p, { id: 'oxfordBags', name: 'wide Oxford bags and a sleeveless jumper', top: { c: C.shirt }, neck: 'collarTie', tie: '#1a2a4a', vest: pick(key, 'jumper', ['#c9b48a', '#8a9ab0', '#a05a4a']), legs: { kind: 'wide', c: '#c9bfa6' }, shoes: 'brown', hat: { kind: 'boater', c: '#1a1a1a' } });
    else Object.assign(p, { id: util ? 'utilitySuit' : fy >= 1930 ? 'doubleBreasted' : 'suit1920', name: util ? 'a utility suit: single-breasted, no turn-ups (CC41)' : fy >= 1930 ? 'a double-breasted suit and a trilby' : 'a suit and a trilby', top: { c: util ? '#4a4a48' : suit, db: !util && fy >= 1930 }, neck: 'lapelsTie', tie: pick(key, 'tie', ['#5a1a1a', '#1a2a4a', '#3a4a2a', '#6a4a1a']), legs: { kind: fy >= 1930 ? 'wide' : 'trousers', c: util ? '#4a4a48' : suit }, hat: { kind: 'trilby', c: pick(key, 'hatc', ['#3a3a3a', '#4a3e30', '#2a2a30']) } });
    return p;
  }
  if (fy < 1965) {
    // The teddy boy (Britain, 1953–59) and the greaser (America): the young working man's.
    if (young && cc === 'GB' && fy >= 1953 && fy < 1960 && tier !== 'upper' && roll(key, 'ted') < 0.35) Object.assign(p, { id: 'teddyBoy', name: 'a teddy boy\'s drape jacket, drainpipes and brothel creepers', top: { c: pick(key, 'ted', ['#1f3a5a', '#6a1a2a', '#1c1c22']), long: 122, velvet: true }, neck: 'bootlace', legs: { kind: 'narrow', c: '#151515' }, shoes: 'creepers' });
    else if (young && ['US', 'CA', 'AU'].includes(cc) && fy >= 1950 && roll(key, 'greaser') < 0.3) Object.assign(p, { id: 'greaser', name: 'a leather jacket, a white T-shirt and jeans', top: { c: '#ffffff' }, sleeves: 'short', neck: 'crew', legs: { kind: 'jeans', c: C.denim }, jacket: { c: '#1a1a1a', kind: 'leather' } });
    else if (young && cc === 'GB' && fy >= 1962 && roll(key, 'mod') < 0.35) Object.assign(p, { id: 'mod', name: 'a mod\'s slim suit and a parka', top: { c: pick(key, 'mod', ['#2a3a4a', '#3a3a3a', '#4a4a5a']) }, neck: 'lapelsTie', tie: '#111', legs: { kind: 'narrow', c: '#2a3a4a' }, jacket: { c: '#5a6a3a', kind: 'parka' } });
    else if (tier === 'working' && !best) Object.assign(p, { id: 'workman1950', name: 'a work jacket, shirt and a flat cap', top: { c: work, open: true }, neck: 'collar', legs: { kind: 'trousers', c: mix(work, '#000000', 0.2) }, hat: hatsOn && age >= 20 ? { kind: 'flatCap', c: '#3a3a3a' } : null });
    else Object.assign(p, { id: 'greyFlannel', name: fy >= 1958 ? 'a narrow suit and a thin tie' : 'a grey flannel suit and a trilby', top: { c: fy >= 1958 ? suit : '#5a5c60' }, neck: 'lapelsTie', tie: pick(key, 'tie', ['#5a1a1a', '#1a2a4a', '#111']), legs: { kind: 'trousers', c: fy >= 1958 ? suit : '#5a5c60' }, hat: hatsOn && age >= 20 && (fy < 1960 || roll(key, 'hat60') < 0.5) ? { kind: 'trilby', c: '#3a3a3a' } : null });
    return p;
  }
  if (fy < 1980) {
    if (young && cc === 'GB' && fy < 1968 && roll(key, 'mod') < 0.35) Object.assign(p, { id: 'mod', name: 'a mod\'s slim suit and a parka', top: { c: pick(key, 'mod', ['#2a3a4a', '#3a3a3a', '#4a4a5a']) }, neck: 'lapelsTie', tie: '#111111', legs: { kind: 'narrow', c: '#2a3a4a' }, jacket: { c: '#5a6a3a', kind: 'parka' } });
    else if (young && fy >= 1967 && fy < 1973 && roll(key, 'hippie') < 0.3) Object.assign(p, { id: 'hippie', name: 'flares, a fringed jacket and beads', top: { c: pick(key, 'hip', ['#c8a060', '#a0522d', '#6b8e23']) }, neck: 'open', legs: { kind: 'flares', c: C.denim }, shoes: 'brown', extras: ['beads', 'fringe'] });
    else if (fy < 1968 && tier !== 'working') Object.assign(p, { id: 'narrowSuit', name: 'a narrow suit and a thin tie', top: { c: suit }, neck: 'lapelsTie', tie: pick(key, 'tie', ['#5a1a1a', '#1a2a4a', '#111111']), legs: { kind: 'narrow', c: suit } });
    else if (best || (tier !== 'working' && roll(key, 'suit70') < 0.5)) Object.assign(p, { id: 'wideLapels', name: 'wide lapels, a wide tie and flares', top: { c: pick(key, 's70', ['#6a4a2a', '#2a3a5a', '#4a5a3a', '#5a2a2a']), wide: true }, neck: 'lapelsTie', tie: pick(key, 't70', ['#b8860b', '#a0522d', '#6b8e23']), legs: { kind: 'flares', c: pick(key, 's70', ['#6a4a2a', '#2a3a5a', '#4a5a3a', '#5a2a2a']) } });
    else Object.assign(p, { id: 'flares', name: 'a wide-collared shirt and flares', top: { c: pick(key, 'sh70', C.seventies) }, neck: 'wideCollar', legs: { kind: 'flares', c: roll(key, 'jeans70') < 0.5 ? C.denim : '#6a5a3a' }, shoes: 'brown' });
    return p;
  }
  if (fy < 1990) {
    if (fy >= 1986 && tier !== 'upper' && occasion !== 'best' && roll(key, 'shell') < (cc === 'GB' || cc === 'IE' ? 0.35 : 0.15)) { const [a, b] = pick(key, 'shellc', C.shell); Object.assign(p, { id: 'shellSuit', name: 'a shell suit', top: { c: a, c2: b }, neck: 'zip', legs: { kind: 'joggers', c: a, c2: b }, shoes: 'trainers', extras: ['shellPanel'] }); }
    else if (tier !== 'working' || best) Object.assign(p, { id: 'powerSuit', name: 'a power suit with braces', top: { c: pick(key, 'ps', ['#1c1c22', '#262b40', '#3a3a40']), broad: true }, neck: 'lapelsTie', tie: pick(key, 'pt', ['#a01c1c', '#e3b23c', '#1f3a93']), legs: { kind: 'trousers', c: pick(key, 'ps', ['#1c1c22', '#262b40', '#3a3a40']) }, extras: ['braces'] });
    else Object.assign(p, { id: 'jeansJacket', name: 'jeans and a bomber jacket', top: { c: pick(key, 't80', C.eighties) }, sleeves: 'long', neck: 'crew', legs: { kind: 'jeans', c: C.denim }, shoes: 'trainers', jacket: { c: pick(key, 'bomber', ['#2a3a2a', '#1a1a1a', '#3a2a4a']), kind: 'bomber' } });
    return p;
  }
  if (fy < 2000) {
    if (young && fy >= 1991 && fy < 1997 && roll(key, 'grunge') < 0.35) Object.assign(p, { id: 'grunge', name: 'grunge: a flannel shirt, ripped jeans and boots', top: { c: pick(key, 'fl', ['#8a2a2a', '#2a4a6a', '#3a5a3a']), pattern: 'check', open: true, under: '#2d2d2d' }, neck: 'crew', legs: { kind: 'jeans', c: '#5a78a0', ripped: true }, shoes: 'boots', hat: roll(key, 'beanie') < 0.4 ? { kind: 'beanie', c: '#3a3a3a' } : null });
    else if (tier !== 'working' && occasion !== 'school') Object.assign(p, { id: 'businessCasual', name: 'business casual: chinos and an open collar', top: { c: pick(key, 'oxf', ['#dfe8f2', '#f2eee4', '#c8d8e8']) }, neck: 'collar', legs: { kind: 'trousers', c: '#b8a880' }, shoes: 'brown' });
    else Object.assign(p, { id: 'baggy', name: 'baggy jeans and a sweatshirt', top: { c: pick(key, 'sw', C.nineties) }, neck: 'crew', legs: { kind: 'wide', c: C.denim }, shoes: 'trainers', hat: young && roll(key, 'cap') < 0.3 ? { kind: 'baseballCap', c: pick(key, 'capc', ['#1a1a1a', '#a01c1c', '#1f3a93']) } : null });
    return p;
  }
  if (young && roll(key, 'hoodie') < 0.45) Object.assign(p, { id: 'hoodie', name: 'jeans, a hoodie and trainers', top: { c: pick(key, 'hd', C.now) }, neck: 'hood', legs: { kind: 'jeans', c: fy >= 2008 ? '#34496e' : C.denim, slim: fy >= 2008 }, shoes: 'trainers', extras: ['pouch'] });
  else if (fy >= 2012 && roll(key, 'athl') < 0.3) Object.assign(p, { id: 'athleisure', name: 'athleisure: joggers and a zip-top', top: { c: pick(key, 'at', ['#2d3436', '#1f3a5a', '#4a4a4a']), c2: '#d8d8d8' }, neck: 'zip', legs: { kind: 'joggers', c: '#2d3436' }, shoes: 'trainers', jacket: fy >= 2018 && roll(key, 'puffer') < 0.5 ? { c: pick(key, 'pf', ['#111', '#2a3a5a', '#5a2a2a']), kind: 'puffer' } : null });
  else if (best || tier === 'upper') Object.assign(p, { id: 'slimSuit', name: 'a slim suit, no tie', top: { c: pick(key, 'ss', ['#262b40', '#33363d', '#1c1c22']) }, neck: 'lapelsOpen', legs: { kind: 'narrow', c: pick(key, 'ss', ['#262b40', '#33363d', '#1c1c22']) } });
  else Object.assign(p, { id: 'jeansTee', name: 'jeans and a T-shirt', top: { c: pick(key, 'tee', C.now) }, sleeves: 'short', neck: 'crew', legs: { kind: 'jeans', c: C.denim, slim: fy >= 2008 }, shoes: 'trainers' });
  return p;
}

/** The Western fashions, for women. */
function westWoman(p, fy, { age, tier, occasion, key, young, cc }) {
  const best = occasion === 'best' || tier === 'upper';
  const pal = decadePalette(fy);
  const col = pick(key, `w${Math.floor(fy / 10)}`, pal);
  const hatsOn = fy < 1965;
  const work = tier === 'working' && !best;
  const apron = (c = '#efe9dc') => (work ? [`apron:${c}`] : []);
  p.legs = { kind: 'hosiery' };
  p.shoes = fy < 1920 ? 'black' : 'heels';
  const S = (wy, hy, wt, wh, shape = 'a', c = col, more = {}) => ({ wy, hy, wt, wh, shape, c, ...more });
  if (fy < 1822) {
    Object.assign(p, work
      ? { id: 'bedgown', name: 'a bedgown and petticoat, an apron and a cap', top: { c: pick(key, 'bg', C.print), fit: 86 }, neck: 'kerchief', skirt: S(86, 150, 16, 24, 'a', '#6a5a4a'), hat: { kind: 'mobCap', c: '#f4f1ea' }, extras: [...apron(), 'shawl:#7a3a2a'] }
      : { id: 'empireGown', name: 'an Empire-line muslin gown and a bonnet', top: { c: col, fit: 62 }, sleeves: 'puff', neck: 'scoop', skirt: S(62, 154, 16, 22, 'straight'), hat: { kind: 'bonnet', c: '#e8dcc0', c2: '#8a5a6a' }, extras: ['sash:#8a5a6a', 'gloves'] });
    return p;
  }
  if (fy < 1890) {
    const gown = pick(key, 'g19', C.gown1850);
    if (work) Object.assign(p, { id: 'printDress1850', name: 'a print cotton dress, an apron and a shawl', top: { c: pick(key, 'pr', C.print), fit: 88 }, neck: 'collarWhite', skirt: S(88, 150, 14, 24, 'a', pick(key, 'pr', C.print)), hat: fy < 1870 || age >= 50 ? { kind: 'mobCap', c: '#f4f1ea' } : null, extras: [...apron(), roll(key, 'shawl') < 0.6 ? 'shawl:#5a3a3a' : ''] });
    else if (fy < 1840) Object.assign(p, { id: 'legOfMutton', name: 'leg-of-mutton sleeves and a wide skirt', top: { c: gown, fit: 86 }, sleeves: 'leg', neck: 'bertha', skirt: S(86, 152, 12, 30, 'bell', gown), hat: { kind: 'bonnet', c: '#e0d0a8', c2: '#6a3a5a' } });
    else if (fy < 1856) Object.assign(p, { id: 'bellSkirt', name: 'a tight bodice over layers of petticoats', top: { c: gown, fit: 90 }, neck: 'bertha', skirt: S(90, 154, 12, 32, 'bell', gown, { flounces: 3 }), hat: { kind: 'bonnet', c: '#e0d0a8', c2: '#2a3a5a' } });
    else if (fy < 1869) Object.assign(p, { id: 'crinoline', name: 'the crinoline cage', top: { c: gown, fit: 88 }, sleeves: 'pagoda', neck: 'collarWhite', skirt: S(88, 154, 11, 44, 'dome', gown), hat: fy < 1862 ? { kind: 'bonnet', c: '#e0d0a8', c2: '#6a2a3a' } : { kind: 'smallHat', c: '#2a2a2a' }, extras: ['gloves'] });
    else Object.assign(p, { id: 'bustle', name: 'the bustle, and a corset laced tight', top: { c: gown, fit: 90 }, neck: 'highCollar', skirt: S(90, 154, 11, 22, 'bustle', gown), hat: { kind: 'smallHat', c: '#2a2a2a', c2: '#8a2a3a' }, extras: ['gloves'] });
    return p;
  }
  if (fy < 1920) {
    const skirtC = pick(key, 'sk1900', ['#1c1c22', '#2a2f40', '#3a2e28', '#4a4a50']);
    if (fy < 1909) Object.assign(p, { id: 'gibsonGirl', name: 'a Gibson-girl blouse, a high collar and a gored skirt', top: { c: work ? '#e8e2d2' : '#f6f4ee', fit: 86 }, sleeves: fy < 1898 ? 'leg' : 'bishop', neck: 'highCollar', skirt: S(86, 154, 13, 28, 'a', skirtC), hat: work ? null : { kind: fy < 1900 ? 'boater' : 'pictureHat', c: fy < 1900 ? '#1a1a1a' : '#e8dcc8', c2: '#8a3a5a' }, extras: ['belt:#1a1a1a', ...apron()] });
    else if (fy < 1915) Object.assign(p, { id: 'hobbleSkirt', name: 'a hobble skirt and a picture hat', top: { c: col, fit: 80 }, neck: 'vNeckWhite', skirt: S(80, 152, 14, 14, 'hobble', col), hat: { kind: 'pictureHat', c: '#2a2a2a', c2: '#e8dcc8' }, extras: ['sash:#1a1a1a', ...apron()] });
    else Object.assign(p, { id: 'warYears', name: 'a looser, ankle-length skirt of the war years', top: { c: col, fit: 84 }, neck: 'collarWhite', skirt: S(84, 144, 14, 24, 'a', col), hat: { kind: 'smallHat', c: '#3a3a3a' }, extras: apron() });
    return p;
  }
  if (fy < 1930) {
    const hem = fy < 1925 ? 136 : 124;
    Object.assign(p, { id: 'flapper', name: 'a drop-waisted dress and a cloche hat', top: { c: col, fit: 100, straight: true }, sleeves: roll(key, 'sl20') < 0.5 ? 'none' : 'short', neck: 'dropNeck', skirt: S(100, hem, 20, 22, 'straight', col, { pleats: true }), hat: hatsOn && (age >= 16) ? { kind: 'cloche', c: pick(key, 'cl', ['#2a2a2a', '#7a5a4a', '#4a3a5a', '#a88a6a']) } : null, extras: [tier === 'upper' || young ? 'beads' : '', ...apron()] });
    return p;
  }
  if (fy < 1941) {
    Object.assign(p, { id: 'biasCut', name: 'a bias-cut dress, long and slinky', top: { c: col, fit: 84 }, sleeves: 'puffShort', neck: 'vNeck', skirt: S(84, 142, 13, 21, 'a', col), hat: hatsOn ? { kind: 'smallHat', c: '#2a2a2a' } : null, extras: apron() });
    return p;
  }
  if (fy < 1947) {
    if (work && roll(key, 'slacks') < 0.5) Object.assign(p, { id: 'warWork', name: 'slacks and a headscarf for war work', top: { c: '#4a5a6a' }, neck: 'collar', legs: { kind: 'wide', c: '#3a4050' }, shoes: 'black', hat: { kind: 'turbanScarf', c: pick(key, 'ts', ['#c0392b', '#2e86c1', '#e3b23c']) } });
    else Object.assign(p, { id: 'utilityWoman', name: cc === 'GB' ? 'a square-shouldered utility suit (CC41)' : 'a square-shouldered suit', top: { c: pick(key, 'ut', C.forties), square: true, fit: 104 }, neck: 'lapelsBlouse', skirt: S(104, 128, 17, 20, 'a', pick(key, 'ut', C.forties)), hat: { kind: 'smallHat', c: '#2a2a2a' }, extras: apron() });
    return p;
  }
  if (fy < 1958) {
    Object.assign(p, { id: 'newLook', name: 'the New Look: a nipped waist and a full skirt', top: { c: col, fit: 84 }, sleeves: roll(key, 'sl50') < 0.5 ? 'short' : 'elbow', neck: 'collarWhite', skirt: S(84, 136, 11, 34, 'full', col, { print: roll(key, 'polka') < 0.35 }), hat: hatsOn && !young ? { kind: 'smallHat', c: '#2a2a2a' } : null, extras: ['belt:#151515', ...apron()] });
    return p;
  }
  if (fy < 1965) {
    Object.assign(p, { id: 'shiftDress', name: 'a shift dress', top: { c: col, fit: 126, straight: true }, sleeves: 'none', neck: 'scoopHigh', skirt: S(104, 126, 19, 21, 'straight', col), hat: hatsOn && (tier === 'upper' || best) && age >= 20 ? { kind: 'pillbox', c: col } : null });
    return p;
  }
  if (fy < 1970) {
    const hem = young ? 112 : 124;
    Object.assign(p, { id: young ? 'miniSkirt' : 'shiftKnee', name: young ? 'the mini-skirt and white boots' : 'an A-line dress to the knee', top: { c: col, fit: 100, straight: true }, sleeves: 'none', neck: 'scoopHigh', skirt: S(100, hem, 19, 23, 'a', col, { mod: young && roll(key, 'modp') < 0.4 }), shoes: young ? 'whiteBoots' : 'heels' });
    return p;
  }
  if (fy < 1980) {
    if (roll(key, 'flare70') < 0.5) Object.assign(p, { id: 'flaresWoman', name: 'flares and platform shoes', top: { c: pick(key, 'tp70', C.seventies) }, neck: 'wideCollar', legs: { kind: 'flares', c: roll(key, 'fj') < 0.5 ? C.denim : pick(key, 'fc', ['#8b4513', '#6b4a2a', '#f2eee4']) }, shoes: 'platforms' });
    else Object.assign(p, { id: 'maxiDress', name: 'a maxi dress', top: { c: col, fit: 84 }, sleeves: 'bell', neck: 'vNeck', skirt: S(84, 154, 13, 24, 'a', col, { print: true }) });
    return p;
  }
  if (fy < 1990) {
    if (fy >= 1986 && tier !== 'upper' && occasion !== 'best' && roll(key, 'shell') < 0.2) { const [a, b] = pick(key, 'shellc', C.shell); Object.assign(p, { id: 'shellSuit', name: 'a shell suit', top: { c: a, c2: b }, neck: 'zip', legs: { kind: 'joggers', c: a, c2: b }, shoes: 'trainers', extras: ['shellPanel'] }); }
    else if (tier !== 'working' || best) Object.assign(p, { id: 'powerSuitWoman', name: 'a power suit with shoulder pads', top: { c: pick(key, 'pw', ['#c0392b', '#1f3a93', '#151515', '#6c3483']), broad: true, fit: 108 }, neck: 'lapelsBlouse', skirt: S(106, 130, 16, 17, 'straight', pick(key, 'pw', ['#c0392b', '#1f3a93', '#151515', '#6c3483'])) });
    else Object.assign(p, { id: 'leggings80', name: 'leggings and a big jumper', top: { c: pick(key, 'j80', C.eighties), long: 114 }, neck: 'crew', legs: { kind: 'leggings', c: '#151515' }, shoes: 'trainers', extras: ['bigShoulders'] });
    return p;
  }
  if (fy < 2000) {
    if (young && fy < 1997 && roll(key, 'grunge') < 0.35) Object.assign(p, { id: 'grunge', name: 'grunge: flannel and boots', top: { c: pick(key, 'fl', ['#8a2a2a', '#2a4a6a', '#3a5a3a']), pattern: 'check', open: true, under: '#2d2d2d' }, neck: 'crew', legs: { kind: 'jeans', c: '#5a78a0', ripped: true }, shoes: 'boots' });
    else if (young && roll(key, 'slip') < 0.4) Object.assign(p, { id: 'slipDress', name: 'a slip dress', top: { c: pick(key, 'sd', ['#151515', '#5a4a6a', '#a8a0b8']), fit: 86, strappy: true }, sleeves: 'none', neck: 'slip', skirt: S(86, 132, 15, 17, 'straight', pick(key, 'sd', ['#151515', '#5a4a6a', '#a8a0b8'])), shoes: 'boots' });
    else Object.assign(p, { id: 'jeans90s', name: 'jeans and a top', top: { c: pick(key, 't90', C.nineties) }, neck: 'crew', legs: { kind: 'jeans', c: C.denim }, shoes: 'trainers' });
    return p;
  }
  if (fy < 2010) Object.assign(p, young && roll(key, 'low') < 0.6
    ? { id: 'lowRise', name: 'low-rise jeans and a cropped top', top: { c: pick(key, 'lr', C.now), crop: true }, sleeves: 'short', neck: 'scoop', legs: { kind: 'jeans', c: C.denim, flare: true }, shoes: 'trainers' }
    : { id: 'jeansTop', name: 'jeans and a top', top: { c: pick(key, 'jt', C.now) }, neck: 'vNeck', legs: { kind: 'jeans', c: C.denim }, shoes: 'flats' });
  else if (fy < 2020) Object.assign(p, roll(key, 'athl') < 0.4
    ? { id: 'athleisure', name: 'athleisure: leggings and a zip-top', top: { c: pick(key, 'at', ['#2d3436', '#8a5a7a', '#4a6a8a']), c2: '#e8e8e8' }, neck: 'zip', legs: { kind: 'leggings', c: '#1c1c22' }, shoes: 'trainers' }
    : { id: 'skinnyJeans', name: 'skinny jeans and trainers', top: { c: pick(key, 'sj', C.now) }, neck: 'scoop', legs: { kind: 'jeans', c: '#34496e', slim: true }, shoes: 'trainers' });
  else Object.assign(p, { id: 'wideLeg', name: 'wide-leg trousers and a puffer jacket', top: { c: pick(key, 'wl', C.now) }, neck: 'crew', legs: { kind: 'wide', c: pick(key, 'wlc', ['#c8b89a', '#2d3436', '#5a6a5a']) }, shoes: 'trainers', jacket: roll(key, 'puffer') < 0.5 ? { c: pick(key, 'pf', ['#111', '#e8e0d0', '#5a3a2a']), kind: 'puffer' } : null });
  return p;
}

/** The Soviet and the Eastern Bloc's dress (1917/1945–1991): the state store's suit, the worker's cap, the headscarf. */
function sovietDress(p, y, { female, age, key, tier }) {
  const c = pick(key, 'sov', C.soviet);
  if (female) {
    const old = age >= 50;
    Object.assign(p, { id: 'sovietWoman', name: y < 1935 ? 'a plain dress and a red kosynka' : old ? 'a dress, a cardigan and a headscarf' : 'a dress from the state store', top: { c: pick(key, 'sovw', ['#5a4a5a', '#4a5a6a', '#6a5a4a', '#7a4a4a']), fit: 86 }, neck: 'collarWhite', skirt: { wy: 86, hy: y < 1960 ? 134 : 128, wt: 14, wh: 22, shape: 'a', c: pick(key, 'sovw', ['#5a4a5a', '#4a5a6a', '#6a5a4a', '#7a4a4a']), print: roll(key, 'sp') < 0.4 }, legs: { kind: 'hosiery' }, shoes: 'black', hat: old ? { kind: 'babushka', c: pick(key, 'bab', ['#6a3a3a', '#3a3a5a', '#5a5a4a']) } : y < 1935 ? { kind: 'kosynka', c: '#c0392b' } : null, extras: old ? ['cardigan:#5a5048'] : [] });
  } else if (y < 1935) Object.assign(p, { id: 'sovietTunic', name: 'a belted tunic, breeches and boots', top: { c: '#5a5a48', long: 110 }, neck: 'standCollar', legs: { kind: 'trousers', c: '#3a3a3a' }, shoes: 'tallBoots', hat: { kind: 'flatCap', c: '#3a3a3a' }, extras: ['belt:#2a1e14'] });
  else Object.assign(p, { id: 'sovietSuit', name: tier === 'working' ? 'a worker\'s jacket and a cap' : 'a grey suit from the state store, a size too big', top: { c, baggy: true }, neck: tier === 'working' ? 'collar' : 'lapelsTie', tie: '#3a2a2a', legs: { kind: 'trousers', c }, shoes: 'black', hat: tier === 'working' || age >= 50 ? { kind: 'flatCap', c: '#2e2e34' } : null });
  return p;
}

/** Where the country's own dress was what people wore: the plan, or null for the West's (or the Soviet) clothes. */
function nationalPlan(p, { y, cc, female, age, tier, occasion, key, trad }) {
  const old = age >= 50;
  const best = occasion === 'best';
  // A share of the people in their own dress, more of the old than the young.
  // Working people kept their own dress longest (before the 1950s, most of them).
  const keeps = (share) => roll(key, `nat${cc}${Math.floor(y / 10)}`) < Math.min(1, share + (old ? 0.2 : 0) + (best ? 0.25 : 0) + (tier === 'working' && y < 1950 ? 0.4 : 0));
  const bright = pick(key, 'br', C.bright);
  const bright2 = pick(key, 'br2', C.bright);
  const robe = (c, hem = 150, more = {}) => ({ c, long: hem, robe: true, ...more });
  if (trad === 'hasidic' && y >= 1800) {
    // The Hasidic black coat (the kapote or rekel) and the broad black hat; the women's long skirts and covered hair.
    if (!female) return Object.assign(p, { id: 'kapote', name: 'a long black coat and a broad-brimmed hat', top: { c: '#111113', long: 132 }, neck: 'collarWhiteOpen', legs: { kind: 'trousers', c: '#111113' }, shoes: 'black', hat: age >= 13 ? { kind: 'broadHat', c: '#0c0c0e' } : null, extras: ['tzitzit'] });
    if (age >= 13) return Object.assign(p, { id: 'tzniut', name: 'a long skirt, and a married woman\'s tichel over the hair', top: { c: pick(key, 'tz', ['#1f2a44', '#2a2a2a', '#3a3a4a']), fit: 86 }, neck: 'highCollar', skirt: { wy: 86, hy: 146, wt: 14, wh: 20, shape: 'a', c: '#1c1c22' }, legs: { kind: 'hosiery', c: '#2a2a2a' }, shoes: 'black', veil: age >= 20 ? pick(key, 'sn', ['#2a2a3a', '#4a2a3a', '#2a3a3a']) : null });
  }
  if (['IN', 'BD', 'NP', 'LK'].includes(cc)) {
    if (female) {
      if (cc !== 'LK' && y >= 1970 && !old && age < 30 && roll(key, 'sk') < 0.3) return Object.assign(p, { id: 'salwarKameez', name: 'a salwar kameez and dupatta', top: { c: bright, long: 130, slits: true }, neck: 'scoop', legs: { kind: 'gathered', c: bright2 }, shoes: 'sandals', extras: [`dupatta:${bright2}`] });
      if (age >= 13 || y < 1900) { const [a, b] = pick(key, 'sari', C.sari); return Object.assign(p, { id: 'sari', name: 'a sari and choli', top: { c: mix(a, '#000000', 0.15), fit: 74, crop: y >= 1930 }, sleeves: 'short', neck: 'scoop', skirt: { wy: 92, hy: 154, wt: 16, wh: 21, shape: 'straight', c: a, border: b, pleats: true }, legs: { kind: 'bare' }, shoes: 'sandals', extras: [`pallu:${a}:${b}`, old && tier === 'working' ? `headPallu:${a}` : ''] }); }
      return null;
    }
    if (cc === 'LK' && age >= 13) return Object.assign(p, { id: 'sarama', name: 'a sarong (sarama) and shirt', top: { c: C.shirt }, neck: 'collar', skirt: { wy: 104, hy: 152, wt: 19, wh: 20, shape: 'straight', c: pick(key, 'sar', ['#3a4a6a', '#5a3a3a', '#f2eee4']) }, legs: { kind: 'bare' }, shoes: 'sandals' });
    const trad1 = y < 1920 ? 0.85 : y < 1970 ? 0.55 : 0.2;
    if (age >= 10 && keeps(trad1)) {
      if (tier === 'upper' && y < 1950) return Object.assign(p, { id: 'achkan', name: 'an achkan coat and churidar', top: { c: pick(key, 'ach', ['#f2e8d0', '#3a2a4a', '#1f2a44']), long: 132 }, neck: 'standCollar', legs: { kind: 'narrow', c: '#f2eee4' }, shoes: 'brown', hat: { kind: 'turban', c: pick(key, 'tu', ['#e3b23c', '#c0392b', '#f2eee4']) } });
      if (y >= 1947 && tier !== 'working' && roll(key, 'nehru') < 0.5) return Object.assign(p, { id: 'nehruJacket', name: 'a kurta and a Nehru jacket', top: { c: '#f2eee4', long: 126 }, neck: 'standCollar', legs: { kind: 'narrow', c: '#f2eee4' }, shoes: 'sandals', jacket: { c: pick(key, 'nj', ['#2a2f3a', '#5a4a3a', '#3a4a5a']), kind: 'nehru' }, hat: y < 1970 && roll(key, 'gandhi') < 0.4 ? { kind: 'gandhiCap', c: '#f6f4ee' } : null });
      // The dhoti and kurta (from 1921 in khadi, the homespun of the national movement).
      return Object.assign(p, { id: 'dhotiKurta', name: y >= 1921 && y < 1950 ? 'a khadi kurta and dhoti' : 'a kurta and dhoti', top: { c: '#f2eee4', long: 120 }, neck: 'standCollar', legs: { kind: 'dhoti', c: '#f6f4ee' }, shoes: tier === 'working' ? 'bare' : 'sandals', hat: y >= 1921 && y < 1970 && cc === 'IN' && roll(key, 'gandhi') < 0.35 ? { kind: 'gandhiCap', c: '#f6f4ee' } : tier === 'working' && y < 1950 ? { kind: 'turban', c: '#f2eee4' } : null });
    }
    return null;
  }
  if (cc === 'PK' || cc === 'AF') {
    if (female && age >= 10) {
      if (cc === 'AF' && age >= 13 && ((y >= 1996 && y < 2002) || y >= 2021)) return Object.assign(p, { id: 'chadri', name: 'a chadri (the burqa), by the Taliban\'s decree', top: robe('#3a6aa8', 154, { cape: true }), neck: 'none', legs: { kind: 'hosiery', c: '#3a6aa8' }, shoes: 'black', veil: '#3a6aa8', faceCover: true, extras: ['pleats'] });
      return Object.assign(p, { id: 'salwarKameez', name: 'a shalwar kameez and dupatta', top: { c: bright, long: 130, slits: true }, neck: 'scoop', legs: { kind: 'gathered', c: bright2 }, shoes: 'sandals', extras: [`dupatta:${bright2}`] });
    }
    if (age >= 6 && keeps(cc === 'AF' ? 0.95 : 0.85)) return Object.assign(p, { id: cc === 'AF' ? 'perahanTunban' : 'shalwarKameezMan', name: cc === 'AF' ? 'a perahan tunban and a waistcoat' : 'a shalwar kameez', top: { c: pick(key, 'skm', ['#f2eee4', '#b8b0a0', '#6a7a8a', '#4a4a4a']), long: 130, slits: true }, neck: 'collar', legs: { kind: 'gathered', c: pick(key, 'skm', ['#f2eee4', '#b8b0a0', '#6a7a8a', '#4a4a4a']) }, shoes: 'sandals', vest: roll(key, 'wc') < 0.5 ? '#2a2a30' : null, hat: cc === 'AF' && age >= 16 ? (y >= 1980 && roll(key, 'pakol') < 0.4 ? { kind: 'pakol', c: '#b8a888' } : { kind: 'turban', c: pick(key, 'aft', ['#f2eee4', '#2a2a2a', '#7a7a70']) }) : tier === 'upper' && y >= 1940 && y < 1980 && age >= 30 ? { kind: 'karakul', c: '#2a2420' } : null });
    return null;
  }
  if (GULF.includes(cc)) {
    if (female && age >= 10) return Object.assign(p, { id: 'abaya', name: 'an abaya', top: robe('#111113', 154), neck: 'none', legs: { kind: 'hosiery', c: '#111' }, shoes: 'black', veil: '#111113' });
    if (!female && age >= 4) return Object.assign(p, { id: 'thobe', name: cc === 'YE' && tier === 'working' ? 'a thobe, a jambiya and a turban' : 'a thobe and a ghutra', top: robe(y < 1950 && tier === 'working' ? '#e4dccb' : '#f6f6f2', 152), neck: 'thobe', legs: { kind: 'trousers', c: '#f2f2ee' }, shoes: 'sandals', hat: age >= 14 ? (cc === 'YE' && tier === 'working' ? { kind: 'turban', c: '#e8e0cc' } : { kind: 'ghutra', c: roll(key, 'shemagh') < (cc === 'SA' || cc === 'JO' ? 0.5 : 0.15) ? 'check' : '#f8f8f4' }) : { kind: 'kufi', c: '#f8f8f4' }, extras: cc === 'YE' && tier === 'working' ? ['jambiya'] : [] });
    return null;
  }
  if (LEVANT.includes(cc) || cc === 'EG' || MAGHREB.includes(cc)) {
    const rural = tier === 'working';
    if (female && age >= 13) {
      if (MAGHREB.includes(cc) && keeps(y < 1960 ? 0.85 : 0.5)) return Object.assign(p, { id: 'djellabaWoman', name: 'a djellaba', top: robe(bright, 152, { hood: true }), neck: 'placket', legs: { kind: 'hosiery' }, shoes: 'sandals', veil: roll(key, 'dv') < 0.7 ? mix(bright, '#ffffff', 0.5) : null });
      if (cc === 'EG' && rural && keeps(y < 1960 ? 0.7 : 0.4)) return Object.assign(p, { id: 'melaya', name: 'a melaya, the black wrap', top: robe('#151517', 152), neck: 'scoop', legs: { kind: 'hosiery' }, shoes: 'sandals', veil: '#151517' });
      if (LEVANT.includes(cc) && rural && keeps(y < 1960 ? 0.75 : 0.4)) return Object.assign(p, { id: 'thobeEmbroidered', name: 'an embroidered thobe', top: robe('#1f1f2a', 152), neck: 'embroidered', legs: { kind: 'hosiery' }, shoes: 'sandals', veil: '#f2eee4', extras: ['embroidery:#a01c1c'] });
      return null;
    }
    if (!female && age >= 10) {
      if (MAGHREB.includes(cc) && keeps(y < 1960 ? 0.8 : 0.45)) return Object.assign(p, { id: 'djellaba', name: 'a djellaba and a fez', top: robe(pick(key, 'dj', ['#e8e0cc', '#8a7a5a', '#5a4a3a', '#f2eee4']), 150, { hood: true }), neck: 'placket', legs: { kind: 'trousers', c: '#d8d0c0' }, shoes: 'babouche', hat: { kind: 'fez', c: '#9a1c1c' } });
      if (rural && keeps(y < 1970 ? 0.8 : 0.5)) return Object.assign(p, { id: 'galabeya', name: LEVANT.includes(cc) ? 'a dishdasha and a keffiyeh' : 'a galabeya', top: robe(pick(key, 'gal', ['#c8d8e0', '#e8e0cc', '#8a9aa0', '#6a6050']), 150), neck: 'thobe', legs: { kind: 'trousers', c: '#e0d8c8' }, shoes: 'sandals', hat: LEVANT.includes(cc) ? { kind: 'ghutra', c: 'check' } : { kind: 'wrapCap', c: '#f2eee4' } });
      // The tarboush (the fez) with a Western suit: Egypt's effendi to 1952; the Ottoman lands before 1925.
      if (y < 1953 && (cc === 'EG' || y < 1925 || ['SY', 'LB', 'PS', 'JO', 'IQ'].includes(cc))) return Object.assign(westMan(base(), y, { age, tier: 'middle', occasion, key, young: false, cc }), { id: 'effendi', name: cc === 'IQ' && y >= 1921 ? 'a suit and a sidara cap' : 'a suit and a tarboush', hat: cc === 'IQ' && y >= 1921 ? { kind: 'sidara', c: '#1a1a1a' } : { kind: 'fez', c: '#9a1c1c' } });
    }
    return null;
  }
  if (cc === 'TR' && y < 1926) {
    if (female && age >= 13) return Object.assign(p, { id: 'carsaf', name: 'a çarşaf', top: robe('#1c1c22', 154, { cape: true }), neck: 'none', legs: { kind: 'hosiery' }, shoes: 'black', veil: '#1c1c22' });
    if (!female && age >= 10) return Object.assign(p, tier === 'working' ? { id: 'salvar', name: 'şalvar trousers, a sash and a fez', top: { c: '#e8e0cc' }, neck: 'collarless', vest: '#3a2a4a', legs: { kind: 'gathered', c: '#3a3a4a' }, shoes: 'black', hat: { kind: 'fez', c: '#9a1c1c' }, extras: ['sash:#9a1c1c'] } : { ...westMan(base(), y, { age, tier, occasion, key, young: false, cc }), id: 'stambouline', name: 'a stambouline coat and a fez', hat: { kind: 'fez', c: '#9a1c1c' } });
    return null;
  }
  if (cc === 'IR') {
    if (female && age >= 13) {
      const chador = y < 1936 || (y >= 1941 && y < 1979 && keeps(0.45)) || (y >= 1979 && keeps(0.4));
      if (chador) return Object.assign(p, { id: 'chador', name: 'a chador', top: robe('#111113', 154, { cape: true }), neck: 'none', legs: { kind: 'hosiery' }, shoes: 'black', veil: '#111113' });
      if (y >= 1980) return Object.assign(p, { id: 'manteau', name: 'a manteau and a rusari, by law', top: robe(pick(key, 'man', ['#3a3a4a', '#5a4a3a', '#2a3a4a']), 130), neck: 'placket', legs: { kind: 'trousers', c: '#1c1c22' }, shoes: 'black', veil: pick(key, 'rus', ['#2a2a3a', '#6a2a3a', '#3a4a3a']) });
      return null;
    }
    if (!female && age >= 12) {
      if (y < 1928) return Object.assign(p, { id: 'aba', name: 'an aba cloak and a kolah', top: robe('#3a3026', 146, { cape: true }), neck: 'collarless', legs: { kind: 'trousers', c: '#2a2a2a' }, shoes: 'black', hat: { kind: 'kolah', c: '#1a1a1a' } });
      if (y < 1941) return Object.assign(westMan(base(), y, { age, tier, occasion, key, young: false, cc }), { id: 'pahlaviHat', name: 'Western dress and the Pahlavi hat, by the law of 1928', hat: { kind: 'peakedCap', c: '#1a1a1a' } });
      if (y >= 1979) { const w = westMan(base(), y, { age, tier, occasion, key, young: age < 30, cc }); if (/lapelsTie|collarTie/.test(w.neck)) w.neck = 'lapelsOpen'; return Object.assign(w, { id: `${w.id}NoTie`, name: `${w.name}, no tie (after the revolution)` }); }
    }
    return null;
  }
  if (CENTRAL_ASIA.includes(cc) && (y < 1930 || (age >= 45 && y < 1991 && keeps(0.3)))) {
    if (female && age >= 13) return Object.assign(p, ['UZ', 'TJ'].includes(cc) && y < 1930 ? { id: 'paranja', name: 'a paranja', top: robe('#4a5a7a', 154, { cape: true }), neck: 'none', legs: { kind: 'hosiery' }, shoes: 'black', veil: '#4a5a7a', extras: ['stripesV:#2a3a5a'] } : { id: 'koylek', name: 'a long dress and a headscarf', top: robe(bright, 152), neck: 'standCollar', legs: { kind: 'gathered', c: '#3a3a4a' }, shoes: 'black', vest: '#3a2a2a', hat: { kind: 'babushka', c: '#f2eee4' } });
    if (!female && age >= 8) return Object.assign(p, { id: 'chapan', name: 'a striped chapan and a doppa', top: robe('#3a4a7a', 140, { stripes: '#c0392b' }), neck: 'placket', legs: { kind: 'trousers', c: '#2a2a2a' }, shoes: 'tallBoots', hat: ['KZ', 'KG'].includes(cc) ? { kind: 'kalpak', c: '#f2eee4' } : { kind: 'doppa', c: '#151515' }, extras: ['sash:#e3b23c'] });
  }
  if (['RU', 'UA', 'BY'].includes(cc) && y < 1917 && tier === 'working') {
    if (female && age >= 10) return Object.assign(p, { id: 'sarafan', name: 'a sarafan and a headscarf', top: { c: '#f2eee4', fit: 58 }, sleeves: 'bishop', neck: 'scoop', skirt: { wy: 58, hy: 152, wt: 16, wh: 26, shape: 'a', c: pick(key, 'saf', ['#a01c1c', '#1f3a7a', '#2a5a3a']), border: '#e3b23c' }, legs: { kind: 'hosiery' }, shoes: 'boots', hat: { kind: 'babushka', c: pick(key, 'bab', ['#c0392b', '#e3b23c', '#f2eee4']) } });
    if (!female && age >= 8) return Object.assign(p, { id: 'kosovorotka', name: 'a kosovorotka, belted, and boots', top: { c: pick(key, 'kos', ['#f2eee4', '#a01c1c', '#4a5a7a']), long: 114 }, neck: 'sideCollar', legs: { kind: 'trousers', c: '#2a2a2a' }, shoes: 'tallBoots', hat: age >= 16 ? { kind: 'flatCap', c: '#1c1c22' } : null, extras: ['belt:#3a2a1a'] });
  }
  if (['CN', 'HK', 'TW', 'SG'].includes(cc)) {
    const prc = cc === 'CN' && y >= 1950 && y < 1982;
    if (prc && age >= 6) return Object.assign(p, { id: 'maoSuit', name: 'a Mao suit', top: { c: pick(key, 'mao', C.mao) }, neck: 'maoCollar', legs: { kind: 'trousers', c: pick(key, 'mao', C.mao) }, shoes: 'black', hat: !female && age >= 16 && roll(key, 'maocap') < 0.4 ? { kind: 'maoCap', c: pick(key, 'mao', C.mao) } : null, extras: ['pockets4', 'buttons5'] });
    if (y < 1950 || (cc !== 'CN' && y < 1970 && keeps(0.3))) {
      if (female && age >= 10) {
        if (y >= 1925 && tier !== 'working') return Object.assign(p, { id: 'qipao', name: 'a qipao', top: { c: pick(key, 'qp', ['#a01c1c', '#1f3a7a', '#2a5a4a', '#6a2a5a', '#e3c9a0']), long: y < 1935 ? 146 : 138, fitted: true }, sleeves: y >= 1935 ? 'short' : 'elbow', neck: 'mandarin', legs: { kind: 'hosiery' }, shoes: 'heels', extras: ['frogs', 'slit'] });
        if (tier === 'working') return Object.assign(p, { id: 'shanku', name: 'a side-fastened jacket and trousers', top: { c: pick(key, 'sk', ['#2a3a5a', '#3a3a3a', '#4a5a7a']), long: 110 }, neck: 'mandarin', legs: { kind: 'trousers', c: '#1c1c22' }, shoes: 'black', extras: ['frogs'] });
        return Object.assign(p, { id: 'aoqun', name: y >= 1912 ? 'a short jacket and a black skirt (the new attire)' : 'a jacket and pleated skirt (aoqun)', top: { c: y >= 1912 ? '#a8c0d8' : pick(key, 'aq', ['#6a2a5a', '#2a5a4a', '#a01c1c']), long: 104 }, sleeves: 'wide', neck: 'mandarin', skirt: { wy: 100, hy: y >= 1912 ? 136 : 154, wt: 18, wh: 24, shape: 'a', c: y >= 1912 ? '#1c1c22' : pick(key, 'aqs', ['#1f3a7a', '#3a2a2a']), pleats: true }, legs: { kind: 'hosiery' }, shoes: 'black' });
      }
      if (!female && age >= 8) {
        if (tier === 'working') return Object.assign(p, { id: 'duanda', name: 'a short jacket and trousers, a straw hat', top: { c: pick(key, 'dd', ['#2a3a5a', '#4a4a4a', '#5a4a3a']), long: 110 }, neck: 'mandarin', legs: { kind: 'trousers', c: '#2a2a2a', rolled: true }, shoes: roll(key, 'bare') < 0.4 ? 'bare' : 'black', hat: age >= 14 && y < 1950 ? { kind: 'conical', c: '#d4b870' } : null, extras: ['frogs'] });
        if (y >= 1925 && y < 1950 && roll(key, 'zsz') < 0.3) return Object.assign(p, { id: 'zhongshan', name: 'a Zhongshan suit', top: { c: pick(key, 'zs', ['#3a4a5a', '#5a5048', '#2a2a30']) }, neck: 'maoCollar', legs: { kind: 'trousers', c: pick(key, 'zs', ['#3a4a5a', '#5a5048', '#2a2a30']) }, shoes: 'black', extras: ['pockets4', 'buttons5'] });
        return Object.assign(p, { id: 'changshan', name: 'a changshan and a magua jacket', top: robe(pick(key, 'cs', ['#2a3a5a', '#4a3a2a', '#3a4a4a', '#5a5a6a']), 150), neck: 'mandarin', legs: { kind: 'trousers', c: '#1c1c22' }, shoes: 'black', jacket: { c: '#151515', kind: 'magua' }, hat: y < 1930 && age >= 16 ? { kind: 'skullcap', c: '#151515' } : y >= 1912 ? { kind: 'trilby', c: '#2a2a2a' } : null, extras: ['frogs'] });
      }
    }
    return null;
  }
  if (cc === 'JP') {
    if (female && age >= 4) {
      if (y >= 1942 && y < 1946 && age >= 13) return Object.assign(p, { id: 'monpe', name: 'monpe work trousers, for the war', top: { c: '#4a4a50', long: 104 }, neck: 'kimonoV', legs: { kind: 'gathered', c: '#3a3a3a' }, shoes: 'geta', extras: ['kasuri'] });
      const modern = y >= 1923 && y < 1942 && age >= 16 && age < 30 && tier !== 'working' && roll(key, 'moga') < 0.2;
      if (!modern && (y < 1946 || (y < 1975 && keeps(y < 1960 ? 0.3 : 0.1)))) return Object.assign(p, { id: 'kimono', name: age < 25 ? 'a furisode kimono and obi' : 'a kimono and obi', top: robe(pick(key, 'kim', ['#a01c1c', '#1f3a7a', '#5a2a6a', '#2a5a4a', '#d8a0a8', '#3a3a4a']), 154, { kimono: true }), sleeves: age < 25 ? 'furisode' : 'kimono', neck: 'kimonoV', legs: { kind: 'hosiery', c: '#f6f6f2' }, shoes: 'geta', extras: [`obi:${pick(key, 'obi', ['#e3b23c', '#f2eee4', '#1c1c22', '#a01c1c'])}`, 'floral'] });
      if (modern) return westWoman(p, y, { age, tier, occasion, key, young: true, cc });
      return null;
    }
    if (!female && age >= 4) {
      if (y >= 1940 && y < 1946 && age >= 18) return Object.assign(p, { id: 'kokuminfuku', name: 'the kokumin-fuku, the national civilian uniform', top: { c: '#6a6040' }, neck: 'standCollar', legs: { kind: 'trousers', c: '#6a6040' }, shoes: 'black', hat: { kind: 'fieldCap', c: '#6a6040' }, extras: ['pockets4', 'buttons5'] });
      const kimono = y < 1872 || (y < 1920 && keeps(tier === 'working' ? 0.85 : 0.45)) || (y < 1946 && keeps(tier === 'working' ? 0.5 : 0.15)) || (y < 1965 && old && keeps(0.15));
      if (kimono) return Object.assign(p, { id: tier === 'upper' || best ? 'kimonoHakama' : 'kimonoMan', name: tier === 'upper' || best ? 'a kimono, hakama and haori' : 'a kimono', top: robe(pick(key, 'kimm', ['#2a2a35', '#3a3a2a', '#4a3a2a', '#2a3a4a']), tier === 'upper' || best ? 104 : 152, { kimono: true }), sleeves: 'kimono', neck: 'kimonoV', legs: tier === 'upper' || best ? { kind: 'hakama', c: pick(key, 'hak', ['#4a4a50', '#5a4a3a', '#2a2a30']) } : { kind: 'hosiery', c: '#f6f6f2' }, shoes: 'geta', extras: [`obi:${'#1c1c22'}`, tier === 'upper' || best ? 'haori' : ''] });
    }
    return null;
  }
  if (cc === 'KR' || (cc === 'KP' && y < 1948)) {
    const h = y < 1920 ? 0.95 : y < 1950 ? 0.75 : y < 1965 ? (female ? 0.4 : 0.1) : 0;
    if (age >= 3 && keeps(h)) {
      if (female) return Object.assign(p, { id: 'hanbok', name: 'a hanbok: a short jeogori and a high-waisted chima', top: { c: pick(key, 'jeo', ['#f6f4ee', '#e3c0d0', '#f4e0a0', '#c8e0d0']), fit: 62, jeogori: true }, sleeves: 'long', neck: 'hanbok', skirt: { wy: 60, hy: 154, wt: 17, wh: 30, shape: 'bell', c: pick(key, 'chi', ['#a01c1c', '#1f3a7a', '#2a5a4a', '#5a2a6a', '#e89ab0']) }, legs: { kind: 'hosiery', c: '#f6f6f2' }, shoes: 'black', extras: ['goreum:#a01c1c'] });
      return Object.assign(p, { id: 'hanbokMan', name: y < 1900 && age >= 18 ? 'a hanbok, a durumagi coat and a gat' : 'a hanbok', top: { c: '#f6f4ee', long: y < 1930 && age >= 18 ? 138 : 104 }, neck: 'hanbok', legs: { kind: 'gathered', c: '#f2eee4' }, shoes: 'black', hat: y < 1910 && age >= 18 ? { kind: 'gat', c: '#151515' } : null, extras: ['goreum:#f2eee4'] });
    }
    return null;
  }
  if (cc === 'KP' && y >= 1948) {
    if (!female && age >= 16) return Object.assign(p, { id: 'kimSuit', name: 'a high-collared jacket, the leader\'s style', top: { c: pick(key, 'kp', ['#4a4f5a', '#5a5048', '#3a4a3a']) }, neck: 'maoCollar', legs: { kind: 'trousers', c: '#3a3a3a' }, shoes: 'black', extras: ['pockets4', 'buttons5', 'pin:#c0392b'] });
    if (female && age >= 16) return Object.assign(p, { id: 'choson', name: 'a choson-ot', top: { c: '#f6f4ee', fit: 62, jeogori: true }, neck: 'hanbok', skirt: { wy: 60, hy: 146, wt: 17, wh: 26, shape: 'bell', c: pick(key, 'kpc', ['#1f3a7a', '#3a3a3a', '#5a2a3a']) }, legs: { kind: 'hosiery' }, shoes: 'black', extras: ['goreum:#1f3a7a', 'pin:#c0392b'] });
    return null;
  }
  if (cc === 'VN') {
    if (tier === 'working' && age >= 8 && keeps(y < 1990 ? 0.85 : 0.4)) return Object.assign(p, { id: 'aoBaBa', name: 'an áo bà ba and a nón lá', top: { c: female ? pick(key, 'bb', ['#f2eee4', '#3a3a4a', '#6a4a6a']) : '#1c1c22', long: 108 }, neck: 'scoop', legs: { kind: 'wide', c: '#151515' }, shoes: roll(key, 'bare') < 0.5 ? 'bare' : 'sandals', hat: age >= 14 ? { kind: 'conical', c: '#e0c98a' } : null });
    if (female && age >= 14 && (y < 1976 || keeps(0.2))) return Object.assign(p, { id: 'aoDai', name: 'an áo dài', top: { c: pick(key, 'ad', ['#f6f6f2', '#e89ab0', '#a8c8e8', '#a01c1c', '#e3b23c']), long: 146, fitted: true, slits: true }, neck: 'mandarin', legs: { kind: 'wide', c: '#f6f6f2' }, shoes: 'sandals', hat: roll(key, 'nonla') < 0.3 ? { kind: 'conical', c: '#e0c98a' } : null });
    if (!female && age >= 14 && y < 1946 && tier !== 'working') return Object.assign(p, { id: 'aoDaiMan', name: 'an áo dài and a khăn đóng', top: robe('#1c1c22', 140), neck: 'mandarin', legs: { kind: 'trousers', c: '#f6f6f2' }, shoes: 'black', hat: { kind: 'khanDong', c: '#151515' } });
    return null;
  }
  if (cc === 'TH' && y < 1941 && age >= 6) {
    return Object.assign(p, { id: 'chongKraben', name: female ? 'a chong kraben and a sabai' : 'a chong kraben and a raj-pattern jacket', top: female ? { c: pick(key, 'sab', ['#e3b23c', '#a01c1c', '#6a2a6a']), fit: 86 } : { c: '#f6f4ee' }, neck: female ? 'sabai' : 'standCollar', legs: { kind: 'knickers', c: pick(key, 'ck', ['#6a2a5a', '#1f3a7a', '#a05a1a']) }, shoes: tier === 'working' ? 'bare' : 'black', extras: female ? ['sabai'] : ['buttons5'] });
  }
  if (['ID', 'MY', 'BN'].includes(cc)) {
    if (female && age >= 10 && keeps(y < 1970 ? 0.9 : 0.55)) return Object.assign(p, { id: cc === 'MY' && y >= 1960 ? 'bajuKurung' : 'kebaya', name: cc === 'MY' && y >= 1960 ? 'a baju kurung' : 'a kebaya and a batik sarong', top: { c: pick(key, 'keb', ['#f6f4ee', '#e3c0d0', '#a8d0c0', '#e3b23c']), long: 104, fitted: true }, neck: 'vNeck', skirt: { wy: 98, hy: 152, wt: 18, wh: 20, shape: 'straight', c: pick(key, 'bat', ['#5a3a1a', '#1f3a5a', '#6a2a2a']), batik: true }, legs: { kind: 'bare' }, shoes: 'sandals', veil: cc !== 'ID' && y >= 1980 && roll(key, 'tudung') < 0.7 ? pick(key, 'tud', ['#f2eee4', '#3a4a6a', '#a05a6a']) : null, extras: ['brooch'] });
    if (!female && age >= 10 && keeps(y < 1950 ? 0.7 : 0.3)) return Object.assign(p, { id: 'bajuMelayu', name: 'a baju and sarong, and a songkok', top: { c: pick(key, 'bm', ['#f6f4ee', '#1f3a5a', '#5a2a4a', '#e3b23c']), long: 112 }, neck: 'standCollar', legs: { kind: 'trousers', c: pick(key, 'bm', ['#f6f4ee', '#1f3a5a', '#5a2a4a', '#e3b23c']) }, shoes: 'sandals', hat: age >= 14 ? { kind: 'songkok', c: '#151515' } : null, extras: ['sampin:#5a3a1a'] });
    return null;
  }
  if (cc === 'PH') {
    if (!female && age >= 14 && (y < 1946 ? keeps(0.6) : best || keeps(0.15))) return Object.assign(p, { id: 'barong', name: 'a barong tagalog', top: { c: '#f2ecd8', long: 112, sheer: true }, neck: 'collarBarong', legs: { kind: 'trousers', c: '#151515' }, shoes: 'black', extras: ['embroideryV'] });
    if (female && age >= 14) {
      if (y < 1900 || (y < 1946 && keeps(0.4))) return Object.assign(p, { id: y < 1900 ? 'baroTSaya' : 'terno', name: y < 1900 ? 'a baro\'t saya and a pañuelo' : 'a terno with butterfly sleeves', top: { c: '#f6f0dc', fit: 84 }, sleeves: y < 1900 ? 'wide' : 'butterfly', neck: y < 1900 ? 'panuelo' : 'scoop', skirt: { wy: 84, hy: 154, wt: 13, wh: 26, shape: 'a', c: pick(key, 'ter', ['#a01c1c', '#1f3a7a', '#5a2a6a', '#e3c0d0']) }, legs: { kind: 'hosiery' }, shoes: 'black' });
    }
    return null;
  }
  if (cc === 'NG') {
    if (female && age >= 12 && keeps(0.85)) return Object.assign(p, { id: 'iroBuba', name: 'an iro and buba, and a gele', top: { c: bright, long: 100 }, sleeves: 'wide', neck: 'scoop', skirt: { wy: 96, hy: 152, wt: 19, wh: 21, shape: 'straight', c: bright, wax: bright2 }, legs: { kind: 'bare' }, shoes: 'sandals', hat: { kind: 'gele', c: bright2, c2: bright }, extras: [`wax:${bright2}`] });
    if (!female && age >= 12 && keeps(y < 1960 ? 0.75 : 0.5)) return Object.assign(p, tier === 'upper' || best ? { id: 'agbada', name: 'an agbada over a buba and sokoto, and a fila', top: { c: pick(key, 'agb', ['#f2eee4', '#1f3a7a', '#5a2a5a', '#2a5a3a', '#e3b23c']), agbada: 134 }, neck: 'embroidered', legs: { kind: 'trousers', c: pick(key, 'agb', ['#f2eee4', '#1f3a7a', '#5a2a5a', '#2a5a3a', '#e3b23c']) }, shoes: 'black', hat: { kind: 'fila', c: pick(key, 'fila', ['#a01c1c', '#1f3a7a', '#e3b23c']) }, extras: ['embroidery:#e3b23c'] } : { id: 'bubaSokoto', name: 'a buba and sokoto, and a fila cap', top: { c: bright, long: 118 }, neck: 'embroidered', legs: { kind: 'trousers', c: bright }, shoes: 'sandals', hat: { kind: 'fila', c: bright2 } });
    return null;
  }
  if (cc === 'GH') {
    if (female && age >= 12 && keeps(0.85)) return Object.assign(p, { id: 'kabaSlit', name: 'a kaba and slit in wax print', top: { c: bright, fit: 92 }, sleeves: 'puffShort', neck: 'scoop', skirt: { wy: 92, hy: 152, wt: 15, wh: 18, shape: 'straight', c: bright, wax: bright2 }, legs: { kind: 'bare' }, shoes: 'sandals', extras: [`wax:${bright2}`] });
    if (!female && age >= 14 && (tier === 'upper' || best || keeps(y < 1950 ? 0.5 : 0.2))) return Object.assign(p, tier === 'upper' || best ? { id: 'kente', name: 'a kente cloth, worn as a toga' } : { id: 'clothToga', name: 'a cloth worn as a toga' }, { top: { c: tier === 'upper' || best ? '#e3b23c' : bright, long: 150, toga: true, kente: tier === 'upper' || best }, neck: 'none', legs: { kind: 'bare' }, shoes: 'sandals' });
    return null;
  }
  if (SAHEL.includes(cc) && age >= 12 && keeps(0.8)) {
    return Object.assign(p, { id: 'grandBoubou', name: 'a grand boubou', top: { c: pick(key, 'bou', ['#f2eee4', '#1f5a9a', '#7a2a6a', '#e3b23c', '#2a6a4a']), agbada: 150 }, neck: 'embroidered', legs: { kind: 'trousers', c: '#e8e0cc' }, shoes: 'babouche', hat: female ? { kind: 'gele', c: pick(key, 'boug', C.bright), c2: bright } : { kind: 'kufi', c: '#f2eee4' }, extras: ['embroidery:#e3b23c'] });
  }
  if (EAST_AFRICA.includes(cc) || OTHER_WEST_AFRICA.includes(cc)) {
    if (female && age >= 12 && keeps(0.6)) return Object.assign(p, { id: EAST_AFRICA.includes(cc) ? 'kanga' : 'pagne', name: EAST_AFRICA.includes(cc) ? 'a kanga, wrapped' : 'a pagne and a fitted top in wax print', top: { c: bright, fit: 92 }, sleeves: 'short', neck: 'scoop', skirt: { wy: 92, hy: 152, wt: 15, wh: 19, shape: 'straight', c: bright, wax: bright2 }, legs: { kind: 'bare' }, shoes: 'sandals', hat: EAST_AFRICA.includes(cc) ? { kind: 'headscarf', c: bright2 } : { kind: 'gele', c: bright2, c2: bright }, extras: [`wax:${bright2}`] });
    if (!female && age >= 14 && ['KE', 'TZ', 'UG'].includes(cc) && keeps(0.2)) return Object.assign(p, { id: 'kanzu', name: 'a kanzu and a kofia', top: robe('#f6f6f2', 152), neck: 'thobe', legs: { kind: 'trousers', c: '#f2f2ee' }, shoes: 'sandals', jacket: roll(key, 'kzj') < 0.5 ? { c: '#2a2f3a', kind: 'openJacket' } : null, hat: { kind: 'kufi', c: '#f2eee4' } });
    return null;
  }
  if (cc === 'ET' && age >= 12 && keeps(y < 1970 ? 0.85 : 0.5)) {
    return Object.assign(p, { id: 'habesha', name: female ? 'a habesha kemis and a netela' : 'a shamma over jodhpurs', top: robe('#f6f6f2', female ? 154 : 112), neck: 'embroidered', legs: { kind: female ? 'hosiery' : 'narrow', c: '#f6f6f2' }, shoes: tier === 'working' ? 'bare' : 'sandals', extras: ['netela:#a01c1c'] });
  }
  if (cc === 'MX' && tier === 'working' && age >= 10) {
    if (female && keeps(y < 1950 ? 0.8 : 0.35)) return Object.assign(p, { id: 'rebozo', name: 'an embroidered blouse, a long skirt and a rebozo', top: { c: '#f6f4ee', fit: 88 }, sleeves: 'short', neck: 'embroidered', skirt: { wy: 88, hy: 150, wt: 15, wh: 24, shape: 'a', c: pick(key, 'mxs', ['#a01c1c', '#1f3a7a', '#2a5a3a', '#3a2a2a']) }, legs: { kind: 'bare' }, shoes: 'sandals', extras: [`shawl:${pick(key, 'reb', ['#3a4a6a', '#6a2a3a', '#4a3a2a'])}`, 'embroidery:#c0392b'] });
    if (!female && keeps(y < 1940 ? 0.75 : 0.25)) return Object.assign(p, { id: 'calzon', name: 'white cotton calzones, a sarape and a sombrero', top: { c: '#f2eee0' }, neck: 'collarless', legs: { kind: 'trousers', c: '#f2eee0' }, shoes: 'sandals', hat: age >= 14 ? { kind: 'sombrero', c: '#d8c080' } : null, extras: ['sarape'] });
  }
  if (cc === 'GT' && female && age >= 8 && keeps(0.6)) {
    return Object.assign(p, { id: 'huipil', name: 'a huipil and a corte', top: { c: '#f6f4ee', long: 100, huipil: true }, sleeves: 'short', neck: 'embroidered', skirt: { wy: 98, hy: 150, wt: 18, wh: 20, shape: 'straight', c: '#1f3a7a', wax: '#a01c1c' }, legs: { kind: 'bare' }, shoes: 'bare', extras: ['embroidery:#a01c1c', 'sash:#a01c1c'] });
  }
  if (ANDES.includes(cc) && tier === 'working' && age >= 8) {
    // The pollera and, from the 1920s, the bowler hat of the cholas of La Paz and the Altiplano.
    if (female && keeps(0.75)) return Object.assign(p, { id: 'pollera', name: y >= 1920 ? 'a pollera, a manta and a bowler hat' : 'a pollera and a manta', top: { c: pick(key, 'pb', ['#e3b23c', '#a01c1c', '#1f6f8b', '#2a5a3a']), fit: 86 }, neck: 'scoop', skirt: { wy: 86, hy: 134, wt: 16, wh: 32, shape: 'full', c: pick(key, 'pol', ['#a01c1c', '#1f3a7a', '#6a2a6a', '#2a5a3a', '#e67e22']), tiers: true }, legs: { kind: 'hosiery' }, shoes: 'black', hat: age >= 14 ? (y >= 1920 && cc !== 'EC' ? { kind: 'cholaBowler', c: '#2a2420' } : { kind: 'montera', c: '#1c1c22' }) : null, extras: [`shawl:${pick(key, 'man', ['#6a2a5a', '#3a4a6a', '#5a3a2a'])}`] });
    if (!female && keeps(y < 1970 ? 0.6 : 0.3)) return Object.assign(p, { id: 'poncho', name: 'a poncho and a chullo', top: { c: C.shirt }, neck: 'none', legs: { kind: 'trousers', c: '#2a2a2a' }, shoes: 'sandals', hat: { kind: 'chullo', c: '#a01c1c', c2: '#f2eee4' }, extras: [`poncho:${pick(key, 'pon', ['#a01c1c', '#6a3a2a', '#1f3a5a'])}`] });
  }
  if (PACIFIC.includes(cc) && age >= 8 && keeps(0.7)) {
    return Object.assign(p, { id: 'lavalava', name: cc === 'FJ' ? 'a sulu and a shirt' : 'a lavalava and a shirt', top: { c: female ? bright : '#f6f4ee' }, sleeves: 'short', neck: female ? 'scoop' : 'collar', skirt: { wy: 102, hy: female ? 152 : 134, wt: 19, wh: 21, shape: 'straight', c: female ? bright : pick(key, 'lv', ['#1f3a5a', '#3a3a3a', '#a01c1c']), wax: female ? bright2 : null }, legs: { kind: 'bare' }, shoes: 'sandals' });
  }
  return null;
}

/** Children's clothes, when they differ from their elders'. */
function childPlan(p, { y, cc, female, age, tier, key }) {
  const poor = tier === 'rags' || tier === 'working';
  const pal = decadePalette(y);
  const col = pick(key, 'kid', pal);
  if (age < 2) {
    // Long white gowns for infants of both sexes, far longer than the baby, until the 1900s; then a short gown or romper, a babygrow from the 1950s.
    if (!WESTERN.includes(cc) && !SOVIET.includes(cc) && !EAST_BLOC.includes(cc) && y < 1950) return Object.assign(p, { id: 'babyWrap', name: 'wrapped in a cloth', top: { c: pick(key, 'wrap', C.bright), fit: 60 }, neck: 'scoop', sleeves: 'long', skirt: { wy: 60, hy: 150, wt: 18, wh: 20, shape: 'a', c: pick(key, 'wrap', C.bright) }, legs: { kind: 'bare' }, shoes: 'bare' });
    if (y < 1905) return Object.assign(p, { id: 'infantGown', name: 'a long white christening-style gown', top: { c: '#f8f6f0', fit: 60 }, neck: 'scoop', sleeves: 'long', skirt: { wy: 60, hy: 158, wt: 18, wh: 24, shape: 'a', c: '#f8f6f0', lace: true }, legs: { kind: 'none' }, shoes: 'none', hat: { kind: 'babyBonnet', c: '#f8f6f0' } });
    if (y < 1955) return Object.assign(p, { id: 'romper', name: 'a smocked romper', top: { c: female ? '#f4d4dc' : '#cfe0f0', long: 112 }, neck: 'scoop', legs: { kind: 'bare' }, shoes: 'none', extras: ['smocking'] });
    return Object.assign(p, { id: 'babygrow', name: 'a babygrow', top: { c: pick(key, 'bg', ['#f4d4dc', '#cfe0f0', '#f4ecc0', '#d8ecd8', '#f6f6f2']) }, sleeves: 'long', neck: 'crew', legs: { kind: 'leggings', c: pick(key, 'bg', ['#f4d4dc', '#cfe0f0', '#f4ecc0', '#d8ecd8', '#f6f6f2']) }, shoes: 'none', extras: ['poppers'] });
  }
  if (age < 13 && !WESTERN.includes(cc) && !SOVIET.includes(cc) && !EAST_BLOC.includes(cc) && y < 1950) {
    // Outside the West before the 1950s: a child's shirt and shorts, or a long skirt and blouse, in the local cloth.
    // (Approximation: one simple look for many countries' children's dress.)
    const cloth = pick(key, 'kidloc', C.bright);
    return Object.assign(p, female
      ? { id: 'localGirl', name: 'a long skirt and a blouse', top: { c: '#f2eee4', fit: 90 }, sleeves: 'short', neck: 'scoop', skirt: { wy: 90, hy: 146, wt: 15, wh: 21, shape: 'a', c: cloth }, legs: { kind: 'bare' }, shoes: poor ? 'bare' : 'sandals' }
      : { id: 'localBoy', name: 'a shirt and shorts', top: { c: pick(key, 'kidsh', ['#f2eee4', '#c8d0d8', cloth]) }, sleeves: 'short', neck: 'collarless', legs: { kind: 'shorts', c: pick(key, 'kidst', ['#5a5048', '#3a4a6a', '#6a6a60']) }, shoes: poor ? 'bare' : 'sandals' });
  }
  if (age < 13) {
    const bare = poor && y < 1900 && roll(key, `bare${Math.floor(y / 5)}`) < 0.5 ? 'bare' : 'boots';
    if (!female) {
      // Little boys in dresses until breeching (at four to seven), to the 1900s.
      if (age < 5 && y < 1910) return Object.assign(p, { id: 'unbreeched', name: 'a frock, as little boys wore before breeching', top: { c: col, fit: 86 }, neck: 'collarWhite', skirt: { wy: 86, hy: 128, wt: 17, wh: 22, shape: 'a', c: col }, legs: { kind: 'hosiery', c: y < 1860 ? '#f2eee4' : '#2a2a2a' }, shoes: bare });
      if (!poor && y >= 1870 && y < 1930 && roll(key, 'sailor') < 0.5) return Object.assign(p, { id: 'sailorSuit', name: 'a sailor suit', top: { c: roll(key, 'sw') < 0.4 ? '#f6f6f2' : '#1f2a4a' }, neck: 'sailor', legs: { kind: age < 9 ? 'shorts' : 'knickers', c: '#1f2a4a' }, shoes: 'black', hat: roll(key, 'sh') < 0.5 ? { kind: 'sailorHat', c: '#f6f6f2' } : null });
      if (y < 1870) return Object.assign(p, { id: poor ? 'urchin' : 'skeletonSuit', name: poor ? 'a cut-down jacket and trousers' : 'a skeleton suit: a short jacket buttoned to high trousers', top: { c: poor ? pick(key, 'ur', C.work) : pick(key, 'sk', ['#1f2a4a', '#3a2a2a', '#2a3a2a']) }, neck: 'collarWhite', legs: { kind: 'trousers', c: poor ? '#5a5048' : '#d8d0c0' }, shoes: bare, hat: poor ? { kind: 'flatCap', c: '#3a3a3a' } : null, extras: ['buttons2'] });
      if (y < 1960) return Object.assign(p, { id: y < 1930 ? 'knickerbockers' : 'shortTrousers', name: y < 1930 ? 'knickerbockers and long socks' : 'short trousers and a jersey', top: { c: y < 1930 ? pick(key, 'kb', C.work) : pick(key, 'js', ['#1f2a4a', '#5a2a2a', '#3a4a3a', '#6a6a70']) }, neck: y < 1930 ? 'collarWhite' : 'collar', legs: { kind: y < 1930 ? 'knickers' : 'shorts', c: '#4a4a50', socks: '#5a5a60' }, shoes: bare, hat: y < 1940 && poor ? { kind: 'flatCap', c: '#3a3a3a' } : null });
      return westMan(p, y, { age, tier, occasion: 'everyday', key, young: true, cc });
    }
    // Girls: pantalettes under the skirt to the 1860s; a pinafore over the dress to the 1910s; shorter hems after.
    if (y < 1865) return Object.assign(p, { id: 'pantalettes', name: 'a dress to mid-calf over pantalettes', top: { c: col, fit: 86 }, neck: 'scoop', skirt: { wy: 86, hy: 134, wt: 14, wh: 26, shape: 'bell', c: col }, legs: { kind: 'pantalettes', c: '#f6f4ee' }, shoes: bare, extras: poor ? ['apron:#efe9dc'] : [] });
    if (y < 1915) return Object.assign(p, { id: 'pinafore', name: 'a dress and a white pinafore', top: { c: col, fit: 92 }, neck: 'collarWhite', skirt: { wy: 92, hy: 128, wt: 16, wh: 24, shape: 'a', c: col }, legs: { kind: 'hosiery', c: '#2a2a2a' }, shoes: bare, extras: ['pinafore'] });
    if (!poor && y >= 1880 && y < 1930 && roll(key, 'sailor') < 0.3) return Object.assign(p, { id: 'sailorDress', name: 'a sailor dress', top: { c: '#f6f6f2', fit: 96 }, neck: 'sailor', skirt: { wy: 96, hy: 124, wt: 18, wh: 24, shape: 'a', c: '#1f2a4a', pleats: true }, legs: { kind: 'hosiery', c: '#2a2a2a' }, shoes: 'black' });
    if (y < 1965) return Object.assign(p, { id: 'girlsDress', name: y < 1940 ? 'a short frock and ankle socks' : 'a frock and a cardigan', top: { c: col, fit: 86 }, sleeves: 'puffShort', neck: 'collarWhite', skirt: { wy: 86, hy: 118, wt: 15, wh: 24, shape: 'full', c: col, print: roll(key, 'kpr') < 0.5 }, legs: { kind: 'bare', socks: '#f6f6f2' }, shoes: 'black', extras: y >= 1940 && roll(key, 'card') < 0.4 ? [`cardigan:${pick(key, 'cc', ['#e8dcc0', '#c0392b', '#2e86c1'])}`] : [] });
    if (y < 1990 && roll(key, 'kdress') < 0.5) return Object.assign(p, { id: 'girlsDress', name: 'a short dress', top: { c: col, fit: 96, straight: true }, sleeves: 'short', neck: 'collarWhite', skirt: { wy: 96, hy: 114, wt: 18, wh: 22, shape: 'a', c: col }, legs: { kind: 'bare', socks: '#f6f6f2' }, shoes: 'black' });
    return Object.assign(p, y >= 1990 ? { id: 'leggingsKid', name: 'leggings and a T-shirt', top: { c: col }, sleeves: 'short', neck: 'crew', legs: { kind: 'leggings', c: pick(key, 'kl', ['#d35480', '#2d3436', '#5a4fcf']) }, shoes: 'trainers' } : { id: 'jeansKid', name: 'jeans and a jumper', top: { c: col }, neck: 'crew', legs: { kind: 'jeans', c: C.denim }, shoes: 'trainers' });
  }
  return null;
}

/** The school uniform. */
function schoolPlan(p, kind, { y, female, age, key }) {
  const blazer = pick(key, 'blz', ['#1f2a4a', '#5a1a2a', '#1f3a2a', '#1c1c22']);
  const small = age < 13;
  switch (kind) {
    case 'gakuran': return Object.assign(p, { id: 'gakuran', name: 'a black high-collared gakuran with brass buttons', top: { c: '#151519' }, neck: 'standCollar', legs: { kind: 'trousers', c: '#151519' }, shoes: 'black', hat: { kind: 'gakuranCap', c: '#151519' }, extras: ['brass5'] });
    case 'sailorFuku': return Object.assign(p, { id: 'sailorFuku', name: 'a navy sailor-suit uniform', top: { c: '#1a2238', fit: 100 }, neck: 'sailorScarf', skirt: { wy: 100, hy: 126, wt: 18, wh: 24, shape: 'a', c: '#1a2238', pleats: true }, legs: { kind: 'hosiery', c: y >= 1990 ? '#f6f6f2' : '#1a1a1a' }, shoes: 'black' });
    case 'blazer': return Object.assign(p, { id: 'schoolBlazer', name: 'a blazer with the school badge, a cap and a tie', top: { c: blazer }, neck: 'lapelsTie', tie: pick(key, 'stie', ['#a01c1c:stripe', '#e3b23c:stripe', '#1f3a7a:stripe']), shirt: y >= 1960 ? '#f6f6f2' : '#e8ecf0', legs: { kind: small && y < 1975 ? 'shorts' : 'trousers', c: '#6a6a70', socks: '#6a6a70' }, shoes: 'black', hat: small && y < 1970 ? { kind: 'schoolCap', c: blazer } : null, extras: ['crest'] });
    case 'gymslip': return Object.assign(p, { id: 'gymslip', name: 'a gymslip, a blouse and the school tie', top: { c: '#f6f6f2', fit: 88 }, neck: 'collarTie', tie: '#a01c1c:stripe', skirt: { wy: 52, hy: 124, wt: 18, wh: 24, shape: 'a', c: '#1f2a4a', pleats: true, pinafore: true }, legs: { kind: 'hosiery', c: '#2a2a2a' }, shoes: 'black', hat: y < 1970 ? { kind: 'beretSchool', c: '#1f2a4a' } : null, extras: ['girdle'] });
    case 'pleatedBlazer': return Object.assign(p, { id: 'pleatedSkirt', name: 'a pleated skirt, a blazer and the school tie', top: { c: blazer }, neck: 'lapelsTie', tie: '#a01c1c:stripe', skirt: { wy: 104, hy: 126, wt: 18, wh: 21, shape: 'a', c: '#4a4a50', pleats: true }, legs: { kind: 'hosiery', c: '#f6f6f2' }, shoes: 'black', extras: ['crest'] });
    case 'smockBlouse': return Object.assign(p, { id: 'blouseEcole', name: 'a grey school smock (the blouse) over your clothes', top: { c: female ? '#2a3a5a' : '#5a5c60', long: 124 }, neck: 'collarWhite', legs: { kind: female ? 'hosiery' : 'shorts', c: '#3a3a3a' }, shoes: 'black', extras: ['buttons5'] });
    case 'pinafore': return Object.assign(p, { id: 'schoolPinafore', name: 'a pinafore in the school colour', top: { c: '#f6f6f2', fit: 92 }, sleeves: 'short', neck: 'collar', skirt: { wy: 52, hy: 122, wt: 18, wh: 23, shape: 'a', c: pick(key, 'sp', ['#1f5a9a', '#2a6a3a', '#6a2a5a']), pinafore: true }, legs: { kind: 'bare', socks: '#f6f6f2' }, shoes: 'black' });
    case 'khakiShorts': return Object.assign(p, { id: 'khakiShorts', name: 'khaki shorts and a white shirt', top: { c: '#f6f6f2' }, sleeves: 'short', neck: 'collar', legs: { kind: 'shorts', c: '#b8a070', socks: '#f6f6f2' }, shoes: 'black' });
    case 'krGirl': return Object.assign(p, { id: 'krSchoolGirl', name: 'a dark uniform with a white collar and your name tag', top: { c: '#1a1f2a' }, neck: 'collarWhite', skirt: { wy: 104, hy: 126, wt: 18, wh: 21, shape: 'a', c: '#1a1f2a', pleats: true }, legs: { kind: 'hosiery', c: '#f6f6f2' }, shoes: 'black', extras: ['nameTag'] });
    case 'pioneer': return Object.assign(p, { id: 'pioneer', name: 'a white shirt and the Pioneers\' blue neckerchief', top: { c: '#f6f6f2' }, sleeves: 'short', neck: 'pioneerScarf', legs: female ? { kind: 'bare' } : { kind: 'shorts', c: '#1f2a4a' }, skirt: female ? { wy: 104, hy: 122, wt: 18, wh: 21, shape: 'a', c: '#1f2a4a', pleats: true } : null, shoes: 'black' });
    case 'sovietApron': return Object.assign(p, { id: 'sovietApron', name: 'a brown school dress and a black apron', top: { c: '#5a3a26', fit: 90 }, neck: 'collarWhite', skirt: { wy: 90, hy: 124, wt: 15, wh: 22, shape: 'a', c: '#5a3a26' }, legs: { kind: 'hosiery', c: '#3a3028' }, shoes: 'black', extras: ['apronBib:#151515', 'pioneerTie'] });
    case 'sovietBoy': return Object.assign(p, { id: 'sovietBoy', name: y < 1962 ? 'a grey belted school tunic' : 'the blue school suit', top: { c: y < 1962 ? '#5a5c60' : '#2a3a6a' }, neck: y < 1962 ? 'standCollar' : 'lapelsOpen', legs: { kind: 'trousers', c: y < 1962 ? '#5a5c60' : '#2a3a6a' }, shoes: 'black', extras: [y < 1962 ? 'belt:#2a1e14' : '', age >= 9 && age < 15 ? 'pioneerTie' : ''] });
    case 'plaidJumper': return Object.assign(p, { id: 'plaidJumper', name: 'a plaid jumper, the parochial-school uniform', top: { c: '#f6f6f2', fit: 90 }, neck: 'peterPan', skirt: { wy: 56, hy: 124, wt: 18, wh: 22, shape: 'a', c: '#2a3a6a', check: '#a01c1c', pinafore: true, pleats: true }, legs: { kind: 'bare', socks: '#f6f6f2' }, shoes: 'black' });
    case 'parochial': return Object.assign(p, { id: 'parochial', name: 'grey slacks, a white shirt and a tie', top: { c: '#f6f6f2' }, neck: 'collarTie', tie: '#2a3a6a', legs: { kind: 'trousers', c: '#6a6a70' }, shoes: 'black' });
    case 'polo': return Object.assign(p, { id: 'poloKhakis', name: 'khakis and a polo shirt', top: { c: pick(key, 'polo', ['#1f3a7a', '#f6f6f2', '#2a6a3a']) }, sleeves: 'short', neck: 'polo', legs: { kind: 'trousers', c: '#b8a880' }, shoes: 'trainers' });
    default: return p;
  }
}

/** Prison clothes: the convict's stripes, the broad arrow, the grey, the orange jumpsuit. (Approximation: by era, the common case.) */
function prisonPlan(p, { y, cc, female }) {
  if (['US', 'CA'].includes(cc) && y >= 1980) return Object.assign(p, { id: 'jumpsuit', name: 'an orange jumpsuit', top: { c: '#e8681c' }, neck: 'vNeck', legs: { kind: 'trousers', c: '#e8681c' }, shoes: 'sandals' });
  if (cc === 'US' && y < 1920) return Object.assign(p, { id: 'convictStripes', name: 'convict stripes', top: { c: '#f2eee4', stripes: '#1a1a1a' }, neck: 'collarless', legs: { kind: 'trousers', c: '#f2eee4', stripes: '#1a1a1a' }, shoes: 'boots', hat: female ? null : { kind: 'prisonCap', c: '#f2eee4', c2: '#1a1a1a' } });
  if (['GB', 'IE', 'AU', 'NZ', 'IN'].includes(cc) && y < 1923) return Object.assign(p, { id: 'broadArrow', name: 'prison grey stamped with the broad arrow', top: { c: '#8a8070' }, neck: 'collarless', legs: female ? { kind: 'hosiery' } : { kind: 'breeches', c: '#8a8070' }, skirt: female ? { wy: 88, hy: 146, wt: 15, wh: 22, shape: 'a', c: '#8a8070' } : null, shoes: 'boots', hat: female ? { kind: 'mobCap', c: '#f2eee4' } : { kind: 'prisonCap', c: '#8a8070' }, extras: ['arrows'] });
  if (SOVIET.includes(cc) && y >= 1930 && y < 1992) return Object.assign(p, { id: 'zek', name: 'a padded telogreika and a number', top: { c: '#3a3c3a', quilt: true }, neck: 'collar', legs: { kind: 'trousers', c: '#3a3c3a' }, shoes: 'tallBoots', hat: { kind: 'ushanka', c: '#4a4438' }, extras: ['number'] });
  return Object.assign(p, { id: 'prisonGrey', name: 'prison clothes', top: { c: y >= 1990 ? '#5a7a9a' : '#7a7a74' }, neck: 'collar', legs: { kind: 'trousers', c: y >= 1990 ? '#4a6a8a' : '#6a6a64' }, shoes: 'black' });
}

/** The plan for this person, here and now. */
export function dressPlan({ y = 2000, cc = 'US', female = false, age = 30, tier = 'middle', occasion = 'everyday', key = 'x', trad = null, school = null } = {}) {
  const p = base();
  const rags = tier === 'rags';
  const t = rags ? 'working' : tier;
  // Older people dress as they always have: the clothes of their thirties, a decade or two behind.
  const fy = age >= 55 ? y - Math.min(20, Math.round((age - 45) * 0.6)) : y;
  const young = age >= 13 && age < 26;
  const opts = { y, cc, female, age, tier: t, occasion, key, trad, young };
  let plan = null;
  if (occasion === 'prison' && age >= 14) plan = prisonPlan(p, { y, cc, female });
  else if (occasion === 'school' && school && age >= 5 && age < 18) plan = schoolPlan(p, school, { y, female, age, key });
  if (!plan && age < 13) plan = (age >= 4 ? nationalPlan(p, opts) : null) ?? childPlan(base(), opts);
  if (!plan) plan = nationalPlan(p, opts);
  if (!plan && ((SOVIET.includes(cc) && y >= 1917 && y < 1992) || (EAST_BLOC.includes(cc) && y >= 1946 && y < 1990) || (cc === 'CU' && y >= 1962 && y < 1992))) plan = sovietDress(p, y, { ...opts, female });
  // Outside the West before the 1950s, the working people not in their country's own dress wore plain
  // shirts and trousers, or a blouse and long skirt, not a London labourer's fustian.
  if (!plan && !WESTERN.includes(cc) && y < 1950 && t === 'working') {
    plan = Object.assign(p, female
      ? { id: 'blouseSkirt', name: 'a blouse and a long skirt', top: { c: pick(key, 'bls', ['#f2eee4', '#c8d0d8', '#d8c8b0']), fit: 88 }, sleeves: 'elbow', neck: 'scoopHigh', skirt: { wy: 88, hy: 148, wt: 15, wh: 22, shape: 'a', c: pick(key, 'blk', ['#3a3a4a', '#5a3a2a', '#2a3a5a']) }, legs: { kind: 'bare' }, shoes: roll(key, 'bf') < 0.4 ? 'bare' : 'sandals' }
      : { id: 'shirtTrousers', name: 'a plain shirt and trousers', top: { c: pick(key, 'sht', ['#f2eee4', '#c8d0d8', '#d8c8b0']) }, neck: 'collarless', legs: { kind: 'trousers', c: pick(key, 'shtr', ['#5a5048', '#3a3a3a', '#6a6a60']) }, shoes: roll(key, 'bf') < 0.4 ? 'bare' : 'sandals', extras: ['sleevesRolled'] });
  }
  if (!plan) plan = (female ? westWoman : westMan)(p, fy, { ...opts, tier: t });
  plan = { ...base(), ...plan, extras: (plan.extras ?? []).filter(Boolean) };
  // The old: a cardigan, a stick from seventy-five.
  if (age >= 62 && !plan.top.robe && !plan.jacket && y >= 1920 && roll(key, 'cardi') < 0.35 && !plan.extras.some((e) => e.startsWith('cardigan'))) plan.extras.push(`cardigan:${pick(key, 'cardc', ['#8a7a5a', '#5a5048', '#7a3a3a', '#4a5a6a'])}`);
  if (age >= 75) plan.extras.push('cane');
  // Sunday best: a tie, gloves and a hat before the 1960s.
  if (occasion === 'best' && y < 1965 && !plan.hat && age >= 16 && !plan.veil) plan.hat = female ? { kind: 'smallHat', c: '#2a2a2a' } : { kind: 'trilby', c: '#2a2a2a' };
  if (rags) {
    plan.rags = true;
    plan.name = `${plan.name}, patched and worn`;
    if (y < 1930 && (age < 16 || roll(key, 'barefoot') < 0.3) && !['none'].includes(plan.shoes)) plan.shoes = 'bare';
  }
  return plan;
}
