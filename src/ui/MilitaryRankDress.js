/**
 * How a service uniform changes with rank, by country, service and era: the armed forces only
 * (police, fire and ambulance dress is drawn elsewhere). Kept apart from the drawing in
 * ui/Uniform.js, which asks militaryDress() for the pieces and lays them on the figure.
 *
 *   rankBand(rec)        'junior' | 'nco' | 'snco' | 'petty' | 'chief' (the ranks), 'warrant', and
 *                        'company' | 'field' | 'colonel' | 'general' | 'marshal' (commissioned): read
 *                        off the title where the ladder names it, else off the grade (OF-1..OF-9).
 *   dressSpec(k)         the rules that apply, merged in order (RULES below): pure data, so it can
 *                        be checked. Keys:
 *     collar    'open' (lapels, shirt and tie) | 'closed' (turn-down, buttoned to the neck) |
 *               'stand' (the high collar of the tunic) | 'square' (a rating's sailor collar)
 *     shirt, tie            colours of the shirt and tie where the collar is open
 *     facing, collarLace    the stand collar's facing cloth and an officer's lace on it
 *     buttons   'single' | 'double' (the naval reefer, the American field officer's frock) |
 *               'grouped2' | 'grouped3' (a general's frock: in twos, in threes) | 'none'
 *     cloth     { coat, legs } replacing the service's cloth of the day
 *     battledress           the short blouse with its waistband
 *     cuff                  an officer's cuff braid (colour); cuffRank: the rank worn on the cuff
 *     belt      'samBrowne' | 'cloth' | 'brown' | 'black' (on service dress; parade belts are DressRules')
 *     trousers  null (leave as the service has it) | 'none' | { colour, double, wide }
 *     peak      { rows, colour, rim }: oak leaves ('scrambled egg') on the cap peak
 *     capBand, cords        the cap band's colour; the chin cords' (an officer's) in place of a strap
 *     kepi      { galons, oak }: a French képi's rings of rank, a general's oak-leaf band
 *     gorget    { ground, line, larisch }: collar patches (the British staff's red tabs, German
 *               generals' gold Larisch embroidery, Soviet generals' gold leaves on red)
 *     litzen                the German double bars on the collar (1935–45), silver for officers
 *     sailor                a rating's square rig: { collar, tape, front, kerchief }
 *     peakedCap             a chief petty officer's (fore-and-aft rig) peaked cap in place of the sailor's
 *     hat       'pith' | 'fez' | 'pagri' | 'homeService' | 'cockedHat': a headdress of its own
 *     star      'marshal': the Marshal's Star at the neck (the Soviet Union, from 1940)
 *   militaryDress(args)  the spec drawn: { spec, cloth, buttons, rankAt, under, over, hat(svg) }.
 *
 * Field and combat dress is left alone: it is rank-neutral but for its subdued insignia.
 * Approximations are marked where they are made; armies varied by regiment and by order of dress,
 * and these are the patterns most photographs of their day show.
 */
import { rankOf } from '../modules/military/MilitaryEngine.js';
import { colonialRuler } from '../modules/world/ColonialForces.js';
import { getEraState } from '../modules/world/Eras.js';

const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const RED = '#b3202a';
const WHITE = '#f4f4f2';
const BLACK = '#141414';

const CW = ['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'ZA', 'LK', 'IE', 'HK', 'SG', 'MY', 'NG', 'KE', 'GH', 'JM', 'MT'];
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'UZ', 'AZ', 'AM', 'KG', 'TJ', 'GE', 'MD', 'TM'];
const GERMAN = ['DE', 'AT'];
/** Navies that wear rank on shoulder boards rather than cuff lace on the reefer. */
const BOARDS = ['RU', 'UA', 'BY', 'KZ', 'VN', 'KP', 'CN', 'LA', 'MN'];
/** Colonies where the ruler's troops wore khaki drill and the sun helmet (to independence). */
const TROPICS = ['IN', 'PK', 'BD', 'MM', 'LK', 'NP', 'MY', 'SG', 'KE', 'UG', 'TZ', 'MW', 'ZM', 'ZW', 'SO', 'SD', 'NG', 'GH', 'SL', 'GM', 'SN', 'ML', 'CI', 'GN', 'BF', 'NE', 'BJ', 'MR', 'TG', 'CM', 'TD', 'CF', 'CG', 'GA', 'DJ', 'MG', 'VN', 'LA', 'KH', 'ID', 'CD', 'RW', 'BI', 'ER', 'LY', 'ET', 'AO', 'MZ', 'GW', 'PH', 'JM', 'TT', 'GY', 'BZ', 'FJ', 'PG'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK', 'MM'];
const AFRICA_BR = ['KE', 'UG', 'TZ', 'MW', 'ZM', 'ZW', 'SO', 'SD', 'NG', 'GH', 'SL', 'GM'];

const NAVAL = ['navy', 'coastguard'];
const OFFICER_BANDS = ['company', 'field', 'colonel', 'general', 'marshal'];
const FLAG = ['general', 'marshal'];

/* ------------------------------------------------------------------ */
/* Rank bands                                                           */
/* ------------------------------------------------------------------ */

const RE = {
  airMarshal: /Air (Vice-|Chief )?Marshal/i,
  marshal: /Marshal|Maréchal|Marschall|General of the Army|Fleet Admiral|Admiral of the Fleet|Generalissim/i,
  general: /General|Général|Generał|Generaal|Generale|Admiral|Amiral|Almirante|Ammiraglio|Admiraal|Brigadier|Commodore|Air Commodore|Schout-bij-nacht|Commandeur|Liwa|Fariq|Amid\b|Jeneral|Rathi|Shōho|Shō\)|Chief of Staff|Vice Chief/i,
  ltCol: /Lieutenant[- ]Colonel|Oberstleutnant|Tenente-coronel|Teniente coronel|Luitenant-kolonel|Podpolkovnik|Muqaddam/i,
  shipCaptain: /Capitaine de vaisseau|Capitán de navío|Kapitän zur See|Kapitein ter zee|Capitano di Vascello|mar-e-guerra|1st Rank|1-sa/i,
  colonel: /^(Colonel|Oberst|Kolonel|Coronel|Colonnello|Polkovnik|Pułkownik|Group Captain|Aqid)\b/i,
  field: /Major\b|Commandant|Commander|Squadron Leader|corvette|frégate|Corbeta|Fragata|Korvetten|Fregatten|Kapitein-luitenant|2nd Rank|3rd Rank|Ra'id|-sa\)/i,
  company: /Lieutenant de vaisseau|Teniente de navío|Tenente di Vascello|Lieutenant|Leutnant|Hauptmann|Kapitänleutnant|Ensign|Enseigne|Aspirant|Midshipman|Pilot Officer|Flying Officer|Capitaine$|Capitán$|^Captain$|Captain-Lieutenant/i,
  junior: /Private|Specialist|Lance|Airman|Aircraftman|Soldat|Soldier|Rifleman|Sepoy|Sipahi|Gefreiter|Schütze|Grenadier|Kanonier|Musketier|Jäger|Ryadovoy|Yefreytor|Askari|Tirailleur|Seaman|Sailor|Matelot|Matrose|Rekrut|Recruit/i,
  snco: /Staff|Colour|Master|Sergeant[- ]Major|Warrant|First Sergeant|Gunnery|Feldwebel|Adjudant|Starshina|Subedar|Jemadar|Havildar-Major|Chief|Flight Sergeant|Sergent-chef|Major$/i,
  chief: /Chief|Fleet|Warrant|Master|Maître(?! breveté)|Michman|Suboficial|Stabsbootsmann|Oberbootsmann/i,
};

/**
 * The band of a rank. `rec` is a service record ({ track, grade, branch, rankTitle, rankCode, fiveStar })
 * or, with `title`, any rank.
 */
export function rankBand({ track, grade = 0, title = '', branch = 'army', fiveStar = false } = {}) {
  const t = String(title ?? '').replace(/^(Acting|Temporary|Local) /, '').replace(/ \(Brevet [^)]*\)$/, '');
  const naval = NAVAL.includes(branch);
  if (track === 'warrant') return 'warrant';
  if (track === 'enlisted') {
    if (naval) return RE.chief.test(t) || grade >= 6 ? 'chief' : grade >= 3 && !RE.junior.test(t) ? 'petty' : 'junior';
    if (RE.snco.test(t) || grade >= 6) return 'snco';
    return RE.junior.test(t) || grade < 3 ? 'junior' : 'nco';
  }
  if (fiveStar) return 'marshal';
  if (!RE.airMarshal.test(t) && RE.marshal.test(t)) return 'marshal';
  if (RE.airMarshal.test(t) || RE.general.test(t)) return 'general';
  if (RE.ltCol.test(t)) return 'field';
  if (RE.shipCaptain.test(t) || RE.colonel.test(t) || (naval && /^Captain\b(?![- ]Lieutenant)/.test(t))) return 'colonel';
  if (RE.field.test(t)) return 'field';
  if (RE.company.test(t)) return 'company';
  return grade >= 6 ? 'general' : grade === 5 ? 'colonel' : grade >= 3 ? 'field' : 'company';
}

/* ------------------------------------------------------------------ */
/* The rules                                                            */
/* ------------------------------------------------------------------ */

/** A French képi's rings: sous-lieutenant one … capitaine three, commandant four, lieutenant-colonel five (two silver), colonel five. */
function kepiGalons(title, grade) {
  const t = String(title);
  if (/Lieutenant-colonel/i.test(t)) return { n: 5, mixed: true };
  if (/^Colonel/i.test(t)) return { n: 5 };
  if (/Commandant|Major/i.test(t)) return { n: 4 };
  if (/Capitaine/i.test(t)) return { n: 3 };
  if (/Sous-lieutenant/i.test(t)) return { n: 1 };
  if (/Lieutenant/i.test(t)) return { n: 2 };
  return { n: Math.min(5, grade + 1), mixed: grade === 4 };
}

const officer = (k) => OFFICER_BANDS.includes(k.band);
const flag = (k) => FLAG.includes(k.band);
const army = (k) => !k.naval && !k.air;
/** Naval peaks: a row of oak leaves for commanders and captains, two for flag officers (USN, RN and most navies). */
const navalPeak = (k) => (flag(k) ? 2 : k.band === 'colonel' || /^Commander|Capitaine de frégate|Fregatten|Capitán de fragata|Capitano di Fregata|2nd Rank/i.test(k.title) ? 1 : 0);
const rowsFieldGeneral = (k) => (flag(k) ? 2 : ['field', 'colonel'].includes(k.band) ? 1 : 0);

/**
 * Each rule: [name, when(k), set(k)]. Later rules override earlier ones. k: { p (the pattern: a
 * colony wears its ruler's), cc, branch, naval, air, y, band, title, grade, dress, tropical, arm, female }.
 */
export const RULES = [
  /* ---- Every force: the cut of the day ---- */
  ['tunics before the Great War', (k) => !k.naval && k.y < 1914, () => ({ collar: 'stand', facing: null })],
  ['officers open the collar between the wars (approximation for armies without their own rule)', (k) => !k.naval && k.y >= 1930 && k.y < 1946 && officer(k), () => ({ collar: 'open', shirt: '#b9a77c', tie: '#4a4030' })],
  ['between the wars, the ranks button to the neck', (k) => !k.naval && k.y >= 1914 && k.y < 1946 && !officer(k), () => ({ collar: 'closed' })],
  ['after 1945, the open collar, shirt and tie for every rank', (k) => !k.naval && k.y >= 1946, () => ({ collar: 'open', shirt: '#c9b98a', tie: '#3f3a2a' })],
  ['officers\' peaked caps: oak leaves for field officers and generals (approximation for most armies)', (k) => !k.naval && k.y >= 1920 && officer(k), (k) => ({ peak: { rows: rowsFieldGeneral(k), colour: GOLD }, capBand: '#2e2e22', cords: GOLD })],

  /* ---- Navies ---- */
  ['naval officers: the double-breasted reefer, white shirt and black tie, lace on the cuffs', (k) => k.naval && officer(k), (k) => ({ collar: k.y < 1891 ? 'closed' : 'open', shirt: WHITE, tie: BLACK, buttons: 'double', cuffRank: !BOARDS.includes(k.p), peak: { rows: k.y >= 1891 ? navalPeak(k) : 0, colour: GOLD }, capBand: BLACK, cords: GOLD })],
  ['US Navy officers wore the high-collared blue service coat to 1919', (k) => k.naval && officer(k) && k.p === 'US' && k.y < 1919, () => ({ collar: 'stand', facing: null, collarLace: BLACK, buttons: 'single' })],
  ['chief petty officers: fore-and-aft rig, the peaked cap and the reefer', (k) => k.naval && k.band === 'chief' && k.y >= 1880, () => ({ collar: 'open', shirt: WHITE, tie: BLACK, buttons: 'double', peakedCap: true })],
  ['ratings: square rig, the sailor\'s collar and neckerchief', (k) => k.naval && ['junior', 'petty'].includes(k.band), (k) => ({ collar: 'square', buttons: 'none', sailor: { collar: '#1d2b4f', tape: WHITE, front: k.p === 'US' ? WHITE : '#e8eef4', kerchief: BLACK } })],
  ['Royal Navy petty officers into fore-and-aft rig (1920; approximation)', (k) => k.naval && k.band === 'petty' && CW.includes(k.p) && k.y >= 1920, () => ({ collar: 'open', sailor: null, shirt: WHITE, tie: BLACK, buttons: 'double', peakedCap: true })],
  ['the US Navy put every enlisted sailor in the chief\'s pattern, 1973–80 (Z-gram 87)', (k) => k.naval && k.p === 'US' && ['junior', 'petty'].includes(k.band) && k.y >= 1973 && k.y < 1981, () => ({ collar: 'open', sailor: null, shirt: WHITE, tie: BLACK, buttons: 'double', peakedCap: true })],

  /* ---- Britain and the Commonwealth (and its colonial forces) ---- */
  ['Commonwealth: scarlet, the facings and the officer\'s gold lace', (k) => CW.includes(k.p) && army(k) && k.y < 1902, (k) => ({ collar: 'stand', facing: '#1d2b5e', collarLace: officer(k) ? GOLD : WHITE, cuff: officer(k) ? GOLD : null, hat: flag(k) && k.dress ? 'cockedHat' : k.y >= 1878 && !k.tropical ? 'homeService' : null })],
  ['Commonwealth: khaki service dress buttoned to the neck (1902)', (k) => CW.includes(k.p) && army(k) && k.y >= 1902 && k.y < 1913, () => ({ collar: 'closed' })],
  ['Commonwealth: rank on the officer\'s cuff, 1902–20', (k) => CW.includes(k.p) && army(k) && officer(k) && k.y >= 1902 && k.y < 1920 && !k.dress, () => ({ cuffRank: true })],
  ['Commonwealth: the officers\' open-collared service dress (1913), the ranks\' closed', (k) => CW.includes(k.p) && army(k) && k.y >= 1913 && k.y < 1961, (k) => (officer(k) ? { collar: 'open', shirt: '#b9a77c', tie: '#6b5a3a' } : { collar: 'closed' })],
  ['Commonwealth: battledress for the ranks (1938), with collar and tie from 1949', (k) => CW.includes(k.p) && army(k) && !officer(k) && k.y >= 1938 && k.y < 1961 && !k.tropical, (k) => ({ battledress: true, buttons: 'none', collar: k.y >= 1949 ? 'open' : 'closed', shirt: '#b9a77c', tie: '#6b5a3a' })],
  ['Commonwealth: No. 2 dress, open-collared for every rank (1961)', (k) => CW.includes(k.p) && army(k) && k.y >= 1961, () => ({ collar: 'open', shirt: '#c2ae80', tie: '#6b5a3a' })],
  ['Commonwealth: the Sam Browne on an officer\'s service dress', (k) => CW.includes(k.p) && army(k) && officer(k) && k.y >= 1900 && !k.dress, () => ({ belt: 'samBrowne' })],
  ['Commonwealth caps: a gold edge for field officers (approximation: by regiment), a row of oak leaves and the red band for colonels and brigadiers, two rows for generals', (k) => CW.includes(k.p) && army(k) && officer(k) && k.y >= 1902, (k) => ({ peak: { rows: flag(k) ? 2 : k.band === 'colonel' ? 1 : 0, rim: k.band === 'field', colour: GOLD }, capBand: ['colonel', 'general', 'marshal'].includes(k.band) ? RED : '#6b6338', cords: null })],
  ['Commonwealth: the staff\'s red gorget patches, crimson line for colonels and brigadiers, gold oak leaves for generals', (k) => CW.includes(k.p) && army(k) && k.y >= 1902 && (k.band === 'colonel' || flag(k) || /^Brigadier/.test(k.title)), (k) => ({ gorget: { ground: RED, line: flag(k) && !/^Brigadier/.test(k.title) ? GOLD : '#6e0f1a' } })],
  ['Commonwealth air forces: blue-grey, open collar, light-blue shirt (officers 1920, airmen 1936)', (k) => CW.includes(k.p) && k.air && k.y >= 1920, (k) => (officer(k) || k.y >= 1936 ? { collar: 'open', shirt: '#a9c4e0', tie: BLACK } : { collar: 'closed' })],
  ['RAF caps: a gold edge for squadron leaders and wing commanders, a row of oak leaves for group captains, two for air officers', (k) => CW.includes(k.p) && k.air && officer(k) && k.y >= 1920, (k) => ({ peak: { rows: flag(k) ? 2 : k.band === 'colonel' ? 1 : 0, rim: k.band === 'field', colour: GOLD }, capBand: BLACK, cords: null, belt: k.y < 1940 && !k.dress ? 'samBrowne' : null })],

  /* ---- The United States ---- */
  ['US Army before 1902: Union blue, sky-blue trousers; field officers\' double-breasted frock, generals\' buttons in twos and threes, generals\' trousers plain dark blue', (k) => k.p === 'US' && army(k) && k.y < 1902, (k) => ({
    collar: 'closed', facing: null,
    buttons: k.band === 'general' ? (k.grade >= 7 ? 'grouped3' : 'grouped2') : ['field', 'colonel'].includes(k.band) ? 'double' : 'single',
    cloth: flag(k) ? { legs: '#22335e' } : null,
    trousers: flag(k) ? 'none' : officer(k) ? { colour: k.arm ?? '#5b8fd0', wide: true } : ['nco', 'snco'].includes(k.band) ? { colour: k.arm ?? '#5b8fd0' } : 'none',
    hat: flag(k) && k.dress ? 'cockedHat' : null })],
  ['US Army 1902–25: the standing collar for every rank', (k) => k.p === 'US' && (army(k) || (k.air && k.y < 1947)) && k.y >= 1902 && k.y < 1926, () => ({ collar: 'stand', facing: null })],
  ['US Army 1926–53: open lapels for all; officers\' dark "greens" and drab "pinks", the cuff braid, the Sam Browne to 1942 and the cloth belt after; enlisted men in lighter olive drab', (k) => k.p === 'US' && (army(k) || (k.air && k.y < 1947)) && k.y >= 1926 && k.y < 1954, (k) => (officer(k)
    ? { collar: 'open', shirt: '#b39c6f', tie: '#5a4a2a', cloth: { coat: '#45462a', legs: '#a89a80' }, cuff: '#2a2a1a', belt: k.dress ? null : k.y < 1942 ? 'samBrowne' : 'cloth', peak: { rows: 0 }, cords: null, capBand: '#3a3a26' }
    : { collar: 'open', shirt: '#8a7d55', tie: '#a8956a', cloth: { coat: '#6b6a44', legs: '#6b6a44' } })],
  ['US Army Green (1954–2007): open for all, tan shirt (green from 1979), black tie; officers\' black cuff braid; one row of oak leaves for majors to colonels, two for generals', (k) => k.p === 'US' && army(k) && k.y >= 1954 && k.y < 2008, (k) => ({ collar: 'open', shirt: k.y < 1979 ? '#c9b98a' : '#a6a78a', tie: BLACK, cuff: officer(k) ? BLACK : null, peak: { rows: officer(k) ? rowsFieldGeneral(k) : 0, colour: GOLD }, capBand: '#2a2f22', cords: null })],
  ['US Army Service Uniform (2008–19): white shirt; gold braid on officers\' cuffs and a 1½-inch gold stripe, a 1-inch stripe for NCOs (approximation: corporals as sergeants)', (k) => k.p === 'US' && army(k) && k.y >= 2008 && k.y < 2020, (k) => ({ collar: 'open', shirt: WHITE, tie: BLACK, cuff: officer(k) ? GOLD : null, trousers: officer(k) ? { colour: GOLD, wide: true } : ['nco', 'snco'].includes(k.band) ? { colour: GOLD } : 'none', peak: { rows: officer(k) ? rowsFieldGeneral(k) : 0, colour: GOLD }, capBand: '#1f2a44', cords: null })],
  ['US Army Green Service Uniform (2020): tan shirt, brown tie; officers\' cuff braid', (k) => k.p === 'US' && army(k) && k.y >= 2020, (k) => ({ collar: 'open', shirt: '#c8b48e', tie: '#3a2f22', cuff: officer(k) ? '#3a2f22' : null, peak: { rows: officer(k) ? rowsFieldGeneral(k) : 0, colour: GOLD }, capBand: '#3a3a2a', cords: null })],
  ['US Marines: forest-green service dress, khaki shirt and tie (1912); officers keep the Sam Browne', (k) => k.p === 'US' && k.branch === 'marines' && k.y >= 1912 && !k.dress, (k) => ({ collar: 'open', shirt: '#c9b98a', tie: '#a8956a', cloth: { coat: '#4b5a3d', legs: '#4b5a3d' }, belt: officer(k) ? 'samBrowne' : null })],
  ['US Marines\' blues: the high collar; the blood stripe for corporals to colonels, not for generals or privates', (k) => k.p === 'US' && k.branch === 'marines' && k.dress, (k) => ({ collar: 'stand', facing: null, collarLace: officer(k) ? GOLD : '#b3202a', trousers: ['nco', 'snco', 'warrant', 'company', 'field', 'colonel'].includes(k.band) ? { colour: RED, wide: officer(k) } : 'none' })],
  ['US Marine officers\' caps: gold oak leaves for field officers and generals alike (approximation)', (k) => k.p === 'US' && k.branch === 'marines' && officer(k) && k.y >= 1920, (k) => ({ peak: { rows: ['field', 'colonel', 'general', 'marshal'].includes(k.band) ? 1 : 0, colour: GOLD }, capBand: '#2f3a28', cords: null })],
  ['US Air Force blue (1949): light-blue shirt, dark tie; officers\' sleeve braid; silver clouds and darts on the peak, a row for field officers, two for generals', (k) => k.p === 'US' && k.air && k.y >= 1947, (k) => ({ collar: 'open', shirt: '#a9c4e0', tie: '#1d2540', cuff: officer(k) ? '#1a2a52' : null, peak: { rows: officer(k) ? rowsFieldGeneral(k) : 0, colour: SILVER }, capBand: '#22385e', cords: officer(k) ? SILVER : null })],

  /* ---- Germany and Austria ---- */
  ['German generals before 1919: the red collar and gold Larisch embroidery, the red Lampassen', (k) => GERMAN.includes(k.p) && !k.naval && k.y < 1919 && flag(k), () => ({ gorget: { ground: RED, line: GOLD, larisch: true }, trousers: { colour: RED, double: true } })],
  ['German officers before 1935: silver lace on the collar', (k) => GERMAN.includes(k.p) && army(k) && k.y < 1935 && officer(k) && !flag(k), () => ({ collarLace: SILVER })],
  ['Wehrmacht (1935–45): the ranks\' closed Feldbluse with grey Litzen; officers\' open Rock with silver Litzen and cords; the cross-strap to 1939', (k) => GERMAN.includes(k.p) && !k.naval && k.y >= 1935 && k.y < 1946, (k) => (officer(k)
    ? { collar: 'open', shirt: '#cfccbd', tie: '#4a4a3a', litzen: k.air || flag(k) ? null : SILVER, cords: flag(k) ? GOLD : SILVER, capBand: k.air ? '#1d1d1d' : '#3f4a3a', peak: { rows: 0 }, belt: k.dress ? null : k.y < 1940 ? 'samBrowne' : 'brown', trousers: flag(k) ? null : { colour: k.arm ?? RED } }
    : { collar: 'closed', litzen: k.air ? null : '#9a9a8a', belt: k.dress ? null : 'black', capBand: k.air ? '#1d1d1d' : '#3f4a3a' })],
  ['Wehrmacht generals: gold Larisch on red (white for the Luftwaffe), red Lampassen (white), gold cords', (k) => GERMAN.includes(k.p) && !k.naval && k.y >= 1919 && k.y < 1946 && flag(k), (k) => ({ gorget: { ground: k.air ? WHITE : RED, line: GOLD, larisch: true }, trousers: { colour: k.air ? WHITE : RED, double: true }, cords: GOLD })],
  ['Bundeswehr (1956): grey, open collar, light-blue shirt; silver cords for officers, gold and oak leaves for generals (approximation: one row for staff officers, two for generals)', (k) => GERMAN.includes(k.p) && !k.naval && k.y >= 1956, (k) => ({ collar: 'open', shirt: '#a9c3dc', tie: BLACK, cords: flag(k) ? GOLD : officer(k) ? SILVER : null, peak: { rows: officer(k) ? rowsFieldGeneral(k) : 0, colour: GOLD }, capBand: '#3a3c36', gorget: flag(k) ? { ground: RED, line: GOLD } : null, trousers: 'none' })],

  /* ---- Russia and the Soviet Union ---- */
  ['Imperial Russian generals: red Lampassen', (k) => SOVIET.includes(k.p) && !k.naval && k.y < 1918 && flag(k), () => ({ trousers: { colour: RED, double: true } })],
  ['Soviet forces (1943): the stand collar for all; officers\' gold chin cords, red piping on the trousers', (k) => SOVIET.includes(k.p) && !k.naval && k.y >= 1943, (k) => ({ collar: 'stand', facing: null, cords: officer(k) ? GOLD : null, capBand: k.air ? '#3a7ab8' : '#8a1d2a', belt: k.dress ? null : 'brown', trousers: officer(k) && !flag(k) ? { colour: k.air ? '#3a7ab8' : RED } : 'none' })],
  ['Soviet officers opened the collar in 1958 (the ranks on parade from 1969)', (k) => SOVIET.includes(k.p) && !k.naval && ((k.y >= 1958 && officer(k)) || (k.y >= 1969 && k.dress) || k.y >= 1992), (k) => ({ collar: 'open', shirt: k.y < 1970 ? '#c9c3a0' : '#b9c0a0', tie: '#3f4a2f' })],
  ['Soviet generals: lampasy, gold leaves on red collar patches, gold on the peak (from 1955; approximation)', (k) => SOVIET.includes(k.p) && !k.naval && k.y >= 1940 && flag(k), (k) => ({ trousers: { colour: k.air ? '#3a7ab8' : RED, double: true }, gorget: { ground: k.air ? '#3a7ab8' : RED, line: GOLD }, peak: { rows: k.y >= 1955 ? 1 : 0, colour: GOLD } })],
  ['Marshals: the Marshal\'s Star at the neck (1940)', (k) => SOVIET.includes(k.p) && k.y >= 1940 && k.band === 'marshal', () => ({ star: 'marshal' })],

  /* ---- France ---- */
  ['French officers\' képi: rings of rank, a general\'s oak leaves (one row for a général de brigade, two above; approximation)', (k) => k.p === 'FR' && (army(k) || k.branch === 'marines') && officer(k) && k.y >= 1900, (k) => ({ kepi: flag(k) ? { oak: /brigade/i.test(k.title) || k.band === 'general' && k.grade <= 6 ? 1 : 2 } : { galons: kepiGalons(k.title, k.grade) }, peak: { rows: 0 } })],

  /* ---- Japan, China, the Koreas, Vietnam ---- */
  ['Imperial Japanese Army: the closed collar for every rank, the red cap band (to 1945)', (k) => k.p === 'JP' && army(k) && k.y < 1946, () => ({ collar: 'closed', capBand: RED, peak: { rows: 0 }, cords: null })],
  ['The PLA: the closed jacket for all until the 1985 and 1987 patterns (approximation)', (k) => k.p === 'CN' && !k.naval && k.y < 1987, () => ({ collar: 'closed', peak: { rows: 0 } })],
  ['North Korea and Vietnam: the closed jacket', (k) => ['KP', 'VN'].includes(k.p) && !k.naval && !k.colonial, () => ({ collar: 'closed' })],

  /* ---- The tropics under a colonial ruler ---- */
  ['Colonial troops in the tropics: khaki drill; the sun helmet for officers, the pagri for sepoys, the fez for askaris (1880 to independence)', (k) => k.tropical && army(k) && k.y >= 1880, (k) => ({ cloth: { coat: '#c2a66e', legs: '#c2a66e' }, battledress: false, buttons: k.buttons ?? null, collar: officer(k) ? 'open' : 'closed', shirt: '#c9b98a', tie: '#6b5a3a', hat: officer(k) ? 'pith' : SOUTH_ASIA.includes(k.cc) ? 'pagri' : AFRICA_BR.includes(k.cc) || k.p === 'FR' ? 'fez' : 'pith' })],

  /* ---- Women's cut ---- */
  // No navy put its women in square rig: the Yeomen (F), the WAVES and the Wrens wore a jacket and skirt
  // with a white shirt and black tie, whatever the rate, and their own hat (Uniform.js headdress).
  // Approximation: the Wren rating's jacket drawn double-breasted like the officers'; navies outside
  // the English-speaking world are drawn the same way.
  ['women at sea: the jacket, white shirt and black tie for every rate, never square rig', (k) => k.naval && k.female && !officer(k), () => ({ collar: 'open', sailor: null, shirt: WHITE, tie: BLACK, buttons: 'double', peakedCap: false })],

  /* ---- Field dress: rank-neutral but for the insignia ---- */
];

/** The rules that apply to one rank of one service in one year, merged. */
export function dressSpec(k) {
  const spec = { collar: 'closed', buttons: 'single', applied: [] };
  for (const [name, when, set] of RULES) {
    if (!when(k)) continue;
    const s = set(k);
    for (const [key, v] of Object.entries(s)) if (v !== undefined) spec[key] = v;
    spec.applied.push(name);
  }
  return spec;
}

/* ------------------------------------------------------------------ */
/* Drawing                                                              */
/* ------------------------------------------------------------------ */

const EDGE = 'rgba(0,0,0,.35)';
const button = (x, y) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${GOLD}"/>`;
function buttonsSvg(kind, open) {
  const top = open ? 63 : 50;
  if (kind === 'none') return '';
  if (kind === 'double') return [0, 1, 2].map((i) => `${button(54.5, (open ? 62 : 52) + i * 11)}${button(65.5, (open ? 62 : 52) + i * 11)}`).join('');
  if (kind === 'grouped2') return [50, 54, 70, 74, 90].map((y) => `${button(56, y)}${button(64, y)}`).join('');
  if (kind === 'grouped3') return [48, 52, 56, 74, 78, 82].map((y) => `${button(56, y)}${button(64, y)}`).join('');
  return Array.from({ length: open ? 3 : 5 }, (_, i) => button(60, top + i * 10)).join('');
}
/** Oak leaves on a peak deepened to carry them: the first row along the edge, the second inside it. */
const DEEP_PEAK = 'M47 36 Q60 45 73 36 Z';
const peakRowsSvg = (rows, colour) => [[48.4, 36.5, 42.4], [50.2, 36.3, 39.6]].slice(0, rows).map(([x, y, q]) => `<path d="M${x} ${y} Q60 ${q} ${120 - x} ${y}" stroke="${colour}" stroke-width="1.4" fill="none" stroke-dasharray="1.8 .5"/>`).join('');
const HATS = {
  pith: (k) => `<path d="M44 33 Q44 15 60 14 Q76 15 76 33 Z" fill="${k.y < 1900 ? '#efe9d8' : '#c9b48a'}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><path d="M37 33 Q60 27 83 33 Q60 39 37 33 Z" fill="${k.y < 1900 ? '#efe9d8' : '#c9b48a'}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><rect x="44" y="27" width="32" height="3" fill="${k.y < 1900 ? '#c9bfa6' : '#8a7a4a'}"/>`,
  fez: () => `<path d="M49 34 L51 17 Q60 15 69 17 L71 34 Z" fill="${RED}"/><path d="M60 16 Q66 20 68 28" stroke="${BLACK}" stroke-width="1" fill="none"/>`,
  pagri: () => `<path d="M45 34 Q43 18 60 15 Q77 18 75 34 Z" fill="#c2a66e"/><path d="M46 30 Q60 22 74 30 M45 25 Q60 17 75 25" stroke="rgba(0,0,0,.2)" stroke-width="1.2" fill="none"/><path d="M60 15 Q63 8 61 3" stroke="#c2a66e" stroke-width="3" fill="none"/>`,
  homeService: (k) => `<path d="M45 34 Q45 15 60 13 Q75 15 75 34 Z" fill="#1d2540"/><path d="M42 34 Q60 30 78 34 Q60 37 42 34 Z" fill="#1d2540"/><path d="M60 13 V7" stroke="${officer(k) ? GOLD : '#b8a060'}" stroke-width="2.2"/><circle cx="60" cy="25" r="3.4" fill="${officer(k) ? GOLD : '#b8a060'}"/>`,
  cockedHat: () => `<path d="M38 32 Q60 14 82 32 Q60 27 38 32 Z" fill="${BLACK}"/><path d="M58 16 Q50 2 60 -2 Q70 2 62 16 Z" fill="${WHITE}"/><path d="M60 16 Q56 8 60 4 Q64 8 60 16 Z" fill="${RED}"/><path d="M56 21 L64 21 L62 29 L58 29 Z" fill="${GOLD}"/>`,
};
const CAP_BAND = /(<rect x="48" y="31" width="24" height="5" fill=")[^"]+"/;
const PEAK = 'M48 36 Q60 42 72 36 Z';
/** A chief petty officer's cap: navy crown, black band, the badge (the American fouled anchor). */
const chiefCap = (k) => `<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="#1d2b4f"/><rect x="48" y="31" width="24" height="5" fill="${BLACK}"/><path d="M48 36 Q60 42 72 36 Z" fill="#1d1d1d"/>${k.p === 'US' ? `<g transform="translate(60 26)"><path d="M0 -3.4 V3 M-2.4 .8 Q0 4 2.4 .8 M-1.4 -2.2 H1.4" stroke="${GOLD}" stroke-width=".9" fill="none"/></g>` : ''}`;

function capWith(hat, spec, k) {
  if (spec.hat && HATS[spec.hat]) return HATS[spec.hat](k);
  if (spec.peakedCap && !hat.includes(PEAK)) hat = chiefCap(k);
  if (spec.kepi && /L50 17 Q60 14 70 17/.test(hat)) {
    const { galons, oak } = spec.kepi;
    const rings = galons ? Array.from({ length: galons.n }, (_, i) => `<path d="M${50 + i * 0.25} ${27.4 - i * 2.1} H${70 - i * 0.25}" stroke="${galons.mixed && i % 2 ? SILVER : GOLD}" stroke-width=".9"/>`).join('') : '';
    const leaves = oak ? [30.6, 32.6].slice(0, oak).map((y) => `<path d="M48.6 ${y} H71.4" stroke="${GOLD}" stroke-width="1.5" stroke-dasharray="1.5 .6"/>`).join('') : '';
    return `<path d="M48 34 L50 17 Q60 14 70 17 L72 34 Z" fill="#1d2540"/><rect x="48" y="29" width="24" height="5" fill="${BLACK}"/>${rings}${leaves}<path d="M47 34 Q60 39 73 34 Z" fill="${BLACK}"/>`;
  }
  if (!hat.includes(PEAK)) return hat;
  let out = spec.capBand ? hat.replace(CAP_BAND, `$1${spec.capBand}"`) : hat;
  if (spec.cords) out += `<path d="M48.4 35.4 H71.6" stroke="${spec.cords}" stroke-width="1.1"/><circle cx="48.8" cy="35.4" r=".9" fill="${spec.cords}"/><circle cx="71.2" cy="35.4" r=".9" fill="${spec.cords}"/>`;
  const p = spec.peak ?? {};
  if (p.rows || p.rim) out = out.replace(PEAK, DEEP_PEAK);
  if (p.rim) out += `<path d="M47.6 36.3 Q60 44.6 72.4 36.3" stroke="${p.colour ?? GOLD}" stroke-width=".8" fill="none"/>`;
  if (p.rows) out += `<g data-peak-rows="${p.rows}">${peakRowsSvg(p.rows, p.colour ?? GOLD)}</g>`;
  return out;
}

/** The pieces drawn under the face (on the coat) and over it (the collar, the patches). */
function draw(spec, k, coat, legs, skirt) {
  let under = '';
  let over = '';
  const open = spec.collar === 'open';
  if (spec.collar === 'square' && spec.sailor) {
    const s = spec.sailor;
    under += `<g data-rig="square"><path d="M41 46 Q60 41 79 46 L77 53 L60 69 L43 53 Z" fill="${s.collar}"/><path d="M44.6 51.6 L60 65.6 L75.4 51.6 M46 50.4 L60 63.4 L74 50.4" stroke="${s.tape}" stroke-width=".55" fill="none"/><path d="M53 42 L60 59 L67 42 Z" fill="${s.front}"/><path d="M57.2 58 L62.8 58 L60 65 Z" fill="${s.kerchief}"/><path d="M58 60 L55 67 M62 60 L65 67" stroke="${s.kerchief}" stroke-width="1.4"/></g>`;
  } else if (open) {
    under += `<g data-collar="open"><path d="M52.5 41 L60 59 L67.5 41 Z" fill="${spec.shirt ?? WHITE}"/><path d="M53.6 42.5 L57.6 47.6 L60 45 L62.4 47.6 L66.4 42.5" fill="${spec.shirt ?? WHITE}" stroke="rgba(0,0,0,.25)" stroke-width=".4"/><path d="M59 45.6 H61 L61.8 55.4 L60 58.2 L58.2 55.4 Z" fill="${spec.tie ?? BLACK}"/><path d="M51 42 L60 60.6 L69 42" stroke="${EDGE}" stroke-width=".8" fill="none"/></g>`;
  }
  if (spec.battledress) under += `<rect x="40" y="93" width="40" height="13" fill="${legs}"/><rect x="39.6" y="87.6" width="40.8" height="5.4" fill="${coat}" stroke="${EDGE}" stroke-width=".5"/><path d="M44 56 H54 M66 56 H76" stroke="${EDGE}" stroke-width=".7"/><rect x="57.6" y="88.4" width="4.8" height="3.8" fill="none" stroke="${GOLD}" stroke-width=".5"/>`;
  under += buttonsSvg(spec.buttons, open || spec.collar === 'square');
  if (spec.cuff && !spec.cuffRank) under += `<g data-cuff="${spec.cuff}"><rect x="28.8" y="86.4" width="10.8" height="1.6" fill="${spec.cuff}"/><rect x="80.4" y="86.4" width="10.8" height="1.6" fill="${spec.cuff}"/></g>`;
  if (spec.belt === 'samBrowne') under += `<g data-belt="samBrowne"><path d="M46 46.5 L78.6 88.6" stroke="#6b3e1e" stroke-width="2.2"/><rect x="40" y="88" width="40" height="3" fill="#6b3e1e"/><rect x="58.6" y="88.2" width="2.8" height="2.6" fill="none" stroke="${GOLD}" stroke-width=".5"/></g>`;
  else if (spec.belt) under += `<g data-belt="${spec.belt}"><rect x="40" y="88" width="40" height="3" fill="${spec.belt === 'cloth' ? coat : spec.belt === 'brown' ? '#6b3e1e' : BLACK}" stroke="${EDGE}" stroke-width=".4"/><rect x="58.4" y="88" width="3.2" height="3" fill="${spec.belt === 'black' ? SILVER : GOLD}"/></g>`;
  const tr = spec.trousers;
  if (tr && tr !== 'none' && !skirt) {
    const w = tr.wide ? 2.4 : 1.6;
    under += `<g data-trouser-stripe="${tr.double ? 'double' : tr.wide ? 'wide' : 'single'}">${tr.double
      ? `<rect x="45.2" y="106" width="1.8" height="46" fill="${tr.colour}"/><rect x="48.2" y="106" width="1.8" height="46" fill="${tr.colour}"/><rect x="73" y="106" width="1.8" height="46" fill="${tr.colour}"/><rect x="70" y="106" width="1.8" height="46" fill="${tr.colour}"/>`
      : `<rect x="45.2" y="106" width="${w}" height="46" fill="${tr.colour}"/><rect x="${74.8 - w}" y="106" width="${w}" height="46" fill="${tr.colour}"/>`}</g>`;
  }
  if (spec.collar === 'stand') over += `<g data-collar="stand"><rect x="53" y="39.6" width="14" height="5.4" rx="1" fill="${spec.facing ?? coat}" stroke="${EDGE}" stroke-width=".4"/>${spec.collarLace ? `<path d="M53.4 40.4 H66.6 M53.4 44.2 H66.6" stroke="${spec.collarLace}" stroke-width=".8"/>` : ''}</g>`;
  else if (spec.collar === 'closed') over += `<path data-collar="closed" d="M53 41 L60 46 L67 41 L67.4 44.6 L60 48.6 L52.6 44.6 Z" fill="${coat}" stroke="${EDGE}" stroke-width=".5"/>`;
  // Collar patches lie along the collar: down the lapel's edge on an open coat, across the front of a
  // stand collar, on the points of a closed one (both sides, the wearer's right first).
  const tabAt = spec.collar === 'open' ? [[53.2, 48.6, 64], [66.8, 48.6, -64]] : spec.collar === 'stand' ? [[55.8, 42.3, 0], [64.2, 42.3, 0]] : [[55.2, 44.1, 30], [64.8, 44.1, -30]];
  const tabs = (body) => tabAt.map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${i ? -1 : 1} 1)">${body}</g>`).join('');
  if (spec.gorget) {
    const g = spec.gorget;
    // The British staff's gorget patch: scarlet, a line of crimson silk (gold oak leaves for a general)
    // down its middle, and a small gilt button at the collar's point; German generals' gold Larisch
    // embroidery, Soviet generals' gold leaves.
    const line = g.larisch ? `<path d="M-2.4 0 q.6 -1.2 1.2 0 t1.2 0 t1.2 0 t1.2 0" stroke="${g.line}" stroke-width=".55" fill="none"/>`
      : g.line === GOLD ? `<path d="M-2.5 0 H1.8" stroke="${g.line}" stroke-width=".9" stroke-dasharray=".7 .35"/>` : `<path d="M-2.5 0 H1.8" stroke="${g.line}" stroke-width=".7"/>`;
    over += `<g data-gorget="${g.ground}">${tabs(`<path d="M-3.2 -1.5 H2.4 L3.3 0 L2.4 1.5 H-3.2 Z" fill="${g.ground}" stroke="rgba(0,0,0,.4)" stroke-width=".25"/>${line}<circle cx="2.2" cy="0" r=".55" fill="${GOLD}" stroke="#7e5a06" stroke-width=".15"/>`)}</g>`;
  } else if (spec.litzen) {
    // The Wehrmacht's Doppellitzen: two bars of lace on a dark green patch, each with its arm's colour down the middle.
    const core = k.arm ?? '#e8e8e0';
    over += `<g data-litzen="${spec.litzen}">${tabs(`<rect x="-3" y="-1.6" width="6" height="3.2" rx=".4" fill="#2f3a2c"/><path d="M-2.5 -.7 H2.5 M-2.5 .7 H2.5" stroke="${spec.litzen}" stroke-width=".75" stroke-linecap="round"/><path d="M-2.3 -.7 H2.3 M-2.3 .7 H2.3" stroke="${core}" stroke-width=".22"/>`)}</g>`;
  }
  if (spec.star === 'marshal') over += `<text data-marshal-star="1" x="60" y="49.6" font-size="5" text-anchor="middle" fill="${GOLD}" stroke="#7a5a10" stroke-width=".15">★</text>`;
  return { under, over };
}

/**
 * The uniform's rank and era pieces for one service record. `rec` is the record drawn (the current
 * service or the last one); `current` whether it is the serving record (its rank read live).
 * Returns null for field dress, or where nothing changes with rank.
 */
export function militaryDress({ rec, current = false, cc, y, dress = false, field = false, skirt = false, arm = null, coat, legs }) {
  if (!rec || field) return null;
  let title = rec.rankTitle ?? '';
  let grade = rec.grade;
  if (current) { try { const r = rankOf(rec); title = r.title; grade = r.grade; } catch { /* keep */ } }
  if (grade == null) { const m = /-(\d+)/.exec(rec.rankCode ?? ''); grade = m ? Number(m[1]) - 1 : 0; }
  const branch = rec.branch === 'guard' ? 'army' : rec.branch ?? 'army';
  let ruler = null;
  try { ruler = colonialRuler(getEraState(), cc); } catch { ruler = null; }
  const p = ruler ?? cc;
  const air = branch === 'airforce' || branch === 'spaceforce';
  const k = { cc, p, branch, female: Boolean(rec.female), naval: NAVAL.includes(branch), air: air && !(y < 1920 && p !== 'US'), y, title, grade, dress, arm, colonial: Boolean(ruler), tropical: Boolean(ruler) && TROPICS.includes(cc) && !(SOUTH_ASIA.includes(cc) && rec.track === 'officer' && y >= 1947) };
  k.band = rankBand({ track: rec.track, grade, title, branch, fiveStar: rec.fiveStar });
  // An air force before it had a uniform of its own wore its army's (the Army Air Forces to 1947 in America, the RFC to 1920).
  const spec = dressSpec(k);
  const c = { ...(spec.cloth ?? {}) };
  if (spec.trousers) c.stripe = null;
  const { under, over } = draw(spec, k, c.coat ?? coat, c.legs ?? legs, skirt);
  return { spec, band: k.band, cloth: Object.keys(c).length ? c : null, rankAt: spec.cuffRank ? 'cuff' : null, capCc: ruler ?? cc, under: `<g data-rank-dress="${k.band}">${under}</g>`, over, hat: (h) => capWith(String(h ?? ''), spec, k) };
}
