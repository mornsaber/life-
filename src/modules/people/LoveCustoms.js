/**
 * Customs of love and death, by era, country and faith: pure tables and helpers
 * (the yearly life is people/LoveAndLoss.js; the card is ui/views/CustomsCard.js).
 *
 *   Courting     calling and the chaperone, the dance card, "dating" and going steady, the dance
 *                hall, the lonely-hearts column, computer dating, the internet and the apps;
 *                the omiai in Japan, the matrimonial column and the horoscope in South Asia,
 *                the shadchan for Orthodox Jews.
 *   Weddings     the ceremony of your faith, the white dress (from Victoria's in 1840), civil
 *                marriage (France 1792, England 1837, Germany 1876, Japan 1898, Turkey 1926; still
 *                none in Israel or Lebanon), dowry and its bans (India 1961, Pakistan 1976,
 *                Bangladesh 1980, Greece 1983), bride price and lobola, the mahr.
 *   Mourning     Victorian mourning dress and its periods; shiva, iddah, the thirteen days, the
 *                forty days, the forty-nine days; cremation from its legalisation (Britain 1885,
 *                Act of 1902), the Catholic ban on it until 1963; funerals and what they cost.
 *
 * The laws on who may marry (race laws, same-sex marriage) are in legal/Rights.js and
 * politics/StatuteBook.js; this file only reads them.
 */
import { yearNow } from '../world/Eras.js';
import { groupHere } from './Ancestry.js';

export const cc = (state) => state.character?.countryId ?? 'US';

export const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
export const WESTERN = [...ANGLO, 'FR', 'DE', 'NL', 'BE', 'LU', 'SE', 'NO', 'DK', 'FI', 'IS', 'AT', 'CH', 'IT', 'ES', 'PT'];
export const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
const ORTHODOX_LANDS = ['GR', 'CY', 'RU', 'UA', 'BY', 'RS', 'BG', 'RO', 'GE', 'MD', 'ME', 'MK', 'AM'];
const MUSLIM_LANDS = ['PK', 'BD', 'ID', 'EG', 'SA', 'IR', 'IQ', 'TR', 'MA', 'DZ', 'AF', 'SY', 'JO', 'MY', 'SN', 'SD', 'TN', 'LY', 'YE', 'AE', 'KW', 'QA', 'BH', 'OM', 'ML', 'NE', 'SO', 'MR', 'GM', 'TD', 'KZ', 'UZ', 'TJ', 'TM', 'KG', 'AZ', 'BN', 'MV', 'DJ', 'KM', 'XK', 'AL', 'PS'];
const CATHOLIC_LANDS = ['IE', 'IT', 'ES', 'PT', 'FR', 'BE', 'AT', 'PL', 'MX', 'BR', 'AR', 'CO', 'PE', 'VE', 'CL', 'PH', 'MT', 'HR', 'SI', 'SK', 'LT', 'EC', 'BO', 'PY', 'UY', 'CR', 'GT', 'HN', 'NI', 'SV', 'PA', 'DO', 'CU'];

/**
 * The faith a family marries and buries by: your own, else the one you were raised in, else the
 * country's main one. Approximation: a dead relative is buried in the family's faith.
 */
export function faithGroup(state) {
  const t = state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;
  const c = cc(state);
  if (t) {
    if (t === 'hindu') return 'hindu';
    if (t === 'sikh') return 'sikh';
    if (['sunni', 'shia', 'salafi'].includes(t)) return 'muslim';
    if (['orthodoxJewish', 'hasidic'].includes(t)) return 'orthodoxJewish';
    if (['reformJewish', 'conservativeJewish'].includes(t)) return 'jewish';
    if (t === 'buddhist') return 'buddhist';
    if (t === 'shinto') return 'shinto';
    if (t === 'chineseFolk') return 'chinese';
    if (t === 'africanTraditional') return 'traditional';
    if (['catholic', 'tradCatholic'].includes(t)) return 'catholic';
    if (t === 'orthodoxChristian') return 'orthodox';
    return 'protestant';
  }
  if (['IN', 'NP'].includes(c)) return 'hindu';
  if (['TH', 'LK', 'MM', 'KH', 'LA', 'BT', 'MN'].includes(c)) return 'buddhist';
  if (c === 'JP') return 'shinto';
  if (['CN', 'TW', 'VN', 'HK', 'MO'].includes(c)) return 'chinese';
  if (c === 'IL') return 'jewish';
  if (MUSLIM_LANDS.includes(c)) return 'muslim';
  if (ORTHODOX_LANDS.includes(c)) return 'orthodox';
  if (CATHOLIC_LANDS.includes(c)) return 'catholic';
  return 'protestant';
}

/* ------------------------------------------------------------------ courting */

/** When dating apps reached here (Tinder: America 2012, most of the world 2013, India 2016; Grindr from 2009). Approximation. */
export const appsFrom = (state, sameSex = false) => (sameSex ? 2009 : cc(state) === 'US' ? 2012 : cc(state) === 'IN' ? 2016 : 2013);

/** How people meet here, now: a short line for the card. */
export function courtingNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const f = faithGroup(state);
  if (f === 'orthodoxJewish') return 'Through a shadchan, the matchmaker: a few chaperoned meetings, then a decision.';
  if (SOUTH_ASIA.includes(c) && f !== 'protestant' && f !== 'catholic') return y >= 1997 ? 'Mostly arranged by families, through matrimonial websites as well as the Sunday matrimonial columns; the horoscopes are matched first.' : 'Arranged by families: biodata, photographs, the matrimonial columns, and the horoscopes matched first.';
  if (c === 'JP' && y < 1970) return 'Many marriages are still arranged through an omiai, a formal meeting set up by a go-between (nakōdo).';
  if (y >= appsFrom(state)) return 'On the apps, mostly: swipe, message, meet for a drink.';
  if (y >= 1995 && WESTERN.includes(c)) return 'Through friends, at work, in bars, and now on dating websites.';
  if (y >= 1965 && WESTERN.includes(c)) return 'Through friends, at work, at parties and in the pub or bar; computer dating agencies for the brave.';
  if (y >= 1920 && c === 'US') return 'Dating: a young man takes a girl out, to the pictures or a dance, in his car if he has one; then going steady.';
  if (y >= 1919 && ANGLO.includes(c)) return 'At the dance hall on a Saturday night, at church, and walking out together on Sundays.';
  if (y >= 1820 && y < 1919 && ANGLO.includes(c)) return 'Calling: a young man calls on a young woman at her family\'s home, by leave of her mother, never unchaperoned; dance cards at balls.';
  if (MUSLIM_LANDS.includes(c) || f === 'muslim') return 'Families make the introductions; couples meet with a relative present.';
  return null;
}

/* ------------------------------------------------------------------ weddings */

/**
 * When marriage before a registrar (rather than only a priest) began here. 0: always possible;
 * null: still none. Some years approximate (Spain's 1870 law was undone for Catholics in 1875).
 */
export const CIVIL_MARRIAGE = {
  FR: 1792, BE: 1796, NL: 1811, LU: 1804, GB: 1837, IE: 1845, MX: 1859, IT: 1866, ES: 1870, CH: 1876, DE: 1876,
  AR: 1889, BR: 1890, JP: 1898, SE: 1909, PT: 1911, RU: 1917, UA: 1917, TR: 1926, AT: 1938, IN: 1954, GR: 1982,
  US: 0, CA: 0, AU: 0, NZ: 0, IL: null, LB: null,
};

export function civilMarriageNote(state) {
  const c = cc(state);
  if (!(c in CIVIL_MARRIAGE)) return null;
  const from = CIVIL_MARRIAGE[c];
  const y = yearNow(state);
  if (from === null) return 'There is no civil marriage here: couples of different faiths, or none, marry abroad (often in Cyprus) and register it on return.';
  if (from === 0) return null;
  if (y < from) return `Marriage is a matter for the church here; there is no civil wedding yet (from ${from}).`;
  return y < from + 40 ? `Since ${from} you can marry before a registrar instead of a priest.` : null;
}

/** Laws against dowry: the year passed and its name. */
export const DOWRY_BANS = {
  IN: [1961, 'the Dowry Prohibition Act'], PK: [1976, 'the Dowry and Bridal Gifts (Restriction) Act'], BD: [1980, 'the Dowry Prohibition Act'],
  NP: [1976, 'the Social Practices (Reform) Act'], GR: [1983, 'the family law reform that abolished the dowry'],
};
const DOWRY_LANDS = ['IN', 'PK', 'BD', 'NP', 'LK', 'GR', 'CY'];
const BRIDE_PRICE_LANDS = { ZA: 'lobola', SZ: 'lobola', LS: 'bohali', ZW: 'roora', ZM: 'lobola', MW: 'lobola', BW: 'bogadi', NA: 'bride price (lobola)', SS: 'bride wealth in cattle', NG: 'bride price', GH: 'the head-drink (bride price)', KE: 'bride price (ruracio among the Kikuyu)', UG: 'bride price', TZ: 'mahari (bride price)', CM: 'bride price', CN: 'caili (betrothal gifts)', TW: 'pinjin (betrothal money)', TH: 'sin sod', LA: 'khong dong (bride price)', KH: 'bride price', VN: 'betrothal gifts', PG: 'bride price', SB: 'bride price', FJ: 'tabua (whale\'s teeth) and gifts' };

const AFRICAN_BRIDEWEALTH = ['ZA', 'SZ', 'LS', 'ZW', 'ZM', 'MW', 'BW', 'NA', 'SS', 'NG', 'GH', 'KE', 'UG', 'TZ', 'CM'];
/** Bridewealth by people, in today's dollars before class (Approximation: rough modern sums, the era handled by ctx.today). */
const BRIDEWEALTH_BY_PEOPLE = {
  // Largely a token: the list of gifts costs more than the price, and Yoruba fathers hand much of it back.
  yoruba: 900, igbo: 900, akan: 900, ga: 900, ewe: 900, dagomba: 900, gbagyi: 900, ijaw: 1200, ogoni: 1200,
  // Cattle and goats, over several visits.
  kikuyu: 2500, luo: 2500, luhya: 2500, kalenjin: 2500, kamba: 2500, maasai: 3000, acholi: 2500, banyankole: 3000, baganda: 2000, basoga: 2000, sukuma: 2500, chagga: 2500, gogo: 2500,
  // Lobola, bohali, bogadi, roora: counted in cattle, eleven head and more, and paid in cash today.
  zulu: 4500, xhosa: 4000, sotho: 4000, tswana: 3500, swazi: 4500, pedi: 3500, tsonga: 3000, ndebele: 3500, shona: 3500,
  // Matrilineal peoples: little bridewealth; the groom gives his labour to his wife's family instead.
  chewa: 600, bemba: 800, kongo: 1200,
};
const CLASS_SCALE = { low: 0.6, middle: 1, upper: 2 };
/** What the groom's family pays as bride price here, in today's dollars (for ctx.today). */
export function bridePriceSum(state) {
  const c = cc(state);
  const base = BRIDEWEALTH_BY_PEOPLE[state.africanLife?.people] ?? (['ZA', 'SZ', 'LS', 'BW', 'NA', 'ZW'].includes(c) ? 3500 : 2500);
  return Math.round(base * (CLASS_SCALE[state.people?.wealth] ?? 1));
}
/** Whether the bride price here is counted in cattle (Africa) or paid in money and gifts (Asia, the Pacific). */
export const bridePriceInCattle = (state) => AFRICAN_BRIDEWEALTH.includes(cc(state));

/** What money passes at a wedding here: { kind: 'dowry' | 'bridePrice' | 'mahr' | 'portion', name, banned?: [year, act] } or null. */
export function marriageMoney(state) {
  const c = cc(state);
  const y = yearNow(state);
  const f = faithGroup(state);
  if (f === 'muslim') return { kind: 'mahr', name: 'the mahr, the groom\'s gift to the bride, written into the nikah contract' };
  // In Africa bridewealth is the custom of African families, not of the settlers or the Indian community.
  if (BRIDE_PRICE_LANDS[c] && AFRICAN_BRIDEWEALTH.includes(c) && ['white', 'indian', 'levantine'].includes(groupHere(state))) return null;
  if (BRIDE_PRICE_LANDS[c]) {
    // China's Marriage Law of 1950 banned "the exaction of money or gifts in connection with marriage"; the custom came back in the 1980s.
    if (c === 'CN' && y >= 1950 && y < 1980) return null;
    return { kind: 'bridePrice', name: BRIDE_PRICE_LANDS[c], banned: c === 'CN' && y >= 1950 ? [1950, 'the Marriage Law'] : null };
  }
  if (DOWRY_LANDS.includes(c) && ['hindu', 'sikh', 'orthodox', 'protestant', 'buddhist'].includes(f)) {
    const ban = DOWRY_BANS[c];
    if (c === 'GR' && ban && y >= ban[0]) return null;
    return { kind: 'dowry', name: c === 'GR' || c === 'CY' ? 'the prika, the bride\'s dowry' : 'dowry', banned: ban && y >= ban[0] ? ban : null };
  }
  // Approximation: in 19th-century Europe a daughter of the middling and upper classes brought a dowry ("portion").
  if (y < 1914 && WESTERN.includes(c) && c !== 'US') return { kind: 'portion', name: 'the marriage portion (dowry)' };
  return null;
}

/** The wedding itself, for the faith and the time. One sentence, or null. */
export function weddingRite(state) {
  const y = yearNow(state);
  const c = cc(state);
  const f = faithGroup(state);
  const white = y >= 1945 ? 'in white' : y >= 1880 ? 'in white, as Queen Victoria had been' : y >= 1840 ? 'in your best dress (white was for the rich, since the Queen\'s wedding)' : 'in your best clothes';
  switch (f) {
    case 'hindu': return 'Mehndi on the bride\'s hands the night before, the baraat dancing the groom to the door, and the seven steps around the sacred fire (saptapadi) as the priest chants.';
    case 'sikh': return `The Anand Karaj at the gurdwara: four rounds of the Guru Granth Sahib while the laavan are sung${y >= 1909 ? ' (in law since the Anand Marriage Act of 1909)' : ''}.`;
    case 'muslim': return 'The nikah: the imam, two witnesses, the mahr agreed and the contract signed, and the walima feast afterwards.';
    case 'orthodoxJewish': case 'jewish': return 'Under the chuppah: the ketubah read and signed, the seven blessings, and the groom stamping on the glass to shouts of "Mazel tov!"';
    case 'shinto':
      return y >= 1990 ? 'In a hotel chapel, as most Japanese couples now marry, the bride in white and then in a kimono for the reception.'
        : y >= 1900 ? 'A Shinto wedding before the shrine priest (the fashion since the Crown Prince\'s wedding of 1900): the bride in a white shiromuku, three sips of sake from three cups (san-san-kudo).'
          : 'At home, before the family altar: three sips of sake from three cups (san-san-kudo), and the bride taken to her new household.';
    case 'buddhist': return c === 'TH' ? 'Monks chanting at dawn, then the elders pouring lustral water over your joined hands, linked by the sacred thread.' : 'The monks\' blessing in the morning, offerings to the temple, and a feast for both families.';
    case 'chinese':
      return c === 'CN' && y >= 1950 && y < 1980 ? 'A visit to the registry office, a portrait of Chairman Mao on the wall, and sweets and cigarettes handed round to your work unit.'
        : 'Red everywhere: the tea ceremony with both families, the bride fetched from her parents\' house, and a banquet of many courses.';
    case 'traditional': return 'A customary marriage, with no church and no registrar: the families\' agreement sealed with drink poured for the ancestors, and a feast.';
    case 'orthodox': return 'The crowning: the priest holds crowns over your heads, you share the common cup, and walk three times round the table.';
    case 'catholic': return `A nuptial Mass after the banns were read three Sundays running; you married ${white}.`;
    default:
      if (!WESTERN.includes(c)) return null;
      return `${y < 1837 && c === 'GB' ? 'In the parish church after the banns, as the law required' : 'In church, after the banns'}; you married ${white}${y >= 1970 ? ', though many now marry at the register office' : ''}.`;
  }
}

/* ------------------------------------------------------------------ mourning & funerals */

/** When cremation became lawful (and the first crematorium opened). 0: always the custom. Some years approximate (NO, NL, ES, AT, BE, FI, CZ). */
export const CREMATION_FROM = {
  GB: 1885, US: 1876, IT: 1876, DE: 1878, SE: 1887, FR: 1889, CH: 1889, DK: 1893, CA: 1901, AU: 1903, NO: 1907, NZ: 1909,
  NL: 1914, RU: 1927, ES: 1973, IE: 1982, GR: 2006, AT: 1922, BE: 1933, FI: 1926, CZ: 1919,
  JP: 0, IN: 0, NP: 0, LK: 0, TH: 0, MM: 0, KH: 0, LA: 0, BT: 0, CN: 0, TW: 0, HK: 0, SG: 0, KR: 0, VN: 0,
};

/** Burial is the only way for some faiths; Catholics were forbidden cremation until 1963 (Piam et constantem). */
export function cremationAllowed(state) {
  const c = cc(state);
  const y = yearNow(state);
  const f = faithGroup(state);
  if (['muslim', 'orthodoxJewish', 'orthodox'].includes(f)) return { ok: false, why: f === 'muslim' ? 'Islam buries its dead' : f === 'orthodox' ? 'The Orthodox Church buries its dead' : 'Jewish law requires burial' };
  if (f === 'catholic' && y < 1963) return { ok: false, why: 'The Church forbids cremation (until 1963)' };
  const from = CREMATION_FROM[c];
  if (from === undefined) return y >= 1960 ? { ok: true } : { ok: false, why: 'There is no crematorium here' };
  if (y < from) return { ok: false, why: c === 'GB' && y >= 1874 ? 'Cremation isn\'t yet lawful (the first, at Woking, is 1885)' : `Cremation isn't lawful here yet (from ${from})` };
  return { ok: true };
}

/** Where cremation is the custom rather than a choice. */
export const cremates = (state) => ['hindu', 'sikh', 'buddhist', 'shinto'].includes(faithGroup(state)) || cc(state) === 'JP';

/** Rough share cremated (Approximation: from national cremation society figures, interpolated). */
export function cremationShare(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (cremates(state)) return 0.95;
  if (!cremationAllowed(state).ok) return 0;
  const pts = { GB: [[1885, 0], [1930, 0.01], [1950, 0.15], [1960, 0.35], [1970, 0.55], [1990, 0.7], [2020, 0.78]], US: [[1876, 0], [1960, 0.035], [1980, 0.1], [2000, 0.26], [2010, 0.4], [2020, 0.56], [2024, 0.61]] }[c]
    ?? [[Math.min(1950, CREMATION_FROM[c] ?? 1950), 0], [1960, 0.1], [2000, 0.35], [2024, 0.55]];
  if (y <= pts[0][0]) return 0;
  for (let i = 1; i < pts.length; i++) {
    const [y1, s1] = pts[i];
    const [y0, s0] = pts[i - 1];
    if (y <= y1) return s0 + ((s1 - s0) * (y - y0)) / (y1 - y0);
  }
  return pts.at(-1)[1];
}

export const isVictorian = (state) => { const y = yearNow(state); return y >= 1840 && y < 1915 && ANGLO.includes(cc(state)); };

/**
 * The mourning you keep for this relative: { years, text } or null. Victorian etiquette books: a
 * widow two years, a widower about a year, a parent or child a year, a brother or sister six
 * months. Faiths keep their own days.
 */
export function mourningFor(state, relation) {
  const f = faithGroup(state);
  const y = yearNow(state);
  const c = cc(state);
  const parent = ['mother', 'father'].includes(relation);
  const widower = relation === 'spouse' && state.character.gender === 'male';
  if (f === 'orthodoxJewish' || f === 'jewish') {
    return { years: parent ? 1 : 0, text: `Seven days of shiva: the mirrors covered, low stools, neighbours bringing food${parent ? '; then the shloshim, and eleven months saying Kaddish' : ', then the thirty days of shloshim'}.` };
  }
  if (f === 'muslim') return { years: 0, text: relation === 'spouse' && !widower ? 'Three days of mourning for the family, and for you the iddah: four months and ten days at home, in plain clothes.' : 'Three days of mourning: the house open, the Qur\'an recited, food sent by the neighbours.' };
  if (f === 'hindu') return { years: 0, text: `Thirteen days of mourning, ending with the feast of the terahvin${relation === 'father' && state.character.gender === 'male' ? '; you shaved your head as the son who lit the pyre' : ''}${relation === 'spouse' && !widower && y < 1960 ? '; a widow wears white from now on, and no jewellery' : ''}.` };
  if (f === 'sikh') return { years: 0, text: 'The Sahaj Path, a reading of the whole Guru Granth Sahib over the following days, ending with the Bhog ceremony.' };
  if (f === 'buddhist' || f === 'shinto' || f === 'chinese') {
    if (f === 'chinese' && parent && y < 1912) return { years: 2, text: 'Mourning for a parent lasts twenty-seven months: sackcloth, no feasts, no marriages; an official must leave his post for it.' };
    if (c === 'KR' && parent && y < 1910) return { years: 2, text: 'Three years of Confucian mourning for a parent, in hempen clothes, with rites at the grave.' };
    return { years: 0, text: `Forty-nine days of mourning, with prayers every seventh day${c === 'JP' ? ', and the spirit welcomed home every summer at Obon' : c === 'CN' || c === 'TW' ? ', and the grave swept every spring at Qingming' : ''}.` };
  }
  if (f === 'orthodox') return { years: 0, text: 'Prayers on the third, ninth and fortieth days; at the memorial on the fortieth, koliva (boiled wheat) handed round.' };
  if (isVictorian(state)) {
    if (relation === 'spouse') return widower ? { years: 1, text: 'You wore black and a crape band on your hat for a year, and stayed out of society for three months.' } : { years: 2, text: 'A widow\'s weeds: a year and a day of deep mourning in dull black crape, then second mourning, then grey and mauve for half-mourning; two years in all.' };
    if (parent || relation === 'child') return { years: 1, text: 'A year of mourning: six months in black, six in half-mourning, black-edged writing paper, no balls or parties.' };
    if (relation === 'sibling') return { years: 0, text: 'Six months in mourning dress, black-edged notepaper, and no parties.' };
  }
  if (c === 'MX') return { years: 0, text: 'Nine nights of prayers (the novenario), and every November now an ofrenda with marigolds and their photograph for the Day of the Dead.' };
  if (c === 'IE' && f === 'catholic') return { years: 0, text: y < 1970 ? 'The wake at home, the body laid out in the front room, neighbours sitting up all night; a Month\'s Mind Mass a month later.' : 'The wake, the removal to the church, and a Month\'s Mind Mass a month later.' };
  if (y < 1950 && WESTERN.includes(c)) return { years: 0, text: 'A black armband for a few months, and the curtains drawn on the day of the funeral.' };
  return null;
}

/** The funerals possible here, with costs in today's dollars (US NFDA medians in the 2020s: ≈ $8k burial, ≈ $6k cremation). */
export function funeralOptions(state) {
  const y = yearNow(state);
  const f = faithGroup(state);
  const c = cc(state);
  if (f === 'muslim') return [{ id: 'faith', label: '🕌 Washed, shrouded and buried before the next sunset', cost: 3000 }];
  if (f === 'orthodoxJewish' || f === 'jewish') return [{ id: 'faith', label: '🪦 A plain pine coffin, buried within the day', cost: 4500 }];
  if (f === 'hindu' || f === 'sikh') return [{ id: 'pyre', label: f === 'hindu' && y < 1960 ? '🔥 The pyre at the burning ghat, the ashes to the river' : '🔥 Cremation, the ashes to running water', cost: 2500 }];
  if (c === 'MN' && y < 1950) return [{ id: 'sky', label: '🦅 Laid out on the steppe for the birds, as the lamas direct', cost: 300 }]; // Approximation: open-air ("sky") burial, suppressed under the People's Republic.
  if (cremates(state)) return [{ id: 'pyre', label: c === 'JP' ? '🏮 A wake with sutras, cremation, and the bones placed in the urn with chopsticks' : '🏮 Monks chanting, then cremation', cost: c === 'JP' ? 12000 : 3000 }];
  if (isVictorian(state)) {
    return [
      { id: 'pomp', label: '🐎 Black-plumed horses, mutes and a glass hearse', cost: 14000, hint: 'What a respectable family is expected to do' },
      { id: 'burial', label: '⛪ A decent church funeral', cost: 6000 },
      { id: 'pauper', label: '🪦 Let the parish bury them', cost: 0, hint: 'A pauper\'s grave, and the shame of it', tone: 'danger' },
    ];
  }
  const crem = cremationAllowed(state);
  const opts = [{ id: 'burial', label: y >= 1990 && WESTERN.includes(c) ? '🪦 A funeral and a burial' : '⛪ A church funeral and a burial', cost: 8000 }];
  if (crem.ok) opts.push({ id: 'cremation', label: y >= 1990 ? '🕊️ Cremation and a celebration of life' : '🕊️ A service at the crematorium', cost: 5500 });
  // Woodland burial: Carlisle's cemetery opened the first in 1993; Ramsey Creek, South Carolina, America's first in 1998.
  if ((c === 'GB' && y >= 1994) || (c === 'US' && y >= 1998)) opts.push({ id: 'green', label: '🌳 A woodland burial: a wicker coffin, a tree for a headstone', cost: 4000 });
  opts.push({ id: 'simple', label: y >= 2000 && crem.ok ? '📦 A direct cremation, no service' : '🪦 A plain coffin, a short service', cost: y >= 2000 && crem.ok ? 2000 : 3500 });
  return opts;
}
