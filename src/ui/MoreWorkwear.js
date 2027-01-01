/**
 * More uniforms and dress of the trade, in the shape ui/Workwear.js uses (coat, legs, hat, over, rank…),
 * for the services and professions Workwear.js left out: sanitation crews, the immigration inspectors,
 * the city's park rangers and park keepers, bus and tram conductors, fire-prevention inspectors, the
 * clerks at the table of a parliament, advocates' robes by country, the robes of the international
 * courts, academic dress, and the court uniforms of diplomats.
 *
 * Workwear.js passes its drawing parts in (K), so this file draws with the same hats and trimmings.
 * An outfit marked `ceremonial` is worn only at ceremonies: Workwear.js jobDress() draws the everyday
 * business dress (ui/WorkDress.js) and keeps this one as the gala dress.
 */
import { facultyOf } from './WorkDress.js';

const GOLD = '#d4a017';
const WHITE = '#f6f6f4';
const NAVY = '#1d2540';
const SILVER = '#c9ced6';
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];

/* Kit drawn over the body (the 120×160 figure). */
const ticketMachine = (gibson) => (gibson
  ? `<rect x="52" y="64" width="16" height="13" rx="2" fill="#5a5f66" stroke="#2a2a2a" stroke-width=".5"/><rect x="55" y="67" width="10" height="3" fill="#d8d8d0"/><circle cx="66" cy="74" r="1.6" fill="#2a2a2a"/><path d="M52 64 L46 46 M68 64 L74 46" stroke="#3a2a1a" stroke-width="1.6"/>`
  : `<rect x="48" y="60" width="12" height="18" rx="1" fill="#6b4a2b"/>${[62, 65, 68, 71, 74].map((y, i) => `<rect x="49.2" y="${y}" width="9.6" height="2.2" fill="${['#e8d8a0', '#a8d0e8', '#e8a8a8', '#c8e8a8', '#f2f2f2'][i]}"/>`).join('')}<circle cx="70" cy="72" r="3" fill="#8a8f96" stroke="#444" stroke-width=".5"/><path d="M70 69 L74 46" stroke="#3a2a1a" stroke-width="1.2"/>`);
const cashBag = () => '<path d="M66 86 L80 86 L81 100 Q73 104 65 100 Z" fill="#5a3a22" stroke="#2a1a10" stroke-width=".5"/><path d="M66 86 L48 46" stroke="#3a2a1a" stroke-width="1.6"/>';
const coinChanger = () => `<rect x="44" y="88" width="32" height="3.2" fill="#1d1d1d"/>${[48, 53, 58, 63].map((x) => `<rect x="${x}" y="91" width="4" height="8" rx="1.6" fill="${SILVER}" stroke="#666" stroke-width=".4"/>`).join('')}`;
const licenceBadge = () => `<ellipse cx="70" cy="58" rx="3" ry="3.8" fill="${SILVER}" stroke="#555" stroke-width=".5"/>`;
const shield = (c = GOLD, x = 69, y = 55) => `<path d="M${x - 3} ${y} L${x} ${y - 1.4} L${x + 3} ${y} V${y + 3.6} Q${x + 3} ${y + 6} ${x} ${y + 7.2} Q${x - 3} ${y + 6} ${x - 3} ${y + 3.6} Z" fill="${c}" stroke="rgba(0,0,0,.4)" stroke-width=".4"/>`;
const word = (w, c = '#e8c21a', y = 80) => `<text x="60" y="${y}" font-size="${w.length > 10 ? 3.6 : 5}" font-weight="800" text-anchor="middle" fill="${c}" font-family="sans-serif">${w}</text>`;
const backFlap = (c) => `<path d="M44 30 Q44 26 50 26 L70 26 Q76 26 76 30 L80 48 L40 48 Z" fill="${c}"/>`;
const fantail = () => `<path d="M46 31 Q47 17 60 17 Q73 17 74 31 Z" fill="#3a2a1a"/>${backFlap('#3a2a1a')}<ellipse cx="60" cy="31" rx="16" ry="2.4" fill="#2a1a10"/>`;
const rabat = () => `<path d="M57 43 L56 53 L59.6 53 L59.6 43 Z M60.4 43 L60.4 53 L64 53 L63 43 Z" fill="${WHITE}"/><path d="M54 43 Q60 46 66 43" stroke="${WHITE}" stroke-width="1.2" fill="none"/>`;
const epitoge = () => `<path d="M72 46 Q80 48 80 56 L80 74 L76 74 L76 56 Q74 50 70 48 Z" fill="#141414"/><path d="M76 70 H80 M76 66 H80" stroke="${WHITE}" stroke-width="1.2"/>`;
const whiteTie = () => `<path d="M54 43 L60 52 L66 43 Z" fill="${WHITE}"/><path d="M59 45 L61 45 L62 60 L60 62 L58 60 Z" fill="${WHITE}" stroke="#ccc" stroke-width=".3"/>`;
const velvet = (c) => `<path d="M48 44 L52 104 M72 44 L68 104" stroke="${c}" stroke-width="3"/>`;
const hood = (c, lining = WHITE) => `<path d="M44 46 Q60 70 76 46" stroke="${c}" stroke-width="4" fill="none"/><path d="M47 48 Q60 64 73 48" stroke="${lining}" stroke-width="1.2" fill="none"/>`;
const chevrons = () => [60, 66, 72].map((y) => `<path d="M28.6 ${y} L34 ${y + 3} L39.6 ${y}" stroke="#141414" stroke-width="1.6" fill="none"/><path d="M80.4 ${y} L86 ${y + 3} L91.4 ${y}" stroke="#141414" stroke-width="1.6" fill="none"/>`).join('');
const japanCap = () => '<path d="M48 32 L50 16 Q60 12 70 16 L72 32 Z" fill="#141414"/><path d="M52 24 Q60 20 68 24" stroke="#7a2a6a" stroke-width="1.4" fill="none"/>';
const arabesque = () => '<path d="M46 50 Q50 46 54 50 Q58 54 62 50 Q66 46 70 50 Q74 54 76 50" stroke="#e8e0d0" stroke-width=".9" fill="none"/>';
const malteseSmall = (x = 70, y = 56, c = WHITE) => `<path d="M${x} ${y} l-3 -4 l3 1.4 l3 -1.4 Z M${x} ${y} l-3 4 l3 -1.4 l3 1.4 Z M${x} ${y} l-4 -3 l1.4 3 l-1.4 3 Z M${x} ${y} l4 -3 l-1.4 3 l1.4 3 Z" fill="${c}" stroke="#888" stroke-width=".25"/>`;

const lvlOf = (job) => job?.acting?.levelId ?? job?.levelId ?? '';

/**
 * When diplomats wore a uniform at court and on state occasions (Approximation: the dates a service
 * gave up, or was forbidden, its diplomatic uniform, to the nearest few years; the uniform survived in
 * the regulations of some services long after anyone wore it).
 */
const DIPLO_UNIFORM = {
  GB: [[1800, 1965]], FR: [[1800, 1940]], DE: [[1800, 1919], [1938, 1945]], AT: [[1800, 1919]], RU: [[1800, 1917], [1943, 1954]], UA: [[1943, 1954]],
  JP: [[1872, 1945]], IT: [[1861, 1946]], ES: [[1800, 1931], [1939, 1977]], PT: [[1800, 1910]], NL: [[1815, 1940]], BE: [[1831, 1940]], SE: [[1800, 1940]],
  DK: [[1800, 1940]], NO: [[1905, 1940]], CN: [[1912, 1928]], TR: [[1800, 1925]], GR: [[1833, 1940]], BR: [[1822, 1930]], AR: [[1850, 1930]], MX: [[1850, 1914]],
  PL: [[1919, 1939]], HU: [[1920, 1945]], RO: [[1880, 1945]], CA: [[1931, 1965]], AU: [[1935, 1965]], NZ: [[1935, 1965]], IN: [[1947, 1950]],
};
export const diplomaticUniform = (cc, y) => cc !== 'US' && (DIPLO_UNIFORM[cc] ?? [[1800, 1914]]).some(([a, b]) => y >= a && y < b);

/** The outfit, or null to leave the job to Workwear.js's other cases (or to ordinary dress). */
export function moreOutfit(state, job, K, { pid, y, cc, female, share }) {
  const lv = lvlOf(job);
  const is = (...ids) => ids.includes(lv);
  switch (pid) {
    case 'sanitation': {
      if (share >= 0.75) return null;
      const boss = is('supervisor', 'generalSup', 'district', 'boroughChief', 'chief');
      if (cc === 'US') {
        // New York's "White Wings": Colonel Waring put the street cleaners in white duck and a helmet in 1895.
        if (y >= 1895 && y < 1935 && is('sweeper')) return { kind: 'uniform', coat: WHITE, legs: WHITE, hat: K.pith(WHITE), over: K.belt('#6b4a2b'), buttons: SILVER, rank: null, note: 'The "White Wings": the street cleaner\'s white duck uniform and helmet, from 1895, so the public would trust what it could see was clean.' };
        if (is('enforcement')) return { kind: 'uniform', coat: y >= 1975 ? '#9fb3c8' : NAVY, legs: NAVY, hat: y < 1995 ? K.peaked(NAVY, NAVY, SILVER) : '', over: K.shirtTie(NAVY, y >= 1975 ? '#9fb3c8' : NAVY) + shield(SILVER), buttons: SILVER, rank: 'shoulder', noBadge: true, note: 'The sanitation police: a badge and a ticket book for the rules of the kerb.' };
        if (boss) return { kind: 'uniform', coat: '#c9d4b8', legs: '#3f4f33', hat: K.peaked('#3f4f33', '#3f4f33', GOLD, '#1d1d1d', is('boroughChief', 'chief') ? 2 : is('district') ? 1 : 0), over: K.shirtTie('#3f4f33', '#c9d4b8') + shield(GOLD), buttons: GOLD, rank: 'shoulder', noBadge: true, note: 'A sanitation supervisor\'s light shirt, green trousers and the cap with the department\'s badge; gold on the peak for the chiefs.' };
        if (y < 1930) return null;
        // Approximation: the city departments' green, after New York's; the reflective vest from the 1990s.
        return { kind: 'work', coat: '#4f6240', legs: '#3f4f33', hat: y < 1975 ? K.peaked('#3f4f33', '#3f4f33', SILVER) : y >= 1995 ? '' : K.knit('#3f4f33'), over: (y >= 1992 ? K.hiVis() : '') + (is('driver') ? '' : '<path d="M84 92 L92 96" stroke="#3a3a3a" stroke-width="2.4"/>'), buttons: null, rank: 'sleeve', note: y >= 1992 ? 'Sanitation green under the reflective vest, and heavy gloves for the back of the truck.' : 'The sanitation worker\'s green work uniform.' };
      }
      if (boss) return { kind: 'work', coat: '#2a2a30', legs: '#2a2a30', hat: y < 1955 ? K.bowler() : '', over: K.shirtTie('#2a2a30') + (y >= 1992 ? K.hiVis() : ''), buttons: null, rank: null, note: 'The cleansing department\'s foreman: a suit, and the round to inspect.' };
      if (cc === 'FR' && y >= 1980) return { kind: 'work', coat: '#3f8a3a', legs: '#3f8a3a', hat: '', over: `<rect x="40" y="84" width="42" height="2.6" fill="${SILVER}"/><rect x="40" y="96" width="42" height="2.6" fill="${SILVER}"/>`, buttons: null, rank: null, note: 'The green of the city\'s street cleaners, the balayeurs.' };
      if (y >= 1990) return { kind: 'work', coat: '#e8742a', legs: '#2a2f3a', hat: '', over: K.hiVis(), buttons: null, rank: null, note: 'The refuse crew\'s high-visibility orange.' };
      if (CROWN.includes(cc) && y < 1900) return { kind: 'work', coat: '#5a4a3a', legs: '#4a4038', hat: fantail(), over: '<path d="M54 43 L60 52 L66 43 Z" fill="#c9c0aa"/>', buttons: '#888', rank: null, note: 'The dustman\'s fantail hat: leather, with a long flap down the back to keep the ash off his neck.' };
      if (CROWN.includes(cc) && y >= 1950) return { kind: 'work', coat: '#1d1d22', legs: '#3a3530', hat: y < 1970 ? K.flatCap() : '', over: '<path d="M40 46 Q60 40 80 46 L80 56 Q60 52 40 56 Z" fill="#3a3a3a"/>', buttons: '#888', rank: null, note: 'The dustman\'s donkey jacket, the leather across the shoulders worn shiny by the bins.' };
      return { kind: 'work', coat: '#5a5048', legs: '#3a3530', hat: K.flatCap(), over: '', buttons: '#888', rank: null, note: 'The refuse collector\'s work clothes and cap.' };
    }
    case 'immigration': {
      // Immigration inspectors at the ports and Ellis Island were in uniform; the adjudicators and asylum
      // officers, and from 2003 all of USCIS (the inspectors went to CBP), work in ordinary clothes.
      if (cc !== 'US' || y >= 2003 || !is('trainee', 'officer', 'senior', 'supervisory', 'section')) return null;
      const braid = is('supervisory', 'section') ? 1 : 0;
      // Approximation: the inspector's dark blue, the light-blue shirt from the 1970s.
      if (y >= 1970) return { kind: 'uniform', coat: '#a9c2e0', legs: NAVY, hat: '', over: K.shirtTie(NAVY, '#a9c2e0') + shield(GOLD), buttons: null, rank: 'shoulder', noBadge: true, note: 'The INS inspector\'s light-blue shirt and badge, at the airport booth.' };
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: K.peaked(NAVY, NAVY, GOLD, '#1d1d1d', braid), over: K.shirtTie() + shield(GOLD) + (y < 1925 ? '<rect x="52" y="70" width="14" height="10" fill="#e8e0cc" transform="rotate(-6 59 75)"/>' : ''), buttons: GOLD, rank: 'shoulder', noBadge: true, note: y < 1925 ? 'The immigrant inspector\'s blue tunic and cap, at Ellis Island: the chalk marks and the landing cards.' : 'The immigrant inspector\'s blue uniform and cap.' };
    }
    case 'parksRecreation': {
      if (!is('ranger', 'naturalist', 'specialist')) return null;
      if (cc === 'US' && y >= 1979) return { kind: 'uniform', coat: '#c2a878', legs: '#3b4a33', hat: is('naturalist') ? '' : K.flatBrim('#8a6f4a'), over: K.shirtTie('#3b4a33', '#c2a878') + shield(GOLD), buttons: '#6b4a2b', rank: 'sleeve', noBadge: true, note: 'The urban park ranger\'s tan shirt, green trousers and campaign hat (New York\'s Urban Park Rangers, from 1979).' };
      if (is('naturalist')) return { kind: 'work', coat: '#8a7a5a', legs: '#4a4a3a', hat: y < 1960 ? K.slouch('#6b5a3a') : '', over: '<rect x="62" y="60" width="9" height="7" rx="1" fill="#5a3a22"/>', buttons: '#6b4a2b', rank: null, note: 'Field khaki and a notebook for the nature walk.' };
      // The park keeper: a peaked cap and a dark serge coat, the whistle for the boys on the grass.
      return { kind: 'uniform', coat: y < 1960 ? '#2a3a2a' : '#2f3f33', legs: '#2a2a2a', hat: K.peaked('#2a3a2a', '#2a3a2a', GOLD), over: '<path d="M60 52 L66 64" stroke="#c9ced6" stroke-width=".6"/><rect x="64.6" y="63.6" width="3" height="1.6" fill="#c9ced6"/>', buttons: GOLD, rank: null, note: 'The park keeper\'s uniform: peaked cap, brass buttons and a whistle.' };
    }
    case 'busConductor': {
      if (share >= 0.99 || is('superintendent')) return null;
      const inspector = is('inspector', 'regulator');
      const south = SOUTH_ASIA.includes(cc);
      // The horse-bus conductor of the 1830s–1890s: his own coat and hat, and the licence badge.
      if (y < 1900) return { kind: 'work', coat: '#3a3530', legs: '#4a4038', long: y < 1860, hat: y < 1880 ? K.topHat('#1d1d1d') : K.bowler(), over: licenceBadge() + (inspector ? '' : cashBag()), buttons: null, rank: null, note: 'The omnibus cad: his own coat and hat, the numbered licence badge the law required from 1838, and the fares in a bag.' };
      if (south) return { kind: 'uniform', coat: '#b8a678', legs: '#b8a678', hat: '', over: (inspector ? '<rect x="62" y="70" width="9" height="12" fill="#f2f2f2"/>' : ticketMachine(false) + cashBag()), buttons: '#8a7a5a', rank: null, note: inspector ? 'The checking inspector\'s khaki, and the waybill.' : 'The conductor\'s khaki, the leather bag of coins and the rack of paper tickets, punched as you pay.' };
      const coat = CROWN.includes(cc) && y >= 1960 && y < 1995 ? '#3a4a5e' : NAVY;
      const gibson = y >= 1953;
      if (inspector) return { kind: 'uniform', coat, legs: coat, long: y < 1960, hat: K.peaked(coat, coat, GOLD, '#1d1d1d', is('regulator') ? 2 : 1), over: K.shirtTie() + '<rect x="64" y="84" width="8" height="10" fill="#f2f2f2"/>', buttons: GOLD, rank: null, note: is('regulator') ? 'The regulator\'s cap with gold lace: he keeps the buses to time from the kerb.' : 'The ticket inspector: gold on the peak, a punch for the tickets and nothing to sell.' };
      const kit = cc === 'US' ? coinChanger() : ticketMachine(gibson) + cashBag();
      return { kind: 'uniform', coat, legs: coat, hat: y < 1990 || cc === 'GB' ? K.peaked(coat, coat, y >= 1965 ? SILVER : GOLD) : '', over: K.shirtTie() + kit, buttons: y >= 1965 ? SILVER : GOLD, rank: null, note: cc === 'US' ? 'The streetcar conductor\'s blue and cap, the coin changer at the belt.' : gibson ? 'The conductor\'s serge and cap, the ticket machine on its strap and the cash bag.' : 'The conductor\'s serge and cap, the rack of coloured tickets and the bell punch.' };
    }
    case 'fireCivilian': {
      if (!is('prevention', 'inspector', 'plans') || y < 1950) return null;
      return { kind: 'uniform', coat: '#eef1f5', legs: NAVY, hat: '', over: K.shirtTie(NAVY, '#eef1f5') + shield(GOLD), buttons: SILVER, rank: null, noBadge: true, note: 'The fire-prevention inspector\'s light uniform shirt and badge, for the inspection round.' };
    }
    case 'legislativeService': {
      // The Clerks at the Table: court dress, wig and gown in Westminster until 2017; a gown and bands in Ottawa,
      // Canberra and Wellington (Approximation: wigs went in Canberra in the 1990s and in Wellington earlier).
      const table = /^(deputyClerk|clerk)/.test(lv) || is('assistantDirector');
      if (!table) return null;
      const wig = (cc === 'GB' && y < 2017) || (cc === 'AU' && y < 1995) || (cc === 'NZ' && y < 1980) || (cc === 'IE' && y < 1922);
      if (!wig && !['GB', 'CA', 'AU', 'NZ'].includes(cc)) return null;
      return { kind: 'vestments', coat: '#141414', legs: '#2a2a2a', hat: wig ? K.wig() : '', over: K.gown('#141414', true) + K.bands(), buttons: null, rank: null, ribbons: false, note: wig ? 'A Clerk at the Table: wig, gown and bands, seated below the Speaker.' : 'A Clerk at the Table: the black gown and bands, no wig.' };
    }
    case 'law': case 'prosecution': case 'publicDefender': return robeOf(K, { cc, y, lv, pid });
    case 'intlJustice': {
      if (y < 1993 || !is('trial', 'senior', 'principal', 'deputyProsecutor', 'chief')) return null;
      return { kind: 'vestments', coat: '#141414', legs: '#2a2a2a', hat: '', over: K.gown('#141414', is('deputyProsecutor', 'chief')) + K.bands(), buttons: null, rank: null, ribbons: false, note: 'Counsel\'s black gown and white bands before the international courts (the Yugoslavia tribunal from 1993, the ICC from 2002).' };
    }
    case 'communityCollege': {
      if (!is('professor', 'chair') && !/^(dean|president)/.test(lv)) return null;
      return academic(K, { state, y, cc, president: /^president/.test(lv), dean: /^dean/.test(lv) });
    }
    case 'foreignService': case 'maltaDiplomacy': {
      if (pid === 'maltaDiplomacy') {
        if (is('director')) return null;
        const amb = /ambassador|charge|minister/i.test(lv);
        // Approximation: the Order's diplomatic uniform, black with gold embroidery and the white cross.
        return { kind: 'uniform', ceremonial: true, galaName: 'The Order\'s diplomatic uniform', coat: '#141414', legs: '#141414', hat: '', over: K.embroidery(amb ? 2 : 1) + malteseSmall(70, 60), buttons: GOLD, rank: null, ribbons: true, gala: { hat: K.bicorne(amb), over: K.embroidery(amb ? 2 : 1) + malteseSmall(70, 60) }, duty: malteseSmall(70, 57, '#f6f6f4'), note: 'On state occasions the Order\'s diplomatic uniform: black, gold embroidery and the eight-pointed white cross.' };
      }
      if (!diplomaticUniform(cc, y) || share < 0.2) return null;
      const amb = /ambassador/.test(lv) || share >= 0.8;
      const soviet = ['RU', 'UA'].includes(cc) && y >= 1943;
      const over = soviet ? `<path d="M52 43 L60 48 L68 43" stroke="${GOLD}" stroke-width="2"/><rect x="28" y="86" width="12" height="3" fill="${GOLD}"/><rect x="80" y="86" width="12" height="3" fill="${GOLD}"/>` : K.embroidery(amb ? 2 : share >= 0.5 ? 1 : 0.5) + (share < 0.5 ? `<path d="M52 43 L60 47 L68 43" stroke="${GOLD}" stroke-width="1.2" fill="none"/>` : '');
      const hat = soviet ? K.peaked('#1d2030', '#1d2030', GOLD) : K.bicorne(amb);
      return { kind: 'uniform', ceremonial: true, galaName: 'Diplomatic uniform', coat: soviet ? '#1d2030' : NAVY, legs: soviet ? '#1d2030' : NAVY, hat, over, buttons: GOLD, rank: null, ribbons: true, gala: { hat, over }, note: soviet ? 'At ceremonies the Soviet diplomatic uniform of 1943: dark blue, gold on the collar and cuffs, rank on the shoulder boards.' : amb ? 'At court and on state occasions the ambassador\'s full-dress uniform: oak leaves in gold on collar, cuffs and breast, and a plumed cocked hat.' : 'At court and on state occasions the diplomatic uniform: gold embroidery on collar and cuffs, more with every grade, and the cocked hat.' };
    }
    default: return null;
  }
}

/** Advocates' robes where they are not the English wig and gown (Workwear.js has those). */
function robeOf(K, { cc, y, lv, pid }) {
  if (lv === 'clerk') return null;
  const senior = /partner|Partner|seniorCounsel|practiceChair|chief|first|trial/.test(lv);
  const base = { kind: 'vestments', coat: '#141414', legs: '#2a2a2a', buttons: null, rank: null, ribbons: false };
  // The French robe: black, with the white rabat at the throat and the épitoge on the left shoulder (Belgium and Luxembourg the same).
  if (['FR', 'BE', 'LU', 'MC', 'SN', 'CI', 'MA', 'TN', 'DZ'].includes(cc)) return { ...base, long: true, hat: '', over: K.gown('#141414') + rabat() + epitoge(), note: pid === 'prosecution' ? 'The magistrate\'s black robe and rabat, the épitoge on the shoulder.' : 'The avocat\'s robe: black, the white rabat at the throat and the épitoge on the left shoulder.' };
  // The German and Austrian Robe: black, the lawyer's with a silk facing, worn with a white tie.
  if (['DE', 'AT'].includes(cc) && y >= 1850) return { ...base, long: true, hat: '', over: K.gown('#141414') + velvet(pid === 'prosecution' ? '#2a2a2a' : '#1f1f22') + whiteTie(), note: pid === 'prosecution' ? 'The prosecutor\'s Robe: black, with velvet facings.' : 'The Anwaltsrobe: black, with silk facings, a white shirt and a white tie.' };
  if (cc === 'NL') return { ...base, long: true, hat: '', over: K.gown('#141414') + K.bands(), note: 'The advocaat\'s toga and the white bef at the throat.' };
  // Poland: the advocate's toga with a green jabot and facings, the prosecutor's red (Approximation: from 1918).
  if (cc === 'PL' && y >= 1918) { const c = pid === 'prosecution' ? '#a01c1c' : '#2f6a3a'; return { ...base, long: true, hat: '', over: K.gown('#141414') + velvet(c) + `<path d="M56 43 L60 54 L64 43 Z" fill="${c}"/>`, note: pid === 'prosecution' ? 'The prosecutor\'s toga with red facings.' : 'The advocate\'s toga with green facings and jabot.' }; }
  if (['IT', 'ES', 'PT', 'AR', 'MX', 'BR', 'CL'].includes(cc) && (['IT', 'ES', 'PT'].includes(cc) || y < 1950)) return { ...base, long: true, hat: '', over: K.gown('#141414', senior) + (cc === 'IT' ? `<path d="M72 50 Q76 60 74 70" stroke="${GOLD}" stroke-width=".8" fill="none"/>` : '') + whiteTie(), note: cc === 'IT' ? 'The avvocato\'s black toga, with the cords on the shoulder.' : 'The lawyer\'s black toga, worn before the court.' };
  // Canada: the barrister's gown and tabs (no wig) in the superior courts.
  if (cc === 'CA' && y >= 1850) return { ...base, long: true, hat: '', over: K.gown('#141414', senior) + K.bands() + '<path d="M56 46 L64 46 L64 62 L56 62 Z" fill="#141414" opacity=".55"/>', note: senior ? 'The Canadian barrister\'s silk gown and tabs: no wig.' : 'The Canadian barrister\'s gown, waistcoat and tabs: no wig.' };
  // Japan 1893–1949: lawyers, judges and prosecutors robed, with a black cap, the collar embroidered by office.
  if (cc === 'JP' && y >= 1893 && y < 1949) return { ...base, long: true, hat: japanCap(), over: K.gown('#141414') + arabesque(), note: 'The Meiji court dress: a black robe embroidered at the breast, and the black cap (lawyers\' in white, judges\' in purple, prosecutors\' in red).' };
  return null;
}

/**
 * Academic dress for the ceremonies: the gown, the square cap and the hood in the colour of your
 * faculty (ui/WorkDress.js facultyOf); velvet bars on the sleeves of a doctor's gown, and a college
 * president's gold.
 */
export function academic(K, { state, y, cc, president = false, dean = false }) {
  const f = facultyOf(state);
  const doctor = f.doctor || president || dean;
  const over = K.gown('#141414') + K.shirtTie('#1d1d1d') + hood(f.colour) + (doctor && ['US', 'CA'].includes(cc) ? chevrons() : '') + (president ? `<path d="M48 46 Q60 66 72 46" stroke="${GOLD}" stroke-width="1.4" fill="none"/><circle cx="60" cy="64" r="2.6" fill="${GOLD}"/>` : '');
  const hat = y >= 1900 && ['US', 'CA', 'GB', 'AU', 'NZ', 'IE', 'IN', 'ZA', 'PH'].includes(cc) ? K.mortarboard() : `<path d="M48 31 L50 18 Q60 14 70 18 L72 31 Z" fill="#141414"/>`;
  return { kind: 'vestments', ceremonial: true, galaName: 'Academic dress', coat: '#3a3a42', legs: '#3a3a42', long: true, hat, over, buttons: null, rank: null, ribbons: false, gala: { hat, over }, note: `For commencement: the gown, the square cap, and the hood in ${f.name}${doctor && ['US', 'CA'].includes(cc) ? ', with the doctor\'s velvet bars on the sleeves' : ''}${president ? ', and the president\'s chain of office' : ''}.` };
}
