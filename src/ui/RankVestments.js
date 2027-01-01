/**
 * How rank changes the robes of the bench and the dress of the clergy, by country and era: the
 * pieces of a work outfit (ui/Workwear.js's { coat, legs, long, hat, over, note }) that tell one
 * judge or cleric from the next. Pure data and small drawings; Workwear.js lays them on the figure.
 *
 *   benchDress(cc, y, levelId)    England and Wales's court dress by rank, or null (elsewhere the
 *                                 bench wears one robe for every rank: America's black robe, India's
 *                                 black gown and bands)
 *   clergyRankDress(pid, y, levelId)  the dignitaries' apron and gaiters of the Church of England
 *
 * Sources and approximations:
 * - England and Wales to 2008 (the patterns photographs most show; criminal and civil dress differed):
 *   district judges a plain black stuff gown, bands and the short bench wig; recorders the
 *   barrister's silk gown and wig; circuit judges violet, with a lilac tippet; High Court judges
 *   scarlet ("red judges"); the Lords Justices black silk. From the reform of October 2008 the civil
 *   bench wears the new black robe without a wig, told apart by its coloured tabs: blue for district
 *   judges, lilac for circuit judges (and, approximation, recorders), red for the High Court, gold
 *   for the Court of Appeal. Approximation: the criminal courts kept the wig and the old robes after
 *   2008; the figure is drawn in civil dress. The Law Lords sat in lounge suits, and so does the
 *   Supreme Court (from 2009) but for ceremony.
 * - The Church of England: archdeacons, deans and bishops in the apron and gaiters (the knee-length
 *   cassock, breeches and buttoned gaiters) until they went out of use in the 1960s (approximation:
 *   1965); the bishop's purple from c. 1900 is Workwear.js's.
 */

const BLACK = '#0d0d0d';
const WHITE = '#f6f6f4';
const GOLD = '#d4a017';

/** The short bench wig (headdress frame: the head's top at y≈28). */
const benchWig = () => '<path d="M48.6 41 Q47 25 60 23.4 Q73 25 71.4 41 L69.6 37.6 Q60 33.6 50.4 37.6 Z" fill="#ebe7dc" stroke="#bdb6a4" stroke-width=".5"/>'
  + '<path d="M50 34.6 Q60 31 70 34.6 M50.6 31.4 Q60 27.8 69.4 31.4" stroke="#cfc8b6" stroke-width=".6" fill="none"/>'
  + '<circle cx="49.6" cy="39.4" r="1.6" fill="#ebe7dc" stroke="#bdb6a4" stroke-width=".4"/><circle cx="70.4" cy="39.4" r="1.6" fill="#ebe7dc" stroke="#bdb6a4" stroke-width=".4"/>';
/** Bands at the throat. */
const bands = () => `<path d="M57 43 L56 52 L59.6 52 L59.6 43 Z M60.4 43 L60.4 52 L64 52 L63 43 Z" fill="${WHITE}"/>`;
/** A gown's open front over the robe, with silk facings. */
const gownFront = (c, silk) => `<path d="M38 46 L48 44 L46 140 L34 140 Z M82 46 L72 44 L74 140 L86 140 Z" fill="${c}"/>${silk ? '<path d="M47 46 L45 140 M73 46 L75 140" stroke="#2a2a2a" stroke-width="2"/>' : ''}`;
/** A tippet (the sash over the shoulder) of a circuit or High Court judge. */
const tippet = (c) => `<path d="M44 48 L76 90 L72 94 L40 53 Z" fill="${c}" opacity=".95"/>`;
/** The civil robe's coloured tabs at the neck (2008). */
const tabs = (c) => `<rect x="55.2" y="44" width="3.6" height="9" rx=".6" fill="${c}"/><rect x="61.2" y="44" width="3.6" height="9" rx=".6" fill="${c}"/>`;
const suit = () => `<path d="M54 43 L60 56 L66 43 Z" fill="${WHITE}"/><path d="M59 45 L61 45 L62.4 63 L60 66 L57.6 63 Z" fill="#2a2a3a"/>`;

/** The rung's dress: [before the 2008 reform, after it]. */
const BENCH = {
  deputyDistrict: [{ robe: BLACK, wig: true, note: 'A district judge\'s black gown, bands and wig.' }, { robe: BLACK, tabs: '#3a6fc4', note: 'The civil robe with the district bench\'s blue tabs.' }],
  district: [{ robe: BLACK, wig: true, note: 'A district judge\'s black gown, bands and wig.' }, { robe: BLACK, tabs: '#3a6fc4', note: 'The civil robe with the district bench\'s blue tabs.' }],
  recorder: [{ robe: BLACK, silk: true, wig: true, note: 'A recorder in the barrister\'s silk gown, bands and wig.' }, { robe: BLACK, tabs: '#b79ad6', note: 'The civil robe with lilac tabs.' }],
  circuit: [{ robe: '#4b2a6b', tippet: '#b79ad6', wig: true, note: 'A circuit judge\'s violet robe and lilac tippet, bands and wig.' }, { robe: BLACK, tabs: '#b79ad6', note: 'The civil robe with the circuit bench\'s lilac tabs.' }],
  high: [{ robe: '#a3161f', tippet: BLACK, wig: true, note: 'A High Court judge\'s scarlet: a "red judge".' }, { robe: BLACK, tabs: '#c0242f', note: 'The civil robe with the High Court\'s red tabs.' }],
  appeal: [{ robe: BLACK, silk: true, lace: true, wig: true, note: 'A Lord Justice\'s black silk gown, with the gold lace of the Court of Appeal.' }, { robe: BLACK, tabs: GOLD, note: 'The civil robe with the Court of Appeal\'s gold tabs.' }],
  supreme: [{ suit: true, note: 'The Law Lords and the Supreme Court sit in lounge suits; robes of black and gold only for ceremony.' }, { suit: true, note: 'The Supreme Court sits in lounge suits; robes of black and gold only for ceremony.' }],
};

/** England and Wales's court dress for a rung of the bench, or null where the rank has no dress of its own. */
export function benchDress(cc, y, levelId) {
  if (cc !== 'GB' || !BENCH[levelId]) return null;
  const d = BENCH[levelId][y >= 2008 ? 1 : 0];
  if (d.suit) return { coat: '#2a2a3a', legs: '#2a2a3a', long: false, hat: '', over: suit(), note: d.note };
  const lace = d.lace ? `<path d="M46.6 60 L45.4 120 M73.4 60 L74.6 120" stroke="${GOLD}" stroke-width="1.1" stroke-dasharray="2 1"/>` : '';
  return { coat: d.robe, legs: '#2a2a2a', long: true, hat: d.wig ? benchWig() : '', over: gownFront(d.robe === BLACK ? BLACK : d.robe, Boolean(d.silk)) + lace + (d.tippet ? tippet(d.tippet) : '') + (d.tabs ? tabs(d.tabs) : bands()), note: d.note };
}

/** The Church of England's dignitaries (archdeacons, deans, bishops) in apron and gaiters, to c. 1965. */
const DIGNITARY = /^(archdeacon|dean|suffragan|bishop|archbishop)$/;
export function clergyRankDress(pid, y, levelId) {
  if (pid !== 'anglicanClergy' || !DIGNITARY.test(levelId ?? '') || y >= 1965) return null;
  const buttons = [128, 133, 138, 143, 148].map((yy) => `<circle cx="56.4" cy="${yy}" r=".55" fill="#3a3a3a"/><circle cx="73.4" cy="${yy}" r=".55" fill="#3a3a3a"/>`).join('');
  return {
    long: false,
    legs: '#141414',
    // The apron: the cassock cut off at the knee, over breeches and gaiters buttoned up the outside of the leg.
    over: '<path d="M40 100 L80 100 L82 124 L38 124 Z" fill="#141414" stroke="rgba(255,255,255,.08)" stroke-width=".5"/>'
      + '<rect x="45" y="124" width="13" height="27" fill="#0b0b0b"/><rect x="62" y="124" width="13" height="27" fill="#0b0b0b"/>' + buttons,
    note: 'A dignitary\'s apron and gaiters.',
  };
}
