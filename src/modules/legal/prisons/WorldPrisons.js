/**
 * The prisons of the world by name and year, for every country the game deepens and, in rough
 * form, many of the others.
 *
 *   [from, to, name, flags, places?]   open from `from` up to (not including) `to`
 *   flags   r  holds people on remand and short sentences (a local prison, a maison d'arrêt, a
 *              casa circondariale, a detention house, a remand centre)
 *           p  takes men (or women) serving long sentences
 *           w  women only     x  maximum security (dispersal, maison centrale, supermax)
 *           n  open or minimum security (an open prison, a prison farm)
 *   places  region ids (cities) or province ids where it serves; none = the whole country.
 *
 * META[cc].national: long-term prisoners are sent anywhere in the country (France's maisons
 * centrales, Japan's national prisons, Canada's federal penitentiaries), though most serve near
 * home. Without it, a prisoner serves in the jurisdiction (England and Wales, Scotland and
 * Northern Ireland are separate; Australia's and Germany's prisons belong to the states).
 * A country with no list keeps the generic names of world/CountryLaw.js JUSTICE.
 */

const NEVER = 9999;
const E = (from, to, name, flags, places) => [from, to, name, flags, places == null ? null : [].concat(places)];

// Britain's local prisons were county gaols and houses of correction until the Prison Act 1877
// put them under the state (from April 1878), and "HM Prison" since.
const HMP = (from, to, place, flags, places, old = `${place} Gaol`) => (from >= 1878 ? [E(from, to, `HM Prison ${place}`, flags, places)] : [E(from, Math.min(to, 1878), old, flags, places), ...(to > 1878 ? [E(1878, to, `HM Prison ${place}`, flags, places)] : [])]);
const ENW = ['GB-ENG', 'GB-WLS'];
const LON = 'london';

// Germany: Zuchthaus (penitentiary), Strafanstalt, Untersuchungsgefängnis until the Prison Act
// of 1977 made them all Justizvollzugsanstalten (JVA).
const DEU = (from, to, place, flags, places, old) => (from >= 1977 ? [E(from, to, `JVA ${place}`, flags, places)] : [E(from, Math.min(to, 1977), old, flags, places), ...(to > 1977 ? [E(1977, to, `JVA ${place}`, flags, places)] : [])]);

// The Gulag's camps by name, region and years (the word "Gulag" is kept: legal/PrisonEraRules.js reads it).
const GULAG = [
  E(1923, 1939, 'Solovki, the Gulag\'s first camp on the White Sea islands', 'p', ['murmansk', 'stpetersburg', 'RU-SPE', 'RU-MUR']),
  E(1931, 1941, 'Belbaltlag, a Gulag labour camp on the White Sea Canal', 'p', ['stpetersburg', 'murmansk', 'RU-SPE', 'RU-MUR']),
  E(1932, 1938, 'Dmitlag, a Gulag labour camp on the Moscow–Volga canal', 'p', ['moscow', 'RU-MOW', 'nizhny', 'RU-NIZ']),
  E(1932, 1938, 'Ukhtpechlag, a Gulag labour camp at Ukhta', 'p'),
  E(1938, 1962, 'Vorkutlag, a Gulag labour camp at Vorkuta', 'p'),
  E(1935, 1956, 'Norillag, a Gulag labour camp at Norilsk', 'p', ['krasnoyarsk', 'RU-KYA']),
  E(1932, 1957, 'Sevvostlag, a Gulag labour camp on the Kolyma', 'p', ['vladivostok', 'RU-PRI']),
  E(1932, 1938, 'Bamlag, a Gulag labour camp on the Baikal–Amur railway', 'p', ['vladivostok', 'RU-PRI']),
  E(1929, 1960, 'Siblag, a Gulag labour camp in western Siberia', 'p', ['novosibirsk', 'RU-NVS']),
  E(1937, 1960, 'Ivdellag, a Gulag logging camp in the northern Urals', 'p', ['yekaterinburg', 'RU-SVE', 'samara', 'RU-SAM', 'kazan', 'RU-TA']),
  E(1938, 1960, 'Kraslag, a Gulag logging camp near Krasnoyarsk', 'p', ['krasnoyarsk', 'RU-KYA']),
  E(1931, 1959, 'Karlag, a Gulag labour camp near Karaganda', 'p', ['KZ']),
  E(1948, 1956, 'Steplag, a Gulag camp for politicals at Dzhezkazgan and Kengir', 'p', ['KZ']),
  E(1931, 1948, 'Temlag, a Gulag labour camp in Mordovia', 'p', ['volgograd', 'rostov', 'RU-VGG', 'RU-ROS']),
  E(1931, 1956, 'Temlag, a Gulag labour camp in Mordovia (the women\'s camps)', 'pw'),
  E(1938, 1953, 'ALZhIR, the Gulag camp at Akmolinsk for the wives of "traitors to the motherland"', 'pw', ['KZ']),
];

export const META = {
  FR: { national: true }, JP: { national: true }, CA: { national: true }, IT: { national: true }, ES: { national: true }, RU: { national: true }, IE: { national: true },
  NZ: { national: true }, NL: { national: true }, SE: { national: true }, NO: { national: true }, DK: { national: true }, FI: { national: true }, PL: { national: true },
};

export const WORLD_PRISONS = {
  GB: [
    // London: remand and short terms.
    E(1782, 1902, 'Newgate Prison', 'r', LON), E(1794, 1885, 'Coldbath Fields House of Correction', 'r', LON), E(1799, 1878, 'Horsemonger Lane Gaol', 'r', LON),
    E(1852, 1903, 'Holloway Prison (the City House of Correction)', 'r', LON), E(1842, 1886, 'Pentonville Prison (the separate system)', 'p', ENW), E(1886, NEVER, 'HM Prison Pentonville', 'r', LON),
    ...HMP(1851, NEVER, 'Wandsworth', 'rp', LON, 'the Surrey House of Correction, Wandsworth'), E(1902, NEVER, 'HM Prison Brixton', 'r', LON), ...HMP(1875, NEVER, 'Wormwood Scrubs', 'rp', LON, 'Wormwood Scrubs Prison'),
    E(1991, NEVER, 'HM Prison Belmarsh', 'rpx', LON), E(2012, NEVER, 'HM Prison Thameside', 'r', LON), E(1816, 1890, 'Millbank Penitentiary', 'p', ENW),
    // The convict prisons (penal servitude to 1948), then training and dispersal prisons.
    E(1850, 1917, 'Dartmoor Convict Prison', 'px', ENW), E(1920, NEVER, 'HM Prison Dartmoor', 'p', ENW), E(1848, 1921, 'Portland Convict Prison', 'p', ENW), E(1869, NEVER, 'HM Prison Parkhurst', 'px', ENW),
    E(1856, 1892, 'Chatham Convict Prison', 'p', ENW), E(1852, 1895, 'Portsmouth Convict Prison', 'p', ENW), ...HMP(1853, NEVER, 'Lewes', 'p', ENW, 'Lewes Naval Prison'), ...HMP(1847, NEVER, 'Wakefield', 'px', ENW, 'the West Riding House of Correction, Wakefield'),
    ...HMP(1819, NEVER, 'Maidstone', 'p', ENW, 'Maidstone Gaol'), E(1966, NEVER, 'HM Prison Gartree', 'px', ENW), E(1967, NEVER, 'HM Prison Albany', 'px', ENW), E(1971, NEVER, 'HM Prison Long Lartin', 'px', ENW),
    E(1983, NEVER, 'HM Prison Frankland', 'px', ENW), E(1987, NEVER, 'HM Prison Full Sutton', 'px', ENW), E(1991, NEVER, 'HM Prison Whitemoor', 'px', ENW), E(1946, NEVER, 'HM Prison Leyhill (open)', 'pn', ENW), E(1960, NEVER, 'HM Prison Ford (open)', 'pn', ENW),
    // English and Welsh local prisons by city.
    E(1790, 1868, 'the New Bailey Prison, Salford', 'r', 'manchester'), E(1868, 1990, 'HM Prison Manchester (Strangeways)', 'r', 'manchester'), E(1990, NEVER, 'HM Prison Manchester', 'r', 'manchester'),
    ...HMP(1849, NEVER, 'Birmingham', 'r', 'birmingham', 'Birmingham Borough Gaol (Winson Green)'), E(1779, 1927, 'Bodmin Gaol', 'r', 'cornwall'), ...HMP(1853, NEVER, 'Exeter', 'r', ['cornwall', 'barnstaple'], 'the Devon County Gaol, Exeter'),
    ...HMP(1832, NEVER, 'Cardiff', 'r', 'cardiff', 'Cardiff Gaol'), ...HMP(1861, NEVER, 'Swansea', 'r', ['aberystwyth', 'brecon'], 'Swansea Gaol'), E(1997, NEVER, 'HM Prison Parc, Bridgend (privately run)', 'rp', ['cardiff', 'GB-WLS']),
    ...HMP(1793, 2013, 'Shrewsbury', 'r', 'llandudno', 'Shrewsbury Gaol'), E(1997, NEVER, 'HM Prison Altcourse, Liverpool (privately run)', 'r', 'llandudno'), E(2017, NEVER, 'HM Prison Berwyn, Wrexham', 'r', 'llandudno'),
    E(1827, 1922, 'Carlisle Gaol', 'r', 'kendal'), E(1922, NEVER, 'HM Prison Preston', 'r', 'kendal'), E(1787, 1872, 'Lincoln Castle Gaol', 'r', 'lincoln'), E(1872, NEVER, 'HM Prison Lincoln', 'r', 'lincoln'),
    ...HMP(1785, 1996, 'Oxford', 'r', 'oxford', 'Oxford Castle Gaol'), E(1996, NEVER, 'HM Prison Bullingdon', 'r', 'oxford'), E(1807, 1916, 'the Cambridge County Gaol', 'r', 'cambridge'), E(1916, NEVER, 'HM Prison Bedford', 'r', 'cambridge'),
    E(1780, 1887, 'Norwich Castle Gaol', 'r', 'thetford'), E(1887, NEVER, 'HM Prison Norwich', 'r', 'thetford'), E(1828, 1925, 'Newcastle Gaol, Carliol Square', 'r', 'hexham'), E(1925, NEVER, 'HM Prison Durham', 'r', 'hexham'),
    ...HMP(1847, NEVER, 'Leeds', 'r', 'skipton', 'Armley Gaol, Leeds'),
    // Women (England and Wales).
    E(1834, 1884, 'Tothill Fields Bridewell, Westminster', 'rw', LON), E(1853, 1869, 'Brixton Female Convict Prison', 'pw', ENW), E(1869, 1895, 'Woking Female Convict Prison', 'pw', ENW), E(1895, 1989, 'Aylesbury Prison (women)', 'pw', ENW),
    E(1903, 2016, 'HM Prison Holloway', 'rpw', [LON, ...ENW]), E(1947, NEVER, 'HM Prison Askham Grange (open)', 'pw', ENW), E(1962, NEVER, 'HM Prison Styal', 'rpw', ENW), E(2004, NEVER, 'HM Prison Bronzefield (privately run)', 'rpw', ENW), E(2016, NEVER, 'HM Prison Downview', 'pw', ENW),
    // Scotland.
    E(1817, 1925, 'Calton Gaol, Edinburgh', 'r', 'edinburgh'), E(1919, NEVER, 'HM Prison Edinburgh (Saughton)', 'r', 'edinburgh'), E(1798, 1955, 'Duke Street Prison, Glasgow', 'r', ['glasgow', 'oban']),
    E(1882, NEVER, 'HM Prison Barlinnie', 'rp', ['glasgow', 'oban']), E(1902, NEVER, 'HM Prison Inverness (Porterfield)', 'r', ['inverness', 'fortwilliam', 'stornoway']), E(1883, NEVER, 'HM Prison Dumfries', 'r', 'dumfries'),
    E(1842, NEVER, 'HM Prison Perth (the General Prison)', 'p', 'GB-SCT'), E(1888, 2013, 'HM Prison Peterhead', 'px', 'GB-SCT'), E(1978, NEVER, 'HM Prison Shotts', 'px', 'GB-SCT'), E(1976, NEVER, 'HM Prison Glenochil', 'p', 'GB-SCT'), E(2014, NEVER, 'HM Prison Grampian', 'rp', 'GB-SCT'),
    E(1798, 1955, 'Duke Street Prison, Glasgow (the women\'s side)', 'rpw', 'GB-SCT'), E(1955, 1975, 'HM Prison Greenock (women)', 'rpw', 'GB-SCT'), E(1975, 2023, 'HM Prison and Young Offenders Institution Cornton Vale', 'rpw', 'GB-SCT'), E(2023, NEVER, 'HM Prison Stirling', 'rpw', 'GB-SCT'),
    // Northern Ireland (and Ulster before 1921).
    E(1845, 1996, 'Crumlin Road Gaol, Belfast', 'rp', 'GB-NIR'), E(1987, NEVER, 'HM Prison Maghaberry', 'rpx', 'GB-NIR'), E(1972, NEVER, 'HM Prison Magilligan', 'p', 'GB-NIR'),
    E(1780, 1986, 'Armagh Gaol', 'rpw', 'GB-NIR'), E(1986, 2004, 'HM Prison Maghaberry (the women\'s unit)', 'rpw', 'GB-NIR'), E(2004, NEVER, 'Hydebank Wood Women\'s Prison', 'rpw', 'GB-NIR'),
  ],
  IE: [
    E(1796, 1924, 'Kilmainham Gaol', 'r', ['dublin', 'IE-L']), E(1850, NEVER, 'Mountjoy Prison', 'rp', ['dublin', 'IE-L']), E(1848, NEVER, 'Arbour Hill Prison', 'p'), E(1989, NEVER, 'Wheatfield Prison', 'p'), E(1999, NEVER, 'Cloverhill Prison (remand)', 'r', ['dublin', 'IE-L']),
    E(1830, NEVER, 'Portlaoise Prison (Maryborough Gaol)', 'px'), E(2000, NEVER, 'the Midlands Prison, Portlaoise', 'p'), E(1847, 1883, 'the convict depot on Spike Island', 'p'),
    E(1818, 1972, 'Cork County Gaol', 'r', ['cork', 'skibbereen', 'IE-M']), E(1972, NEVER, 'Cork Prison', 'rp', ['cork', 'skibbereen', 'tralee', 'dingle', 'IE-M']), E(1821, NEVER, 'Limerick Prison', 'rp', ['limerick', 'waterford', 'IE-M']),
    E(1810, 1939, 'Galway Gaol', 'r', ['galway', 'clifden', 'IE-C']), E(1818, 1956, 'Sligo Gaol', 'r', ['ballina', 'westportie', 'donegaltown', 'letterkenny', 'IE-U']), E(1996, NEVER, 'Castlerea Prison', 'rp', ['IE-C', 'IE-U']),
    E(1858, 1956, 'Mountjoy Female Prison', 'rpw'), E(1956, 1999, 'St Patrick\'s Institution (the women\'s prison at Mountjoy)', 'rpw'), E(1999, NEVER, 'the Dóchas Centre, Mountjoy', 'rpw'), E(1878, 1923, 'Cork Female Gaol', 'rw', 'IE-M'),
  ],
  FR: [
    E(1850, 1898, 'the prison of Mazas', 'r', 'paris'), E(1867, NEVER, 'the prison de la Santé', 'r', 'paris'), E(1898, NEVER, 'the prison de Fresnes', 'rp', 'paris'), E(1968, NEVER, 'the maison d\'arrêt de Fleury-Mérogis', 'r', 'paris'),
    E(1836, 1900, 'the Grande Roquette', 'p', 'paris'), E(1794, 1932, 'Saint-Lazare (the women\'s prison)', 'rw', 'paris'), E(1932, 1974, 'the Petite Roquette (women)', 'rw', 'paris'), E(1968, NEVER, 'the maison d\'arrêt des femmes de Fleury-Mérogis', 'rw', 'FR-IDF'),
    // The maisons centrales (long sentences), anywhere in France.
    E(1808, 2023, 'the maison centrale de Clairvaux', 'px'), E(1821, NEVER, 'the maison centrale de Poissy', 'p'), E(1817, NEVER, 'the maison centrale de Melun', 'p'), E(1804, 1963, 'the maison centrale de Fontevraud', 'p'),
    E(1811, NEVER, 'the maison centrale d\'Ensisheim', 'px'), E(1975, NEVER, 'the maison centrale de Saint-Maur', 'px'), E(1985, NEVER, 'the maison centrale de Moulins-Yzeure', 'px'), E(1990, NEVER, 'the maison centrale d\'Arles', 'px'),
    E(2013, NEVER, 'the maison centrale de Condé-sur-Sarthe', 'px'), E(1990, NEVER, 'the centre de détention de Val-de-Reuil', 'p'), E(1873, 1938, 'the dépôt de Saint-Martin-de-Ré', 'p'), E(1878, NEVER, 'the maison centrale de Rennes (women)', 'pw'),
    // Local prisons (maisons d'arrêt) by city.
    E(1865, 2009, 'the prisons Saint-Paul and Saint-Joseph, Lyon', 'r', 'lyon'), E(1921, 2009, 'Montluc prison, Lyon', 'r', 'lyon'), E(2009, NEVER, 'the centre pénitentiaire de Lyon-Corbas', 'r', ['lyon', 'FR-ARA']),
    E(1939, NEVER, 'the prison des Baumettes, Marseille', 'r', ['marseille', 'FR-PAC']), E(1748, 1873, 'the bagne de Toulon', 'p', ['toulon', 'marseille', 'FR-PAC']), E(2004, NEVER, 'the centre pénitentiaire de Toulon-La Farlède', 'r', 'toulon'),
    E(1872, 2003, 'the prison Saint-Michel, Toulouse', 'r', ['toulouse', 'FR-OCC']), E(2003, NEVER, 'the maison d\'arrêt de Seysses', 'r', ['toulouse', 'FR-OCC']), E(1800, 1967, 'the Fort du Hâ, Bordeaux', 'r', ['bordeaux', 'FR-NAQ']),
    E(1967, NEVER, 'the maison d\'arrêt de Gradignan', 'r', ['bordeaux', 'FR-NAQ']), E(1749, 1858, 'the bagne de Brest', 'p', ['brest', 'FR-BRE']), E(1809, 1990, 'the prison de Pontaniou, Brest', 'r', ['brest', 'morlaix']),
    E(1990, NEVER, 'the centre pénitentiaire de Brest', 'r', ['brest', 'morlaix', 'FR-BRE']), E(1906, NEVER, 'the maison d\'arrêt de Loos', 'r', ['lille', 'FR-HDF']), E(1988, NEVER, 'the maison d\'arrêt de Strasbourg (Elsau)', 'r', ['strasbourg', 'FR-GES']),
  ],
  DE: [
    ...DEU(1881, NEVER, 'Moabit', 'r', 'berlin', 'the Untersuchungsgefängnis Moabit'), ...DEU(1898, NEVER, 'Tegel', 'p', 'DE-BE', 'the Strafgefängnis Tegel'), ...DEU(1879, NEVER, 'Plötzensee', 'p', 'DE-BE', 'the Strafgefängnis Plötzensee'),
    ...DEU(1894, NEVER, 'München-Stadelheim', 'rp', ['munich', 'garmisch'], 'Stadelheim prison, Munich'), ...DEU(1910, NEVER, 'Landsberg am Lech', 'p', 'DE-BY', 'the Festungshaftanstalt Landsberg'),
    ...DEU(1901, NEVER, 'Straubing', 'px', 'DE-BY', 'the Zuchthaus Straubing'), ...DEU(1909, NEVER, 'Aichach (women)', 'pw', 'DE-BY', 'the Frauenzuchthaus Aichach'), ...DEU(1900, NEVER, 'Passau', 'r', ['passau', 'grafenwoehr'], 'the Landgerichtsgefängnis Passau'),
    ...DEU(1882, NEVER, 'Hamburg (Untersuchungshaftanstalt Holstenglacis)', 'r', 'hamburg', 'the Untersuchungsgefängnis Holstenglacis, Hamburg'), ...DEU(1879, NEVER, 'Fuhlsbüttel ("Santa Fu")', 'p', 'DE-HH', 'the Zuchthaus Fuhlsbüttel'),
    E(1838, 1969, 'the Klingelpütz, Cologne', 'r', ['cologne', 'winterberg']), ...DEU(1969, NEVER, 'Köln (Ossendorf)', 'rp', ['cologne', 'winterberg']), ...DEU(1908, NEVER, 'Werl', 'px', 'DE-NW', 'the Zuchthaus Werl'),
    ...DEU(1886, NEVER, 'Frankfurt am Main (Preungesheim)', 'rp', ['frankfurt', 'fulda'], 'the Strafgefängnis Preungesheim, Frankfurt'), ...DEU(1894, NEVER, 'Butzbach', 'px', 'DE-HE', 'the Zuchthaus Butzbach'),
    ...DEU(1963, NEVER, 'Stuttgart-Stammheim', 'rpx', ['stuttgart', 'titisee'], 'Stammheim prison, Stuttgart'), ...DEU(1809, NEVER, 'Schwäbisch Gmünd (Gotteszell, women)', 'pw', 'DE-BW', 'the women\'s prison at Gotteszell, Schwäbisch Gmünd'),
    ...DEU(1866, NEVER, 'Saarbrücken (Lerchesflur)', 'rp', 'saarbruecken', 'the Lerchesflur prison, Saarbrücken'), ...DEU(1870, NEVER, 'Zweibrücken', 'rp', ['kaiserslautern', 'cochem'], 'the Zuchthaus Zweibrücken'),
    ...DEU(1710, NEVER, 'Celle', 'px', 'DE-NI', 'the Zuchthaus Celle'), ...DEU(1963, NEVER, 'Hannover', 'r', 'hanover', 'the Untersuchungsgefängnis Hannover'), ...DEU(1894, NEVER, 'Vechta (women)', 'pw', 'DE-NI', 'the women\'s prison at Vechta'),
    E(1985, NEVER, 'the JVA für Frauen Berlin', 'rpw', 'DE-BE'), // Approximation: its founding year.
    ...DEU(1909, NEVER, 'Lübeck (Lauerhof)', 'p', 'DE-SH', 'the Strafanstalt Lauerhof, Lübeck'), ...DEU(1890, NEVER, 'Kiel', 'r', 'kiel', 'the Gerichtsgefängnis Kiel'),
    // Saxony: Bautzen's "Yellow Misery" and Waldheim; in the GDR (1949–90) the Stasi's Bautzen II and the women's prison at Hoheneck.
    E(1904, 1992, 'Bautzen I ("the Yellow Misery")', 'p', 'DE-SN'), E(1992, NEVER, 'JVA Bautzen', 'p', 'DE-SN'), E(1716, NEVER, 'the prison at Waldheim', 'p', 'DE-SN'), E(1950, 1990, 'Hoheneck women\'s prison, Stollberg', 'pw', 'DE-SN'),
    E(1890, NEVER, 'the Leipzig remand prison', 'r', ['leipzig', 'goerlitz']),
  ],
  IT: [
    E(1881, NEVER, 'Regina Coeli', 'r', ['rome', 'rieti']), E(1971, NEVER, 'Rebibbia', 'rp', ['rome', 'rieti', 'IT-62']), E(1972, NEVER, 'Rebibbia Femminile', 'rpw', 'IT-62'), E(1880, 1959, 'the Mantellate (women), Rome', 'rw', 'rome'),
    E(1879, NEVER, 'San Vittore', 'r', ['milan', 'sondrio']), E(1987, NEVER, 'the Opera prison, Milan', 'px', 'IT-25'), E(2000, NEVER, 'the Bollate prison, Milan', 'p', 'IT-25'),
    E(1914, NEVER, 'Poggioreale', 'r', ['naples', 'benevento']), E(1991, NEVER, 'Secondigliano', 'rp', 'IT-72'), E(1860, NEVER, 'the Ucciardone, Palermo', 'r', ['palermo', 'corleone', 'enna']), E(1995, NEVER, 'Pagliarelli, Palermo', 'r', 'IT-82'),
    E(1870, 2003, 'Le Nuove, Turin', 'r', 'turin'), E(1986, NEVER, 'the Lorusso e Cutugno prison (Le Vallette), Turin', 'r', 'turin'), E(1883, 1985, 'Le Murate, Florence', 'r', 'florence'), E(1983, NEVER, 'Sollicciano, Florence', 'r', 'florence'),
    E(1913, NEVER, 'the Coroneo, Trieste', 'r', ['trieste', 'aviano', 'tolmezzo']), E(1880, NEVER, 'the Santa Maria Maggiore prison, Venice', 'r', ['vicenza', 'belluno', 'cortina']), E(1860, NEVER, 'the Giudecca women\'s prison, Venice', 'rpw', 'IT-34'), // Approximation: Venice's prison for the Veneto's remand prisoners.
    E(1992, NEVER, 'the Sant\'Anna prison, Modena', 'r', 'modena'), E(1990, NEVER, 'the prison of Parma', 'rpx', 'parma'),
    // Case di reclusione and the island prisons (long sentences), anywhere in Italy.
    E(1795, 1965, 'the island prison of Santo Stefano', 'px'), E(1858, 1998, 'the island prison of Pianosa', 'px'), E(1885, 1998, 'the island prison of Asinara', 'px'), E(1858, NEVER, 'Porto Azzurro (Elba)', 'p'),
    E(1902, NEVER, 'the Volterra fortress prison', 'p'), E(1900, NEVER, 'the prison of Sulmona', 'p'), E(1880, NEVER, 'the prison of Spoleto', 'p'),
  ],
  ES: [
    E(1831, 1884, 'the Cárcel del Saladero, Madrid', 'r', 'madrid'), E(1884, 1939, 'the Cárcel Modelo, Madrid', 'rp', 'madrid'), E(1944, 1998, 'Carabanchel Prison', 'rp', ['madrid', 'ES-MD']), E(1995, NEVER, 'the Soto del Real prison', 'rp', ['madrid', 'ES-MD']),
    E(1982, NEVER, 'the Alcalá-Meco prison', 'p', 'ES-MD'), E(1933, 1969, 'the Cárcel de Mujeres de Ventas, Madrid', 'rpw', 'ES-MD'), E(1969, NEVER, 'the women\'s prison at Alcalá de Henares', 'rpw', 'ES-MD'),
    E(1839, 1904, 'the Cárcel de Amalia, Barcelona', 'r', 'barcelona'), E(1904, 2017, 'La Modelo, Barcelona', 'r', ['barcelona', 'olot', 'laseu']), E(1991, NEVER, 'the Brians prison', 'rp', 'ES-CT'), E(1989, NEVER, 'the Quatre Camins prison', 'p', 'ES-CT'),
    E(1939, 1955, 'the Les Corts women\'s prison, Barcelona', 'rpw', 'ES-CT'), E(1955, NEVER, 'the women\'s prison of Barcelona (Wad-Ras)', 'rpw', 'ES-CT'),
    E(1933, 1990, 'the Cárcel de la Ranilla, Seville', 'r', ['seville', 'ronda']), E(1988, NEVER, 'the Sevilla I prison', 'r', ['seville', 'ronda', 'ubeda']), E(1933, 1991, 'the provincial prison of Málaga', 'r', 'malaga'), E(1991, NEVER, 'the Alhaurín de la Torre prison', 'r', 'malaga'),
    E(1903, 1992, 'the Cárcel Modelo de Valencia', 'r', ['valenciaES', 'morella']), E(1992, NEVER, 'the Picassent prison', 'rp', ['valenciaES', 'morella', 'ES-VC']), E(1871, 1965, 'the Larrinaga prison, Bilbao', 'r', ['bilbao', 'gernika']),
    E(1965, NEVER, 'the Basauri prison', 'r', ['bilbao', 'gernika']), E(1928, 2001, 'the Torrero prison, Zaragoza', 'r', ['zaragoza', 'teruel', 'jaca']), E(2001, NEVER, 'the Zuera prison', 'rp', 'ES-AR'),
    E(1932, NEVER, 'the Burgos Central Prison', 'px'), E(1907, NEVER, 'El Dueso prison, Santoña', 'p'), E(1886, NEVER, 'the penal of El Puerto de Santa María', 'px'),
  ],
  RU: [
    E(1879, NEVER, 'Butyrka prison', 'r', ['moscow', 'RU-MOW']), E(1918, NEVER, 'Matrosskaya Tishina remand prison', 'r', 'moscow'), E(1881, NEVER, 'Lefortovo prison', 'r', 'moscow'),
    E(1884, 2017, 'Kresty prison, Saint Petersburg', 'r', ['stpetersburg', 'RU-SPE']), E(2017, NEVER, 'Kresty-2, Kolpino', 'r', ['stpetersburg', 'RU-SPE']),
    E(1783, NEVER, 'the Vladimir Central prison', 'px'), E(1800, 1917, 'the katorga at Nerchinsk', 'px'), E(1869, 1906, 'the penal colony on Sakhalin', 'px', ['vladivostok', 'RU-PRI']),
    ...GULAG,
    // After the camps: corrective labour colonies, then penal colonies (IK).
    E(1960, 1992, 'a corrective labour colony (ITK)', 'p'), E(1972, 1988, 'Perm-36, a strict-regime colony for politicals', 'px'), E(1992, NEVER, 'a general-regime penal colony (IK)', 'p'),
    E(1998, NEVER, 'IK-6 "Black Dolphin", Sol-Iletsk (life prisoners)', 'X'), E(1955, NEVER, 'IK-1 "the White Swan", Solikamsk', 'px'), E(1992, NEVER, 'IK-14, a women\'s penal colony in Mordovia', 'pw'),
    E(1960, 1992, 'a corrective labour colony for women (ITK)', 'pw'),
  ],
  JP: [
    E(1903, 1937, 'Ichigaya Prison (the Tokyo remand prison)', 'r', ['tokyo', 'hachijojima']), E(1937, 1945, 'the Tokyo Detention House at Sugamo', 'r', ['tokyo', 'hachijojima']), E(1945, 1971, 'the Tokyo Detention House', 'r', ['tokyo', 'hachijojima']),
    E(1971, NEVER, 'the Tokyo Detention House, Kosuge', 'r', ['tokyo', 'hachijojima', 'JP-13']), E(1895, 1937, 'Sugamo Prison', 'p'), E(1879, 1971, 'Kosuge Prison', 'p'), E(1935, NEVER, 'Fuchū Prison', 'p'),
    E(1890, NEVER, 'Abashiri Prison', 'px'), E(1880, NEVER, 'Sapporo Prison', 'rp', ['sapporo', 'furano', 'wakkanai', 'obihiro', 'JP-01']), E(1880, NEVER, 'the Osaka Detention House', 'r', ['osaka', 'JP-27']),
    E(1882, NEVER, 'Osaka Prison, Sakai', 'p'), E(1880, NEVER, 'the Fukuoka Detention House', 'r', ['fukuoka', 'yame', 'JP-40']), E(1880, NEVER, 'Fukuoka Prison', 'p'), E(1880, NEVER, 'the Yokohama Detention House', 'r', ['yokosuka', 'hakone', 'JP-14']),
    E(1880, NEVER, 'Yokohama Prison', 'p'), E(1880, NEVER, 'Miyagi Prison, Sendai', 'px'), E(1880, NEVER, 'Nagoya Prison', 'p'), E(1880, 1945, 'Naha Prison', 'rp', ['okinawa', 'ishigaki', 'JP-47']), E(1972, NEVER, 'Naha Prison', 'rp', ['okinawa', 'ishigaki', 'JP-47']),
    E(1946, NEVER, 'Tochigi Women\'s Prison', 'pw'), E(1946, NEVER, 'Wakayama Women\'s Prison', 'pw'), E(1880, NEVER, 'the women\'s wing of the Tokyo Detention House', 'rw', 'JP-13'),
  ],
  IN: [
    E(1858, 1958, 'the Delhi District Jail', 'rp', ['delhi', 'IN-DL']), E(1958, NEVER, 'Tihar Jail', 'rp', ['delhi', 'IN-DL']), E(1958, NEVER, 'Tihar Jail No. 6 (women)', 'rpw', 'IN-DL'),
    E(1926, NEVER, 'Arthur Road Jail (Bombay Central Prison)', 'r', ['mumbai', 'IN-MH']), E(1871, NEVER, 'Yerwada Central Jail, Poona', 'p', 'IN-MH'), E(1833, NEVER, 'Thane Central Jail', 'p', 'IN-MH'), E(1840, NEVER, 'Byculla Jail (women)', 'rpw', 'IN-MH'),
    E(1865, 1997, 'the Bangalore Central Jail', 'rp', 'IN-KA'), E(1997, NEVER, 'Parappana Agrahara Central Prison', 'rp', 'IN-KA'), E(1837, 2006, 'Madras Central Prison', 'rp', 'IN-TN'), E(2006, NEVER, 'Puzhal Central Prison', 'rp', 'IN-TN'),
    E(1860, NEVER, 'the Presidency Jail, Alipore', 'rp', 'IN-WB'), E(1864, NEVER, 'the Alipore Central Jail', 'p', 'IN-WB'), E(1876, NEVER, 'Naini Central Jail, Allahabad', 'p', 'IN-UP'), E(1880, NEVER, 'the Varanasi Central Jail', 'rp', 'IN-UP'),
    E(1876, NEVER, 'Chanchalguda Central Jail', 'rp', 'IN-TG'), E(2000, NEVER, 'Cherlapally Central Jail', 'p', 'IN-TG'), E(1900, NEVER, 'Srinagar Central Jail', 'rp', 'IN-JK'), E(1950, NEVER, 'Rongyek Central Jail', 'rp', 'IN-SK'),
    // Kala Pani: the Andaman penal settlement, and its Cellular Jail, 1906–1938 (transportations ended 1937–38; the Japanese held the islands 1942–45).
    E(1906, 1938, 'the Cellular Jail, Port Blair (transported to the Andamans)', 'X'), E(1858, 1906, 'the penal settlement at Port Blair, Andaman Islands', 'X'),
  ],
  AU: [
    E(1841, 1914, 'Darlinghurst Gaol', 'r', ['sydney', 'AU-NSW']), E(1914, NEVER, 'Long Bay Correctional Centre', 'rp', ['sydney', 'AU-NSW']), E(1909, NEVER, 'the State Reformatory for Women, Long Bay', 'rpw', 'AU-NSW'),
    E(1842, 2011, 'Parramatta Gaol', 'rp', 'AU-NSW'), E(1884, NEVER, 'Goulburn Gaol', 'px', ['AU-NSW', 'AU-ACT']), E(1888, NEVER, 'Bathurst Gaol', 'p', ['dubbo', 'bourke', 'AU-NSW']), E(1892, NEVER, 'Broken Hill Gaol', 'r', 'brokenhill'),
    E(1997, NEVER, 'the Metropolitan Remand and Reception Centre, Silverwater', 'r', 'sydney'), E(1839, 1869, 'the Cockatoo Island convict prison', 'p', 'AU-NSW'), E(1880, NEVER, 'Wagga Wagga Gaol', 'r', 'waggawagga'),
    E(1845, 1924, 'the Old Melbourne Gaol', 'r', ['melbourne', 'AU-VIC']), E(1850, 1997, 'Pentridge Prison', 'rpx', 'AU-VIC'), E(1989, NEVER, 'HM Prison Barwon', 'px', 'AU-VIC'), E(1997, NEVER, 'the Port Phillip Prison (privately run)', 'rp', 'AU-VIC'),
    E(2006, NEVER, 'the Metropolitan Remand Centre, Ravenhall', 'r', 'melbourne'), E(1956, 1996, 'Fairlea Women\'s Prison', 'rpw', 'AU-VIC'), E(1996, NEVER, 'the Dame Phyllis Frost Centre', 'rpw', 'AU-VIC'),
    E(1883, 1989, 'Boggo Road Gaol', 'rp', ['brisbane', 'toowoomba', 'bundaberg', 'AU-QLD']), E(1867, 1932, 'St Helena Island penal establishment', 'p', 'AU-QLD'), E(1992, NEVER, 'the Arthur Gorrie Correctional Centre (remand)', 'r', ['brisbane', 'toowoomba']),
    E(1997, NEVER, 'the Woodford Correctional Centre', 'px', 'AU-QLD'), E(1893, NEVER, 'Townsville (Stuart Creek) Prison', 'rp', ['townsville', 'mountisa', 'longreach']), E(1999, NEVER, 'the Brisbane Women\'s Correctional Centre', 'rpw', 'AU-QLD'),
    E(1855, 1991, 'Fremantle Prison', 'rpx', ['perth', 'AU-WA']), E(1991, NEVER, 'Casuarina Prison', 'px', 'AU-WA'), E(1982, NEVER, 'Hakea Prison (remand)', 'r', 'perth'), E(1970, NEVER, 'Bandyup Women\'s Prison', 'rpw', 'AU-WA'),
    E(1838, 1904, 'the Aboriginal prison on Rottnest Island', 'p', 'AU-WA'), E(1946, NEVER, 'Broome Regional Prison', 'rp', 'broome'), E(1980, NEVER, 'the Eastern Goldfields Regional Prison, Kalgoorlie', 'rp', ['kalgoorlie', 'esperance']),
    E(1841, 1988, 'the Adelaide Gaol', 'r', ['adelaide', 'AU-SA']), E(1854, NEVER, 'Yatala Labour Prison', 'px', 'AU-SA'), E(1986, NEVER, 'the Adelaide Remand Centre', 'r', 'adelaide'), E(1869, NEVER, 'Port Augusta Prison', 'rp', ['portaugusta', 'cooberpedy']),
    E(1995, NEVER, 'Mount Gambier Prison', 'rp', 'mountgambier'), E(1986, NEVER, 'the Adelaide Women\'s Prison', 'rpw', 'AU-SA'),
    E(1830, 1877, 'Port Arthur', 'px', 'AU-TAS'), E(1821, 1963, 'the Campbell Street Gaol, Hobart', 'r', ['hobart', 'AU-TAS']), E(1960, NEVER, 'Risdon Prison', 'rpx', 'AU-TAS'), E(1830, 1916, 'Launceston Gaol', 'r', ['launceston', 'burnie']),
    E(1883, 1979, 'Fannie Bay Gaol', 'rp', ['darwin', 'katherine', 'AU-NT']), E(1979, 2014, 'the Berrimah Prison', 'rp', ['darwin', 'katherine', 'AU-NT']), E(2014, NEVER, 'the Darwin Correctional Centre (Holtze)', 'rp', ['darwin', 'katherine']),
    E(1996, NEVER, 'the Alice Springs Correctional Centre', 'rp', ['alicesprings', 'tennantcreek']), E(1976, 2009, 'the Belconnen Remand Centre', 'r', 'canberra'), E(2009, NEVER, 'the Alexander Maconochie Centre', 'rp', ['canberra', 'AU-ACT']),
  ],
  CA: [
    // Federal penitentiaries (two years or more), anywhere in Canada.
    E(1835, 2013, 'Kingston Penitentiary', 'px', 'CA-ON'), E(1873, 1989, 'St. Vincent de Paul Penitentiary', 'px', 'CA-QC'), E(1880, NEVER, 'Dorchester Penitentiary', 'p', ['CA-NS', 'CA-NL']),
    E(1877, NEVER, 'Stony Mountain Penitentiary', 'p', ['CA-SK', 'CA-AB']), E(1878, 1980, 'the British Columbia Penitentiary, New Westminster', 'px', 'CA-BC'), E(1911, NEVER, 'Saskatchewan Penitentiary, Prince Albert', 'p', ['CA-SK', 'CA-AB']),
    E(1930, NEVER, 'Collins Bay Institution', 'p', 'CA-ON'), E(1971, NEVER, 'Millhaven Institution', 'px', 'CA-ON'), E(1967, NEVER, 'Warkworth Institution', 'p', 'CA-ON'), E(1969, NEVER, 'Archambault Institution', 'p', 'CA-QC'),
    E(1987, NEVER, 'Donnacona Institution', 'px', 'CA-QC'), E(1966, NEVER, 'Matsqui Institution', 'p', 'CA-BC'), E(1979, NEVER, 'Kent Institution', 'px', 'CA-BC'), E(1967, NEVER, 'Drumheller Institution', 'p', 'CA-AB'),
    E(1978, NEVER, 'Edmonton Institution', 'px', 'CA-AB'), E(1967, NEVER, 'Springhill Institution', 'p', ['CA-NS', 'CA-NL']),
    E(1934, 2000, 'the Prison for Women, Kingston', 'pw'), E(1995, NEVER, 'the Edmonton Institution for Women', 'pw', ['CA-AB', 'CA-SK']), E(1995, NEVER, 'the Okimaw Ohci Healing Lodge', 'pw', 'CA-SK'),
    E(1997, NEVER, 'Joliette Institution for Women', 'pw', 'CA-QC'), E(2003, NEVER, 'Nova Institution for Women, Truro', 'pw', ['CA-NS', 'CA-NL']), E(2004, NEVER, 'Grand Valley Institution for Women, Kitchener', 'pw', 'CA-ON'), E(2004, NEVER, 'Fraser Valley Institution for Women', 'pw', 'CA-BC'),
    // Provincial jails (remand and under two years).
    E(1864, 2013, 'the Don Jail, Toronto', 'r', 'toronto'), E(2014, NEVER, 'the Toronto South Detention Centre', 'r', 'toronto'), E(1910, 2001, 'the Ontario Reformatory, Guelph', 'r', ['CA-ON']),
    E(1862, 1972, 'the Carleton County Gaol, Ottawa', 'r', 'ottawa'), E(1972, NEVER, 'the Ottawa-Carleton Detention Centre', 'r', 'ottawa'), E(1926, NEVER, 'the Thunder Bay District Jail', 'r', ['thunderbay', 'kenora', 'timmins']),
    E(1880, 1969, 'the Andrew Mercer Reformatory for Women, Toronto', 'rw', 'CA-ON'), E(1969, NEVER, 'the Vanier Centre for Women, Milton', 'rw', 'CA-ON'),
    E(1836, 1912, 'the Pied-du-Courant prison, Montreal', 'r', 'montreal'), E(1912, NEVER, 'Bordeaux Prison, Montreal', 'r', ['montreal', 'valdor']), E(1964, 2016, 'the Maison Tanguay (women), Montreal', 'rw', 'CA-QC'), E(2016, NEVER, 'the Leclerc detention centre (women), Laval', 'rw', 'CA-QC'),
    E(1867, 1970, 'the Quebec City prison on the Plains of Abraham', 'r', ['gaspe', 'rimouski']), E(1970, NEVER, 'the Orsainville detention centre, Quebec City', 'r', ['gaspe', 'rimouski']),
    E(1912, 1991, 'Oakalla Prison Farm', 'r', ['vancouver', 'kamloops', 'princegeorge', 'whitehorse', 'CA-BC']), E(1983, NEVER, 'the Vancouver Pretrial Services Centre', 'r', 'vancouver'), E(2001, NEVER, 'the North Fraser Pretrial Centre', 'r', 'vancouver'),
    E(1915, 1988, 'the Fort Saskatchewan Gaol', 'r', ['CA-AB']), E(1993, NEVER, 'the Calgary Remand Centre', 'r', ['calgary', 'reddeer', 'medicinehat']), E(1913, NEVER, 'the Regina Correctional Centre', 'r', ['moosejaw', 'swiftcurrent', 'CA-SK']),
    E(1854, 1969, 'Rockhead Prison, Halifax', 'r', ['halifax', 'antigonish', 'yarmouth']), E(1969, 2001, 'the Halifax County Correctional Centre', 'r', ['halifax', 'antigonish', 'yarmouth']), E(2001, NEVER, 'the Central Nova Scotia Correctional Facility, Burnside', 'r', ['halifax', 'antigonish', 'yarmouth']),
    E(1859, NEVER, 'Her Majesty\'s Penitentiary, St. John\'s', 'rp', ['ca_stjohns', 'CA-NL']), E(1960, NEVER, 'the Whitehorse Correctional Centre', 'r', 'whitehorse'),
  ],
  NZ: [
    E(1856, 2011, 'Mount Eden Prison', 'rp', ['auckland', 'greatbarrier', 'NZ-AUK']), E(2011, NEVER, 'the Mount Eden Corrections Facility (remand)', 'r', 'auckland'), E(1968, NEVER, 'Auckland Prison, Paremoremo', 'px'), E(1911, NEVER, 'Waikeria Prison', 'p'),
    E(1880, 1927, 'the Terrace Gaol, Wellington', 'r', 'wellington'), E(1927, 2012, 'Mount Crawford Prison, Wellington', 'r', ['wellington', 'whanganui']), E(1967, NEVER, 'Rimutaka Prison', 'p'),
    E(1874, 1999, 'Addington Gaol, Christchurch', 'r', ['christchurch', 'kaikoura', 'ashburton', 'westport']), E(1915, NEVER, 'Paparua Prison', 'p'), E(1896, 2007, 'the Dunedin Prison', 'r', ['dunedin', 'queenstown', 'alexandra']),
    E(1910, NEVER, 'Invercargill Prison', 'rp', ['invercargill', 'gore']), E(1944, NEVER, 'Arohata Women\'s Prison', 'rpw'), E(1974, NEVER, 'Christchurch Women\'s Prison', 'rpw'), E(2006, NEVER, 'the Auckland Region Women\'s Corrections Facility', 'rpw'),
  ],
  ZA: [
    E(1893, 1983, 'the Old Fort Prison ("Number Four"), Johannesburg', 'r', ['johannesburg', 'ZA-GP']), E(1909, 1983, 'the Women\'s Jail at the Old Fort, Johannesburg', 'rw', 'ZA-GP'), E(1983, NEVER, 'Johannesburg Prison ("Sun City"), Diepkloof', 'rp', ['johannesburg', 'ZA-GP']),
    E(1910, 2013, 'Pretoria Central Prison', 'rpx', ['pretoria', 'cullinan', 'ZA-GP']), E(2013, NEVER, 'the Kgosi Mampuru II Correctional Centre, Pretoria', 'rpx', ['pretoria', 'cullinan', 'ZA-GP']),
    E(1859, 1977, 'the Roeland Street Gaol, Cape Town', 'r', ['capetown', 'ZA-WC']), E(1860, 1926, 'the Breakwater Convict Station, Cape Town', 'p', 'ZA-WC'), E(1964, NEVER, 'Pollsmoor Prison', 'rp', ['capetown', 'oudtshoorn', 'clanwilliam', 'ZA-WC']),
    E(1880, 1985, 'the Durban Central Prison', 'rp', ['durban', 'eshowe', 'ladysmith', 'ZA-KZN']), E(1985, NEVER, 'Westville Correctional Centre, Durban', 'rp', ['durban', 'eshowe', 'ladysmith', 'ZA-KZN']),
    E(1882, NEVER, 'the North End Prison, Port Elizabeth', 'rp', ['gqeberha', 'graaffreinet', 'mthatha', 'ZA-EC']), E(1900, NEVER, 'Grootvlei Prison, Bloemfontein', 'rp', ['bloemfontein', 'clarens', 'ZA-FS']), E(1964, NEVER, 'Pollsmoor Prison (the women\'s prison)', 'rpw', 'ZA-WC'),
  ],
  MX: [
    E(1863, 1933, 'the Cárcel de Belén, Mexico City', 'r', 'cdmx'), E(1900, 1976, 'Lecumberri Palace ("the Black Palace")', 'rp', ['cdmx', 'MX-CMX']), E(1976, NEVER, 'the Reclusorio Norte', 'r', 'cdmx'), E(1976, NEVER, 'the Reclusorio Oriente', 'r', 'cdmx'), E(1979, NEVER, 'the Reclusorio Sur', 'r', 'cdmx'),
    E(1957, NEVER, 'the Santa Martha Acatitla penitentiary', 'p', 'MX-CMX'), E(1905, 2019, 'the Islas Marías penal colony', 'px'), E(1991, NEVER, 'the Altiplano federal prison (Almoloya)', 'X'), E(1993, NEVER, 'Puente Grande federal prison', 'px', 'MX-JAL'),
    E(1943, 2019, 'the Topo Chico prison, Monterrey', 'rp', ['monterrey', 'linaresmx']), E(1982, NEVER, 'the Puente Grande state prison, Guadalajara', 'rp', ['guadalajara', 'tequila', 'mascota']), E(1954, NEVER, 'the women\'s prison at Santa Martha Acatitla', 'rpw', 'MX-CMX'),
  ],
  BR: [
    E(1920, NEVER, 'the Penitenciária do Estado, São Paulo', 'p', 'BR-SP'), E(1956, 2002, 'the Casa de Detenção (Carandiru), São Paulo', 'r', ['saopaulo', 'registro']), E(2002, NEVER, 'the CDP Pinheiros, São Paulo', 'r', 'saopaulo'),
    E(1850, 2010, 'the Frei Caneca prison, Rio de Janeiro', 'rp', ['riodejaneiro', 'paraty']), E(1987, NEVER, 'the Bangu penitentiary complex', 'rpx', ['riodejaneiro', 'paraty', 'BR-RJ']), E(1894, 1994, 'the penal colony on Ilha Grande', 'px', 'BR-RJ'),
    E(1942, NEVER, 'the Talavera Bruce women\'s prison, Rio de Janeiro', 'rpw', 'BR-RJ'), E(1979, NEVER, 'the Papuda prison complex, Brasília', 'rp', 'brasilia'), E(1959, NEVER, 'the Presídio Central, Porto Alegre', 'rp', ['portoalegre', 'gramado', 'bage']),
    E(1979, NEVER, 'the Aníbal Bruno prison, Recife', 'rp', ['recife', 'petrolina']), E(1987, NEVER, 'the Nelson Hungria penitentiary, Contagem', 'rp', ['belohorizonte', 'ouropreto', 'diamantina']), E(1950, NEVER, 'the Lemos Brito penitentiary, Salvador', 'rp', ['salvador', 'lencois', 'juazeiro']),
  ],
  CN: [
    E(1903, NEVER, 'Tilanqiao Prison, Shanghai', 'rp', 'shanghai'), E(1950, NEVER, 'the Beijing No. 1 Detention Centre', 'r', 'beijing'), E(1950, 1994, 'a laogai reform-through-labour farm in Qinghai', 'p'), E(1950, 1994, 'a laogai camp of the Xinjiang Production and Construction Corps', 'p'),
    E(1994, NEVER, 'a provincial prison', 'p'), E(1958, NEVER, 'Qincheng Prison (for officials and politicals)', 'X'),
  ],
  KR: [
    E(1908, 1987, 'Seodaemun Prison', 'rp', ['seoul', 'KR-11']), E(1987, NEVER, 'the Seoul Detention Center, Uiwang', 'r', ['seoul', 'suwon', 'pyeongtaek']), E(1919, NEVER, 'Daejeon Prison', 'px'), E(1950, NEVER, 'the Busan Detention Center', 'r', ['busan', 'KR-26']),
    E(1989, NEVER, 'Cheongju Women\'s Prison', 'pw'),
  ],
  PH: [
    E(1865, 1940, 'Bilibid Prison, Manila', 'rp', ['manila', 'PH-NCR']), E(1940, NEVER, 'the New Bilibid Prison, Muntinlupa', 'rp'), E(1904, NEVER, 'the Iwahig Prison and Penal Farm, Palawan', 'pn'), E(1932, NEVER, 'the Davao Prison and Penal Farm', 'p', 'PH-11'),
    E(1931, NEVER, 'the Correctional Institution for Women, Mandaluyong', 'rpw'),
  ],
  NL: [
    E(1978, 2016, 'the Bijlmerbajes, Amsterdam', 'r', ['amsterdam', 'texel']), E(2016, NEVER, 'PI Zaanstad', 'r', ['amsterdam', 'texel']), E(1886, NEVER, 'the prison at Scheveningen', 'r', 'thehague'), E(1872, 1989, 'the Noordsingel prison, Rotterdam', 'r', ['rotterdam', 'middelharnis']),
    E(1989, NEVER, 'PI De Schie, Rotterdam', 'r', ['rotterdam', 'middelharnis']), E(1856, 2014, 'the Wolvenplein prison, Utrecht', 'r', 'utrecht'), E(1886, 2016, 'the Koepel prison, Breda', 'p'), E(1886, 2015, 'the Koepel prison, Arnhem', 'p'),
    E(1901, 2016, 'the Koepel prison, Haarlem', 'p'), E(1953, NEVER, 'the Nieuw Vosseveld prison, Vught', 'px'), E(1960, NEVER, 'PI Norgerhaven', 'p'), E(1960, NEVER, 'PI Nieuwersluis (women)', 'rpw'),
  ],
  SE: [E(1724, 1975, 'Långholmen prison, Stockholm', 'rp', ['stockholm', 'SE-AB']), E(1975, NEVER, 'Kronobergshäktet, Stockholm', 'r', 'stockholm'), E(1965, NEVER, 'Kumla prison', 'px'), E(1950, NEVER, 'Hall prison, Södertälje', 'p'), E(1958, NEVER, 'Hinseberg women\'s prison', 'pw')],
  NO: [E(1851, NEVER, 'Botsfengselet (Oslo Prison)', 'rp', ['oslo', 'NO-03']), E(1940, NEVER, 'Ila prison', 'px'), E(1970, NEVER, 'Ullersmo prison', 'p'), E(1984, NEVER, 'Bastøy prison (open)', 'pn'), E(2010, NEVER, 'Halden prison', 'p'), E(1949, NEVER, 'Bredtveit women\'s prison', 'rpw')],
  DK: [E(1895, NEVER, 'Vestre Fængsel, Copenhagen', 'r', ['copenhagen', 'DK-84']), E(1853, 2006, 'Horsens State Prison', 'px'), E(1859, 2015, 'Vridsløselille State Prison', 'p'), E(1913, NEVER, 'Nyborg State Prison', 'p'), E(2006, NEVER, 'Østjylland State Prison (Enner Mark)', 'px'), E(2017, NEVER, 'Storstrøm Prison', 'px')],
  FI: [E(1881, NEVER, 'Helsinki Prison (Sörnäinen)', 'rp', ['helsinki', 'FI-18']), E(1853, 2007, 'Kakola prison, Turku', 'p'), E(1920, NEVER, 'Riihimäki prison', 'p'), E(1881, NEVER, 'Hämeenlinna women\'s prison', 'pw')],
  PL: [E(1835, 1944, 'Pawiak prison, Warsaw', 'r', 'warsaw'), E(1904, NEVER, 'the Mokotów prison (Rakowiecka), Warsaw', 'rp', ['warsaw', 'PL-14']), E(1905, NEVER, 'Montelupich prison, Kraków', 'r', 'krakow'), E(1894, NEVER, 'Wronki prison', 'px'), E(1820, NEVER, 'Rawicz prison', 'p'), E(1950, NEVER, 'the women\'s prison at Lubliniec', 'pw')],
  TR: [E(1919, 1969, 'the Sultanahmet prison, Istanbul', 'r', 'istanbul'), E(1968, 2008, 'Sağmalcılar (Bayrampaşa) prison, Istanbul', 'rp', ['istanbul', 'TR-34']), E(2008, NEVER, 'Silivri prison', 'rp', ['istanbul', 'TR-34']),
    E(1925, 2006, 'Ulucanlar prison, Ankara', 'rp', ['ankara', 'TR-06']), E(2006, NEVER, 'Sincan prison, Ankara', 'rp', ['ankara', 'TR-06']), E(1980, NEVER, 'Diyarbakır Prison', 'rp', ['diyarbakir', 'TR-21']), E(1935, NEVER, 'İmralı island prison', 'X'),
    E(1960, NEVER, 'Buca prison, İzmir', 'rp', ['izmir', 'TR-35']), E(1980, NEVER, 'the Bakırköy women\'s prison, Istanbul', 'rpw')],
  AR: [E(1877, 1962, 'the Penitenciaría Nacional, Buenos Aires', 'p'), E(1927, NEVER, 'the Villa Devoto prison, Buenos Aires', 'r', ['buenosaires', 'AR-C']), E(1979, 2000, 'the Caseros prison, Buenos Aires', 'r', 'buenosaires'),
    E(1999, NEVER, 'the federal prison complex at Marcos Paz', 'rp'), E(1980, NEVER, 'the federal prison complex at Ezeiza', 'p'), E(1902, 1947, 'the Ushuaia penal colony', 'px'), E(1980, NEVER, 'the women\'s federal prison at Ezeiza (Unit 3)', 'rpw')],
  CL: [E(1847, NEVER, 'the Penitenciaría de Santiago', 'rp', ['santiagocl', 'CL-RM']), E(2007, NEVER, 'Santiago 1 prison', 'r', 'santiagocl'), E(1840, 1999, 'the Cárcel de Valparaíso', 'r', 'valparaiso'), E(1930, NEVER, 'the Centro Penitenciario Femenino de Santiago', 'rpw')],
  PE: [E(1862, 1966, 'the Penitenciaría de Lima ("El Panóptico")', 'p'), E(1968, NEVER, 'Lurigancho prison, Lima', 'rp', ['lima', 'PE-LIM']), E(1917, 1986, 'El Frontón island prison', 'px'), E(1986, NEVER, 'the Castro Castro prison, Lima', 'px'), E(1952, NEVER, 'the Santa Mónica women\'s prison, Chorrillos', 'rpw')],
  CO: [E(1958, NEVER, 'La Modelo prison, Bogotá', 'r', ['bogota', 'CO-DC']), E(1936, NEVER, 'La Picota prison, Bogotá', 'p'), E(1976, NEVER, 'Bellavista prison, Medellín', 'rp', ['medellin', 'CO-ANT']), E(1960, 1984, 'the Gorgona island prison', 'px'), E(1950, NEVER, 'El Buen Pastor women\'s prison, Bogotá', 'rpw')],
  CU: [E(1926, 1967, 'the Presidio Modelo on the Isle of Pines', 'p'), E(1975, NEVER, 'the Combinado del Este, Havana', 'rp'), E(1850, 1939, 'the Cárcel de La Habana', 'r', 'havana')],
  IL: [E(1953, NEVER, 'Ayalon Prison, Ramla', 'p'), E(1970, NEVER, 'Shikma Prison, Ashkelon', 'p'), E(1968, NEVER, 'Neve Tirtza women\'s prison', 'rpw')],
  EG: [E(1928, NEVER, 'Tora Prison, Cairo', 'rp', ['cairo', 'giza', 'EG-C']), E(1950, NEVER, 'Abu Zaabal prison', 'p'), E(1930, NEVER, 'al-Qanater women\'s prison', 'rpw'), E(1900, NEVER, 'Hadra Prison, Alexandria', 'r', 'alexandria'), E(1998, NEVER, 'Borg El Arab prison', 'p', 'alexandria')],
  IR: [E(1929, 2005, 'Qasr Prison, Tehran', 'rp', ['tehran', 'IR-23']), E(1972, NEVER, 'Evin Prison, Tehran', 'rp', ['tehran', 'IR-23']), E(1964, NEVER, 'Ghezel Hesar prison, Karaj', 'p'), E(2011, NEVER, 'Qarchak women\'s prison', 'rpw')],
  PK: [E(1986, NEVER, 'Adiala Jail, Rawalpindi', 'rp', ['rawalpindi', 'islamabad']), E(1960, NEVER, 'Kot Lakhpat Jail, Lahore', 'rp', ['lahore', 'okara']), E(1899, NEVER, 'the Karachi Central Jail', 'rp', 'karachi'), E(1854, NEVER, 'the Peshawar Central Prison', 'rp', 'peshawar')],
  BD: [E(1788, 2016, 'Dhaka Central Jail', 'rp', ['dhaka', 'BD-C']), E(2016, NEVER, 'the Dhaka Central Jail, Keraniganj', 'rp', ['dhaka', 'BD-C']), E(1885, NEVER, 'the Chittagong Central Jail', 'rp', ['chattogram', 'coxsbazar'])],
  LK: [E(1841, NEVER, 'Welikada Prison, Colombo', 'rp', ['colombo', 'LK-1']), E(1876, 2014, 'Bogambara Prison, Kandy', 'rp', 'kandy')],
  MM: [E(1887, NEVER, 'Insein Prison, Rangoon', 'rp', ['yangon', 'MM-06'])],
  TH: [E(1930, NEVER, 'Bang Kwang Central Prison', 'px'), E(1890, NEVER, 'Klong Prem Central Prison, Bangkok', 'rp', ['bangkok', 'TH-10']), E(1950, NEVER, 'the Central Women\'s Correctional Institution, Bangkok', 'rpw')],
  ID: [E(1912, NEVER, 'Cipinang Prison, Jakarta', 'rp', ['jakarta', 'ID-JK']), E(1918, NEVER, 'the Salemba detention centre, Jakarta', 'r', 'jakarta'), E(1908, NEVER, 'the Nusakambangan island prisons', 'px'), E(1979, NEVER, 'Kerobokan Prison, Bali', 'rp', ['denpasar', 'ubud', 'singaraja', 'ID-BA']),
    E(1918, NEVER, 'Sukamiskin Prison, Bandung', 'p', ['bandung', 'garut']), E(1808, 2000, 'Kalisosok Prison, Surabaya', 'rp', ['surabaya', 'banyuwangi']), E(1980, NEVER, 'the Pondok Bambu women\'s detention centre, Jakarta', 'rpw')],
  MY: [E(1895, 1996, 'Pudu Prison, Kuala Lumpur', 'rp', ['kualalumpur', 'shahalam']), E(1996, NEVER, 'Sungai Buloh Prison', 'rp', ['kualalumpur', 'shahalam']), E(1849, NEVER, 'the Penang Prison', 'rp', 'georgetown'), E(1879, NEVER, 'Taiping Prison', 'p'), E(1950, NEVER, 'Kajang women\'s prison', 'rpw')],
  SG: [E(1847, 1936, 'Outram Prison', 'rp'), E(1936, NEVER, 'Changi Prison', 'rp')],
  HK: [E(1841, 2005, 'Victoria Prison', 'r'), E(1937, NEVER, 'Stanley Prison', 'px'), E(1977, NEVER, 'the Lai Chi Kok Reception Centre', 'r'), E(1980, NEVER, 'the Tai Lam Centre for Women', 'rpw')],
  VN: [E(1896, 1993, 'Hỏa Lò prison (Maison Centrale), Hanoi', 'rp', ['hanoi', 'haiphong', 'ninhbinh']), E(1862, 1975, 'the penal colony of Côn Đảo (Poulo Condore)', 'px'), E(1953, NEVER, 'Chí Hòa prison, Saigon', 'rp', ['hcmc', 'cantho', 'dalat'])],
  NG: [E(1872, 1979, 'Broad Street Prison, Lagos', 'rp', ['lagos', 'epe', 'badagry']), E(1955, NEVER, 'Kirikiri Maximum Security Prison, Lagos', 'rpx', ['lagos', 'NG-LA']), E(1955, NEVER, 'Ikoyi Prison, Lagos', 'r', 'lagos'), E(1989, NEVER, 'Kuje Prison, Abuja', 'rp', ['abuja', 'kwali']),
    E(1910, NEVER, 'the Kano Central Prison', 'rp', ['kano', 'wudil']), E(1920, NEVER, 'Agodi Prison, Ibadan', 'rp', ['ibadan', 'saki']), E(1915, NEVER, 'the Enugu prison', 'rp', ['enugu', 'nsukka']), E(1918, NEVER, 'the Port Harcourt prison', 'rp', ['portharcourt', 'bori']),
    E(1960, NEVER, 'Kirikiri Female Prison, Lagos', 'rpw')],
  KE: [E(1953, NEVER, 'Kamiti Maximum Security Prison', 'px'), E(1950, NEVER, 'the Industrial Area Remand Prison, Nairobi', 'r', ['nairobi', 'thika', 'limuru']), E(1950, NEVER, 'Lang\'ata Women\'s Prison, Nairobi', 'rpw'),
    E(1950, NEVER, 'Shimo La Tewa Prison, Mombasa', 'rp', 'mombasa'), E(1950, NEVER, 'Kodiaga Prison, Kisumu', 'rp', ['kisumu', 'ahero']), E(1950, NEVER, 'Nakuru Main Prison', 'rp', ['nakuru', 'naivasha', 'molo'])],
  GH: [E(1960, NEVER, 'Nsawam Medium Security Prison', 'rp'), E(1900, 2008, 'the James Fort prison, Accra', 'r', ['accra', 'tema']), E(1900, NEVER, 'the Kumasi Central Prison', 'rp', 'kumasi'), E(1960, NEVER, 'the Nsawam Female Prison', 'rpw')],
  UG: [E(1927, NEVER, 'Luzira Prison, Kampala', 'rp')], ZM: [E(1950, NEVER, 'Lusaka Central Prison', 'r', 'lusaka'), E(1950, NEVER, 'Mukobeko Maximum Security Prison, Kabwe', 'px')],
  ZW: [E(1900, NEVER, 'Harare Central Prison (Salisbury Central)', 'rp', 'harare'), E(1986, NEVER, 'Chikurubi Maximum Security Prison', 'px'), E(1950, NEVER, 'Khami Prison, Bulawayo', 'rp', 'bulawayo')],
  TZ: [E(1950, NEVER, 'Ukonga Prison, Dar es Salaam', 'rp', 'daressalaam'), E(1950, NEVER, 'Keko remand prison, Dar es Salaam', 'r', 'daressalaam')],
  ET: [E(1990, NEVER, 'Kaliti Prison, Addis Ababa', 'rp', 'addisababa'), E(1920, 2004, 'Kerchele (Alem Bekagn) prison, Addis Ababa', 'rp', 'addisababa')],
  DZ: [E(1856, 2014, 'Serkadji prison (Barberousse), Algiers', 'rp', 'algiers'), E(1920, NEVER, 'El Harrach prison, Algiers', 'rp', 'algiers')],
  MA: [E(1950, NEVER, 'Oukacha prison, Casablanca', 'rp', 'casablanca'), E(1930, NEVER, 'the Kenitra Central Prison', 'px')],
  TN: [E(1930, 2006, 'the 9 April prison, Tunis', 'rp', 'tunis'), E(2006, NEVER, 'Mornaguia prison', 'rp', 'tunis')],
  CD: [E(1957, NEVER, 'the Makala Central Prison, Kinshasa', 'rp', 'kinshasa'), E(1950, NEVER, 'Munzenze Central Prison, Goma', 'rp', 'goma')],
  CM: [E(1960, NEVER, 'Kondengui Central Prison, Yaoundé', 'rp', 'yaounde'), E(1930, NEVER, 'New Bell prison, Douala', 'rp', 'douala')],
  SN: [E(1930, NEVER, 'the Rebeuss prison, Dakar', 'rp', 'dakar')], CI: [E(1980, NEVER, 'the Maison d\'Arrêt et de Correction d\'Abidjan (MACA)', 'rp', 'abidjan')],
  LB: [E(1970, NEVER, 'Roumieh Prison', 'rp')], JO: [E(1950, NEVER, 'Juweideh prison, Amman', 'rp', 'amman'), E(1988, NEVER, 'Swaqa prison', 'p')],
  IQ: [E(1970, 2014, 'Abu Ghraib prison', 'rp', ['baghdad', 'IQ-BG']), E(1950, NEVER, 'the Rusafa prison, Baghdad', 'r', 'baghdad')],
  AF: [E(1975, NEVER, 'Pul-e-Charkhi prison, Kabul', 'rp')], SA: [E(1983, NEVER, 'al-Ha\'ir prison', 'px'), E(1960, NEVER, 'Malaz prison, Riyadh', 'r', 'riyadh'), E(1970, NEVER, 'Dhahban prison, Jeddah', 'rp', ['jeddah', 'mecca'])],
  AE: [E(1980, NEVER, 'Al Awir Central Prison, Dubai', 'rp', ['dubai', 'sharjah']), E(1980, NEVER, 'Al Wathba prison, Abu Dhabi', 'rp', ['abudhabi', 'alain'])],
  GR: [E(1895, 1970, 'the Averof prison, Athens', 'r', ['athensgr', 'piraeus']), E(1968, NEVER, 'Korydallos prison', 'rpx'), E(1890, 1989, 'Yedi Kule (Eptapyrgio) prison, Thessaloniki', 'p'), E(1980, NEVER, 'Diavata prison, Thessaloniki', 'r', 'thessaloniki')],
  PT: [E(1885, NEVER, 'the Estabelecimento Prisional de Lisboa', 'rp', ['lisbon', 'PT-11']), E(1767, 1974, 'the Cadeia da Relação, Porto', 'r', 'porto'), E(1974, NEVER, 'the Custóias prison, Porto', 'rp', ['porto', 'braga']), E(1954, NEVER, 'the Tires women\'s prison', 'rpw')],
  BE: [E(1884, NEVER, 'Saint-Gilles prison, Brussels', 'r', ['brussels', 'BE-BRU']), E(1910, 2022, 'Forest prison, Brussels', 'r', 'brussels'), E(2022, NEVER, 'Haren prison', 'rp', 'brussels'), E(1860, NEVER, 'the Leuven Central Prison', 'px'), E(1855, NEVER, 'Antwerp prison', 'r', 'antwerp'), E(1867, NEVER, 'Mons prison', 'r', 'mons')],
  CH: [E(1977, NEVER, 'Champ-Dollon prison, Geneva', 'r', 'geneva'), E(1901, NEVER, 'Regensdorf prison (Pöschwies)', 'p'), E(1893, NEVER, 'Thorberg prison', 'p'), E(1930, NEVER, 'the Bochuz prison, Orbe', 'p'), E(1896, NEVER, 'Hindelbank women\'s prison', 'pw')],
  AT: [E(1839, NEVER, 'the Landesgericht prison ("the Grey House"), Vienna', 'r', ['vienna', 'AT-9']), E(1850, NEVER, 'Stein prison, Krems', 'px'), E(1851, NEVER, 'Garsten prison', 'p'), E(1769, NEVER, 'the Karlau prison, Graz', 'rp', 'graz'), E(1957, NEVER, 'Schwarzau women\'s prison', 'pw')],
  CZ: [E(1889, NEVER, 'Pankrác prison, Prague', 'r', ['prague', 'CZ-01']), E(1878, NEVER, 'Bory prison, Plzeň', 'p'), E(1857, NEVER, 'Valdice prison', 'px'), E(1855, NEVER, 'Mírov prison', 'p')],
  HU: [E(1896, NEVER, 'the Budapest Gyűjtőfogház (Collecting Prison)', 'rp', ['budapest', 'HU-01']), E(1855, NEVER, 'Vác prison', 'px'), E(1885, NEVER, 'the Csillag prison, Szeged', 'px'), E(1950, NEVER, 'the Kalocsa women\'s prison', 'pw')],
  RO: [E(1907, NEVER, 'Jilava prison, Bucharest', 'r', ['bucharest', 'RO-B']), E(1786, NEVER, 'Aiud prison', 'px'), E(1785, NEVER, 'Gherla prison', 'p'), E(1897, 1977, 'Sighet prison', 'px'), E(1900, NEVER, 'Târgșor women\'s prison', 'pw')],
  BG: [E(1912, NEVER, 'the Sofia Central Prison', 'rp', 'sofia'), E(1920, NEVER, 'Sliven women\'s prison', 'pw')],
  RS: [E(1900, NEVER, 'the Belgrade Central Prison', 'r', 'belgrade'), E(1896, NEVER, 'Zabela prison, Požarevac', 'px'), E(1896, NEVER, 'Sremska Mitrovica prison', 'p')],
  HR: [E(1854, NEVER, 'Lepoglava prison', 'px'), E(1967, NEVER, 'Remetinec prison, Zagreb', 'r', 'zagreb'), E(1950, NEVER, 'Požega women\'s prison', 'pw')],
  UA: [E(1862, NEVER, 'the Lukyanivska prison, Kyiv', 'r', ['kyiv', 'vinnytsia']), E(1889, NEVER, 'the Brygidki prison, Lviv', 'r', ['lviv', 'yavoriv']), E(1900, NEVER, 'the Odesa pre-trial prison', 'r', 'odesa'), E(1950, NEVER, 'the Kharkiv pre-trial prison', 'r', 'kharkiv')],
  KZ: [E(1931, 1959, 'Karlag, a Gulag labour camp near Karaganda', 'p'), E(1948, 1956, 'Steplag, a Gulag camp for politicals at Dzhezkazgan and Kengir', 'p'), E(1938, 1953, 'ALZhIR, the Gulag camp at Akmolinsk for the wives of "traitors to the motherland"', 'pw')],
  GE: [E(1920, NEVER, 'the Ortachala prison, Tbilisi', 'rp', 'tbilisi')], BY: [E(1825, NEVER, 'Pishchalauski Castle (Prison No. 1), Minsk', 'r', 'minsk'), E(1950, NEVER, 'a corrective colony of Belarus', 'p')],
  DO: [E(1950, NEVER, 'La Victoria prison, Santo Domingo', 'rp', 'santodomingo')], EC: [E(1874, 2014, 'the García Moreno Penitentiary, Quito', 'rp', 'quito'), E(1958, NEVER, 'the Litoral Penitentiary, Guayaquil', 'rp', 'guayaquil')],
  BO: [E(1895, NEVER, 'San Pedro prison, La Paz', 'rp', 'lapaz'), E(1980, NEVER, 'Palmasola prison, Santa Cruz', 'rp', 'santacruz')], UY: [E(1986, NEVER, 'the Comcar prison (Santiago Vázquez), Montevideo', 'rp'), E(1888, 1986, 'the Miguelete prison, Montevideo', 'rp'), E(1972, 1985, 'the Libertad prison for politicals', 'X')],
  VE: [E(1844, 1936, 'La Rotunda, Caracas', 'rp', 'caracas'), E(1964, 2016, 'La Planta prison, Caracas', 'r', 'caracas'), E(1977, NEVER, 'the Yare prison', 'p'), E(1982, NEVER, 'the Tocorón prison', 'p')],
  JM: [E(1845, NEVER, 'the General Penitentiary (Tower Street), Kingston', 'rp')], TT: [E(1812, NEVER, 'the Royal Gaol (Port of Spain State Prison)', 'rp'), E(1899, NEVER, 'Carrera Island prison', 'p')],
  PR: [E(1933, 2004, 'the Oso Blanco prison, Río Piedras', 'rp')],
};
