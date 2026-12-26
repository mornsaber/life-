/**
 * Who is head of state where you live, for the national-government card: the monarch (and, in the
 * realms, the Governor-General), or the president. Read-only, for views.
 *
 *   The Crown       the reigning monarch as this world has them (world/Crown.js: the real sovereigns
 *                   for a life begun in the past, the game's own line for a royal life or one begun
 *                   today), with the realm's own style from the Royal Style and Titles Acts of 1953
 *                   ("King of Canada"); you, if you reign.
 *   Governor-General the holder this world appointed (politics/ViceRegal.js: fictional NPCs from the
 *                   Names helpers, since the game keeps no list of the real ones), or you. Shown from
 *                   when the office existed: Canada 1867, Australia 1901, New Zealand's from 1917
 *                   (before that "Governor").
 *   Presidents      the real holders, year by year, where the head of state is not the head of
 *                   government: Germany (the Reich presidents, Hitler as Führer, the Bundespräsidenten),
 *                   Ireland (the Free State's King and governors-general, then the presidents), Italy
 *                   (the kings, then the presidents), India (the Dominion's King and governors-
 *                   general, then the presidents), Israel, and Spain's republic and Franco. Elsewhere
 *                   the office is named without a holder. Where the president governs (the US,
 *                   France), the card's executive line is already the head of state.
 *   Divergence      a realm that voted itself a republic in this world gets its own president
 *                   (state.world.headsOfState[cc], kept by viceregal/Duties.js); you, if you hold it.
 *
 * Approximation: holders change on the year they took office, not the day.
 */
import { CROWNS, crownOf, ensureCrown, monarchName, monarchTitles } from '../../world/Crown.js';
import { realMonarch, nameRecurs } from '../../world/RealReigns.js';
import { NATIONAL_OFFICES, LEGISLATURES, officeExistsNow } from '../NationalOffices.js';
import { OFFICES } from '../Offices.js';
import { holderOf } from '../ViceRegal.js';
import { currentYear } from '../../../core/State.js';

/** The realms whose own Royal Style and Titles Acts (1953) made the sovereign "King of Canada" etc. */
const REALM_NAME = { CA: 'Canada', AU: 'Australia', NZ: 'New Zealand' };
export const REALM_STYLE_FROM = 1953;
/** The Governor-General's post in each realm, and from when it had that name. */
export const GG_POST = { CA: ['ca_gg', 1867], AU: ['au_gg', 1901], NZ: ['nz_gg', 1917] };

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII'];
/** Where no holder is on record, the office is named only for a life lived in today's world. Approximation: from 2010. */
const MODERN_FROM = 2010;
const P = (from, name, title = null) => ({ from, name, title });
/**
 * [from year, name, title (when it isn't the country's usual one)]; name null: no head of state of
 * this kind (occupation, or a monarch's reign). 'crown' borrows the British sovereign (RealReigns).
 */
export const PRESIDENTS = {
  DE: { title: 'Bundespräsident', list: [
    P(1919, 'Friedrich Ebert', 'Reichspräsident'), P(1925, 'Paul von Hindenburg', 'Reichspräsident'), P(1934, 'Adolf Hitler', 'Führer und Reichskanzler'),
    P(1945, null), P(1949, 'Theodor Heuss'), P(1959, 'Heinrich Lübke'), P(1969, 'Gustav Heinemann'), P(1974, 'Walter Scheel'), P(1979, 'Karl Carstens'),
    P(1984, 'Richard von Weizsäcker'), P(1994, 'Roman Herzog'), P(1999, 'Johannes Rau'), P(2004, 'Horst Köhler'), P(2010, 'Christian Wulff'),
    P(2012, 'Joachim Gauck'), P(2017, 'Frank-Walter Steinmeier'),
  ] },
  IE: { title: 'President (Uachtarán)', list: [
    P(1922, 'crown'), P(1938, 'Douglas Hyde'), P(1945, 'Seán T. O\'Kelly'), P(1959, 'Éamon de Valera'), P(1973, 'Erskine Childers'), P(1974, 'Cearbhall Ó Dálaigh'),
    P(1976, 'Patrick Hillery'), P(1990, 'Mary Robinson'), P(1997, 'Mary McAleese'), P(2011, 'Michael D. Higgins'), P(2025, 'Catherine Connolly'),
  ], gg: [P(1922, 'Tim Healy'), P(1928, 'James McNeill'), P(1932, 'Domhnall Ua Buachalla'), P(1937, null)] },
  IT: { title: 'President of the Republic', list: [
    P(1861, 'Vittorio Emanuele II', 'King'), P(1878, 'Umberto I', 'King'), P(1900, 'Vittorio Emanuele III', 'King'),
    P(1946, 'Enrico De Nicola', 'Provisional Head of State'), P(1948, 'Luigi Einaudi'), P(1955, 'Giovanni Gronchi'), P(1962, 'Antonio Segni'), P(1965, 'Giuseppe Saragat'),
    P(1972, 'Giovanni Leone'), P(1978, 'Sandro Pertini'), P(1985, 'Francesco Cossiga'), P(1992, 'Oscar Luigi Scalfaro'), P(1999, 'Carlo Azeglio Ciampi'),
    P(2006, 'Giorgio Napolitano'), P(2015, 'Sergio Mattarella'),
  ] },
  IN: { title: 'President', list: [
    P(1947, 'crown'), P(1950, 'Rajendra Prasad'), P(1962, 'Sarvepalli Radhakrishnan'), P(1967, 'Zakir Husain'), P(1969, 'V. V. Giri'), P(1974, 'Fakhruddin Ali Ahmed'),
    P(1977, 'Neelam Sanjiva Reddy'), P(1982, 'Zail Singh'), P(1987, 'R. Venkataraman'), P(1992, 'Shankar Dayal Sharma'), P(1997, 'K. R. Narayanan'),
    P(2002, 'A. P. J. Abdul Kalam'), P(2007, 'Pratibha Patil'), P(2012, 'Pranab Mukherjee'), P(2017, 'Ram Nath Kovind'), P(2022, 'Droupadi Murmu'),
  ], gg: [P(1947, 'Lord Mountbatten'), P(1948, 'C. Rajagopalachari'), P(1950, null)] },
  IL: { title: 'President', list: [
    P(1948, 'Chaim Weizmann'), P(1952, 'Yitzhak Ben-Zvi'), P(1963, 'Zalman Shazar'), P(1973, 'Ephraim Katzir'), P(1978, 'Yitzhak Navon'), P(1983, 'Chaim Herzog'),
    P(1993, 'Ezer Weizman'), P(2000, 'Moshe Katsav'), P(2007, 'Shimon Peres'), P(2014, 'Reuven Rivlin'), P(2021, 'Isaac Herzog'),
  ] },
  ES: { title: 'President of the Republic', list: [
    P(1931, 'Niceto Alcalá-Zamora'), P(1936, 'Manuel Azaña'), P(1939, 'Francisco Franco', 'Head of State (Caudillo)'), P(1975, null),
  ] },
};
const rowIn = (list, y) => { let r; for (const x of list ?? []) if (x.from <= y) r = x; return r; };

/** "King George V", "Emperor Wilhelm I" from a RealReigns row (as Crown.monarchName writes them). */
function reignName(crownId, r) {
  const t = (r.title ?? ['King', 'Queen'])[r.gender === 'female' ? 1 : 0];
  const num = r.number > 1 || nameRecurs(crownId, r.name) ? ` ${ROMAN[r.number] ?? r.number}` : '';
  if (/ of /.test(t)) return `${r.name}${num}, ${t}`;
  return `${t.replace(/^German /, '')} ${r.name}${num}`;
}
const yourName = (state) => `${state.character.firstName} ${state.character.lastName}`;

/** The head-of-state office for a country (a ceremonial presidency, or a republic's new one). */
function headOffice(state, cc) {
  const exec = LEGISLATURES[cc]?.execOffice;
  return Object.entries(NATIONAL_OFFICES).find(([id, o]) => o.country === cc && o.headOfState && id !== exec && !o.provincial && officeExistsNow(state, o)) ?? null;
}

/**
 * Who stands above the government: [{ role, name, note, you }] (at most two), or [] where the
 * executive line already is the head of state (an executive president) or nothing is known.
 */
export function headOfState(state, cc = state.character.countryId ?? 'US') {
  const y = currentYear(state);
  const out = [];
  const mine = state.politics?.office?.id;
  const crownId = crownOf(state, cc);
  if (crownId) {
    const c = ensureCrown(state, crownId);
    // History's own gap (Spain's republic and Franco): the throne is empty that year.
    const gap = c?.monarch?.realFrom != null && realMonarch(crownId, y) === null;
    if (!gap) {
      const you = Boolean((state.royal?.reigning && state.royal.crownId === crownId) || c.monarch.you);
      const title = monarchTitles(crownId, y)[c.monarch.gender === 'female' ? 1 : 0];
      const style = REALM_NAME[cc] && crownId === 'GB' && y >= REALM_STYLE_FROM ? `${title.replace(/ of .*/, '')} of ${REALM_NAME[cc]}` : null;
      out.push({ role: 'Head of state', name: you ? yourName(state) : monarchName(state, crownId), note: style, you });
      const gg = GG_POST[cc];
      if (gg && y >= gg[1]) {
        const h = holderOf(state, gg[0]);
        const def = OFFICES[gg[0]] ?? NATIONAL_OFFICES[gg[0]];
        const role = def.name.replace(/ of (Canada|Australia|New Zealand)$/, '');
        if (mine === gg[0]) out.push({ role, name: yourName(state), note: null, you: true });
        else if (h) out.push({ role, name: h.name, note: `until ${h.until}`, you: false });
      }
      return out;
    }
  }
  // A republic proclaimed in this world (a former realm), or a ceremonial presidency.
  const office = headOffice(state, cc);
  if (office && mine === office[0]) return [{ role: office[1].name.replace(/ \(.*\)$/, ''), name: yourName(state), note: null, you: true }];
  if (office?.[1].republicOnly) {
    const h = state.world?.headsOfState?.[cc];
    return [{ role: 'President', name: h?.name ?? 'to be chosen by Parliament', note: h ? `since ${h.since}` : null, you: false }];
  }
  const data = PRESIDENTS[cc];
  const row = data && rowIn(data.list, y);
  if (row?.name === 'crown') {
    const r = realMonarch('GB', y);
    if (r) out.push({ role: 'Head of state', name: reignName('GB', r), note: null, you: false });
    const g = rowIn(data.gg, y);
    if (g?.name) out.push({ role: 'Governor-General', name: g.name, note: null, you: false });
    return out;
  }
  if (row?.name) return [{ role: row.title ?? data.title, name: row.name, note: null, you: false }];
  if (row) return [];
  // A throne the game keeps but doesn't seat here (the German Emperor, Napoleon III).
  const throne = !CROWNS[cc] || CROWNS[cc].restorable ? realMonarch(cc, y) : null;
  if (throne) return [{ role: 'Head of state', name: reignName(cc, throne), note: null, you: false }];
  // Before the first holder on record (India before 1947), nothing is claimed.
  if (data || y < MODERN_FROM) return [];
  if (office && !office[1].executive) return [{ role: 'Head of state', name: `the ${office[1].name.replace(/ \(.*\)$/, '')}`, note: null, you: false }];
  return [];
}
