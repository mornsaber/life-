/**
 * How a person looks, beyond the five emoji skin tones (people/SkinTone.js, which the game's rules
 * read): the shade within the tone and its undertone, hair texture and colour, the frame and
 * height, and the person's own leanings (when the hair greys, whether it thins, how keen on a
 * beard). Chosen by ancestry and where you were born; a child takes after both parents.
 *
 *   appearanceOf(state)        your traits: state.character.appearance when set (an heir's,
 *                              inherited), otherwise derived, steady for the same life. Old saves
 *                              need nothing: the traits are derived from the life on load.
 *   npcAppearance(state, p)    someone else's: blood kin take after you, others their own place.
 *   inheritAppearance(a, b, key)  a child of two parents' traits.
 *   bodyOf(state)              the shape now: build (slim, average, stocky, heavy), height (short,
 *                              average, tall), a stoop in old age, a pregnancy showing. Follows the
 *                              BMI (health/Lifestyle.js) and fitness where the life tracks them.
 *   faithGroup(state)          the faith group (Muslim, Sikh, Jewish...) for headwear.
 *
 * state.character.appearance = { shade, undertone, texture, hair, frame, height, greyAt, baldAt, beard }
 */
import { Random } from '../../core/Random.js';
import { toneRegion } from './SkinTone.js';
import { ancestryOf, birthCountry, keyOf } from './Ancestry.js';
import { TRADITIONS } from '../community/Religions.js';

export const UNDERTONES = ['cool', 'neutral', 'warm', 'olive'];
export const TEXTURES = ['straight', 'wavy', 'curly', 'coily'];
/** Natural hair colours, darkest first. */
export const HAIR_COLOURS = { black: '#15110e', darkBrown: '#2e1f15', brown: '#4a3020', lightBrown: '#7a5634', blond: '#b98f4e', fair: '#d2b27a', red: '#8e3b1c', auburn: '#5e2a17' };
export const FRAMES = ['slim', 'average', 'stocky'];
export const HEIGHTS = ['short', 'average', 'tall'];

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const pickW = (rng, table) => rng.weighted(Object.keys(table), (k) => table[k]) ?? Object.keys(table)[0];

/**
 * The broad look of a people: where the hair texture, colour and undertone are drawn from.
 * (Approximation: broad population frequencies, not a rule; every trait can occur anywhere.)
 */
const LOOKS = {
  north: { under: { cool: 45, neutral: 35, warm: 15, olive: 5 }, texture: { straight: 45, wavy: 40, curly: 14, coily: 1 }, hair: { black: 4, darkBrown: 28, brown: 26, lightBrown: 16, blond: 14, fair: 5, red: 4, auburn: 3 } },
  south: { under: { olive: 40, warm: 30, neutral: 20, cool: 10 }, texture: { straight: 30, wavy: 45, curly: 24, coily: 1 }, hair: { black: 30, darkBrown: 44, brown: 19, lightBrown: 4, blond: 2, auburn: 1 } },
  mena: { under: { olive: 40, warm: 40, neutral: 20 }, texture: { straight: 25, wavy: 40, curly: 33, coily: 2 }, hair: { black: 58, darkBrown: 36, brown: 5, auburn: 1 } },
  south_asia: { under: { warm: 50, olive: 30, neutral: 20 }, texture: { straight: 35, wavy: 48, curly: 16, coily: 1 }, hair: { black: 80, darkBrown: 19, brown: 1 } },
  east_asia: { under: { warm: 45, neutral: 30, olive: 20, cool: 5 }, texture: { straight: 90, wavy: 10 }, hair: { black: 85, darkBrown: 15 } },
  se_asia: { under: { warm: 50, olive: 30, neutral: 20 }, texture: { straight: 70, wavy: 25, curly: 5 }, hair: { black: 85, darkBrown: 15 } },
  africa: { under: { warm: 40, neutral: 35, cool: 25 }, texture: { coily: 88, curly: 12 }, hair: { black: 92, darkBrown: 8 } },
  horn: { under: { warm: 50, neutral: 30, cool: 20 }, texture: { coily: 45, curly: 45, wavy: 10 }, hair: { black: 90, darkBrown: 10 } },
  latam: { under: { warm: 40, olive: 30, neutral: 20, cool: 10 }, texture: { straight: 40, wavy: 38, curly: 17, coily: 5 }, hair: { black: 50, darkBrown: 38, brown: 10, lightBrown: 2 } },
  caribbean: { under: { warm: 45, neutral: 35, cool: 20 }, texture: { coily: 70, curly: 24, wavy: 6 }, hair: { black: 88, darkBrown: 12 } },
  central_asia: { under: { neutral: 35, warm: 35, olive: 20, cool: 10 }, texture: { straight: 75, wavy: 22, curly: 3 }, hair: { black: 70, darkBrown: 26, brown: 4 } },
  pacific: { under: { warm: 50, neutral: 30, olive: 20 }, texture: { curly: 45, coily: 30, wavy: 25 }, hair: { black: 85, darkBrown: 13, fair: 2 } },
  indigenous: { under: { warm: 55, olive: 25, neutral: 20 }, texture: { straight: 88, wavy: 12 }, hair: { black: 90, darkBrown: 10 } },
};
/** Which look a person's ancestry draws from. */
export function lookOf(group, cc, tone = 3) {
  const region = toneRegion(cc);
  switch (group) {
    case 'black': return region === 'horn' ? 'horn' : region === 'caribbean' ? 'caribbean' : 'africa';
    case 'indian': return 'south_asia';
    case 'chinese': case 'japanese': return 'east_asia';
    case 'levantine': return 'mena';
    case 'indigenous': return region === 'pacific' ? 'pacific' : 'indigenous';
    case 'white': return ['south', 'mena', 'latam'].includes(region) ? 'south' : 'north';
    case 'native': return LOOKS[region] ? region : 'south';
    default: // mixed, or unknown: by the tone and the place
      if (LOOKS[region] && region !== 'north') return region === 'anglo' ? (tone >= 4 ? 'caribbean' : tone === 3 ? 'latam' : 'north') : region;
      return tone >= 4 ? 'caribbean' : tone === 3 ? 'latam' : region === 'north' ? 'north' : 'south';
  }
}

/** Fresh traits for someone of this look, steady for the key. */
export function traitsFor(look, key, gender = 'male') {
  const L = LOOKS[look] ?? LOOKS.south;
  const rng = new Random(hash(`${key}:looks`));
  const texture = pickW(rng, L.texture);
  const hair = pickW(rng, L.hair);
  return {
    shade: Math.round(rng.float(-1, 1) * 100) / 100,
    undertone: pickW(rng, L.under),
    texture,
    hair,
    frame: pickW(rng, { slim: 28, average: 50, stocky: 22 }),
    height: pickW(rng, { short: 24, average: 52, tall: 24 }),
    // Greying from the mid-thirties to the sixties; a man's hair thins from 25 (or never).
    greyAt: rng.int(34, 62),
    baldAt: gender === 'male' && rng.chance(look === 'east_asia' || look === 'indigenous' ? 0.35 : 0.6) ? rng.int(25, 70) : null,
    beard: Math.round(rng.float(0, 1) * 100) / 100,
  };
}

const VALID = {
  shade: (v) => Number.isFinite(v) && v >= -1 && v <= 1,
  undertone: (v) => UNDERTONES.includes(v),
  texture: (v) => TEXTURES.includes(v),
  hair: (v) => v in HAIR_COLOURS,
  frame: (v) => FRAMES.includes(v),
  height: (v) => HEIGHTS.includes(v),
  greyAt: (v) => Number.isFinite(v),
  baldAt: (v) => v === null || Number.isFinite(v),
  beard: (v) => Number.isFinite(v),
};
/** Stored traits, each checked, over the derived ones (a bad or partial save falls back field by field). */
function merged(stored, derived) {
  if (!stored || typeof stored !== 'object') return derived;
  const out = { ...derived };
  for (const k of Object.keys(VALID)) if (k in stored && VALID[k](stored[k])) out[k] = stored[k];
  return out;
}

const CACHE = new WeakMap();
/** Your traits. */
export function appearanceOf(state) {
  const c = state.character;
  const hit = CACHE.get(c);
  if (hit && hit.stored === c.appearance) return hit.value;
  let group = 'white';
  try { group = ancestryOf(state); } catch { group = 'white'; }
  const derived = traitsFor(lookOf(group, birthCountry(state), c.skinTone ?? 3), keyOf(state), c.gender);
  const value = merged(c.appearance, derived);
  CACHE.set(c, { stored: c.appearance, value });
  return value;
}

const BLOOD = ['mother', 'father', 'parent', 'sibling', 'grandparent', 'grandchild', 'aunt', 'uncle', 'cousin', 'niece', 'nephew'];
/** Someone else's traits (partners, children's other parents). Blood kin share your look, with their own details. */
export function npcAppearance(state, p) {
  if (!p) return appearanceOf(state);
  const cc = p.countryId ?? state.character.countryId ?? 'US';
  // Your child: of you and their other parent (an adopted child looks like their own family).
  if (p.relation === 'child' && !p.adopted) {
    const other = p.otherParentId ? (state.people?.list ?? []).find((x) => x.id === p.otherParentId) : null;
    const theirs = other ? npcAppearance(state, other) : traitsFor(lookOf(p.ancestry ?? 'mixed', cc, p.skinTone ?? state.character.skinTone ?? 3), `${p.id}:other`, 'female');
    return merged(p.appearance, inheritAppearance(appearanceOf(state), theirs, p.id ?? p.firstName, p.gender));
  }
  if (BLOOD.includes(p.relation)) {
    const mine = appearanceOf(state);
    const own = traitsFor('north', p.id ?? p.firstName, p.gender);
    return merged(p.appearance, { ...own, shade: mine.shade, undertone: mine.undertone, texture: mine.texture, hair: mine.hair });
  }
  return merged(p.appearance, traitsFor(lookOf(p.ancestry ?? 'mixed', cc, p.skinTone ?? 3), p.id ?? p.firstName, p.gender));
}

const DARKER = ['fair', 'blond', 'lightBrown', 'brown', 'darkBrown', 'black'];
/**
 * A child's traits from two parents: the shade between theirs, one parent's undertone, the curlier
 * texture more often than not, the darker hair more often than not; frame and height from either.
 */
export function inheritAppearance(a, b, key, gender = 'male') {
  const rng = new Random(hash(`${key}:inherit`));
  const own = traitsFor('north', key, gender);
  const either = (x, y) => (rng.chance(0.5) ? x : y);
  const curlier = TEXTURES.indexOf(a.texture) >= TEXTURES.indexOf(b.texture) ? a.texture : b.texture;
  const rank = (h) => (DARKER.includes(h) ? DARKER.indexOf(h) : 4);
  const darker = rank(a.hair) >= rank(b.hair) ? a.hair : b.hair;
  const mid = (a.shade + b.shade) / 2 + rng.float(-0.25, 0.25);
  return {
    ...own,
    shade: Math.round(Math.max(-1, Math.min(1, mid)) * 100) / 100,
    undertone: either(a.undertone, b.undertone),
    texture: rng.chance(0.65) ? curlier : either(a.texture, b.texture),
    hair: rng.chance(0.65) ? darker : either(a.hair, b.hair),
    frame: either(a.frame, b.frame),
    height: either(a.height, b.height),
    greyAt: Math.round((either(a.greyAt, b.greyAt) + own.greyAt) / 2),
  };
}

/** The faith group a person was raised in or keeps (Muslim, Sikh, Jewish, Hindu...), or null. */
export function faithGroup(state) {
  const t = state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;
  return TRADITIONS[t]?.group ?? null;
}
export const faithTradition = (state) => state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;

/**
 * The shape of the body now. Build follows the BMI where the life tracks it (under 18.5 slim, 27
 * stocky, 30 heavy), otherwise the frame; a fit stocky frame stays stocky, not heavy. A stoop from
 * seventy-five (or seventy in poor health). A pregnancy shows when you are expecting.
 */
export function bodyOf(state) {
  const a = appearanceOf(state);
  const c = state.character;
  const bmi = state.health?.lifestyle?.bmi;
  const fitness = state.stats?.fitness ?? 55;
  let build = a.frame;
  if (Number.isFinite(bmi)) build = bmi < 18.5 ? 'slim' : bmi >= 30 ? 'heavy' : bmi >= 27 ? 'stocky' : bmi < 21 && a.frame !== 'stocky' ? 'slim' : a.frame;
  if (build === 'stocky' && fitness < 30 && (c.age ?? 30) >= 40) build = 'heavy';
  const e = state.people?.expecting;
  const pregnant = c.gender === 'female' && Boolean(e) && !e.adopted && (!e.via || e.via === 'ivf');
  const stoop = (c.age ?? 30) >= 75 || ((c.age ?? 30) >= 70 && (state.stats?.health ?? 80) < 40);
  return { build, height: a.height, stoop, pregnant };
}

/**
 * The heir's traits when the game continues as your child (the child as they looked) or grandchild
 * (of your child and a partner from where they live).
 */
export function heirAppearance(old, parentOf, heir, grand = false) {
  const theirs = npcAppearance(old, parentOf);
  if (!grand) return theirs;
  const h = heir.character;
  const other = traitsFor(lookOf(h.ancestry ?? 'mixed', h.countryId ?? 'US', h.skinTone ?? 3), `${h.firstName}${h.birthYear}:other`, 'female');
  return inheritAppearance(theirs, other, `${h.firstName}${h.lastName}${h.birthYear}`, h.gender);
}
