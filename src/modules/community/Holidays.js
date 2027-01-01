/**
 * The year's holidays, by faith, country and era: what Christmas, Easter, Diwali, Eid, Hanukkah,
 * the Lunar New Year, Thanksgiving and the national day were like where and when you lived them.
 *
 *   Christmas      the tree comes into British fashion after the Illustrated London News prints
 *                  the Queen's in 1848 (cards from 1843, crackers from 1847); a US federal holiday
 *                  from 1870; New England's old Puritan suspicion (Massachusetts made it a holiday
 *                  only in 1856); not a holiday in Scotland until 1958; trees banned in the Soviet
 *                  Union 1929–35, then brought back as the New Year yolka; abolished in Cuba
 *                  1969–97; the King's broadcast from 1932, televised from 1957; wartime rationing.
 *   Easter         chocolate eggs (Fry's, 1873); the White House egg roll (1878); the Rising (1916).
 *   Diwali         lamps and firecrackers; Divali a public holiday in Trinidad from 1966; Delhi's
 *                  firecracker bans (2017–); the White House's from 2003.
 *   Eid            the Islamic year runs eleven days short, so Ramadan and Eid walk back through
 *                  the seasons: a summer fast in the north is eighteen hours long.
 *   Hanukkah       grows in America alongside Christmas; the National Menorah from 1979.
 *   Lunar New Year China's "Spring Festival" from 1914, cancelled in the Cultural Revolution
 *                  (1967–79), the CCTV Gala from 1983; Seollal pushed aside in Korea until 1985–89.
 *   Thanksgiving   Lincoln's national day (1863), Macy's parade (1924), "Franksgiving" (1939–41);
 *                  Canada's from 1879, the second Monday of October from 1957.
 *   National days  the Fourth of July, the 14th of July (from 1880), Dominion/Canada Day, Australia
 *                  Day (and the Day of Mourning, 1938), St Patrick's Day (pubs shut 1927–61),
 *                  Norway's 17th of May (banned under occupation), Revolution Day in the USSR.
 *
 * Each year one of your holidays gets a line in the story; once a year you can host it.
 * state.holidays = { hosted: year }
 * Its own random stream (so this module's draws never shift anyone else's).
 */
import { Random } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { TRADITIONS } from './Religions.js';
import { stateIdOf } from '../life/Regions.js';
import { vary, peek } from '../../core/Variants.js';

const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2246822519) ^ ((state.character?.age ?? 0) * 7349 + 9173 + salt)) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';
const tradition = (state) => state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;
export const faithGroup = (state) => TRADITIONS[tradition(state)]?.group ?? null;
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
const CHRISTMAS_LANDS = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'ZA', 'DE', 'AT', 'CH', 'FR', 'BE', 'NL', 'LU', 'IT', 'ES', 'PT', 'SE', 'NO', 'DK', 'FI', 'IS', 'PL', 'CZ', 'SK', 'HU', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'PH', 'JM', 'TT', 'BB'];
const SOUTHERN = ['AU', 'NZ', 'ZA', 'AR', 'CL', 'BR', 'UY'];
const NEW_ENGLAND = ['MA', 'CT', 'NH', 'VT', 'ME', 'RI'];
const lunarLands = ['CN', 'TW', 'HK', 'MO', 'SG', 'VN', 'KR'];

/** Roughly when Eid al-Fitr falls in a year (Approximation: a mean lunar year, from 10 April 2024). */
export function eidMonth(y) {
  const day = ((((100 - (y - 2024) * 10.875) % 365.25) + 365.25) % 365.25);
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Math.min(11, Math.floor(day / 30.44))];
}

function christmas(state, y, c) {
  const scot = c === 'GB' && stateIdOf(state) === 'GB-SCT';
  if (c === 'CU' && y >= 1969 && y < 1997) return 'Christmas is no longer a holiday in Cuba: the sugar harvest comes first. Families keep it behind closed doors.';
  if (SOVIET.includes(c) && y >= 1929 && y < 1935) return 'Christmas trees are banned as a religious relic. Some families hide a little fir behind the curtains.';
  if (SOVIET.includes(c) && y >= 1935 && y < 1991) return 'The tree is back, as the New Year yolka, with Ded Moroz and the Snow Maiden. Christmas itself, on 7 January, is kept quietly, if at all.';
  if (SOVIET.includes(c)) return 'Orthodox Christmas, on 7 January, is a public holiday again, after the New Year feast.';
  if (scot && y < 1958) return 'In Scotland Christmas Day is a working day; the Kirk frowns on it. Hogmanay is the real feast: first-footing with coal and whisky after midnight.';
  if (c === 'US' && NEW_ENGLAND.includes(stateIdOf(state)) && y < 1856) return 'In New England, where the Puritans once fined anyone who kept it, Christmas is still an ordinary working day for many.';
  if (c === 'GB' && y >= 1940 && y < 1954) return 'Christmas on the ration: a small chicken if you\'re lucky, a pudding made with carrots, and the King on the wireless.';
  if (SOUTHERN.includes(c) && y >= 1880) return SUMMER_CHRISTMAS_POOL;
  if (c === 'GB' || c === 'IE') {
    if (y < 1848) return 'Christmas is church, a goose or beef, and the Twelve Days; the German tree is a royal curiosity, not yet a fashion.';
    if (y < 1880) return 'The Christmas tree is the new fashion since the papers printed the Queen and Prince Albert\'s in 1848; there are cards (from 1843) and Tom Smith\'s crackers too.';
    if (y < 1932) return 'Stockings, Father Christmas, crackers, a goose or a turkey, and Boxing Day a bank holiday.';
    if (y < 1957) return 'Turkey, crackers, and the whole family round the wireless at three for the King\'s Christmas message.';
    if (y < 1973) return 'The Queen\'s Christmas broadcast is on the television now, and the whole street watches it.';
    return 'Turkey, crackers, the Queen\'s speech (the King\'s from 2022), and the race for the Christmas number one.';
  }
  if (c === 'US') {
    if (y < 1870) return 'Christmas is not yet a federal holiday; families mark it with church, a dinner and, more and more, a tree.';
    if (y < 1931) return 'A federal holiday since 1870: a tree, stockings, and Santa Claus as Thomas Nast drew him.';
    if (y < 1964) return 'Department-store Santas, the Rockefeller Center tree, and the red-suited Santa of the Coca-Cola ads.';
    return 'The tree, the shopping, the TV specials (Rudolph from 1964, Charlie Brown from 1965) and family across the country.';
  }
  if (['DE', 'AT', 'CH'].includes(c)) return y < 1839 ? 'Candles on a fir tree, carols and the Christkind bringing gifts on Christmas Eve.' : 'The Advent wreath, the Christmas market, the tree lit on Christmas Eve, and gifts that night.';
  return CHRISTMAS_POOL;
}

/*
 * Wordings for the holidays said most often (core/Variants.js takes turns through them, so a life
 * doesn't hear the same one twice running). Each leads with its plainest line.
 */
const E_ = (t, gate = {}) => ({ t, ...gate });
const EASTER_POOL = [
  'Holy Week, church on Easter morning, painted eggs and a family meal.',
  'Palm Sunday crosses, the long Good Friday service, and lilies on the altar on Easter morning.',
  'The church full on Easter morning, everyone in new clothes, and a big family lunch.',
  'A quiet Good Friday, the Easter Vigil with its new fire, and a feast on Sunday.',
  E_('Święconka: a basket of eggs, bread and salt blessed on Holy Saturday, and on Monday Śmigus-dyngus and buckets of water.', { in: ['PL'] }),
  E_('A colomba cake, lamb for lunch, and on Pasquetta a picnic in the country.', { in: ['IT'] }),
  E_('Semana Santa: the processions, the hooded brotherhoods, and the whole town out in the street.', { in: ['ES'] }),
  E_('Semana Santa: the Passion play through the streets, and the whole family off to the village.', { in: ['MX', 'CO', 'AR', 'PE', 'VE', 'GT'] }),
  E_('Holy Week: the pabasa chanted through the night, the Senakulo, and the salubong at dawn on Easter.', { in: ['PH'] }),
  E_('The bells flew to Rome on Good Friday and came back on Sunday with eggs for the garden; lamb for lunch.', { in: ['FR', 'BE'] }),
  E_('An Easter fire on Saturday night, eggs hidden by the Easter hare, and a lamb-shaped cake.', { in: ['DE', 'AT', 'CH', 'NL'] }),
  E_('Chocolate eggs hung from the shop ceilings, salt cod on Good Friday, and Mass on Sunday.', { in: ['BR', 'PT'], from: 1950 }),
  E_('An Easter crusade at church, the service all morning, and rice and chicken for the whole compound.', { in: ['NG', 'GH', 'KE', 'UG', 'CM'] }),
  E_('Hot cross buns, chocolate eggs, and a day at the Royal Easter Show.', { in: ['AU'], from: 1900 }),
  E_('Mass on Easter Sunday, the Lenten fast broken with eggs at breakfast, and the Rising remembered.', { in: ['IE'], from: 1922 }),
];
const CHRISTMAS_POOL = [
  'Midnight mass or a church service, a family dinner, and gifts.',
  'Carols, a church service and a long family dinner.',
  'Christmas Eve in church, and the family round the table until late.',
  E_('A tree, a crib scene, church, and everyone round your mother\'s table.', { from: 1900 }),
  E_('Réveillon after midnight mass: oysters, a bûche de Noël, and shoes left by the fire for the presents.', { in: ['FR', 'BE'] }),
  E_('The presepe set up in the hall, a Christmas Eve supper of fish, and panettone.', { in: ['IT'] }),
  E_('Nochebuena supper, turrón, the Christmas lottery draw, and presents from the Three Kings on 6 January.', { in: ['ES'] }),
  E_('Nine nights of posadas, a piñata, tamales, and the Three Kings on 6 January.', { in: ['MX'] }),
  E_('The novena de aguinaldos with the neighbours, natilla and buñuelos, and fireworks on the 24th.', { in: ['CO', 'VE'] }),
  E_('Wigilia: the opłatek wafer shared, twelve meatless dishes, a place laid for a stranger, and Pasterka at midnight.', { in: ['PL'] }),
  E_('Simbang Gabi, nine dawn masses, a parol star in the window, and Noche Buena after midnight.', { in: ['PH'] }),
  E_('Home to the village for Christmas: church, a goat or chickens for the feast, and new clothes for the children.', { in: ['NG', 'GH', 'KE', 'UG', 'CM'] }),
  E_('Midnight mass, a paper star lantern on the roof, and plum cake and sweets for the neighbours.', { in: ['IN', 'PK', 'BD', 'LK'] }),
  E_('A Christmas Eve service and carols, and a cake from the bakery for the family.', { in: ['KR', 'JP', 'CN', 'VN', 'ID'] }),
];
const SUMMER_CHRISTMAS_POOL = [
  'Christmas in the heat of summer: church, a long lunch and a doze in the shade.',
  E_('A summer Christmas: cold ham and prawns, cricket or the beach, and cards that still show snow.', { in: ['AU', 'NZ', 'ZA'] }),
  E_('Christmas dinner in a heatwave, a pudding with a sixpence in it, and a swim in the afternoon.', { in: ['AU', 'NZ'] }),
  E_('Carols by Candlelight, a barbecue on the day, and the Boxing Day Test on the television.', { in: ['AU'], from: 1980 }),
  E_('A braai on Christmas Day, the whole family at the beach or the river, and a tree in the heat.', { in: ['ZA'] }),
  E_('Nochebuena in the heat: an asado, pan dulce and cider, and fireworks at midnight.', { in: ['AR', 'UY', 'CL'] }),
  E_('Midnight on the 24th: a toast, fireworks over the rooftops, and presents under a tree that never saw snow.', { in: ['AR', 'UY', 'CL', 'BR'] }),
  E_('Ceia de Natal at midnight: turkey, rabanadas, a secret-friend swap, and the beach the next day.', { in: ['BR'] }),
];
const SHOGATSU_POOL = [
  'New Year on 1 January since 1873: osechi in lacquer boxes, the first shrine visit, and New Year cards that arrive on the very morning.',
  'Toshikoshi soba on New Year\'s Eve, the temple bell struck 108 times, and the first shrine visit in the cold.',
  'Pine and bamboo at the gate, a kagami mochi on the shelf, and otoshidama envelopes for the children.',
  E_('Hatsumōde in the crowds at Meiji Shrine, a fortune slip tied to a branch, and amazake on the way home.', { from: 1921 }),
  E_('The Kōhaku song contest on the television on New Year\'s Eve, and the first sunrise of the year.', { from: 1953 }),
  E_('New Year cards with lottery numbers, a lucky bag from the department store sale, and osechi in lacquer boxes.', { from: 1960 }),
];


const HOLIDAYS = {
  christmas: { name: 'Christmas', icon: '🎄', gift: 250, applies: (s, g, c) => g === 'Christian' || (!g && CHRISTMAS_LANDS.includes(c) && yearNow(s) >= 1900) || (SOVIET.includes(c) && yearNow(s) >= 1935), note: christmas },
  easter: { name: 'Easter', icon: '🥚', applies: (s, g) => g === 'Christian', note: (s, y, c) => {
    if (c === 'IE' && y === 1916) return 'Easter Monday 1916: the Rising in Dublin. By Saturday the city centre was in ruins and the leaders under arrest.';
    if (SOVIET.includes(c) && y >= 1922 && y < 1988) return 'Easter is not in the Soviet calendar. You go to the midnight service anyway, past the Komsomol members taking names at the door.';
    if (tradition(s) === 'orthodoxChristian') return 'Orthodox Easter, by the old calendar: the midnight procession, "Christ is risen!", and red-dyed eggs cracked against each other.';
    if (c === 'US' && y >= 1878) return 'Church in new clothes, an egg hunt in the yard (the White House has rolled eggs on its lawn since 1878), and ham.';
    if (c === 'GB' && y >= 1873) return 'Hot cross buns on Good Friday, church on Sunday, and chocolate eggs, which Fry\'s first made in 1873.';
    return EASTER_POOL;
  } },
  hanukkah: { name: 'Hanukkah', icon: '🕎', gift: 120, applies: (s, g) => g === 'Jewish', note: (s, y, c) => {
    if (SOVIET.includes(c) && y >= 1922 && y < 1988) return 'Hanukkah candles lit behind drawn curtains: Jewish life is watched, and the synagogues are few.';
    if (c === 'IL' && y >= 1948) return 'Hanukkah in the Jewish state: candles in every window and sufganiyot in every bakery.';
    if (c === 'US' && y >= 1979) return 'Eight nights of candles and latkes; since 1979 a National Menorah stands near the White House.';
    if (c === 'US' && y >= 1890) return 'A minor festival grown larger next to Christmas: candles, latkes and a present for each night.';
    return 'Eight nights of candles in the window, fried food and a game of dreidel.';
  } },
  diwali: { name: 'Diwali', icon: '🪔', gift: 150, applies: (s, g) => g === 'Hindu' || g === 'Sikh', note: (s, y, c) => {
    if (faithGroup(s) === 'Sikh') return 'Bandi Chhor Divas, on Diwali night: the gurdwara lit up, sweets, fireworks, and for some the Golden Temple at Amritsar ablaze with lamps.';
    if (c === 'IN' && y === 1947) return 'The first Diwali of independence, and of Partition: lamps lit for a free India while refugees crowd the camps.';
    if (c === 'IN' && y >= 2017) return 'Diyas, rangoli, sweets and Lakshmi puja; in Delhi the firecrackers are banned for the smog, and are let off anyway.';
    if (c === 'TT' && y >= 1966) return 'Divali is a public holiday in Trinidad (since 1966): deyas along the bamboo arches at Divali Nagar.';
    if (c === 'US' && y >= 2003) return 'Diwali with friends from the temple, sweets for the neighbours, and a lamp lit at the White House since 2003.';
    if (c === 'IN') return 'Diyas on every ledge, rangoli at the door, new clothes, sweets and firecrackers late into the night.';
    // Approximation: a call to India was a rare, booked trunk call until direct dialling and cheaper rates in the 1980s.
    return `Diwali far from India: ${y >= 1900 ? 'a temple full of lamps' : 'lamps lit at home'}, boxes of sweets, and ${y >= 1985 ? 'a phone call home' : y >= 1950 ? 'a letter home, and a telegram if anything was wrong' : 'a letter home that would take weeks'}.`;
  } },
  eid: { name: 'Eid al-Fitr', icon: '🌙', gift: 120, applies: (s, g) => g === 'Muslim', note: (s, y, c) => {
    const m = eidMonth(y);
    const summer = ['May', 'June', 'July', 'August'].includes(m) && ['GB', 'IE', 'SE', 'NO', 'DK', 'FI', 'DE', 'NL', 'BE', 'CA', 'RU'].includes(c);
    if (SOVIET.includes(c) && y >= 1928 && y < 1988) return `Ramadan under the Soviets: most mosques are shut, and fasting at work is noticed. Eid (in ${m} this year) is kept at home.`;
    if (c === 'CN' && y >= 2014) return `In Xinjiang officials, teachers and students are told not to fast; elsewhere Eid (in ${m} this year) is kept in the mosque.`;
    if (summer) return `A summer Ramadan in the north: eighteen hours without water from dawn to dusk. Eid fell in ${m}, and never tasted sweeter.`;
    if (c === 'ID') return `Mudik: the whole country goes home for Lebaran (in ${m} this year), then ketupat and forgiveness from your elders.`;
    if (c === 'TR') return `Şeker Bayramı (in ${m} this year): sweets for the children and kissing your elders' hands.`;
    return `A month of fasting, then Eid al-Fitr (in ${m} this year): prayers at dawn, new clothes, sweets and visits.`;
  } },
  lunarNewYear: { name: 'Lunar New Year', icon: '🧧', gift: 150, applies: (s, g, c) => g === 'Folk' || (g === 'Buddhist' && lunarLands.includes(c)) || lunarLands.includes(c) || s.character?.ancestry === 'chinese', note: (s, y, c) => {
    if (c === 'CN' && y >= 1967 && y < 1980) return 'The Spring Festival has been "revolutionised": no holiday, no firecrackers, and a day\'s work for the revolution instead. Families still make dumplings at night. (Approximation: the holiday came back by 1980.)';
    if (c === 'CN' && y >= 1983) return `The Spring Festival: the great journey home${y >= 1993 && y < 2006 ? ', no fireworks in Beijing (banned 1993–2005)' : ', fireworks'}, dumplings, red envelopes and the CCTV Gala on the television.`;
    if (c === 'CN' && y >= 1914) return 'The old New Year, renamed the Spring Festival under the Republic: firecrackers, couplets by the door and a family feast.';
    if (c === 'KR' && y >= 1910 && y < 1985) return 'Seollal, the lunar New Year, is not the official one: first the Japanese, then Seoul pushed the solar 1 January. Families bow to their ancestors anyway.';
    if (c === 'KR') return `Seollal${y >= 1989 ? ', three days off since 1989' : ' as "Folk Day"'}: bowing to the elders in hanbok, tteokguk soup, and the jammed roads home.`;
    if (c === 'VN' && y === 1968) return 'Tết 1968: the truce broke in the night as the Viet Cong and North Vietnamese attacked the cities.';
    if (c === 'VN') return 'Tết: peach blossom, bánh chưng, paying off debts and visiting the graves.';
    if (lunarLands.includes(c)) return 'The New Year: red envelopes, lion dances, firecrackers and the reunion dinner.';
    return 'The New Year in a Chinatown: lion dances, firecrackers in the street and red envelopes from the aunties.';
  } },
  shogatsu: { name: 'Shōgatsu (New Year)', icon: '🎍', applies: (s, g, c) => c === 'JP', note: (s, y) => (y < 1873 ? 'The New Year by the old lunar calendar: pine at the gate, mochi, and the first visit to the shrine.' : SHOGATSU_POOL) },
  thanksgiving: { name: 'Thanksgiving', icon: '🦃', applies: (s, g, c) => c === 'US' || c === 'CA', note: (s, y, c) => {
    if (c === 'CA') return y < 1879 ? null : y < 1957 ? 'Thanksgiving, proclaimed by Ottawa each year since 1879: a harvest dinner.' : 'Thanksgiving on the second Monday of October: turkey, pumpkin pie and football.';
    if (y < 1863) return 'Thanksgiving is a state day, proclaimed by each governor, mostly in New England.';
    if (y >= 1939 && y <= 1941) return '"Franksgiving": Roosevelt moved Thanksgiving a week earlier for the shops, and half the states refused. Two Thanksgivings, depending on where you live.';
    return y < 1924 ? 'Thanksgiving, a national day since Lincoln\'s proclamation of 1863: turkey and family.' : 'Turkey, the Macy\'s parade, football in the afternoon, and the long drive home.';
  } },
  guyFawkes: { name: 'Bonfire Night', icon: '🎆', applies: (s, g, c) => c === 'GB' || c === 'NZ', note: (s, y) => (y < 1859 ? 'The fifth of November, still a day of thanksgiving in the prayer book: bonfires and an effigy of the Pope or Guy Fawkes.' : y < 1970 ? '"Penny for the guy": a stuffed effigy in a pram, a bonfire on the waste ground and bangers.' : 'Bonfire Night at the council\'s fireworks display, sparklers and toffee apples.') },
  nationalDay: { name: 'National day', icon: '🎉', applies: (s, g, c) => Boolean(nationalDay(s, yearNow(s), c)), note: (s, y, c) => nationalDay(s, y, c) },
};
export { HOLIDAYS };

function nationalDay(state, y, c) {
  switch (c) {
    case 'US': return y < 1870 ? 'The Fourth of July: speeches, parades and cannon.' : 'The Fourth of July: a barbecue, the parade and fireworks.';
    case 'FR': return y >= 1880 ? 'The 14th of July, the national holiday since 1880: the parade, the bals des pompiers and fireworks.' : null;
    case 'CA': return y < 1879 ? null : y < 1982 ? 'Dominion Day, 1 July: picnics and fireworks.' : 'Canada Day, 1 July (renamed in 1982): flags, picnics and fireworks.';
    case 'AU': return y >= 1938 && y < 1994 ? `Australia Day${y === 1938 ? ', 150 years on; and Aboriginal Australians meet in Sydney for a Day of Mourning' : ''}: a long weekend in January.` : y >= 1994 ? 'Australia Day on 26 January: barbecues, citizenship ceremonies, and Invasion Day marches.' : null;
    case 'IE': return y < 1903 ? null : y >= 1927 && y < 1961 ? 'St Patrick\'s Day: Mass, the parade, and the pubs shut by law (until 1961).' : 'St Patrick\'s Day: shamrock, the parade and a pint.';
    case 'NO': return y >= 1940 && y < 1945 ? 'The 17th of May is banned under the occupation; people wear a paper clip, or nothing at all, and remember.' : y >= 1870 ? 'The 17th of May: children\'s parades, flags, bunads and ice cream.' : null;
    case 'MX': return y >= 1825 ? 'The Grito on the night of 15 September, and the parade on the 16th.' : null;
    case 'IN': return y >= 1950 ? 'Republic Day on 26 January: the parade on Rajpath; and Independence Day on 15 August, with kites.' : y >= 1947 ? 'Independence Day, 15 August: the flag at the Red Fort.' : null;
    case 'CN': return y >= 1949 ? 'National Day, 1 October: the Golden Week.' : null;
    case 'DE': return y >= 1990 ? 'The Day of German Unity, 3 October.' : y >= 1954 ? 'In the West, 17 June remembers the 1953 rising in the East.' : null;
    case 'RU': case 'UA': case 'BY': case 'KZ': case 'UZ': return y >= 1918 && y < 1991 ? 'Revolution Day, 7 November: the parade, red flags, and the May Day march in spring.' : c === 'RU' && y >= 1992 ? 'Russia Day, 12 June: a day off.' : null;
    case 'IT': return y >= 1947 && (y < 1977 || y >= 2001) ? 'The Festa della Repubblica, 2 June: the parade down the Via dei Fori Imperiali.' : null;
    case 'ES': return y >= 1918 ? `The Fiesta Nacional, 12 October${y >= 1939 && y < 1976 ? ': the "Día de la Raza" under Franco' : ''}.` : null;
    case 'NL': return y >= 1885 ? (y >= 2014 ? 'King\'s Day: orange everything, and the whole country a flea market.' : 'Queen\'s Day: orange, street markets and the royal family on a walkabout.') : null;
    default: return null;
  }
}

/** This year's holidays for you, each with its line for the era. */
export function holidaysNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const g = faithGroup(state);
  return Object.entries(HOLIDAYS).filter(([, h]) => h.applies(state, g, c)).map(([id, h]) => ({ id, name: h.name, icon: h.icon, note: h.note(state, y, c) })).filter((h) => h.note)
    // A pool of wordings (core/Variants.js): the view shows the last one said; the story takes the next.
    .map((h) => (Array.isArray(h.note) ? { ...h, pool: h.note, note: peek(state, `holiday.${h.id}`, h.note) } : h));
}
/** Your main holiday: the faith's, else the first. */
export const mainHoliday = (state) => holidaysNow(state)[0] ?? null;

export const HolidaysModule = {
  id: 'holidays',
  order: 14.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character?.alive || state.character.age < 3 || state.legal?.incarceration) return;
    const list = holidaysNow(state);
    if (!list.length) return;
    const rng = sideRng(state, 1);
    // Not every year: a line every two or three years, so the story isn't a calendar.
    if (!rng.chance(state.era && yearNow(state) < PRESENT ? 0.4 : 0.25)) return;
    const h = list[state.character.age % list.length];
    ctx.log(`${h.icon} ${h.pool ? vary(state, `holiday.${h.id}`, h.pool) : h.note}`, h.icon, 'info');
    ctx.stat('happiness', 1);
  },
  actions: {
    /** Host the family for your main holiday, once a year. */
    host(ctx) {
      const { state } = ctx;
      const h = mainHoliday(state);
      if (!h) return;
      if (state.character.age < 18) return ctx.toast('When you have a home of your own', 'warn');
      if (yearlyCount(state, 'holidays.host')) return ctx.toast('Once a year', 'warn');
      const cost = ctx.today(HOLIDAYS[h.id].gift ? 400 : 250);
      if (!ctx.spend(cost, `${h.name}: food and presents`)) return ctx.toast('Not enough cash', 'warn');
      bumpYearly(state, 'holidays.host');
      state.holidays = { ...(state.holidays ?? {}), hosted: yearNow(state) };
      const rng = sideRng(state, 2);
      const family = (state.people?.list ?? []).filter((p) => p.alive && ['mother', 'father', 'child', 'sibling', 'spouse', 'partner', 'grandparent'].includes(p.relation));
      for (const p of family) if (typeof p.relationship === 'number') p.relationship = Math.min(100, p.relationship + 3);
      ctx.stat('happiness', 4);
      ctx.stat('stress', rng.int(1, 4));
      const row = rng.chance(0.2) && family.length > 2;
      ctx.log(`You hosted ${h.name} for ${family.length ? 'the family' : 'friends'}${row ? '. There was a row over the washing-up, as there always is.' : '. Everyone stayed too long, and it was lovely.'}`, h.icon, 'good');
    },
  },
};
