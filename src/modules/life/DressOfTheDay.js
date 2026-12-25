/**
 * Dress of its day: what you wore, what it cost, and what it said about you. (Work uniforms are
 * ui/Workwear.js's and Uniform.js's; the swadeshi bonfires of 1905 and Iran's 1936 unveiling are
 * CountryEpisodes.js's; presentation at court is HighSociety.js's.)
 *
 *   What you wear  everyday dress by country, era, sex and class: the tailcoat and the crinoline,
 *                  the frock coat and the bustle, the bowler and the flat cap; a hat on every head
 *                  outdoors until the 1960s; the flapper's drop waist (1920s), utility clothing
 *                  (Britain 1941–52), Dior's New Look (1947), the mini-skirt (from 1965), jeans,
 *                  flares, the power suit; and where the West's clothes were not the rule, the sari,
 *                  the kimono, the hanbok, the qipao and the Mao suit, the agbada and the thobe.
 *   The wardrobe   how smart you look (0–100): it wears out a little each year towards what your
 *                  class can keep up, and new clothes lift it. Well dressed lifts your looks a
 *                  little and, in society, your standing; shabby lowers your looks.
 *   Buying         a suit or a good dress (made to measure before the 1950s, cost weeks of wages;
 *                  off the peg after), the fashion of the moment, Sunday best, jeans (from the
 *                  1950s; in the Soviet bloc from a fartsovshchik at a month's pay), a hat (to the
 *                  1960s), and the country's own dress.
 *   Dress laws     moments when the state told people what to wear: Japan's Western court dress
 *                  and haircut edict (1871–72), Korea's topknot decree (1895), China's queues cut
 *                  (1912), Gandhi's khadi and the foreign-cloth bonfires (1921), Turkey's Hat Law
 *                  (1925), Iran's Pahlavi hat (1928) and compulsory hijab (1981), Thailand's
 *                  cultural mandates (1941), the Mao suit (1949) and the Red Guards' scissors (1966),
 *                  the Taliban's burqa (1996, 2021); and the hat going out of fashion (the 1960s).
 *
 * Money in today's dollars, priced for the era and country (priceLevel), as LeisureOfTheDay does.
 *
 * state.dressDay = { smart, seen: {} }
 */
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { classNow } from './ClassOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const female = (state) => state.character.gender === 'female';
const ensure = (state) => (state.dressDay ??= { smart: null, seen: {} });
const WESTERN = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'ZA', 'FR', 'BE', 'NL', 'DE', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI', 'IS', 'LU', 'IT', 'ES', 'PT', 'GR'];
const SOVIET_BLOC = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];
const BASE = { working: 30, lowerMiddle: 42, middle: 52, upper: 68 };

/** A hat outdoors: everyone, every class, until the 1960s in the West. */
export const hatsWorn = (state) => yearNow(state) < 1965;

/** The fashion of the moment in the West, for a woman or a man. */
function westernFashion(y, f) {
  if (f) {
    return y < 1822 ? 'an Empire-line muslin gown and a bonnet' : y < 1840 ? 'leg-of-mutton sleeves and a wide skirt' : y < 1856 ? 'a tight bodice over layers of petticoats' : y < 1869 ? 'the crinoline cage, six feet across' : y < 1890 ? 'the bustle, and a corset laced tight' : y < 1908 ? 'the S-bend corset, a high collar and a picture hat' : y < 1920 ? 'a hobble skirt, or the looser lines of the war years' : y < 1930 ? 'a drop-waisted flapper dress to the knee, bobbed hair and a cloche hat' : y < 1941 ? 'a bias-cut dress, long and slinky' : y < 1947 ? 'a square-shouldered utility suit, and slacks for war work' : y < 1958 ? 'Dior\'s New Look: a nipped waist and a full skirt' : y < 1965 ? 'a shift dress and a beehive' : y < 1970 ? 'the mini-skirt, white boots and false eyelashes' : y < 1980 ? 'flares, platform shoes and a maxi dress' : y < 1990 ? 'a power suit with shoulder pads' : y < 2000 ? 'a slip dress, or grunge flannel and boots' : y < 2010 ? 'low-rise jeans and a designer handbag' : y < 2020 ? 'skinny jeans and trainers, or athleisure' : 'wide-leg trousers and whatever the internet says this month';
  }
  return y < 1820 ? 'a tailcoat, a high collar and breeches or the new pantaloons' : y < 1860 ? 'a frock coat, a waistcoat and a top hat' : y < 1900 ? 'a frock coat for best and the new lounge suit, a top hat or a bowler' : y < 1920 ? 'a three-piece lounge suit, a starched collar and a boater in summer' : y < 1930 ? 'wide Oxford bags and a trilby' : y < 1946 ? 'a double-breasted suit and a fedora' : y < 1955 ? 'a broad-shouldered suit and a trilby' : y < 1964 ? 'a narrow suit, or a leather jacket and jeans if you were young and wanted trouble' : y < 1970 ? 'a slim mod suit, or long hair and beads' : y < 1980 ? 'wide lapels, wide ties and flares' : y < 1990 ? 'a power suit with braces' : y < 2000 ? 'business casual: chinos and an open collar' : y < 2015 ? 'jeans, a hoodie and trainers' : 'jeans, trainers and a puffer jacket';
}

/** The country's own dress, where it was more than a costume: { name, everyday? (until), cost }. */
export function nationalDress(state) {
  const c = cc(state);
  const y = yearNow(state);
  const f = female(state);
  const D = (name, everyday, cost = 400) => ({ name, everyday, cost });
  if (['IN', 'BD', 'NP', 'LK'].includes(c)) return f ? D('a silk sari', 9999, 600) : D(y < 1960 ? 'a dhoti and kurta' : 'a kurta pyjama', y < 1960 ? 9999 : 0);
  if (c === 'PK') return D(f ? 'a shalwar kameez and dupatta' : 'a shalwar kameez', 9999);
  if (c === 'JP') return f ? D('a silk kimono and obi', 1945, 3000) : D('a kimono and hakama', 1900, 2000);
  if (c === 'KR') return D(f ? 'a hanbok: a short jacket and a high-waisted skirt' : 'a hanbok and a horsehair gat', 1950, 800);
  if (c === 'CN') return y >= 1949 && y < 1980 ? D('a Mao suit', 1980, 150) : f ? D(y >= 1920 ? 'a qipao' : 'a jacket and skirt (aoqun)', y < 1949 ? 1949 : 0, 500) : D('a changshan and a magua jacket', 1949, 400);
  if (c === 'VN') return D(f ? 'an áo dài' : 'an áo dài and a khăn đóng turban', f ? 1975 : 1945, 300);
  if (['ID', 'MY'].includes(c)) return D(f ? 'a kebaya and a batik sarong' : 'a batik shirt and a songkok', 9999, 250);
  if (c === 'PH') return D(f ? 'a terno with butterfly sleeves' : 'a barong tagalog', 0, 300);
  if (c === 'NG') return D(f ? 'an iro and buba with a gele head-tie' : 'an agbada', 9999, 500);
  if (c === 'GH') return D(f ? 'a kaba and slit in wax print' : 'a kente cloth', 9999, 600);
  if (['SA', 'AE', 'KW', 'QA', 'OM', 'YE'].includes(c)) return D(f ? 'an abaya' : 'a thobe and a ghutra', 9999, 300);
  if (c === 'EG') return D(f ? 'a melaya' : 'a galabeya', y < 1970 ? 9999 : 0, 150);
  if (c === 'MA' || c === 'DZ' || c === 'TN') return D('a djellaba', 9999, 200);
  if (c === 'IR') return D(f ? 'a chador' : 'an aba', 9999, 200);
  if (c === 'MX') return D(f ? 'a rebozo and an embroidered blouse' : 'a sarape and a sombrero', y < 1940 ? 9999 : 0, 250);
  if (['PE', 'BO'].includes(c)) return D(f ? 'a pollera skirt and a bowler hat' : 'a poncho and a chullo', 9999, 200);
  if (['DE', 'AT'].includes(c)) return D(f ? 'a dirndl' : 'lederhosen and a Trachten jacket', 0, 700);
  if (c === 'RU' && y < 1917) return D(f ? 'a sarafan and a kokoshnik' : 'a kosovorotka shirt', 1917, 200);
  return null;
}

/** What you wear, here and now: { everyday, best, fashion, hat }. */
export function dressNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const f = female(state);
  const cls = classNow(state);
  const nat = nationalDress(state);
  const fashion = WESTERN.includes(c) || SOVIET_BLOC.includes(c) || y >= 1990 ? westernFashion(y, f) : null;
  let everyday;
  if (nat && y < nat.everyday) everyday = nat.name;
  else if (c === 'CN' && y >= 1949 && y < 1980) everyday = 'a blue or grey Mao suit, the same as everyone';
  else if (SOVIET_BLOC.includes(c) && y >= 1945 && y < 1991) everyday = f ? 'a dress from the state store, the same as your neighbour\'s' : 'a grey suit from the state store, a size too big';
  else if (y < 1950) everyday = cls === 'working' ? (f ? 'a print dress, an apron and a shawl' : 'a jacket, a collarless shirt, a waistcoat and boots') : cls === 'upper' ? (f ? 'gowns changed three times a day' : 'a tailored suit and a gold watch-chain') : (f ? 'a blouse and skirt, gloves outdoors' : 'a suit, a collar and tie');
  else if (y < 1975) everyday = f ? (y < 1965 ? 'a dress or a skirt and blouse' : 'a skirt or, now, trousers') : 'a jacket and tie for work, a cardigan at home';
  else everyday = f ? 'jeans or trousers and a top' : 'jeans and a T-shirt, a suit for work if you must';
  const hat = hatsWorn(state) ? (f ? (y < 1910 ? 'a bonnet' : 'a hat and gloves') : cls === 'upper' ? 'a top hat' : cls === 'working' ? 'a flat cap' : y < 1860 ? 'a top hat' : y < 1920 ? 'a bowler' : 'a trilby') : null;
  return { everyday, fashion, hat, national: nat?.name ?? null, cls };
}

/* ------------------------------------------------------------------ */
/* Buying                                                             */
/* ------------------------------------------------------------------ */

/** id: { label, icon, when, cost, smart, looks, text } */
export const GARMENTS = {
  suit: { label: (s) => (female(s) ? 'A good dress, made to measure' : 'A tailored suit'), icon: '🤵', when: () => true, cost: (s) => (yearNow(s) < 1955 ? 2200 : 900), smart: 22, looks: 2, text: (s) => (yearNow(s) < 1955 ? 'Three fittings at the tailor\'s, and a garment that will last you twenty years.' : 'Off the peg, taken in at the waist: you look the part.') },
  fashion: { label: 'The latest fashion', icon: '👗', when: (s) => dressNow(s).fashion != null && s.character.age >= 13, cost: () => 700, smart: 18, looks: 3, text: (s) => `${dressNow(s).fashion[0].toUpperCase()}${dressNow(s).fashion.slice(1)}. Heads turned.` },
  sunday: { label: 'Sunday best', icon: '⛪', when: (s) => yearNow(s) < 1975, cost: () => 350, smart: 10, looks: 1, text: 'A best outfit for church, weddings and funerals, kept in tissue paper the rest of the week.' },
  jeans: { label: 'A pair of jeans', icon: '👖', when: (s) => s.character.age >= 10 && yearNow(s) >= (SOVIET_BLOC.includes(cc(s)) ? 1957 : ['CN', 'KP'].includes(cc(s)) ? 1980 : 1950), cost: (s) => (SOVIET_BLOC.includes(cc(s)) && yearNow(s) < 1991 ? 900 : 70), smart: 4, looks: 1,
    text: (s) => (SOVIET_BLOC.includes(cc(s)) && yearNow(s) < 1991 ? 'Real Levi\'s from a fartsovshchik in a stairwell, a month\'s pay. You wore them until they fell apart.' : yearNow(s) < 1965 ? 'Blue jeans, like Brando and James Dean. Your parents said you looked like a delinquent.' : 'A pair of jeans.') },
  hat: { label: 'A new hat', icon: '🎩', when: (s) => hatsWorn(s), cost: () => 150, smart: 6, looks: 1, text: (s) => `${dressNow(s).hat ? `${dressNow(s).hat[0].toUpperCase()}${dressNow(s).hat.slice(1)}` : 'A hat'}: nobody respectable goes out bareheaded.` },
  national: { label: (s) => `${nationalDress(s)?.name[0].toUpperCase()}${nationalDress(s)?.name.slice(1)}`, icon: '🧵', when: (s) => nationalDress(s) != null, cost: (s) => nationalDress(s).cost, smart: 12, looks: 2, text: (s) => `${nationalDress(s).name[0].toUpperCase()}${nationalDress(s).name.slice(1)}, for festivals, weddings and the photograph on the mantelpiece.` },
};
const label = (g, s) => (typeof g.label === 'function' ? g.label(s) : g.label);
export function garmentsNow(state) {
  return Object.entries(GARMENTS).filter(([, g]) => g.when(state)).map(([id, g]) => ({ id, ...g, name: label(g, state), price: Math.round(g.cost(state) * priceLevel(state)) }));
}
export const smartness = (state) => ensure(state).smart ?? BASE[classNow(state)];
export const smartWord = (n) => (n >= 80 ? 'Very well dressed' : n >= 60 ? 'Smart' : n >= 40 ? 'Respectable' : n >= 20 ? 'Shabby' : 'In rags');

function buy(ctx, id) {
  const { state } = ctx;
  const g = garmentsNow(state).find((x) => x.id === id);
  if (!g) return ctx.toast('Not to be had', 'warn');
  if (state.yearly[`dress.${id}`]) return ctx.toast('Once a year', 'warn');
  if (!ctx.spend(g.price, g.name, { credit: true })) return ctx.toast('Not enough money', 'warn');
  state.yearly[`dress.${id}`] = 1;
  const d = ensure(state);
  d.smart = Math.min(100, smartness(state) + g.smart);
  ctx.stat('looks', g.looks);
  ctx.stat('happiness', 2);
  // In society, being seen well dressed counts.
  if (state.society && d.smart >= 70 && ['fashion', 'suit'].includes(id)) state.society.standing = Math.min(100, (state.society.standing ?? 0) + 1);
  ctx.log(typeof g.text === 'function' ? g.text(state) : g.text, g.icon, 'good');
}

/* ------------------------------------------------------------------ */
/* Dress laws and moments                                             */
/* ------------------------------------------------------------------ */

/** id: { where, year (or [from, to]), who?, text, stats? } — once a life, if you're 10 or older. */
export const DRESS_MOMENTS = [
  { id: 'jpMeiji', where: ['JP'], years: [1871, 1873], who: 'male', text: 'The haircut edict (1871): the topknot may go, and officials must wear Western dress at court. "Tap a cropped head and it sounds of civilisation."' },
  { id: 'krTopknot', where: ['KR'], years: [1895, 1896], who: 'male', text: 'The topknot decree (December 1895): the King\'s own sangtu was cut, and soldiers with scissors stood at the city gates. Men wept; some rose in revolt rather than cut their hair.', stats: { happiness: -4 } },
  { id: 'cnQueue', where: ['CN'], years: [1912, 1913], who: 'male', text: 'The Republic orders the queue cut: the long braid the Manchus made every man wear. Some cut theirs with joy in the street; old men hid theirs under their caps.' },
  { id: 'inKhadi', where: ['IN'], years: [1921, 1922], text: 'Gandhi asks India to give up foreign cloth: a bonfire of Manchester cotton in Bombay, and homespun khadi from the charkha, the spinning wheel, worn as a badge of freedom.' },
  { id: 'trHat', where: ['TR'], years: [1925, 1926], who: 'male', text: 'The Hat Law (November 1925): the fez is banned and every man must wear a brimmed hat. There were riots in Erzurum and Rize, and the Independence Tribunals hanged men for it.', stats: { stress: 3 } },
  { id: 'irPahlavi', where: ['IR'], years: [1928, 1929], who: 'male', text: 'The Uniform Dress Law (1928): every man in Western clothes and the peaked "Pahlavi hat"; only the registered clergy may wear the turban and the aba.' },
  { id: 'thMandate', where: ['TH'], years: [1941, 1942], text: 'Field Marshal Phibun\'s cultural mandates: Thais are to wear hats, gloves and Western clothes in public, and no more chewing betel. "Hats will lead the nation to greatness."' },
  { id: 'gbUtility', where: ['GB'], years: [1941, 1949], text: 'Clothes rationing and the CC41 "utility" mark: no turn-ups, no double-breasted jackets, skirts to just below the knee, and leg make-up drawn on with a gravy-browning line for stockings.' },
  { id: 'cnMao', where: ['CN'], years: [1950, 1952], text: 'The new China dresses alike: the Zhongshan jacket, the Mao suit, in blue, grey or army green. Silk and the qipao are for the old society now.' },
  { id: 'cnRedGuards', where: ['CN'], years: [1966, 1967], text: 'The Red Guards stand in the street with scissors: they cut off long braids and slit "bourgeois" narrow trousers, and smash high heels.', stats: { stress: 4 } },
  { id: 'miniSkirt', where: ['GB', 'US', 'FR', 'AU', 'NZ', 'CA', 'IE', 'NL', 'DE', 'SE', 'DK', 'IT'], years: [1965, 1967], who: 'female', minAge: 13, maxAge: 30, text: (s) => (cc(s) === 'AU' ? 'Jean Shrimpton turned up to Derby Day at Flemington in a dress four inches above the knee, without hat or gloves, and Melbourne was scandalised. You took your hems up that week.' : 'Mary Quant\'s mini-skirt: you took your hems up four inches, and your mother said you would catch your death.') },
  { id: 'hatGone', where: ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'FR', 'DE', 'NL', 'BE', 'IT'], years: [1966, 1972], who: 'male', minAge: 25, text: 'You noticed one morning that you had left the house without a hat, and nobody had stared. Hardly anyone wears one now.' },
  { id: 'irHijab', where: ['IR'], years: [1981, 1983], who: 'female', text: 'The hijab is compulsory: in the office from 1980, everywhere in public from 1981, enforced by the morality patrols. A strand of hair can mean a fine or the lash.', stats: { happiness: -5 } },
  { id: 'afTaliban', where: ['AF'], years: [1996, 1997], text: (s) => (female(s) ? 'The Taliban have taken Kabul: women must wear the burqa out of doors, with a male relative, or be beaten in the street by the religious police.' : 'The Taliban have taken Kabul: a man\'s beard must be a fist long, and the religious police measure it.'), stats: { happiness: -6 } },
  { id: 'afTaliban2', where: ['AF'], years: [2021, 2022], text: (s) => (female(s) ? 'The Taliban are back: the burqa again, and from 2022 the order that women cover their faces in public.' : 'The Taliban are back, and the barbers are told not to trim beards.'), stats: { happiness: -6 } },
];

function moments(ctx) {
  const { state } = ctx;
  const d = ensure(state);
  const y = yearNow(state);
  const a = state.character.age;
  const g = state.character.gender;
  for (const m of DRESS_MOMENTS) {
    if (d.seen[m.id] || !m.where.includes(cc(state)) || y < m.years[0] || y > m.years[1]) continue;
    if (m.who && m.who !== g) continue;
    if (a < (m.minAge ?? 10) || (m.maxAge && a > m.maxAge)) continue;
    d.seen[m.id] = y;
    ctx.log(typeof m.text === 'function' ? m.text(state) : m.text, '🧵', m.stats ? 'warn' : 'info');
    for (const [k, v] of Object.entries(m.stats ?? {})) ctx.stat(k, v);
    return;
  }
}

export const DressOfTheDayModule = {
  id: 'dressDay',
  order: 90.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const d = ensure(state);
    const base = BASE[classNow(state)];
    d.smart ??= base;
    // Clothes wear out towards what your class can keep up.
    d.smart = Math.round(d.smart + (base - d.smart) * 0.25);
    if (state.character.age >= 16 && state.character.age % 4 === 0) {
      if (d.smart >= 70) ctx.stat('looks', 1);
      else if (d.smart < 25) ctx.stat('looks', -1);
    }
    if (state.era) moments(ctx);
  },
  actions: { buy },
};
