/**
 * Your coat of arms, and how your life changes it.
 *
 * The shield is the family's: tinctures, a division, an ordinary and a charge, drawn from the
 * surname, so parents, children and heirs share it. Around it, the achievement grows with the
 * life you lead:
 *   helm        an esquire's steel helm in profile; a knight's open visor; a peer's silver
 *               barred helm; a royal's gold one. Clergy bear an ecclesiastical hat instead
 *               (black for a priest, green with tassels for a bishop, red for a cardinal), and a
 *               pope the tiara and crossed keys.
 *   coronet     a peer's or titled noble's coronet of rank (baron to duke); the crown for royals
 *   circlet     the highest order of chivalry, in its ribbon's colours, around the shield
 *               (the Garter's blue garter and motto, a Grand Cross's circlet)
 *   badges      lesser orders and the highest gallantry awards, hung below the shield
 *   supporters  for peers, Knights and Dames Grand Cross, royals and heads of government
 *   behind      crossed swords for a general, anchors for an admiral, wings for an air marshal,
 *               batons for a field marshal
 *   motto       the family's, on a scroll
 * Who bears arms at all, and how you get them, depends on the country (AUTHORITIES): royals,
 * peers and titled nobles inherit theirs; anyone else applies — a grant from a heraldic
 * authority (the College of Arms, Canada's Heraldic Authority, Ireland's Chief Herald) for
 * those who qualify, registration where anyone may (Belgium, South Africa, Spain), burgher arms
 * recorded in a roll (Germany, the Low Countries, the Nordics, Central Europe), or simply
 * assumed where no authority exists. Japan has no shields: every family has its kamon.
 * Arms once granted pass to your heirs; bishops, cardinals and popes bear arms by their office.
 *
 * New grants are designed from the life (world/HeraldicDesign.js): a pun on the name, the work,
 * home and faith, and a motto. Old family arms keep the family's shield, with a mark of cadency
 * for a younger son; a married woman's arms are impaled with her husband's, and a woman unmarried
 * or widowed bears hers on a lozenge (until the heralds allowed women shields); an heiress's
 * children quarter her arms; a rare augmentation of honour adds a canton.
 *
 * state.arms = { granted: { age, authority, how, design?, lastName?, inherited?, adopted? },
 *                pending: { age, authority }, maternal?: { lastName, design? } }
 */
import { RANKS } from './Peerage.js';
import { repIn } from '../life/Reputation.js';
import { priceLevel } from './Countries.js';
import { titlesOf, TITLE_MARKET } from './BoughtTitles.js';
import { FOREIGN_CITIES } from './Countries.js';
import { yearNow } from './Eras.js';
import { TRADITIONS } from '../community/Religions.js';
import { designFrom, careerOf, homeOf, faithOf, cadencyMark, CADENCY_NAME, ordinal, contrastTo } from './HeraldicDesign.js';

export const TINCTURES = {
  or: { name: 'Or', hex: '#e2b52f', metal: true }, argent: { name: 'Argent', hex: '#f1f1ee', metal: true },
  gules: { name: 'Gules', hex: '#c0242f' }, azure: { name: 'Azure', hex: '#2456a6' }, vert: { name: 'Vert', hex: '#1f7a3e' },
  sable: { name: 'Sable', hex: '#26262b' }, purpure: { name: 'Purpure', hex: '#6d3d93' },
  // A fur, for mantling linings: white with black ermine spots.
  ermine: { name: 'Ermine', hex: '#f6f3ea', fur: true },
};
const METALS = ['or', 'argent'];
const COLOURS = ['gules', 'azure', 'vert', 'sable', 'purpure'];
export const DIVISIONS = { plain: '', perPale: 'per pale', perFess: 'per fess', perBend: 'per bend', quarterly: 'quarterly', perChevron: 'per chevron' };
export const ORDINARIES = { none: '', fess: 'a fess', pale: 'a pale', bend: 'a bend', chevron: 'a chevron', cross: 'a cross', saltire: 'a saltire', chief: 'a chief' };
/** Charges, by their blazon name (singular, plural): each is drawn as a shape (ui/Arms.js), never a font glyph. */
export const CHARGES = {
  mullet: ['mullet', 'mullets'], estoile: ['estoile', 'estoiles'], crescent: ['crescent', 'crescents'], fleur: ['fleur-de-lis', 'fleurs-de-lis'],
  rose: ['rose', 'roses'], tower: ['tower', 'towers'], horse: ['horse rampant', 'horses rampant'], cross: ['cross formée', 'crosses formée'],
  anchor: ['anchor', 'anchors'], sun: ['sun in splendour', 'suns in splendour'], heart: ['heart', 'hearts'], lion: ['lion rampant', 'lions rampant'], key: ['key', 'keys'],
  // For arms designed from a life (world/HeraldicDesign.js), and the marks of cadency.
  arrow: ['arrow', 'arrows'], hammer: ['hammer', 'hammers'], millrind: ['millrind', 'millrinds'], bell: ['bell', 'bells'],
  fox: ['fox passant', 'foxes passant'], wolf: ['wolf passant', 'wolves passant'], stag: ['stag salient', 'stags salient'], eagle: ['eagle displayed', 'eagles displayed'],
  swan: ['swan', 'swans'], crane: ['crane', 'cranes'], martlet: ['martlet', 'martlets'], cock: ['cock', 'cocks'], tree: ['oak tree eradicated', 'oak trees eradicated'],
  ship: ['lymphad', 'lymphads'], garb: ['garb', 'garbs'], shears: ['pair of shears', 'pairs of shears'], fish: ['fish naiant', 'fishes naiant'], wheel: ['cartwheel', 'cartwheels'],
  crown: ['crown', 'crowns'], sword: ['sword erect', 'swords erect'], thistle: ['thistle slipped', 'thistles slipped'],
  rod: ['rod of Aesculapius', 'rods of Aesculapius'], lamp: ['lamp inflamed', 'lamps inflamed'], scales: ['pair of scales', 'pairs of scales'], book: ['book open', 'books open'],
  quill: ['quill pen', 'quill pens'], ladder: ['scaling ladder', 'scaling ladders'], cog: ['cogwheel', 'cogwheels'],
  shamrock: ['shamrock', 'shamrocks'], maple: ['maple leaf', 'maple leaves'], wattle: ['sprig of wattle', 'sprigs of wattle'], fern: ['fern frond', 'fern fronds'], magen: ['Magen David', 'Magen Davids'],
  label: ['label of three points', 'labels of three points'], annulet: ['annulet', 'annulets'], crossMoline: ['cross moline', 'crosses moline'], octofoil: ['octofoil', 'octofoils'], links: ['pair of chain links interlaced', 'pairs of chain links interlaced'],
};
/** The charges a family's surname can fall on (fixed, so a family's shield never changes as charges are added). */
const FAMILY_CHARGES = ['mullet', 'estoile', 'crescent', 'fleur', 'rose', 'tower', 'horse', 'cross', 'anchor', 'sun', 'heart', 'lion', 'key'];
const MOTTOES = ['Fortis et fidelis', 'Semper paratus', 'Virtute et labore', 'Per ardua', 'Fide et fortitudine', 'Nil desperandum', 'Spero meliora', 'Labor omnia vincit', 'Veritas vincit',
  'Audaces fortuna juvat', 'Lux in tenebris', 'Constantia et fide', 'Dum spiro spero', 'Honor et virtus', 'Ad astra', 'Pro patria', 'Ex unitate vires', 'Festina lente'];
/** Supporters, chosen from the charge (a tower's griffins, a key's stags, an anchor's sea-horses); otherwise the country's usual beasts. */
const SUPPORTERS = { lion: 'lions', horse: 'horses', tower: 'griffins', key: 'stags', anchor: 'sea-horses', stag: 'stags', eagle: 'eagles', ship: 'sea-horses' };
const EAGLE_LANDS = new Set(['DE', 'AT', 'PL', 'RU', 'CZ', 'SK', 'RS', 'AL', 'ME', 'LI']);
// Australians' arms commonly take the kangaroo as a supporter (it never goes on the shield itself).
export const supporterKind = (charge, cc) => SUPPORTERS[charge] ?? (EAGLE_LANDS.has(cc) ? 'eagles' : cc === 'AU' ? 'kangaroos' : 'lions');

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const pick = (h, list, salt) => list[(h >>> salt) % list.length];

/* ------------------------------------------------------------------ */
/* Who grants arms, where                                              */
/* ------------------------------------------------------------------ */

const isOfficer = (s) => [...(s.military?.history ?? []), s.military?.service].some((t) => t && t.track === 'officer');
const degree = (s) => (s.education?.degrees ?? []).some((d) => ['bachelor', 'master', 'doctorate', 'professional'].includes(d.type));
const peakGrade = (s) => [...(s.career?.history ?? []), s.career?.job].filter(Boolean).reduce((m, j) => Math.max(m, j.peakGrade ?? j.grade ?? 0), 0);
const anyOffice = (s) => Boolean(s.politics?.office) || (s.politics?.history ?? []).length > 0;
const anyOrder = (s) => (s.honors ?? []).some((h) => h.order || h.prefix || /Order|Medal of Freedom|Cross/.test(h.name ?? ''));
/** The College of Arms' test: "eminence" — honours, a commission, public office, or a degree and real professional standing. */
function eminent(s) {
  if (anyOrder(s)) return 'your honours';
  if (isOfficer(s)) return 'your commission as an officer';
  if (anyOffice(s)) return 'public office';
  if (degree(s) && peakGrade(s) >= 6) return 'a degree and professional standing';
  return null;
}
/** Canada's test: a contribution to your community. */
function contributed(s) {
  return eminent(s) ?? (repIn(s, 'neighbourhood') >= 65 ? 'your standing in the community' : (s.civic?.volunteerYears ?? 0) >= 5 ? 'years of volunteering' : null);
}
const COLLEGE = { authority: 'the College of Arms', how: 'grant', cost: 9500, years: 1, test: eminent, bar: 'The heralds grant arms to people of standing: an honour, a commission, public office, or a degree with a senior career.' };
const BURGHER = (roll) => ({ authority: roll, how: 'roll', cost: 180, years: 0, test: () => 'citizens may adopt arms of their own', bar: 'Anyone may adopt arms and record them in the roll.' });
export const AUTHORITIES = {
  GB: COLLEGE, AU: COLLEGE, NZ: COLLEGE, JM: COLLEGE, BS: COLLEGE, PG: COLLEGE, SB: COLLEGE, TO: COLLEGE, BZ: COLLEGE,
  CA: { authority: 'the Canadian Heraldic Authority', how: 'grant', cost: 1500, years: 1, test: contributed, bar: 'Canadians who have contributed to their community may petition the Chief Herald of Canada.' },
  IE: { authority: 'the Chief Herald of Ireland', how: 'grant', cost: 4000, years: 1, test: (s) => eminent(s) ?? (degree(s) ? 'your standing' : null), bar: 'The Chief Herald grants arms to people of Irish birth or descent with some standing.' },
  ZA: { authority: 'the Bureau of Heraldry', how: 'register', cost: 120, years: 0, test: () => 'anyone may register arms', bar: 'Anyone may register arms with the Bureau of Heraldry.' },
  BE: { authority: 'the heraldic council', how: 'register', cost: 400, years: 0, test: () => 'any citizen may have arms registered', bar: 'The Flemish and Walloon heraldic councils register arms for private citizens.' },
  ES: { authority: 'the Cronista Rey de Armas', how: 'register', cost: 900, years: 0, test: () => 'any citizen may have arms certified', bar: 'The king of arms certifies arms for private families.' },
  ...Object.fromEntries(['DE', 'AT', 'CH', 'NL', 'LU', 'DK', 'NO', 'SE', 'FI', 'IS', 'PL', 'CZ', 'SK', 'HU', 'EE', 'LV', 'LT', 'SI', 'HR'].map((cc) => [cc, BURGHER({ DE: 'the Deutsche Wappenrolle', AT: 'the Austrian heraldic roll', CH: 'the cantonal armorial', NL: 'the Centraal Bureau voor Genealogie', SE: 'the Swedish heraldic roll', DK: 'the Danish heraldic roll', NO: 'the Norwegian heraldic roll', FI: 'the Finnish heraldic roll', PL: 'the Polish heraldic roll' }[cc] ?? 'the national heraldic roll')])),
  JP: { authority: null, how: 'mon', cost: 0, years: 0, test: () => 'every family has its kamon', bar: 'Japanese families bear a kamon — a family crest — rather than a shield.' },
};
const ASSUME = { authority: null, how: 'assume', cost: 0, years: 0, test: () => 'no authority regulates arms here', bar: 'No heraldic authority here: you may adopt arms of your own.' };
export const authorityFor = (cc) => AUTHORITIES[cc] ?? ASSUME;

/** Whether you bear arms, and why. */
export function bearsArms(state) {
  const cc = state.character.countryId ?? 'US';
  if (state.royal) return { yes: true, why: 'the royal house' };
  if (state.character.peerage) return { yes: true, why: 'your peerage' };
  if (state.noble) return { yes: true, why: 'a titled family' };
  if (state.character.baronetcy) return { yes: true, why: 'your baronetcy' };
  if (titlesOf(state).some((t) => t.kind === 'feudal')) return { yes: true, why: 'your Scottish feudal barony (the Lord Lyon\'s grant)' };
  if (state.arms?.granted) return { yes: true, why: state.arms.granted.inherited ? 'arms inherited from your parent' : `${state.arms.granted.how === 'assume' ? 'arms you adopted' : `arms ${state.arms.granted.how === 'grant' ? 'granted by' : 'recorded with'} ${state.arms.granted.authority}`}` };
  if (state.holySee?.pope || state.holySee?.cardinal || state.community?.orders?.grade === 'bishop') return { yes: true, why: 'your office in the Church' };
  if (authorityFor(cc).how === 'mon') return { yes: true, why: 'the family kamon' };
  return { yes: false, why: null };
}

/** What applying would take, here and now. */
export function applicationFor(state) {
  const cc = state.character.countryId ?? 'US';
  const a = authorityFor(cc);
  const reason = a.test(state);
  return { ...a, cost: Math.round(a.cost * priceLevel(state)), ok: Boolean(reason) && state.character.age >= 18, reason, pending: state.arms?.pending ?? null };
}

/** The family's shield, from the surname: the same for everyone who bears the name. */
export function familyShield(lastName = 'Smith') {
  const h = hash(String(lastName).toLowerCase());
  const metalField = h % 2 === 0;
  const field = metalField ? pick(h, METALS, 3) : pick(h, COLOURS, 3);
  const second = metalField ? pick(h, COLOURS, 7) : pick(h, METALS, 7);
  const division = pick(h, Object.keys(DIVISIONS), 11);
  // No chief on a divided field (its charges would be counterchanged into the chief itself).
  let ordinary = division === 'quarterly' ? 'none' : pick(h, Object.keys(ORDINARIES), 14);
  if (division !== 'plain' && ordinary === 'chief') ordinary = 'none';
  const charge = pick(h, FAMILY_CHARGES, 18);
  let count = [1, 1, 2, 3, 3][(h >>> 22) % 5];
  // Charges set around an ordinary come in twos or threes (three around a chevron).
  if (!['none', 'chief'].includes(ordinary)) count = ordinary === 'chevron' ? 3 : Math.max(2, count);
  // Rule of tincture: metal on colour, colour on metal — the ordinary and the charges take the other kind.
  return { field, second, division, ordinary, charge, count, motto: pick(h, MOTTOES, 25) };
}

const honorsOf = (s) => s.honors ?? [];
/** As many insignia as qualify hang below the shield (the row fits seven). */
const MAX_BADGES = 7;
/** A ribbon as stripes [[colour, width]], whatever form the honour stores it in. */
const stripes = (ribbon, fallback) => (Array.isArray(ribbon) && ribbon.length ? ribbon.map((s) => (Array.isArray(s) ? [s[0], s[1] ?? 1] : [s, 1])) : [[fallback, 1]]);
/** The ribbon's main colour: its first stripe that isn't a grade's gold edging or white. */
const mainColour = (ribbon, fallback) => stripes(ribbon, fallback).map(([c]) => c).find((c) => !/^#(d4af37|fff|ffffff)$/i.test(c)) ?? fallback;
const GRAND = /Garter|Thistle|Grand Cross|Grand Officer|Grand Cordon|Grand Collar|Großkreuz|Grand-Croix|Gran Cruz|Gran Croce|Knight Grand|Dame Grand/i;
const COMMANDER = /Knight Commander|Dame Commander|Knight Companion|Lady Companion|Commandeur|Commander of the|Komtur/i;
const VALOUR = /Victoria Cross|Medal of Honor|George Cross|Param Vir Chakra|Cross of Valour/i;
/** Decorations for gallantry or distinguished service (crosses, the gallantry stars): these may hang below the shield. */
const DECORATION = /Cross|Croix|Kreuz|Silver Star|Star of (Gallantry|Courage|Military Valour)|Conspicuous/i;
/** Campaign, service and commemorative medals, commendations and mentions never go on arms. */
const CAMPAIGN = /Service Medal|Campaign|Expedition|Commendation|Mention|Achievement|Good Conduct|Jubilee|Coronation|Long Service|Defence|Defense Service|Operational Service|\d{4}[–-]\d{2,4} Star|War Medal|Victory Medal|Korea Medal|Vietnam Medal|Afghanistan Medal|Campaign Star|commémorative|commemorativa|Ehrenkreuz|NATO Medal/i;

/** The letters an honour carries: its own, or the "(KCB)" closing its name. */
export const lettersOf = (h) => (typeof h.post === 'string' && h.post ? h.post : String(h.baseName ?? h.name ?? '').match(/\(([A-Z]{2,5})\)\s*$/)?.[1] ?? null);
const isOrderHonour = (h) => Boolean(h.order) || h.source === 'order' || /\bOrder\b|Légion d'honneur|Legion of Honour/.test(h.name ?? '');
/** A life peerage comes through the honours list but is a dignity, not an order: it shows as the coronet. */
const isPeerage = (h) => h.tier === 'peer' || /^Life peer/.test(h.name ?? '');

/**
 * The orders whose circlet may surround the arms, and the grades that may use it. Garter and Thistle:
 * every companion. The Bath, St Michael and St George, the Royal Victorian Order, the British Empire
 * and the Indian orders: the top three classes (Grand Cross, Knight or Dame Commander, Companion or
 * Commander); the lower classes hang the badge only. The Order of Canada and the Order of Military
 * Merit: every level. Continental orders (the Légion d'honneur, the Bundesverdienstkreuz…) have no
 * circlet: their badge hangs below the shield on its ribbon.
 * Approximation: the Order of Australia and the New Zealand Order of Merit have no motto, so their
 * circlets carry the order's name, for the knights, dames and companions (AK, AD, AC and AO; GNZM, KNZM, DNZM, CNZM).
 */
export const CIRCLETS = [
  { re: /Garter/, letters: ['KG', 'LG'], motto: 'HONI SOIT QUI MAL Y PENSE', colour: '#1f3f8f', garter: true, pendant: false },
  { re: /Thistle/, letters: ['KT', 'LT'], motto: 'NEMO ME IMPUNE LACESSIT', colour: '#1f6b3a', pendant: false },
  { re: /Order of the Bath/, letters: ['GCB', 'KCB', 'DCB', 'CB'], motto: 'TRIA JUNCTA IN UNO', colour: '#b3122a' },
  { re: /Star of India/, letters: ['GCSI', 'KCSI', 'CSI'], motto: 'HEAVEN\'S LIGHT OUR GUIDE', colour: '#4f8cc9' },
  { re: /St Michael and St George/, letters: ['GCMG', 'KCMG', 'DCMG', 'CMG'], motto: 'AUSPICIUM MELIORIS AEVI', colour: '#1f5fbf' },
  { re: /Indian Empire/, letters: ['GCIE', 'KCIE', 'CIE'], motto: 'IMPERATRICIS AUSPICIIS', colour: '#4b2a7b' },
  { re: /Royal Victorian Order/, letters: ['GCVO', 'KCVO', 'DCVO', 'CVO'], motto: 'VICTORIA', colour: '#1f3f8f' },
  { re: /British Empire/, letters: ['GBE', 'KBE', 'DBE', 'CBE'], motto: 'FOR GOD AND THE EMPIRE', colour: '#c2406f' },
  { re: /Order of Canada/, letters: ['CC', 'OC', 'CM'], motto: 'DESIDERANTES MELIOREM PATRIAM', colour: '#c8102e' },
  { re: /Order of Military Merit/, letters: ['CMM', 'OMM', 'MMM'], motto: 'OFFICIUM ANTE COMMODUM', colour: '#1f3f8f' },
  { re: /Order of Australia/, letters: ['AK', 'AD', 'AC', 'AO'], motto: 'ORDER OF AUSTRALIA', colour: '#1f5fbf' },
  { re: /New Zealand Order of Merit/, letters: ['GNZM', 'KNZM', 'DNZM', 'CNZM'], motto: 'NEW ZEALAND ORDER OF MERIT', colour: '#b3122a' },
];
/** The circlet an honour lets you put round your arms, or null. Honorary (foreign) awards don't. */
export function circletFor(h) {
  if (!h || h.source === 'foreign' || /honorary/i.test(h.name ?? '')) return null;
  const letters = lettersOf(h);
  const text = `${typeof h.order === 'string' ? h.order : ''} ${h.baseName ?? h.name ?? ''}`;
  return CIRCLETS.find((c) => c.re.test(text) && c.letters.includes(letters)) ?? null;
}
/** Grades whose holders are entitled to supporters: the Garter, the Thistle and the Grand Crosses; in Canada, Companions of the Order of Canada and Commanders of the Order of Military Merit. */
const SUPPORTER_LETTERS = new Set(['KG', 'LG', 'KT', 'LT', 'GCB', 'GCSI', 'GCMG', 'GCIE', 'GCVO', 'GBE', 'GNZM', 'CC', 'CMM']);
export const supportersByHonour = (h) => Boolean(h) && h.source !== 'foreign' && SUPPORTER_LETTERS.has(lettersOf(h));

/** Each order's or decoration's badge as it looks (ui/Arms.js draws it); null for an order shown only by its circlet. */
const DESIGNS = [
  [/Garter|Thistle/, null],
  [/Légion d'honneur|Legion of Honour/i, 'legion'], [/Ordre national du Mérite/i, 'onm'],
  [/Victoria Cross/, 'vc'], [/George Cross/, 'gc'], [/Medal of Honor/, 'moh'],
  [/British Empire/, 'obe'], [/Order of the Bath/, 'bath'], [/St Michael and St George/, 'smg'], [/Royal Victorian Order/, 'rvo'],
  [/Order of Merit \(OM\)/, 'om'], [/Companion of Honour/, 'ch'], [/Distinguished Service Order/, 'dso'], [/Knight Bachelor/, 'kb'],
  [/Star of India/, 'star'], [/Indian Empire/, 'rose'],
  [/Order of Australia/, 'australia'], [/Order of Canada/, 'canada'], [/New Zealand Order of Merit/, 'nzom'],
  [/Verdienstorden|Verdienstkreuz|Federal Republic of Germany/, 'bvk'], [/[Mm]erito della Repubblica|Italian Republic/, 'omri'], [/Rising Sun/, 'risingSun'],
  [/Croix de guerre/i, 'croixDeGuerre'], [/Military Cross/, 'mc'], [/Distinguished Flying Cross/, 'dfc'], [/Conspicuous Gallantry Cross/, 'cgc'], [/Distinguished Service Cross/, 'dsc'],
  [/Eagle/, 'eagle'], [/\bStar\b|Étoile|Stern/, 'star'], [/\bSun\b|Soleil/, 'risingSun'],
];
export function badgeDesign(h) {
  const text = `${typeof h.order === 'string' ? h.order : ''} ${h.baseName ?? h.name ?? ''}`;
  const hit = DESIGNS.find(([re]) => re.test(text));
  if (hit) return hit[1];
  return /Medal/.test(text) && !/Order/.test(text) ? 'medal' : 'cross';
}
/** Silver for the lowest grades and the officers' gallantry crosses; gold for the rest; bronze for the VC. */
const badgeMetal = (h, design) => (design === 'vc' ? 'bronze' : /^(Chevalier|Member|Medal) |Military Cross|Distinguished Flying Cross|Distinguished Service Cross|George Cross|Conspicuous Gallantry/.test(h.baseName ?? h.name ?? '') ? 'silver' : 'gold');

/** Which honours hang below the shield: orders (one badge each) and decorations for gallantry, senior first; never campaign or service medals. */
export function armsInsignia(honors) {
  const seen = new Set();
  const out = [];
  const rank = (h) => (VALOUR.test(h.name ?? '') ? -1 : h.precedence ?? 99);
  for (const h of [...honors].sort((a, b) => rank(a) - rank(b))) {
    if (h.declined || isPeerage(h) || h.source === 'honoraryRank' || h.sport) continue;
    const order = isOrderHonour(h);
    const decoration = !order && (VALOUR.test(h.name ?? '') || (DECORATION.test(h.name ?? '') && !CAMPAIGN.test(h.name ?? '')));
    if (!order && !decoration) continue;
    const key = order && typeof h.order === 'string' ? h.order : h.baseName ?? h.name;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(h);
  }
  return out;
}

/** Your peak military grade, branch and track. */
function peakMilitary(s) {
  const tours = [...(s.military?.history ?? []), s.military?.service].filter(Boolean);
  let best = null;
  for (const t of tours) if (t.track === 'officer' && (!best || (t.grade ?? 0) > (best.grade ?? 0))) best = t;
  return best;
}
const BRITISH_STYLE = new Set(['GB', 'IE', 'AU', 'NZ', 'CA']);
const T_ = (t) => TINCTURES[t]?.name ?? t;
const article = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');

/* ------------------------------------------------------------------ */
/* Personal arms: a new design, cadency, marriage, augmentation        */
/* ------------------------------------------------------------------ */

const cityState = (s) => FOREIGN_CITIES[s.character.regionId]?.state ?? null;
const birthCc = (s) => s.migration?.birthCountry ?? s.character.countryId ?? 'US';
/** The name a family's arms go with. Arms descend by blood, not by name: a deed poll or a married name doesn't change them. */
export const bloodName = (s) => s.arms?.granted?.lastName ?? s.character.birthName?.lastName ?? s.character.lastName;
/** New arms designed from this life, as the heralds would now (world/HeraldicDesign.js). */
export function designArms(state) {
  const c = state.character;
  const cc = c.countryId ?? 'US';
  const born = birthCc(state);
  const faith = state.community?.faith;
  return designFrom({
    lastName: bloodName(state), seed: `${c.birthYear ?? 0}|${c.firstName}`, career: careerOf(state),
    home: homeOf(born, born === cc ? cityState(state) : null), faith: faithOf(TRADITIONS[faith?.traditionId]?.group, faith?.attendance),
    cc, stateId: cityState(state), regionId: c.regionId ?? '',
  });
}
/** Your own shield: the grant's design, or the family's (from the surname, for old families and old grants). */
function ownShield(state, bears) {
  const g = state.arms?.granted;
  if (g?.design && bears.yes && !state.royal) return g.design;
  if (!bears.yes && authorityFor(state.character.countryId ?? 'US').how !== 'mon') return designArms(state);
  return familyShield(bloodName(state));
}

/** Where the English marks of cadency are used: the College of Arms' realms, Ireland and Canada. Scotland differences cadets with a bordure. */
const ENGLISH_CADENCY = new Set(['GB', 'IE', 'AU', 'NZ', 'CA', 'JM', 'BS', 'PG', 'SB', 'TO', 'BZ']);
/**
 * The mark of cadency a son bears on his family's arms: the label for the heir while his father
 * lives, then the crescent, mullet, martlet… for younger sons. The head of the family bears none.
 * Daughters bear none (in the English system). Approximation: a son becomes head once no elder
 * brother is living (an elder brother's own sons are not counted); royal cadency (labels by
 * warrant) is not modelled; continental heraldry, with no fixed system, adds nothing.
 */
export function cadencyOf(state) {
  const c = state.character;
  const cc = c.countryId ?? 'US';
  if (c.gender === 'female' || state.royal || c.peerage || c.baronetcy || !ENGLISH_CADENCY.has(cc)) return null;
  const people = state.people?.list ?? [];
  const elder = people.filter((p) => p.relation === 'sibling' && p.gender === 'male' && (p.ageOffset ?? 0) > 0);
  const fatherAlive = people.some((p) => p.relation === 'father' && p.alive);
  const g = state.arms?.granted;
  let n = null;
  if (g?.adopted) n = 'links';
  else if (state.noble) n = state.noble.heir ? (fatherAlive ? 1 : null) : elder.some((p) => p.alive) ? elder.length + 1 : null;
  else if (g?.inherited) n = elder.some((p) => p.alive) ? elder.length + 1 : null;
  if (!n) return null;
  // Approximation: the College of Arms' mark for an adopted child, borne by Royal Licence.
  if (n === 'links') return { mark: 'links', why: 'Two chain links interlaced: the mark for an adopted child, borne by Royal Licence.' };
  const scot = cc === 'GB' && cityState(state) === 'GB-SCT';
  // Approximation: the Lord Lyon matriculates a cadet's arms with a bordure chosen for each line; one plain bordure here.
  if (scot && n > 1) return { bordure: true, n, why: `A bordure: the Lord Lyon's difference for a cadet, the ${ordinal(n)} son.` };
  const mark = cadencyMark(n);
  return { mark, n, why: n === 1 ? 'A label of three points: the heir, while his father lives. It goes when he succeeds.' : `${CADENCY_NAME[mark].replace(/^./, (x) => x.toUpperCase())} for difference: the ${ordinal(n)} son. Only the head of the family bears the arms plain.` };
}

const COLLEGE_LANDS = ['GB', 'AU', 'NZ', 'JM', 'BS', 'PG', 'SB', 'TO', 'BZ'];
/**
 * When women could bear arms on a shield rather than a lozenge: from 1995 under the College of
 * Arms; Canada's Heraldic Authority from its founding in 1988. Approximation: Ireland follows the
 * College's date; elsewhere the lozenge (or oval) stays.
 */
export const womenShieldFrom = (cc) => (COLLEGE_LANDS.includes(cc) || cc === 'IE' ? 1995 : cc === 'CA' ? 1988 : null);
const spouseOf = (s) => (s.people?.list ?? []).find((p) => p.relation === 'spouse' && p.alive);
const lateSpouse = (s) => (s.people?.list ?? []).find((p) => p.relation === 'spouse' && !p.alive);

/** Augmentations of honour by realm: a canton with the national charge. */
const AUGMENT = {
  GB: { tincture: 'gules', charge: 'lion', of: 'or', name: 'the lion of England' }, CA: { tincture: 'argent', charge: 'maple', of: 'gules', name: 'a maple leaf' },
  AU: { tincture: 'azure', charge: 'mullet', of: 'argent', name: 'the Commonwealth Star' }, NZ: { tincture: 'azure', charge: 'fern', of: 'argent', name: 'a silver fern' },
};
/**
 * An augmentation of honour: the sovereign's own addition to the arms, given very rarely (Nelson,
 * Wellington). Approximation: earned by a life with two of: the highest gallantry award; the
 * Garter, Thistle or Order of Merit; a peerage; five-star rank; leading the government.
 */
function augmentationOf(state, cc, honors, mil, offices) {
  const aug = AUGMENT[cc] ?? (COLLEGE_LANDS.includes(cc) ? AUGMENT.GB : null);
  if (!aug) return null;
  const merits = [
    honors.some((h) => VALOUR.test(h.name ?? '') && h.source !== 'foreign'), honors.some((h) => /Garter|Thistle|Order of Merit \(OM\)/.test(h.name ?? '') && h.source !== 'foreign'),
    Boolean(state.character.peerage && state.character.peerage.kind !== 'royal'), (mil?.grade ?? 0) >= 9, offices.some((id) => /_pm$/.test(id)),
  ].filter(Boolean).length;
  return merits >= 2 ? aug : null;
}

/** Everything on your achievement of arms, and why. */
export function armsOf(state) {
  const c = state.character;
  const cc = c.countryId ?? 'US';
  const bears = bearsArms(state);
  const shield = ownShield(state, bears);
  const legend = [];
  const female = c.gender === 'female';
  const g = state.arms?.granted;
  if (bears.yes && shield.why) legend.push(`✒️ ${g?.inherited ? `From the grant to your forebear: ${shield.why.replace(/\byour\b/g, 'their')}` : shield.why}`);
  if (bears.yes && g?.lastName && c.lastName !== g.lastName && !female) legend.push(`🩸 Arms go by blood, not by name: as ${c.lastName} you still bear the arms of ${g.lastName}.`);
  const royal = state.royal;
  const peer = c.peerage;
  const noble = state.noble && !state.noble.heir ? state.noble : null;
  const honors = honorsOf(state);
  const orders = honors.filter((h) => h.order || h.prefix || GRAND.test(h.name) || COMMANDER.test(h.name));
  const knighted = Boolean(c.style?.prefix && /^(Sir|Dame)$/.test(c.style.prefix)) || orders.some((h) => h.prefix);
  const clergy = state.community?.orders && !state.community.orders.laicized ? state.community.orders.grade : null;
  const pope = Boolean(state.holySee?.pope);
  const cardinal = Boolean(state.holySee?.cardinal) || (state.career?.job?.professionId === 'catholicClergy' && state.career.job.levelId === 'cardinal');

  // The crown or coronet.
  let coronet = null;
  if (royal) { coronet = royal.reigning ? 'sovereign' : royal.line === 1 ? 'heir' : 'royal'; legend.push(royal.reigning ? '👑 The crown: you reign.' : '👑 A royal coronet: a member of the royal house.'); }
  else if (peer || noble) {
    coronet = (peer ?? noble).rank;
    legend.push(`🎩 The coronet of ${/^[aeiou]/i.test(RANKS[coronet]?.male ?? '') ? 'an' : 'a'} ${RANKS[coronet]?.[female ? 'female' : 'male'] ?? 'peer'}${peer?.kind === 'life' ? ' (a life peerage)' : ''}.`);
  }

  // Titles beyond the peerage (world/BoughtTitles.js).
  const owned = titlesOf(state);
  const baronet = Boolean(c.baronetcy);
  if (baronet) legend.push(`✋ The badge of a baronet on the shield: the red hand of Ulster${c.baronetcy.number > 1 ? `, borne by the ${c.baronetcy.number}${[, 'st', 'nd', 'rd'][(c.baronetcy.number % 100 >> 3 ^ 1) && c.baronetcy.number % 10] || 'th'} baronet` : ''}.`);
  const chapeau = !coronet && owned.some((t) => t.kind === 'feudal');
  if (chapeau) legend.push('🧢 A chapeau gules, turned up ermine: the Lord Lyon\'s mark of a Scottish feudal baron.');
  if (!coronet && owned.some((t) => t.kind === 'papal')) { coronet = 'earl'; legend.push(`🎩 A count's coronet of nine pearls: a papal ${female ? 'countess' : 'count'}.`); }
  if (owned.some((t) => t.kind === 'manor')) legend.push('📜 A lordship of the manor is property, not a dignity: it adds nothing to the arms.');
  if (owned.some((t) => TITLE_MARKET[t.kind]?.fake)) legend.push('🎭 Novelty titles carry no arms: no herald recognises them.');

  // Women bore no helm or crest until the heralds allowed them shields (the sovereign excepted).
  const year = yearNow(state);
  const shieldYear = womenShieldFrom(cc);
  const womanNoCrest = female && !royal?.reigning && (shieldYear == null || year < shieldYear);
  // The helm, or the hat for clergy: a gentleman's steel helm in profile, visor closed; a knight's or
  // baronet's affronty with the visor open; a peer's silver helm with gold bars; the sovereign's of gold.
  let helm = 'esquire';
  let hat = null;
  if (pope) { hat = 'tiara'; helm = null; legend.push('🗝️ The papal tiara and the crossed keys of Peter.'); }
  else if (cardinal) { hat = 'cardinal'; helm = null; legend.push('🎓 A cardinal\'s red hat, with fifteen tassels a side.'); }
  else if (clergy === 'bishop') { hat = 'bishop'; helm = null; legend.push('🎓 A bishop\'s green hat with six tassels a side.'); }
  else if (clergy === 'priest' || clergy === 'deacon' || clergy === 'minister') { hat = 'priest'; helm = null; legend.push('🎓 A priest\'s black hat in place of a helm.'); }
  else if (royal) helm = 'royal';
  else if (peer || noble) helm = 'peer';
  else if ((knighted || baronet) && !womanNoCrest) { helm = 'knight'; legend.push(`⚔️ A knight's helm, visor open: ${female ? 'Dame' : 'Sir'} ${c.firstName}${baronet && !knighted ? ', a baronet' : ''}.`); }

  // Mantling and crest: the livery colours (the shield's colour, lined with its metal); a peer's
  // mantling is gules doubled ermine, the royal mantling Or doubled ermine.
  const metal = METALS.includes(shield.field) ? shield.field : shield.second;
  const colour = METALS.includes(shield.field) ? shield.second : shield.field;
  const britishPeer = Boolean(peer) || (noble && BRITISH_STYLE.has(cc));
  const mantling = helm ? (royal ? { outside: 'or', lining: 'ermine' } : britishPeer ? { outside: 'gules', lining: 'ermine' } : { outside: colour, lining: metal }) : null;
  // Women: married, the arms impaled with the husband's (his on the dexter side); unmarried or
  // widowed, on a lozenge, without helm or crest, until the heralds allowed women shields.
  const husband = female ? spouseOf(state) : null;
  const late = female && !husband ? lateSpouse(state) : null;
  const partner = [husband, late].find((p) => p && p.gender === 'male' && p.lastName);
  const lozenge = female && !royal?.reigning && !husband && (shieldYear == null || year < shieldYear);
  let marshal = null;
  if (partner && bears.yes && !royal) {
    // Approximation: the husband's family arms are taken from his surname.
    marshal = { kind: 'impaled', dexter: familyShield(partner.lastName), sinister: shield };
    legend.push(`💍 ${husband ? 'Married' : 'Widowed'}: your arms impaled with those of ${partner.lastName}, his on the dexter side.`);
  } else if (state.arms?.maternal && bears.yes) {
    const m = state.arms.maternal;
    marshal = { kind: 'quarterly', one: shield, two: m.design ?? familyShield(m.lastName) };
    legend.push(`🧬 Quarterly with the arms of ${m.lastName}: your mother was a heraldic heiress, with no brothers to carry them on.`);
  }
  if (lozenge && bears.yes) { helm = null; legend.push(`🔶 On a lozenge, with no helm or crest: a ${late ? 'widow\'s' : 'single woman\'s'} arms${shieldYear ? ` (women may bear a shield from ${shieldYear})` : ''}.`); }
  else if (womanNoCrest && helm && bears.yes) helm = null;
  const cadency = bears.yes && !female ? cadencyOf(state) : null;
  if (cadency) legend.push(`${cadency.bordure ? '🔲' : '🔱'} ${cadency.why}`);
  if (bears.yes && !female && g?.inherited && !cadency && ENGLISH_CADENCY.has(cc)) legend.push('👑 Head of the family: you bear the arms plain, without a mark of cadency.');

  const crestCharge = shield.crestCharge ?? shield.charge;
  const crest = helm ? { charge: crestCharge, tincture: metal, wreath: [metal, colour] } : null;
  if (crest) legend.push(`🪖 On the helm, ${royal ? 'the crown' : `a wreath ${T_(metal)} and ${T_(colour)}`} and the crest, ${article(CHARGES[crestCharge][0])} ${CHARGES[crestCharge][0]} ${T_(metal)}; the mantling ${T_(mantling.outside)} doubled ${T_(mantling.lining)}.`);

  // Orders: the senior one with a circlet surrounds the shield (its badge hangs from it); every
  // other order and each gallantry decoration hangs its badge below. Campaign medals don't appear.
  const insignia = armsInsignia(honors);
  const ringed = insignia.map((h) => [h, circletFor(h)]).find(([, ci]) => ci);
  const circlet = ringed ? { name: (ringed[0].baseName ?? ringed[0].name).replace(/\s*\([^)]*\)/g, ''), order: ringed[1].re.source, colour: ringed[1].colour, motto: ringed[1].motto, garter: Boolean(ringed[1].garter) } : null;
  if (circlet) legend.push(`🎗️ Round the shield, the circlet of your order, with its motto: ${circlet.name}.`);
  const badges = [];
  for (const h of insignia) {
    const design = badgeDesign(h);
    if (!design) continue;
    badges.push({ name: h.name, design, metal: badgeMetal(h, design), colour: mainColour(h.ribbon, '#6b4fa0'), ribbon: stripes(h.ribbon, mainColour(h.ribbon, '#6b4fa0')), valour: VALOUR.test(h.name ?? ''), year: h.year ?? null, pendant: Boolean(ringed && h === ringed[0]) });
  }

  // Supporters: royals, peers and titled nobles; the Garter, the Thistle and Grand Crosses; and the
  // Crown's representatives (a governor-general; a Canadian lieutenant governor).
  const mil = peakMilitary(state);
  const fieldMarshal = (mil?.grade ?? 0) >= 9;
  const offices = [state.politics?.office?.id, ...(state.politics?.history ?? []).map((h) => h.officeId)].filter(Boolean);
  const governorGeneral = offices.some((id) => /_gg$/.test(id));
  const viceRegal = governorGeneral || offices.some((id) => /^ca_lg$/.test(id));
  if (governorGeneral) badges.unshift({ name: 'The vice-regal badge', design: 'viceRegal', metal: 'gold', colour: '#1f2b6f', ribbon: [['#1f2b6f', 1]], viceRegal: true });
  // The circlet's own badge stays (it hangs from the circlet); the row below keeps seven at most.
  const pendant = badges.find((b) => b.pendant);
  const row = badges.filter((b) => !b.pendant).slice(0, MAX_BADGES);
  badges.splice(0, badges.length, ...(pendant ? [pendant] : []), ...row);
  if (badges.length) legend.push(`🏅 Hung below the shield: ${badges.map((b) => b.name.replace(/\s*\([^)]*\)/g, '')).join('; ')}.`);
  const byHonour = honors.find(supportersByHonour);
  const supporters = royal || peer || noble || byHonour || viceRegal ? supporterKind(shield.charge, cc) : null;
  if (supporters) legend.push(`🦁 Supporters (${supporters}): ${royal ? 'royalty' : peer || noble ? 'a peer\'s right' : byHonour ? `your ${lettersOf(byHonour)}` : `you served as the Crown's representative${governorGeneral ? ', and the vice-regal badge hangs below' : ''}`}.`);

  // Behind the shield: senior command.
  let behind = null;
  if (mil && (mil.grade ?? 0) >= 6) {
    behind = fieldMarshal ? 'batons' : mil.branch === 'navy' || mil.branch === 'coastguard' ? 'anchors' : mil.branch === 'airforce' ? 'wings' : 'swords';
    legend.push(`${{ batons: '🎖️ Crossed batons', anchors: '⚓ Crossed anchors', wings: '🪽 Wings', swords: '⚔️ Crossed swords' }[behind]} behind the shield: ${fieldMarshal ? 'a five-star rank' : 'flag rank'}.`);
  }

  const augmentation = bears.yes && !royal ? augmentationOf(state, cc, honors, mil, offices) : null;
  if (augmentation) legend.push(`🎖️ An augmentation of honour: a canton ${T_(augmentation.tincture)} with ${augmentation.name}, the sovereign's own addition for an exceptional life.`);
  const mon = authorityFor(cc).how === 'mon' && !hat;
  if (bears.yes) legend.unshift(`🛡️ You bear arms by ${bears.why}.`);
  if (mon) legend.unshift(royal ? '🌼 The chrysanthemum: the imperial crest.' : '⭕ The family kamon, in place of a shield.');
  if (legend.length <= 2) legend.push('What you do with your life — titles, orders, decorations, high command, vice-regal office, the Church — will add to them.');
  // Continental nobles wear their own coronets of rank (a count's nine pearls, not an earl's leaves).
  const continental = Boolean(coronet && !royal && ((cc !== 'GB' && !['IE', 'AU', 'NZ', 'CA'].includes(cc)) || (!peer && !noble && owned.some((t) => t.kind === 'papal'))));
  const marks = { cadency: cadency?.mark ?? null, bordure: cadency?.bordure ? contrastTo(shield.field, [shield.second]) : null, cadencyTincture: cadency?.mark ? contrastTo(shield.field) : null, augmentation };
  const full = { ...shield, ...marks, marshal };
  return { ...full, female, lozenge: Boolean(lozenge), coronet, continental, helm, hat, baronet, chapeau, circlet, badges, supporters, behind, mantling: helm ? mantling : null, crest, legend, mon, imperial: mon && Boolean(royal), armigerous: bears.yes, blazon: mon ? 'A kamon' : blazonOf(full) };
}

/** The rule of tincture: no colour on colour, no metal on metal (a divided field is counterchanged, which keeps it). */
export function tinctureOk(s) {
  const metal = (t) => Boolean(TINCTURES[t]?.metal);
  if (s.marshal) return [s.marshal.dexter, s.marshal.sinister, s.marshal.one, s.marshal.two].filter(Boolean).every(tinctureOk);
  if (metal(s.field) === metal(s.second)) return false;
  if (s.division !== 'plain' && s.ordinary === 'chief') return false; // a chief on a divided field would hide its own charges
  if (s.chief) {
    // A chief bearing its own charges: of the other kind to the field, its charges of the other kind to it.
    if (s.division !== 'plain' || s.ordinary === 'chief' || metal(s.chief.tincture) === metal(s.field) || metal(s.chief.of) === metal(s.chief.tincture)) return false;
  }
  return true;
}

const chargesSaid = (charge, n) => { const [one, many] = CHARGES[charge]; return n === 1 ? `${/^[aeiou]/i.test(one) ? 'an' : 'a'} ${one}` : `${['', '', 'two', 'three'][n]} ${many}`; };
/**
 * The whole shield in words, with its marshalling and marks: "Azure, three arrows Argent, on a
 * chief Argent a rod of Aesculapius Azure; a crescent Argent for difference"; "…; impaling …".
 */
export function blazonOf(s) {
  const T = (t) => TINCTURES[t]?.name ?? t;
  let b = s.marshal?.kind === 'impaled' ? `${coatBlazon(s.marshal.dexter)}; impaling ${coatBlazon(s.marshal.sinister)}`
    : s.marshal?.kind === 'quarterly' ? `Quarterly, 1 and 4: ${coatBlazon(s.marshal.one)}; 2 and 3: ${coatBlazon(s.marshal.two)}` : coatBlazon(s);
  if (s.bordure) b += `, all within a bordure ${T(s.bordure)}`;
  if (s.augmentation) b += `; a canton of augmentation ${T(s.augmentation.tincture)} charged with ${chargesSaid(s.augmentation.charge, 1)} ${T(s.augmentation.of)}`;
  if (s.cadency) b += `; ${chargesSaid(s.cadency, 1)} ${T(s.cadencyTincture ?? 'argent')} for difference`;
  return b;
}
/** One coat in words: "Azure, a fess Or between three mullets Or"; "Per pale Or and Gules, a bend counterchanged". */
export function coatBlazon(s) {
  const T = (t) => TINCTURES[t].name;
  const charges = chargesSaid(s.charge, s.count);
  if (s.chief && s.division === 'plain') return `${T(s.field)}, ${s.ordinary === 'none' ? charges : `${ORDINARIES[s.ordinary]} between ${charges}`} ${T(s.second)}, on a chief ${T(s.chief.tincture)} ${chargesSaid(s.chief.charge, s.chief.count)} ${T(s.chief.of)}`;
  if (s.division !== 'plain') {
    const field = `${DIVISIONS[s.division][0].toUpperCase()}${DIVISIONS[s.division].slice(1)} ${T(s.field)} and ${T(s.second)}`;
    return `${field}, ${s.ordinary === 'none' ? charges : `${ORDINARIES[s.ordinary]} between ${charges}`}, all counterchanged`;
  }
  if (s.ordinary === 'none') return `${T(s.field)}, ${charges} ${T(s.second)}`;
  if (s.ordinary === 'chief') return `${T(s.field)}, on a chief ${T(s.second)} ${charges} ${T(s.field)}`;
  return `${T(s.field)}, ${ORDINARIES[s.ordinary]} between ${charges} ${T(s.second)}`;
}

/* ------------------------------------------------------------------ */
/* Applying for arms                                                   */
/* ------------------------------------------------------------------ */

/** A grant: the arms designed from the life as it stands, fixed from now on and passed to heirs. */
export function grantArms(state, { authority, how }) {
  const design = designArms(state);
  state.arms ??= {};
  state.arms.granted = { age: state.character.age, authority, how, design, lastName: bloodName(state) };
  state.arms.pending = null;
  return design;
}

/**
 * Arms passing to the next life (people/PeopleEngine.js, continuing as a child). A father's arms
 * pass to all his children by blood; a mother's to children who carry her name. When they don't,
 * and she had no brothers, she was a heraldic heiress: her children quarter her arms with any they
 * bear. Approximation: an heiress's quartering is kept for when the child comes to bear arms.
 */
export function inheritArms(old, heir, kid = null) {
  const g = old.arms?.granted;
  if (!g) return;
  const name = g.lastName ?? old.character.birthName?.lastName ?? old.character.lastName;
  const male = old.character.gender !== 'female';
  // A grandchild (no kid given) takes them only through the name, i.e. the male line.
  if ((male && kid) || heir.character.lastName === old.character.lastName || heir.character.lastName === name) {
    const next = { ...g, lastName: name, inherited: true };
    delete next.adopted;
    if (kid?.adopted) next.adopted = true;
    heir.arms = { ...(heir.arms ?? {}), granted: next };
    return;
  }
  const brothers = (old.people?.list ?? []).some((p) => p.relation === 'sibling' && p.gender === 'male');
  if (!brothers) heir.arms = { ...(heir.arms ?? {}), maternal: { lastName: name, design: g.design ?? null } };
}

export const HeraldryModule = {
  id: 'heraldry',
  order: 97,

  onAgeUp(ctx) {
    const { state } = ctx;
    const p = state.arms?.pending;
    if (!p || state.character.age - p.age < 1) return;
    const d = grantArms(state, { authority: p.authority, how: 'grant' });
    ctx.log(`Letters patent from ${p.authority}: arms are granted to you and your descendants. ${d.why ? `${d.why} ` : ''}The motto: ${d.motto}.`, '🛡️', 'milestone');
  },

  actions: {
    /** Apply for (or register, or adopt) arms. */
    apply(ctx) {
      const { state } = ctx;
      if (bearsArms(state).yes) return ctx.toast('You already bear arms.', 'info');
      const app = applicationFor(state);
      if (app.pending) return ctx.toast(`Your petition is with ${app.pending.authority}.`, 'info');
      if (!app.ok) return ctx.toast(state.character.age < 18 ? 'Arms are granted to adults.' : app.bar, 'warn');
      if (app.cost && !ctx.spend(app.cost, app.how === 'grant' ? 'Fees for a grant of arms' : 'Registering arms', { credit: true })) return ctx.toast('You can\'t afford the fees.', 'warn');
      state.arms ??= {};
      if (app.how === 'grant') {
        state.arms.pending = { age: state.character.age, authority: app.authority };
        return ctx.log(`You petitioned ${app.authority} for a grant of arms, on the strength of ${app.reason}. The heralds will design them with you; letters patent take about a year.`, '📜', 'info');
      }
      const d = grantArms(state, { authority: app.authority, how: app.how });
      return ctx.log(`${app.how === 'assume' ? 'With no heraldic authority to ask, you adopted arms of your own and had them painted.' : `Your arms were recorded with ${app.authority}.`}${d.why ? ` ${d.why}` : ''}`, '🛡️', 'good');
    },
  },
};
