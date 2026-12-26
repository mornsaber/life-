/**
 * Australia, New Zealand, Japan and Korea's volunteer services, era by era (see abroad/index.js).
 */
const pick = (list, n) => list[(n - 1) % list.length];

/* ---------------- Australia ---------------- */
// Outer-suburban volunteer brigades of the state capitals (the inner cities have career crews).
const OUTER = {
  melbourne: ['Belgrave', 'Hurstbridge', 'Diamond Creek', 'Narre Warren', 'Emerald', 'Kangaroo Ground'],
  sydney: ['Hornsby', 'Duffys Forest', 'Glenorie', 'Kurrajong Heights', 'Menai', 'Terrey Hills'],
  adelaide: ['Stirling', 'Bridgewater', 'Cherry Gardens', 'Kersbrook', 'Belair', 'Coromandel Valley'],
  perth: ['Gidgegannup', 'Chidlow', 'Roleystone', 'Wanneroo', 'Darlington', 'Bickley'],
  brisbane: ['Samford', 'Mount Nebo', 'Ocean View', 'Draper', 'Brookfield', 'Upper Brookfield'],
  hobart: ['Fern Tree', 'Kingston', 'Lauderdale', 'Richmond', 'Huonville', 'Margate'],
  darwin: ['Humpty Doo', 'Howard Springs', 'Koolpinyah', 'Virginia', 'Bees Creek', 'Berry Springs'],
  canberra: ['Rivers', 'Southern Districts', 'Molonglo', 'Gungahlin', 'Tidbinbilla', 'Guises Creek'],
};
const brigadeTown = (p) => (OUTER[p.cityId] ? pick(OUTER[p.cityId], p.n) : p.town);
const AU_STATE = (name, funds = 0.9) => ({ name, level: 'state', funds, grant: 'a state fire-service brigade grant' });
/** Surf life saving clubs, with the year each was founded. Approximation: founding years of the present clubs, rounded. */
const SURF = { sydney: ["Bondi Surf Bathers' Life Saving Club", 1907], perth: ['Cottesloe Surf Life Saving Club', 1909], adelaide: ['Henley Surf Life Saving Club', 1922], townsville: ['Arcadian Surf Life Saving Club', 1922], burnie: ['Burnie Surf Life Saving Club', 1922], hobart: ['Clifton Beach Surf Life Saving Club', 1960], darwin: ['Darwin Surf Life Saving Club', 1960], bundaberg: ['Bargara Surf Life Saving Club', 1930], broome: ['Broome Surf Life Saving Club', 1980] };
const surfAssoc = (y) => (y < 1922 ? 'Surf Bathing Association of NSW' : y < 1991 ? 'Surf Life Saving Association of Australia' : 'Surf Life Saving Australia');

/* ---------------- New Zealand ---------------- */
const NZ_COAST = ['auckland', 'wellington', 'christchurch', 'tauranga', 'dunedin', 'gisborne', 'westport', 'invercargill', 'whanganui', 'kaikoura', 'opotiki', 'greatbarrier', 'taupo'];

/* ---------------- Japan ---------------- */
// The Edo machi-bikeshi were named for kana (i, ro, ha…); the Me-gumi is famous for its 1805 brawl with sumo wrestlers.
const IROHA = ['I', 'Ro', 'Ha', 'Ni', 'Ho', 'Me', 'Chi', 'Ri', 'Nu', 'Ru'];
// Tokyo's special wards have one shōbōdan for each fire-station district.
const TOKYO_DAN = ['Kōjimachi', 'Marunouchi', 'Kanda', 'Nihonbashi', 'Kyōbashi', 'Shiba', 'Azabu', 'Akasaka', 'Yotsuya', 'Ushigome', 'Koishikawa', 'Hongō', 'Shitaya', 'Asakusa'];
// Hokkaidō's towns were founded after the Meiji Restoration, and Okinawa was the Ryūkyū Kingdom until 1879.
const NEW_JP = ['tokyo', 'sapporo', 'furano', 'wakkanai', 'obihiro', 'okinawa', 'ishigaki'];

export const PACIFIC = {
  AU: {
    fire: {
      'AU-VIC': [
        { from: 1891, until: 1944, name: 'Country Fire Brigades Board', except: ['melbourne'], unit: (p) => `${p.town} Fire Brigade (Country Fire Brigades Board)`, parent: AU_STATE('the Country Fire Brigades Board') },
        { from: 1944, name: 'CFA', unit: (p) => `${brigadeTown(p)} Fire Brigade (CFA)`, parent: AU_STATE('the Country Fire Authority (CFA)'), note: 'After the Black Friday fires of 1939 and the Stretton royal commission, the Country Fire Authority was formed in 1944.' },
      ],
      'AU-NSW': [
        // The first volunteer bush fire brigade: Berrigan, 1896.
        { from: 1896, until: 1997, name: 'Bush Fire Brigade', unit: (p) => `${brigadeTown(p)} Bush Fire Brigade`, parent: { name: 'the {town} shire council (bush fire brigades)', level: 'municipal', funds: 0.7, grant: 'a Bush Fire Council grant' } },
        { from: 1997, name: 'NSW RFS', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade (NSW RFS)`, parent: AU_STATE('NSW Rural Fire Service'), note: 'The Rural Fires Act 1997 made the councils\' bush fire brigades the NSW Rural Fire Service.' },
      ],
      'AU-QLD': [
        // Approximation: rural fire brigades under the Rural Fires Board from 1948.
        { from: 1948, until: 1990, name: 'Rural Fire Brigade', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade`, parent: AU_STATE('the Rural Fires Board') },
        { from: 1990, until: 2014, name: 'Rural Fire Brigade', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade`, parent: AU_STATE('the Queensland Fire and Rescue Service (Rural Operations)') },
        { from: 2014, until: 2024, name: 'Rural Fire Brigade', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade`, parent: AU_STATE('Queensland Fire and Emergency Services (QFES)'), note: 'The fire and emergency services were merged into QFES in 2014.' },
        { from: 2024, name: 'Rural Fire Service Queensland', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade`, parent: AU_STATE('Rural Fire Service Queensland'), note: 'In 2024 QFES was split, and the rural brigades became Rural Fire Service Queensland.' },
      ],
      'AU-SA': [
        // Approximation: South Australia's Emergency Fire Services from 1942.
        { from: 1942, until: 1976, name: 'Emergency Fire Services', unit: (p) => `${brigadeTown(p)} Emergency Fire Service`, parent: AU_STATE('the Emergency Fire Services (EFS)') },
        { from: 1976, name: 'CFS', unit: (p) => `${brigadeTown(p)} CFS Brigade`, parent: AU_STATE('the SA Country Fire Service'), note: 'The Emergency Fire Services became the Country Fire Service in 1976.' },
      ],
      'AU-WA': [
        { from: 1937, until: 1999, name: 'Volunteer Bush Fire Brigade', unit: (p) => `${brigadeTown(p)} Volunteer Bush Fire Brigade`, parent: { name: 'the shire of {town} (Bush Fires Board)', level: 'municipal', funds: 0.7, grant: 'a Bush Fires Board grant' } },
        { from: 1999, until: 2012, name: 'Volunteer Bush Fire Brigade', unit: (p) => `${brigadeTown(p)} Volunteer Bush Fire Brigade`, parent: AU_STATE('FESA (Fire and Emergency Services Authority)') },
        { from: 2012, name: 'Volunteer Bush Fire Brigade', unit: (p) => `${brigadeTown(p)} Volunteer Bush Fire Brigade`, parent: AU_STATE('DFES (WA)'), note: 'FESA became the Department of Fire and Emergency Services in 2012.' },
      ],
      'AU-TAS': [
        // Approximation: the Rural Fires Board from 1950.
        { from: 1950, until: 1979, name: 'Rural Fire Brigade', unit: (p) => `${brigadeTown(p)} Rural Fire Brigade`, parent: AU_STATE('the Rural Fires Board') },
        { from: 1979, name: 'Tasmania Fire Service', unit: (p) => `${brigadeTown(p)} Volunteer Fire Brigade (TFS)`, parent: AU_STATE('the Tasmania Fire Service'), note: 'The Tasmania Fire Service was formed in 1979.' },
      ],
      'AU-NT': [{ from: 1965, name: 'Volunteer Fire Brigade', unit: (p) => `${brigadeTown(p)} Volunteer Fire Brigade`, parent: AU_STATE('NT Fire and Rescue Service') }],
      'AU-ACT': [{ from: 1936, name: 'Bush Fire Brigade', unit: (p) => `${brigadeTown(p)} ${p.y < 2004 ? 'Volunteer Bush Fire Brigade' : 'Rural Fire Brigade (ACT RFS)'}`, parent: AU_STATE('the ACT Rural Fire Service') }],
    },
    sar: [
      { from: 1949, name: 'Bush Search and Rescue Victoria', states: ['AU-VIC'], unit: () => 'Bush Search and Rescue Victoria', parent: null },
      // Approximation: the state emergency services took over search from the civil defence organisations about 1975.
      { from: 1975, name: 'SES', unit: (p) => `${p.town} SES Unit — search and rescue`, note: 'The civil defence organisations became State Emergency Services in the 1970s.' },
    ],
    cert: [
      // NSW's after the Maitland floods of 1955; Victoria's from 1950.
      { from: 1955, until: 1975, name: 'Civil Defence', ranks: ['Volunteer Member', 'Team Leader', 'Deputy Local Controller', 'Local Controller'], unit: (p) => `${p.town} Civil Defence Organisation`, parent: { name: 'the state Civil Defence Organisation', level: 'state', funds: 0.9, grant: null } },
      { from: 1975, name: 'SES', unit: (p) => `${p.town} SES Unit`, note: 'The civil defence organisations became State Emergency Services in the 1970s.' },
    ],
    auxiliary: [
      ...Object.entries(SURF).map(([id, [club, from]]) => ({ from, name: 'Surf Life Saving', only: [id], unit: (p) => `${club} (${surfAssoc(p.y)})`, parent: { name: 'Surf Life Saving Australia', level: 'national', funds: 0.4, grant: 'a surf life saving grant' } })),
      // Approximation: the Australian Volunteer Coast Guard (1961) and the state volunteer marine rescue groups.
      { from: 1961, name: 'Volunteer marine rescue', only: ['brisbane', 'townsville', 'bundaberg', 'esperance', 'geraldton', 'launceston', 'portaugusta', 'melbourne', 'broome'], unit: (p) => (p.stateId === 'AU-QLD' || p.stateId === 'AU-WA' ? `Volunteer Marine Rescue ${p.town}` : `${p.town} Flotilla (Australian Volunteer Coast Guard)`) },
    ],
    ambulance: [
      { from: 1883, until: 1987, name: 'St John Ambulance Brigade', unit: (p) => `St John Ambulance Brigade — ${p.town} Division` },
      { from: 1987, name: 'St John Ambulance Australia', unit: (p) => `St John Ambulance Australia — ${p.town} Division` },
    ],
    redcross: [{ from: 1914, name: 'Australian Red Cross', unit: (p) => `Australian Red Cross — ${p.town} Branch`, note: 'The Australian branch of the British Red Cross was founded in 1914.' }],
  },
  NZ: {
    fire: [
      { from: 1860, until: 1976, name: 'Volunteer Fire Brigade', unit: (p) => `${p.town} Volunteer Fire Brigade`, parent: { name: 'the {town} Fire Board', level: 'municipal', funds: 0.8, grant: null } },
      { from: 1976, until: 2017, name: 'New Zealand Fire Service', unit: (p) => `${p.town} Volunteer Fire Brigade`, parent: { name: 'the New Zealand Fire Service', level: 'national', funds: 1, grant: null }, note: 'The New Zealand Fire Service took over the local fire boards in 1976.' },
      { from: 2017, name: 'FENZ', unit: (p) => `${p.town} Volunteer Fire Brigade`, parent: { name: 'Fire and Emergency New Zealand', level: 'national', funds: 1, grant: null }, note: 'Urban and rural fire services were joined as Fire and Emergency New Zealand on 1 July 2017.' },
    ],
    auxiliary: [
      { from: 1898, until: 1934, name: 'Sumner Lifeboat Institution', only: ['christchurch'], unit: () => 'Sumner Lifeboat Institution', parent: null },
      { from: 1934, until: 1976, name: 'Volunteer Coastguard', only: NZ_COAST, unit: (p) => `${p.town} Volunteer Coastguard`, parent: null },
      { from: 1976, name: 'Coastguard New Zealand', only: NZ_COAST, unit: (p) => `Coastguard ${p.town}`, note: 'The volunteer coastguard units federated in 1976.' },
    ],
    sar: [
      { from: 1935, until: 1994, name: 'Federated Mountain Clubs search and rescue', unit: (p) => `${p.town} Search and Rescue (Federated Mountain Clubs)`, parent: null },
      { from: 1994, name: 'LandSAR', unit: (p) => `LandSAR ${p.town}` },
    ],
    ambulance: [
      { from: 1885, until: 2021, name: 'St John', unit: (p) => `St John Ambulance — ${p.town} Area` },
      { from: 2021, name: 'Hato Hone St John', unit: (p) => `Hato Hone St John — ${p.town}`, note: 'St John took the name Hato Hone St John in 2021.' },
    ],
    cert: [
      { from: 1959, until: 2002, name: 'Civil Defence', unit: (p) => `${p.town} Civil Defence` },
      { from: 2002, name: 'CDEM', unit: (p) => `${p.town} Civil Defence Emergency Management`, note: 'The CDEM Act 2002 replaced the civil defence organisations.' },
    ],
    redcross: [{ from: 1915, name: 'New Zealand Red Cross', unit: (p) => `New Zealand Red Cross — ${p.town} Branch` }],
  },
  JP: {
    fire: [
      // Edo's town fire brigades (machi-bikeshi, 1720), and the villages' own.
      { from: 1800, until: 1872, name: 'Machi-bikeshi', only: ['tokyo'], ranks: ['Ninsoku (人足, apprentice)', 'Hira (平人)', 'Tobi (鳶)', 'Hashigo-mochi (梯子持ち)', 'Matoi-mochi (纏持ち)', 'Kashira (頭)', 'Tōdori (頭取)'], unit: (p) => `Edo machi-bikeshi — ${pick(IROHA, p.n)}-gumi`, parent: { name: 'the machi-bugyō (town magistrate)', level: 'municipal', funds: 0.5, grant: null } },
      { from: 1800, until: 1872, name: 'Mura-bikeshi', except: NEW_JP, unit: (p) => `${p.town} village fire brigade (mura-bikeshi)`, parent: null },
      // Approximation: Tokyo's shōbōgumi from 1872, everywhere under the Shōbōgumi Regulations of 1894.
      { from: 1872, until: 1939, name: 'Shōbōgumi', ranks: ['Shōbōshu trainee', 'Shōbōshu (消防手)', 'Senior Shōbōshu', 'Pump Operator (機関員)', 'Kogashira (小頭)', 'Fuku-kumigashira (副組頭)', 'Kumigashira (組頭)'], unit: (p) => `${p.town} Shōbōgumi (消防組) — ${p.n}-bu`, parent: { name: 'the prefectural police', level: 'state', funds: 0.7, grant: null }, note: 'The Meiji government made town fire brigades shōbōgumi under police supervision.' },
      { from: 1939, until: 1948, name: 'Keibōdan', ranks: ['Dan-in trainee', 'Dan-in (団員)', 'Hanchō (班長)', 'Buchō (部長)', 'Fuku-bundanchō (副分団長)', 'Bundanchō (分団長)', 'Danchō (団長)'], unit: (p) => `${p.town} Keibōdan (警防団) — Dai-${p.n} Bundan`, parent: { name: 'the prefectural police', level: 'state', funds: 1, grant: null }, note: 'In 1939 the shōbōgumi were merged with the air-defence groups into keibōdan under the police.' },
      { from: 1948, name: 'Shōbōdan', ranks: ['Dan-in (団員)', 'Hanchō (班長)', 'Buchō (部長)', 'Fuku-bundanchō (副分団長)', 'Bundanchō (分団長)', 'Fuku-danchō (副団長)', 'Danchō (団長)'], unit: (p) => (p.cityId === 'tokyo' ? `${pick(TOKYO_DAN, p.n)} Shōbōdan (消防団)` : `${p.town} Shōbōdan (消防団) — Dai-${p.n} Bundan (第${p.n}分団)`), note: 'The Fire Defence Organisation Law of 1947 turned the keibōdan into municipal shōbōdan in 1948.' },
    ],
    // Approximation: neighbourhood disaster groups from the Disaster Countermeasures Basic Act of 1961; most formed after 1995.
    cert: [{ from: 1961, name: 'Jishu bōsai soshiki', unit: (p) => `${p.town} Jishu Bōsai Soshiki (自主防災組織) — chōnaikai ${p.n}`, parent: null }],
    redcross: [
      { from: 1877, until: 1887, name: 'Hakuaisha', unit: (p) => `Hakuaisha (博愛社) — ${p.town}` },
      { from: 1887, name: 'Japanese Red Cross Society', unit: (p) => `Japanese Red Cross Society — ${p.town} Chapter`, note: 'The Hakuaisha became the Japanese Red Cross Society in 1887.' },
    ],
  },
  KR: {
    fire: [
      { from: 1915, until: 1939, name: 'Sobangjo', unit: (p) => `${p.town} Sobangjo (소방조)`, parent: { name: 'the colonial police (Government-General of Korea)', level: 'national', funds: 0.7, grant: null } },
      { from: 1939, until: 1945, name: 'Gyeongbangdan', unit: (p) => `${p.town} Gyeongbangdan (경방단)`, parent: { name: 'the colonial police (Government-General of Korea)', level: 'national', funds: 1, grant: null }, note: 'In 1939 the fire groups were merged into air-defence corps under the police.', endNote: 'The colonial gyeongbangdan were dissolved at liberation' },
      // Approximation: volunteer fire corps from liberation, on a legal footing with the Fire Services Act of 1958; women's corps from the 1970s.
      { from: 1946, name: 'Uiyong Sobangdae', ranks: ['Probationary Daewon', 'Daewon (대원)', 'Senior Daewon', 'Driver', 'Banjang (반장)', 'Budaejang (부대장)', 'Daejang (대장)'], unit: (p) => `${p.town} ${p.female && p.y >= 1976 ? "Women's (Yeoseong)" : 'Namseong'} Uiyong Sobangdae (의용소방대)` },
    ],
    // Approximation: neighbourhood crime-watch groups from about 1980.
    police: [{ from: 1980, name: 'Jayul Bangbeomdae', unit: (p) => `${p.town} Jayul Bangbeomdae (자율방범대)` }],
    cert: [{ from: 1975, name: 'Minbangwidae', unit: (p) => `${p.town} Minbangwidae (민방위대)`, note: 'The Civil Defence Corps was set up in 1975.' }],
    redcross: [
      { from: 1905, until: 1909, name: 'Daehan Jeoksipjasa', unit: (p) => `Daehan Jeoksipjasa (Korean Red Cross) — ${p.town}`, endNote: 'Japan absorbed the Korean Red Cross in 1909' },
      { from: 1949, name: 'Korean Red Cross', unit: (p) => `Korean Red Cross — ${p.town} Chapter` },
    ],
  },
};
