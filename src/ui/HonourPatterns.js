/**
 * Honours as they really looked: each decoration's ribbon and badge in the year it was awarded, and
 * as its holder wore it later. Pure data and drawing; the Honours tab's card is
 * ui/views/HonourPatternsCard.js.
 *
 *   familyOf(h, ctx)            the pattern family an honour belongs to (or null)
 *   patternAt(h, y, ctx)        { ribbon, badge, design, family } as issued in year y
 *   wornAt(h, y, ctx)           { ...pattern, changed, banned, notes } as its holder wore it in year y:
 *                               an era marked `holders` re-equips earlier holders (the VC's naval
 *                               ribbon turning crimson in 1920; the OBE's purple ribbon turning
 *                               rose-pink in 1937; the 1957 Iron Cross without the swastika); one
 *                               that isn't changes only what new awards look like (the Military
 *                               Cross's cypher, the Légion d'honneur's effigy)
 *   regimeOf(cc, y)             the sovereign or regime an award was made under
 *   medalSvg(p, opts)           a small drawing: the ribbon (or the neck ribbon, or none for a
 *                               screw-back Soviet order) and the badge
 *
 * ctx: { branch, military } — the service the honour was won in (the VC's and the Medal of Honor's
 * patterns differ by service) and whether it is a military-division award (the OBE's central stripe).
 *
 * Approximations are marked where they are made. Colours are drawn as flat stripes: the 1862 Medal
 * of Honor's flag ribbon (a blue chief over thirteen stripes) is shown as stripes with blue edges,
 * and the Order of Australia's wattle-ball ribbon and the Medal of Honor's starred ribbon as dots.
 */
import { realMonarch, nameRecurs } from '../modules/world/RealReigns.js';

const CRIMSON = '#8b0a1d';
const VC_NAVY = '#1d2f6f';
const PURPLE = '#5b2a86';
const ROSE = '#e0559a';
const PEARL = '#a9adb3';
const SCARLET = '#c8102e';
const GARTER = '#1f3f8f';
const WHITE = '#ffffff';
const BLACK = '#111111';
const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const BRONZE = '#a0693a';
const S = (...xs) => xs.map((x) => (Array.isArray(x) ? x : [x, 1]));
const MOH_BLUE = '#3f8fd2';

const naval = (b) => ['navy', 'marines', 'coastguard'].includes(b);
const text = (h) => `${typeof h.order === 'string' ? h.order : ''} ${h.baseName ?? h.name ?? ''}`;

/* ------------------------------------------------------------------ */
/* The families: each with its eras, oldest first                       */
/* ------------------------------------------------------------------ */
/*
 * An era: { from, ribbon (stripes, a function of ctx, or null for none), badge, design (words),
 *           holders: true (holders re-equipped) | 'ribbon' (holders changed the ribbon only),
 *           of: [era indexes it applies to, for holders], ban: true (not to be worn), note }
 * A badge: { shape, metal, fill?, centre?, mark?, top?, wreath?, neck?, screw?, cypher? }
 */
const OBE_RIBBON = ({ military }, y) => (y < 1937
  ? (military && y >= 1918 ? S([PURPLE, 5], [SCARLET, 1], [PURPLE, 5]) : S(PURPLE))
  : (military ? S([PEARL, 1], [ROSE, 4], [PEARL, 1], [ROSE, 4], [PEARL, 1]) : S([PEARL, 1], [ROSE, 8], [PEARL, 1])));
const obeMetal = (h) => (/^Member|\(MBE\)|\bMBE\b/.test(h.baseName ?? h.name ?? '') ? 'silver' : 'gold');

export const FAMILIES = [
  {
    id: 'vc', label: 'Victoria Cross', test: (h) => /Victoria Cross/.test(text(h)),
    eras: [
      // The Royal Navy's VC hung from a dark blue ribbon, the Army's from crimson, until 1918.
      { from: 1856, ribbon: ({ branch }) => S(naval(branch) ? VC_NAVY : CRIMSON), badge: { shape: 'pattee', metal: 'bronze', top: 'bar', centre: { fill: BRONZE, glyph: '♛' } }, design: 'bronze cross pattée, crown and lion, "For Valour"' },
      // The Royal Air Force (formed April 1918) took the crimson; the warrant of May 1920 made it crimson for all, holders included.
      { from: 1920, ribbon: () => S(CRIMSON), holders: 'ribbon', badge: { shape: 'pattee', metal: 'bronze', top: 'bar', centre: { fill: BRONZE, glyph: '♛' } }, design: 'bronze cross pattée, crown and lion, "For Valour"', note: 'crimson for every service since 1920' },
    ],
  },
  {
    // Before the British Empire Medal: the Empire Gallantry Medal (1922), exchanged for the George Cross in 1940.
    id: 'egm', label: 'Empire Gallantry Medal', until: 1940, test: (h) => /Empire Gallantry Medal/.test(text(h)),
    eras: [
      { from: 1922, ribbon: OBE_RIBBON, badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For Gallantry"' },
      { from: 1937, ribbon: OBE_RIBBON, holders: 'ribbon', badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For Gallantry", laurel emblem on the ribbon' },
      // Holders (living, and the next of kin of those who died after 1939) exchanged it for the George Cross.
      { from: 1940, ribbon: () => S(GARTER), holders: true, badge: { shape: 'plain', metal: 'silver', centre: { fill: SILVER, glyph: '✠' } }, design: 'exchanged for the George Cross', note: 'exchanged for the George Cross in 1940' },
    ],
  },
  {
    id: 'gc', label: 'George Cross', test: (h) => /George Cross/.test(text(h)),
    eras: [{ from: 1940, ribbon: () => S(GARTER), badge: { shape: 'plain', metal: 'silver', centre: { fill: SILVER, glyph: '✠' }, cypher: true }, design: 'silver cross, St George and the dragon, "For Gallantry"' }],
  },
  {
    // The Medal of the Order (1917), then the British Empire Medal (1922): not given in the UK 1993–2012.
    id: 'bem', label: 'British Empire Medal', test: (h) => /British Empire Medal|Medal of the Order of the British Empire/.test(text(h)),
    eras: [
      { from: 1917, ribbon: OBE_RIBBON, badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For God and the Empire"' },
      { from: 1922, ribbon: OBE_RIBBON, badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For Meritorious Service"' },
      { from: 1937, ribbon: OBE_RIBBON, holders: 'ribbon', badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For Meritorious Service"', note: 'rose-pink with pearl-grey edges since 1937' },
      { from: 2012, ribbon: OBE_RIBBON, badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: 'Ψ' } }, design: 'silver medal, Britannia, "For Meritorious Service" (revived 2012)' },
    ],
  },
  {
    // The order's badge: Britannia at the centre until 1937, then the crowned effigies of its founders,
    // King George V and Queen Mary (still today). The ribbon: purple, then rose-pink with pearl-grey edges.
    // (Holders changed their ribbons in 1937; their badges stayed as issued.)
    id: 'obe', label: 'Order of the British Empire', test: (h) => /British Empire/.test(text(h)) && !/Medal/.test(h.baseName ?? h.name ?? ''),
    eras: [
      { from: 1917, ribbon: OBE_RIBBON, badge: (h) => ({ shape: 'patonce', metal: obeMetal(h), centre: { fill: '#9a3a6a', glyph: 'Ψ' } }), design: 'cross patonce, Britannia at the centre, purple ribbon' },
      { from: 1918, ribbon: OBE_RIBBON, badge: (h) => ({ shape: 'patonce', metal: obeMetal(h), centre: { fill: '#9a3a6a', glyph: 'Ψ' } }), design: 'cross patonce, Britannia at the centre', militaryDesign: 'cross patonce, Britannia at the centre; a scarlet centre stripe for the military division' },
      { from: 1937, ribbon: OBE_RIBBON, holders: 'ribbon', badge: (h) => ({ shape: 'patonce', metal: obeMetal(h), centre: { fill: '#c2406f', glyph: '♔' } }), design: 'cross patonce, the effigies of George V and Queen Mary at the centre', note: 'rose-pink with pearl-grey edges since 1937 (a grey centre stripe for the military division)' },
    ],
  },
  {
    id: 'mc', label: 'Military Cross', test: (h) => /Military Cross/.test(text(h)) && !['NL', 'BE'].includes(h.country),
    eras: [
      { from: 1914, ribbon: () => S(WHITE, PURPLE, WHITE), badge: { shape: 'ornate', metal: 'silver', cypher: true }, design: 'silver ornamental cross, crowns on the arms, the royal cypher at the centre' },
      // From 1993 for all ranks (the Military Medal was abolished).
    ],
  },
  {
    id: 'dso', label: 'Distinguished Service Order', test: (h) => /Distinguished Service Order/.test(text(h)),
    eras: [{ from: 1886, ribbon: () => S([GARTER, 1], [CRIMSON, 6], [GARTER, 1]), badge: { shape: 'pattee', metal: 'gold', fill: '#f4f4f0', top: 'crown', centre: { fill: SCARLET, glyph: '♛' }, cypher: true }, design: 'white enamelled cross, a crown in a laurel wreath' }],
  },
  {
    id: 'iso', label: 'Imperial Service Order', until: 1996, test: (h) => /Imperial Service Order/.test(text(h)),
    eras: [
      { from: 1902, ribbon: () => S(CRIMSON, GARTER, CRIMSON), badge: { shape: 'star8', metal: 'silver', top: 'crown', centre: { fill: GOLD, glyph: '♛' }, cypher: true }, design: 'silver eight-pointed star, the royal cypher in gold, "For Faithful Service"' },
      // Not awarded after 1995 (save to a few in the Commonwealth).
    ],
  },
  {
    // The Navy's Medal of Honor (1862): the inverted star on an anchor; neck ribbon from 1913; the gold
    // "Tiffany Cross" 1919–42; the pale blue neck ribbon with thirteen stars from 1944.
    id: 'mohNavy', label: 'Medal of Honor (Navy)', test: (h, c) => /Medal of Honor/.test(h.name ?? '') && (h.country ?? 'US') === 'US' && naval(c.branch),
    eras: [
      { from: 1862, ribbon: () => FLAG, badge: { shape: 'star5', metal: 'bronze', top: 'anchor' }, design: 'bronze inverted star, Minerva repulsing Discord, hung from an anchor; the flag ribbon' },
      { from: 1913, ribbon: () => S(MOH_BLUE), stars: true, badge: { shape: 'star5', metal: 'bronze', top: 'anchor', neck: true }, design: 'the star on a pale blue neck ribbon' },
      { from: 1919, ribbon: () => S(MOH_BLUE), stars: true, badge: { shape: 'pattee', metal: 'gold', top: 'anchor', neck: true, centre: { fill: GOLD, glyph: '★' } }, design: 'the gold "Tiffany Cross" (1919–42)' },
      { from: 1942, ribbon: () => S(MOH_BLUE), stars: true, badge: { shape: 'star5', metal: 'bronze', top: 'anchor', neck: true }, design: 'the inverted star again, on its anchor' },
      { from: 1944, ribbon: () => S(MOH_BLUE), stars: true, holders: 'ribbon', badge: { shape: 'star5', metal: 'bronze', top: 'anchor', neck: true }, design: 'the inverted star on the pale blue neck ribbon with thirteen white stars', note: 'the starred neck ribbon common to all services since 1944' },
    ],
  },
  {
    // The Army's (and, until 1965, the airmen's): the star on an eagle over crossed cannon; the ribbon
    // of 1896; the 1904 design in its green laurel wreath under a VALOR bar (holders could exchange theirs).
    id: 'mohArmy', label: 'Medal of Honor (Army)', test: (h, c) => /Medal of Honor/.test(h.name ?? '') && (h.country ?? 'US') === 'US' && !naval(c.branch),
    eras: [
      { from: 1862, ribbon: () => FLAG, badge: { shape: 'star5', metal: 'bronze', top: 'eagle' }, design: 'bronze inverted star on an eagle over crossed cannon; the flag ribbon' },
      // Approximation: the 1896 ribbon's stripes (changed so it could not be mistaken for the Grand Army of the Republic's).
      { from: 1896, ribbon: () => S([SCARLET, 2], [WHITE, 1], [GARTER, 3], [WHITE, 1], [SCARLET, 2]), holders: 'ribbon', badge: { shape: 'star5', metal: 'bronze', top: 'eagle' }, design: 'the 1862 star on the red, white and blue ribbon of 1896' },
      { from: 1904, ribbon: () => S(MOH_BLUE), stars: true, holders: true, badge: { shape: 'star5', metal: 'gold', top: 'eagle', wreath: true, neck: true }, design: 'the gilt star in a green laurel wreath under a VALOR bar and eagle, on a pale blue neck ribbon', note: 'the 1904 design (holders could exchange theirs)' },
      { from: 1944, ribbon: () => S(MOH_BLUE), stars: true, holders: 'ribbon', badge: { shape: 'star5', metal: 'gold', top: 'eagle', wreath: true, neck: true }, design: 'the 1904 star on the starred neck ribbon common to all services', note: 'the starred neck pad of 1944' },
      // The Air Force's own (1965): the star in its wreath under a thunderbolt, the Statue of Liberty at the centre.
      { from: 1965, ribbon: () => S(MOH_BLUE), stars: true, badge: { shape: 'star5', metal: 'gold', top: 'wings', wreath: true, neck: true }, design: 'the Air Force design of 1965 for airmen; the Army\'s star for soldiers', only: (c) => c.branch === 'airforce' },
    ],
  },
  {
    // The Badge of Military Merit (1782) revived as the Purple Heart on Washington's bicentenary, 1932.
    id: 'purpleHeart', label: 'Purple Heart', test: (h) => /Purple Heart/.test(h.name ?? ''),
    eras: [{ from: 1932, ribbon: () => S([WHITE, 1], [PURPLE, 10], [WHITE, 1]), badge: { shape: 'heart', metal: 'gold', fill: '#6b2c91' }, design: 'a purple heart edged in gold, Washington in profile' }],
  },
  {
    // The wound chevron of 1917–18; from 1932 its holders could have the Purple Heart instead.
    id: 'woundChevron', label: 'Wound Chevron', until: 1919, test: (h) => /Wound Chevron/.test(h.name ?? '') && (h.country ?? 'US') === 'US',
    eras: [
      { from: 1917, ribbon: () => null, badge: { shape: 'chevron', metal: 'gold' }, design: 'a gold chevron on the right cuff' },
      { from: 1932, ribbon: () => S([WHITE, 1], [PURPLE, 10], [WHITE, 1]), holders: true, badge: { shape: 'heart', metal: 'gold', fill: '#6b2c91' }, design: 'the Purple Heart, for those who applied', note: 'the Purple Heart in place of the chevron since 1932' },
    ],
  },
  {
    // The Légion d'honneur by regime; the red ribbon throughout. Holders kept the insignia they were given.
    id: 'legion', label: 'Légion d\'honneur', test: (h) => /Légion d'honneur|Legion of Honour|Legion d'honneur/i.test(text(h)),
    eras: [
      { from: 1804, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'imperial', centre: { fill: GOLD, glyph: 'N' } }, design: 'the First Empire\'s star: Napoléon\'s head, the imperial crown, the eagle on the reverse' },
      { from: 1814, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'royal', centre: { fill: GOLD, glyph: 'H' } }, design: 'the Restoration\'s: Henri IV at the centre, the royal crown, fleurs-de-lis on the reverse' },
      { from: 1830, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'royal', centre: { fill: GOLD, glyph: 'H' } }, design: 'the July Monarchy\'s: Henri IV, the crown, two tricolour flags on the reverse' },
      { from: 1848, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'wreath', centre: { fill: GOLD, glyph: 'B' } }, design: 'the Second Republic\'s: Bonaparte at the centre, no crown' },
      { from: 1852, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'imperial', centre: { fill: GOLD, glyph: 'N' } }, design: 'the Second Empire\'s: Napoléon I, the imperial crown and eagle' },
      { from: 1870, ribbon: () => S(SCARLET), badge: { shape: 'forked5', metal: 'silver', top: 'wreath', centre: { fill: GOLD, glyph: 'M' } }, design: 'the Republic\'s: the effigy of Marianne, an oak and laurel wreath' },
    ],
  },
  {
    // The Iron Cross by its year of institution. The 1939 cross bore the swastika; wearing it was banned
    // from 1945 until the Ordensgesetz of 1957 allowed a version with the oak-leaf spray in its place.
    // The Knight's Cross (1939) is worn at the neck, its Oak Leaves (1940) clasped above it.
    id: 'ironCross', label: 'Iron Cross', until: 1945, test: (h) => /Iron Cross|Eisernes Kreuz/.test(h.name ?? ''),
    neck: (h) => /Knight's Cross|Ritterkreuz/.test(h.name ?? ''), top: (h) => (/Oak Leaves|Eichenlaub/.test(h.name ?? '') ? 'oak' : null),
    eras: [
      { from: 1813, ribbon: IRON_OLD_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, glyph: 'FW' }, mark: '1813' }, design: 'black iron cross in silver: crown, "FW" and 1813' },
      { from: 1870, ribbon: IRON_OLD_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, glyph: 'W' }, mark: '1870' }, design: 'crown, "W" and 1870' },
      { from: 1914, ribbon: IRON_OLD_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, glyph: 'W' }, mark: '1914' }, design: 'crown, "W" and 1914' },
      { from: 1939, ribbon: IRON_1939_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, swastika: true }, mark: '1939' }, design: 'the swastika at the centre, 1939 below; a black, white and red ribbon' },
      { from: 1945, of: [3], ban: true, ribbon: IRON_1939_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, swastika: true }, mark: '1939' }, design: 'not to be worn (1945–57)', note: 'not worn 1945–57' },
      { from: 1957, of: [3], holders: true, ribbon: IRON_1939_R, badge: { shape: 'pattee', metal: 'silver', fill: BLACK, centre: { fill: BLACK, oak: true }, mark: '1939' }, design: 'the 1957 version: an oak-leaf spray in place of the swastika', note: 'worn in the 1957 version since 1957', only: (c, h) => (h.country ?? 'DE') === 'DE' },
    ],
  },
  {
    // Prussia's Pour le Mérite: the blue Maltese cross with gold eagles at the neck, on a black ribbon edged in silver; the military class ended with the monarchy in 1918.
    id: 'pourLeMerite', label: 'Pour le Mérite', until: 1919, test: (h) => /Pour le Mérite/.test(h.name ?? '') && !/Wissenschaften|Sciences/.test(h.name ?? ''),
    eras: [{ from: 1740, ribbon: () => S([BLACK, 4], [WHITE, 1], [BLACK, 4]), badge: { shape: 'maltese', metal: 'gold', fill: '#1f4fa8', neck: true }, design: 'a blue enamelled Maltese cross, gold eagles between the arms, "Pour le Mérite"' }],
  },
  {
    // The Gold Star of a Hero of the Soviet Union (1939) and the Hammer and Sickle of a Hero of Socialist Labour (1940): worn above every other award, on a red ribbon pad.
    id: 'goldStar', label: 'Gold Star', test: (h) => /^Hero of (the Soviet Union|Socialist Labour|the Russian Federation|Labour)/.test(h.name ?? ''),
    eras: [{ from: 1939, ribbon: () => S(SCARLET), badge: { shape: 'goldStar', metal: 'gold' }, design: 'a gold five-pointed star on a red ribbon pad' }],
  },
  {
    // Soviet orders: screw-back until 1943 (no ribbon), then on the pentagonal mount with its ribbon.
    // Approximation: earlier awards are shown refitted on the pentagon, as most were.
    id: 'lenin', label: 'Order of Lenin', until: 1992, test: (h) => /Order of Lenin/.test(h.name ?? ''),
    eras: [
      { from: 1930, ribbon: () => null, badge: { shape: 'disc', metal: 'silver', screw: true, wreath: true, centre: { fill: SILVER, glyph: 'Л' } }, design: 'type 1: silver with a gilt wreath, screw-back' },
      { from: 1934, ribbon: () => null, badge: { shape: 'disc', metal: 'gold', screw: true, wreath: true, centre: { fill: SILVER, glyph: 'Л' } }, design: 'solid gold, Lenin in platinum, screw-back' },
      { from: 1943, ribbon: () => S([SCARLET, 1], [GOLD, 1], [SCARLET, 10], [GOLD, 1], [SCARLET, 1]), holders: true, badge: { shape: 'disc', metal: 'gold', wreath: true, centre: { fill: SILVER, glyph: 'Л' } }, design: 'gold, Lenin in platinum, on the red pentagon with yellow edge stripes', note: 'on the pentagonal mount since 1943' },
    ],
  },
  {
    id: 'redStar', label: 'Order of the Red Star', until: 1992, test: (h) => /Order of the Red Star/.test(h.name ?? ''),
    eras: [
      { from: 1930, ribbon: () => null, badge: { shape: 'redStar', metal: 'silver', screw: true }, design: 'ruby-red star, a soldier at the centre, screw-back' },
      { from: 1943, ribbon: () => S([CRIMSON, 4], [SILVER, 1], [CRIMSON, 4]), holders: 'ribbon', badge: { shape: 'redStar', metal: 'silver', screw: true }, design: 'the screw-back star, with a claret ribbon bar (silver centre stripe)', note: 'a ribbon bar since 1943' },
    ],
  },
  {
    id: 'labourValour', label: 'Medal "For Labour Valour"', until: 1992, test: (h) => /For Labour Valour/.test(h.name ?? ''),
    eras: [
      { from: 1938, ribbon: () => S(SCARLET), badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: '☭' } }, design: 'silver, on a red rectangular mount' },
      { from: 1943, ribbon: () => S([GARTER, 1], [PEARL, 8], [GARTER, 1]), holders: true, badge: { shape: 'disc', metal: 'silver', centre: { fill: SILVER, glyph: '☭' } }, design: 'silver, on the grey pentagon with blue edges', note: 'on the pentagonal mount since 1943' },
    ],
  },
  {
    id: 'canada', label: 'Order of Canada', test: (h) => /Order of Canada/.test(text(h)),
    eras: [{ from: 1967, ribbon: () => S([SCARLET, 1], [WHITE, 3], [SCARLET, 1]), badge: { shape: 'snowflake', metal: 'gold', top: 'crown', centre: { fill: SCARLET, glyph: '✦' } }, design: 'a white six-armed snowflake, the red maple leaf, the crown' }],
  },
  {
    id: 'australia', label: 'Order of Australia', test: (h) => /Order of Australia/.test(text(h)),
    eras: [{ from: 1975, ribbon: ({ military }) => (military ? S([GOLD, 1], [GARTER, 8], [GOLD, 1]) : S(GARTER)), dots: GOLD, badge: { shape: 'disc', metal: 'gold', top: 'crown', ring: GARTER, centre: { fill: GOLD, glyph: '❋' } }, design: 'a gold convex disc ringed in blue enamel, a wattle ball at the centre, the crown' }],
  },
  {
    id: 'nzom', label: 'New Zealand Order of Merit', test: (h) => /New Zealand Order of Merit/.test(text(h)),
    eras: [{ from: 1996, ribbon: () => S('#b5272d'), badge: { shape: 'pattee', metal: 'gold', fill: '#f4f4f0', centre: { fill: '#2f7d3b', glyph: '∿' } }, design: 'a white cross, the arms of New Zealand on green; the kōkōwai (red ochre) ribbon' }],
  },
  {
    id: 'bvk', label: 'Order of Merit of the Federal Republic', test: (h) => /Verdienstorden|Verdienstkreuz|Verdienstmedaille|Federal Republic of Germany/.test(text(h)),
    eras: [{ from: 1951, ribbon: () => S([GOLD, 1], [BLACK, 1], [GOLD, 1], ['#dd0000', 10], [GOLD, 1], [BLACK, 1], [GOLD, 1]), badge: { shape: 'pattee', metal: 'gold', fill: SCARLET, centre: { fill: GOLD, glyph: '🦅' } }, design: 'red enamelled cross, the black eagle on gold' }],
  },
];
const FLAG = S([GARTER, 3], ...Array.from({ length: 13 }, (_, i) => (i % 2 ? WHITE : SCARLET)), [GARTER, 3]);
const IRON_OLD = S([BLACK, 1], [WHITE, 1], [BLACK, 6], [WHITE, 1], [BLACK, 1]);
const IRON_1939 = S([BLACK, 1], [WHITE, 1], ['#dd0000', 4], [WHITE, 1], [BLACK, 1]);
/** The 1st Class is pinned to the breast without a ribbon; the 2nd Class (and the Knight's Cross, at the neck) hangs from one. */
const pinned = (h) => /1st Class|1\. Klasse/.test(h?.name ?? '');
function IRON_OLD_R(c, y, h) { return pinned(h) ? null : IRON_OLD; }
function IRON_1939_R(c, y, h) { return pinned(h) ? null : IRON_1939; }

/* ------------------------------------------------------------------ */
/* Sovereigns and regimes                                              */
/* ------------------------------------------------------------------ */

const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = (n) => { let s = ''; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; } return s; };
function reignName(crown, y) {
  const r = realMonarch(crown, y);
  if (!r) return null;
  return r.number > 1 || nameRecurs(crown, r.name) ? `${r.name} ${roman(r.number)}` : r.name;
}
/** The Crown's realms and colonies, whose honours were the British sovereign's. */
const CROWN_REALMS = { GB: 9999, CA: 9999, AU: 9999, NZ: 9999, JM: 9999, BS: 9999, PG: 9999, IN: 1950, PK: 1956, LK: 1972, ZA: 1961, IE: 1937, KE: 1964, NG: 1963, MT: 1974, SG: 1959, MY: 1957, GH: 1960 };
const CYPHER = { Victoria: 'VR', 'Edward VII': 'ERVII', 'George V': 'GVR', 'Edward VIII': 'EVIIIR', 'George VI': 'GVIR', 'Elizabeth II': 'EIIR', 'Charles III': 'CIIIR' };
/** The royal cypher on a badge of the year (Britain and the realms). */
export const cypherOf = (y) => CYPHER[reignName('GB', y)] ?? null;

/** The sovereign or regime an award was made under. */
export function regimeOf(cc, y) {
  if (CROWN_REALMS[cc] && y < CROWN_REALMS[cc]) {
    const k = reignName('GB', y);
    if (k) return cc === 'IN' && y < 1947 ? `${k}, King-Emperor` : `the reign of ${k}`;
  }
  if (cc === 'FR') {
    if (y < 1814) return 'the First Empire (Napoléon I)';
    if (y < 1830) return `the Restoration (${reignName('FR', y) ?? 'Louis XVIII'})`;
    if (y < 1848) return 'the July Monarchy (Louis-Philippe)';
    if (y < 1852) return 'the Second Republic';
    if (y < 1870) return 'the Second Empire (Napoléon III)';
    if (y < 1940) return 'the Third Republic';
    if (y < 1944) return 'the French State (Vichy) or Free France';
    if (y < 1946) return 'the Provisional Government';
    if (y < 1958) return 'the Fourth Republic';
    return 'the Fifth Republic';
  }
  if (cc === 'DE') {
    if (y < 1871) return `the Kingdom of Prussia (${reignName('DE', y) ?? 'Friedrich Wilhelm III'})`;
    if (y < 1919) return `the German Empire (${reignName('DE', y) ?? 'Wilhelm II'})`;
    if (y < 1933) return 'the Weimar Republic';
    if (y < 1945) return 'the Third Reich';
    if (y < 1949) return 'the Allied occupation';
    return 'the Federal Republic';
  }
  if (cc === 'RU' || cc === 'UA' || cc === 'BY') {
    if (y < 1917) return 'the Russian Empire';
    if (y < 1922) return 'Soviet Russia';
    if (y < 1992) return 'the Soviet Union';
    return { RU: 'the Russian Federation', UA: 'Ukraine', BY: 'Belarus' }[cc];
  }
  if (cc === 'US') return 'the United States';
  const k = reignName(cc, y);
  return k ? `the reign of ${k}` : null;
}

/* ------------------------------------------------------------------ */
/* Patterns                                                            */
/* ------------------------------------------------------------------ */

export function familyOf(h, ctx = {}) {
  if (!h) return null;
  return FAMILIES.find((f) => f.test(h, ctx)) ?? null;
}
const eraIndex = (fam, y, ctx, h) => {
  let idx = 0;
  fam.eras.forEach((e, i) => { if (e.from <= y && !e.ban && !(e.of && i > 0) && (!e.only || e.only(ctx, h))) idx = i; });
  return idx;
};
function render(fam, e, h, ctx, y) {
  const badge = { ...(typeof e.badge === 'function' ? e.badge(h) : e.badge) };
  if (fam.neck?.(h)) badge.neck = true;
  if (fam.top?.(h)) badge.top = fam.top(h);
  if (badge.cypher) badge.cypherText = cypherOf(y);
  return { family: fam.id, label: fam.label, from: e.from, ribbon: e.ribbon(ctx, y, h), stars: Boolean(e.stars), dots: e.dots ?? null, badge, design: (ctx.military && e.militaryDesign) || e.design };
}
/** The honour's ribbon and badge as issued in year y (by default the year it was awarded). */
export function patternAt(h, y = h.year, ctx = {}) {
  const fam = familyOf(h, ctx);
  if (!fam) return null;
  // No longer awarded (the Iron Cross after 1945, Soviet orders after 1991): nothing is issued now.
  if (fam.until && y >= fam.until && y > (h.year ?? y)) return null;
  return render(fam, fam.eras[eraIndex(fam, y, ctx, h)], h, ctx, y);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * How the honour's holder wore it in year y: the issued pattern, changed by every later era that
 * re-equipped holders. `changed`: the ribbon or badge differs from the award's; `newer`: today's
 * new awards look different from the holder's (a later cypher, a later regime's effigy).
 */
export function wornAt(h, y, ctx = {}) {
  const fam = familyOf(h, ctx);
  if (!fam) return null;
  const at = eraIndex(fam, h.year ?? y, ctx, h);
  const awarded = render(fam, fam.eras[at], h, ctx, h.year ?? y);
  let worn = awarded;
  let banned = false;
  const notes = [];
  fam.eras.forEach((e, i) => {
    if (i <= at || e.from > y || (e.from <= (h.year ?? y))) return;
    if (e.of && !e.of.includes(at)) return;
    if (e.only && !e.only(ctx, h)) return;
    if (e.ban) { banned = true; return; }
    if (!e.holders) return;
    banned = false;
    const next = render(fam, e, h, ctx, e.from);
    worn = e.holders === 'ribbon' ? { ...worn, ribbon: next.ribbon, stars: next.stars, dots: next.dots } : { ...next, badge: { ...next.badge, cypherText: worn.badge.cypherText ?? next.badge.cypherText } };
    if (e.note) notes.push(e.note);
  });
  if (banned) notes.push(fam.eras.find((e) => e.ban)?.note ?? 'not worn');
  const issuedNow = patternAt(h, y, ctx);
  const changed = !same(worn.ribbon, awarded.ribbon) || !same(worn.badge, awarded.badge);
  const newer = Boolean(issuedNow) && (!same(issuedNow.badge, worn.badge) || !same(issuedNow.ribbon, worn.ribbon));
  return { ...worn, awarded, issuedNow, changed, newer, banned, notes };
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

const METAL = { gold: GOLD, silver: SILVER, bronze: BRONZE };
const f = (n) => Number(n.toFixed(2));
const rot = (pts, cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]) => `${f(cx + r * (x * Math.cos(a) - y * Math.sin(a)))},${f(cy + r * (x * Math.sin(a) + y * Math.cos(a)))}`).join(' ');
};
const arms = (pts, n, cx, cy, r, fill, stroke, w = 0.5, off = 0) => Array.from({ length: n }, (_, i) => `<polygon points="${rot(pts, cx, cy, r, off + (360 / n) * i)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
const starPts = (n, inner) => Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI / n) * i - Math.PI / 2; const r = i % 2 ? inner : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
const crown = (cx, cy, s, col) => `<path d="M${f(cx - s)} ${f(cy + s * 0.5)} L${f(cx - s)} ${f(cy - s * 0.3)} L${f(cx - s * 0.5)} ${f(cy + s * 0.1)} L${f(cx)} ${f(cy - s * 0.6)} L${f(cx + s * 0.5)} ${f(cy + s * 0.1)} L${f(cx + s)} ${f(cy - s * 0.3)} L${f(cx + s)} ${f(cy + s * 0.5)} Z" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".25"/>`;

function topPiece(kind, cx, cy, m) {
  switch (kind) {
    case 'crown': case 'royal': return crown(cx, cy, 2.4, kind === 'royal' ? GOLD : m);
    case 'imperial': return `${crown(cx, cy, 2.4, GOLD)}<circle cx="${cx}" cy="${f(cy - 1.9)}" r=".6" fill="${GOLD}"/>`;
    case 'wreath': return `<path d="M${f(cx - 2.6)} ${f(cy - 0.6)} Q${cx} ${f(cy + 2.4)} ${f(cx + 2.6)} ${f(cy - 0.6)}" fill="none" stroke="#2f7d3b" stroke-width="1.1"/>`;
    case 'bar': return `<rect x="${f(cx - 3.2)}" y="${f(cy - 0.9)}" width="6.4" height="1.8" rx=".5" fill="${m}" stroke="rgba(0,0,0,.35)" stroke-width=".25"/>`;
    case 'anchor': return `<path d="M${cx} ${f(cy - 1.8)} V${f(cy + 1.6)} M${f(cx - 1.6)} ${f(cy + 0.6)} Q${cx} ${f(cy + 2.4)} ${f(cx + 1.6)} ${f(cy + 0.6)} M${f(cx - 1)} ${f(cy - 1)} H${f(cx + 1)}" stroke="${m}" stroke-width=".8" fill="none"/>`;
    case 'eagle': return `<path d="M${f(cx - 3.4)} ${f(cy - 0.4)} Q${f(cx - 1.4)} ${f(cy - 1.8)} ${cx} ${f(cy + 0.6)} Q${f(cx + 1.4)} ${f(cy - 1.8)} ${f(cx + 3.4)} ${f(cy - 0.4)} L${cx} ${f(cy + 1.8)} Z" fill="${m}" stroke="rgba(0,0,0,.35)" stroke-width=".25"/>`;
    case 'oak': return `<path d="M${f(cx - 2.8)} ${f(cy + 0.6)} Q${f(cx - 1.4)} ${f(cy - 2.2)} ${cx} ${f(cy + 0.8)} Q${f(cx + 1.4)} ${f(cy - 2.2)} ${f(cx + 2.8)} ${f(cy + 0.6)}" fill="${SILVER}" stroke="rgba(0,0,0,.4)" stroke-width=".25"/>`;
    case 'wings': return `<path d="M${f(cx - 3.4)} ${f(cy)} L${cx} ${f(cy + 1.4)} L${f(cx + 3.4)} ${f(cy)} L${cx} ${f(cy - 0.8)} Z" fill="${m}" stroke="rgba(0,0,0,.35)" stroke-width=".25"/>`;
    default: return '';
  }
}
function centrePiece(c, cx, cy, r, m, cypherText) {
  if (!c && !cypherText) return '';
  const fill = c?.fill ?? m;
  let s = `<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="${fill}" stroke="${m}" stroke-width=".45"/>`;
  if (c?.swastika) {
    // The 1939 cross's centre (drawn as issued; historical record).
    const d = r * 0.55;
    s += `<path d="M${f(cx - d)} ${f(cy - d)} L${cx} ${f(cy - d)} L${cx} ${f(cy + d)} L${f(cx + d)} ${f(cy + d)} M${f(cx + d)} ${f(cy - d)} L${f(cx + d)} ${cy} L${f(cx - d)} ${cy} L${f(cx - d)} ${f(cy + d)}" stroke="${SILVER}" stroke-width=".55" fill="none" transform="rotate(45 ${cx} ${cy})"/>`;
  } else if (c?.oak) {
    s += [-0.5, 0, 0.5].map((dx) => `<ellipse cx="${f(cx + dx * r)}" cy="${f(cy + (dx ? 0.15 : -0.2) * r)}" rx="${f(r * 0.22)}" ry="${f(r * 0.5)}" fill="${SILVER}" transform="rotate(${dx * 50} ${f(cx + dx * r)} ${cy})"/>`).join('');
  } else {
    const g = cypherText ?? c?.glyph;
    if (g) s += `<text x="${cx}" y="${f(cy + r * 0.38)}" font-size="${f(r * (g.length > 3 ? 0.62 : g.length > 1 ? 0.85 : 1.1))}" text-anchor="middle" font-family="serif" font-weight="700" fill="${fill === GOLD || fill === SILVER ? '#3a2a10' : '#f4ecd6'}">${g.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
  }
  return s;
}
function badgeArt(b, cx, cy, r) {
  const m = METAL[b.metal] ?? GOLD;
  const fill = b.fill ?? m;
  const edge = 'rgba(0,0,0,.45)';
  let s = '';
  if (b.wreath) s += `<circle cx="${cx}" cy="${cy}" r="${f(r * 1.02)}" fill="none" stroke="#2f7d3b" stroke-width="${f(r * 0.16)}"/>`;
  switch (b.shape) {
    case 'pattee': s += arms([[-0.2, -0.2], [-0.55, -1], [0.55, -1], [0.2, -0.2]], 4, cx, cy, r, fill, fill === BLACK ? SILVER : edge, fill === BLACK ? 0.7 : 0.4); break;
    case 'patonce': s += arms([[-0.18, -0.18], [-0.3, -0.75], [-0.6, -0.9], [-0.22, -0.92], [0, -1.05], [0.22, -0.92], [0.6, -0.9], [0.3, -0.75], [0.18, -0.18]], 4, cx, cy, r, b.metal === 'silver' ? SILVER : '#d9cfae', edge, 0.35); break;
    case 'ornate': s += `${arms([[-0.18, -0.18], [-0.4, -0.95], [0.4, -0.95], [0.18, -0.18]], 4, cx, cy, r, SILVER, '#7d848c', 0.4)}${[0, 90, 180, 270].map((d) => { const a = ((d - 90) * Math.PI) / 180; return crown(f(cx + Math.cos(a) * r * 0.95), f(cy + Math.sin(a) * r * 0.95), r * 0.2, SILVER); }).join('')}`; break;
    case 'plain': s += arms([[-0.22, -0.22], [-0.22, -1], [0.22, -1], [0.22, -0.22]], 4, cx, cy, r, SILVER, edge, 0.35); break;
    case 'forked5': s += arms([[0, -0.2], [-0.4, -1], [0, -0.78], [0.4, -1]], 5, cx, cy, r, '#f6f4ee', m, 0.45); break;
    case 'star5': s += `<polygon points="${rot(starPts(5, 0.45), cx, cy, r, 180)}" fill="${m}" stroke="${edge}" stroke-width=".35"/>`; break;
    case 'maltese': s += arms([[0, -0.15], [-0.62, -1], [0, -0.72], [0.62, -1]], 4, cx, cy, r, fill, m, 0.45); break;
    case 'goldStar': s += `<polygon points="${rot(starPts(5, 0.42), cx, cy, r, 0)}" fill="${GOLD}" stroke="#7a5a10" stroke-width=".4"/>`; break;
    case 'star8': s += `<polygon points="${rot(starPts(8, 0.55), cx, cy, r, 0)}" fill="${m}" stroke="${edge}" stroke-width=".35"/>`; break;
    case 'redStar': s += `<polygon points="${rot(starPts(5, 0.45), cx, cy, r, 0)}" fill="#b3122a" stroke="${SILVER}" stroke-width=".6"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.32)}" fill="${SILVER}"/>`; break;
    case 'snowflake': s += [0, 60, 120].map((d) => `<rect x="${f(cx - r * 0.2)}" y="${f(cy - r)}" width="${f(r * 0.4)}" height="${f(r * 2)}" rx="${f(r * 0.08)}" fill="#f6f4ee" stroke="${GOLD}" stroke-width=".35" transform="rotate(${d} ${cx} ${cy})"/>`).join(''); break;
    case 'heart': s += `<path d="M${cx} ${f(cy + r)} C${f(cx - r * 1.6)} ${f(cy - r * 0.1)} ${f(cx - r * 0.7)} ${f(cy - r * 1.3)} ${cx} ${f(cy - r * 0.45)} C${f(cx + r * 0.7)} ${f(cy - r * 1.3)} ${f(cx + r * 1.6)} ${f(cy - r * 0.1)} ${cx} ${f(cy + r)} Z" fill="${fill}" stroke="${GOLD}" stroke-width=".7"/><circle cx="${cx}" cy="${f(cy - r * 0.1)}" r="${f(r * 0.3)}" fill="${GOLD}"/>`; break;
    case 'chevron': s += `<path d="M${f(cx - r)} ${f(cy + r * 0.3)} L${cx} ${f(cy - r * 0.6)} L${f(cx + r)} ${f(cy + r * 0.3)}" stroke="${GOLD}" stroke-width="${f(r * 0.45)}" fill="none"/>`; break;
    default: s += `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.88)}" fill="${m}" stroke="${b.ring ?? edge}" stroke-width="${b.ring ? f(r * 0.22) : 0.4}"/>`;
  }
  const centreR = b.shape === 'disc' ? r * 0.5 : r * 0.32;
  if (!['redStar', 'heart', 'chevron', 'goldStar', 'maltese'].includes(b.shape)) s += centrePiece(b.centre, cx, cy, centreR, m, b.cypherText);
  if (b.mark) s += `<text x="${cx}" y="${f(cy + r * 0.86)}" font-size="${f(r * 0.34)}" text-anchor="middle" font-family="sans-serif" fill="${SILVER}">${b.mark}</text>`;
  return s;
}
function ribbonArt(p, x, y, w, h) {
  if (!p.ribbon) return '';
  const total = p.ribbon.reduce((n, [, wd]) => n + wd, 0);
  let at = x;
  let s = '';
  for (const [col, wd] of p.ribbon) { const ww = (wd / total) * w; s += `<rect x="${f(at)}" y="${y}" width="${f(ww + 0.02)}" height="${h}" fill="${col}"/>`; at += ww; }
  const spots = p.stars ? WHITE : p.dots;
  if (spots) s += [0.25, 0.5, 0.75].map((k) => `<circle cx="${f(x + w * k)}" cy="${f(y + h / 2)}" r="${f(Math.min(w, h) * 0.09)}" fill="${spots}"/>`).join('');
  return `${s}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width=".3"/>`;
}
/** A badge alone (for a neck badge, a sash's badge or a breast star drawn on the uniform). */
export const badgeOnly = (b, cx, cy, r) => badgeArt(b ?? {}, cx, cy, r);
/** One medal: its ribbon (or neck ribbon), the badge below. viewBox 20×34. */
export function medalArt(p, x = 0, y = 0) {
  if (!p) return '';
  const b = p.badge ?? {};
  const m = METAL[b.metal] ?? GOLD;
  const cy = y + (p.ribbon ? 23 : 15);
  let s = '';
  if (p.ribbon && b.neck) s += `<path d="M${x + 3} ${y} L${x + 8.6} ${y + 12} L${x + 11.4} ${y + 12} L${x + 17} ${y} Z" fill="${p.ribbon[Math.floor(p.ribbon.length / 2)][0]}" stroke="rgba(0,0,0,.3)" stroke-width=".3"/>${p.stars ? [7, 10, 13].map((cx) => `<circle cx="${x + cx}" cy="${y + 4}" r=".7" fill="#fff"/>`).join('') : ''}`;
  else if (p.ribbon) s += ribbonArt(p, x + 4, y, 12, 11);
  if (b.top) s += topPiece(b.top, x + 10, cy - 9.6, m);
  else if (p.ribbon) s += `<rect x="${x + 9.4}" y="${y + 11}" width="1.2" height="3" fill="${m}"/>`;
  s += badgeArt(b, x + 10, cy, 7);
  if (b.screw) s += `<circle cx="${x + 10}" cy="${cy}" r="1" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".2"/>`;
  return s;
}
export function medalSvg(p, { width = 30, title = '' } = {}) {
  if (!p) return '';
  const h = Math.round((width * 34) / 20);
  return `<svg class="honour-art" viewBox="0 0 20 34" width="${width}" height="${h}" role="img" aria-label="${(title || p.label).replace(/"/g, '&quot;')}">${medalArt(p)}</svg>`;
}
