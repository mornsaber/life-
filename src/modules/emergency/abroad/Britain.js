/**
 * Britain and Ireland's volunteer and on-call services, era by era (see abroad/index.js).
 *
 * Britain: town volunteer fire brigades until the Fire Brigades Act 1938; the Auxiliary Fire
 * Service from 1938; the National Fire Service 1941–48; then retained (on-call, paid by the
 * call and drill) firefighters of the county brigades. The Special Constabulary from the
 * Special Constables Act 1831; mountain rescue teams from the late 1940s, lowland teams from
 * the 1990s; St John Ambulance (the Brigade from 1887), St Andrew's in Scotland (1882); the
 * RNLI (1824; 'Royal National Lifeboat Institution' from 1854); Air Raid Precautions wardens
 * 1937–45 and the Civil Defence Corps 1949–68; the British Red Cross (1870).
 */
const RETAINED_1948 = ['Recruit Fireman (Retained)', 'Fireman (Retained)', 'Qualified Fireman', 'Fireman (Driver)', 'Leading Fireman', 'Sub-Officer', 'Station Officer'];
const RETAINED_1976 = ['Recruit Firefighter (Retained)', 'Firefighter (Retained)', 'Qualified Firefighter', 'Firefighter (Driver)', 'Leading Firefighter', 'Sub-Officer', 'Station Officer'];
const ON_CALL_2004 = ['Trainee Firefighter (On-Call)', 'Firefighter (On-Call)', 'Competent Firefighter', 'Firefighter (Driver)', 'Crew Manager', 'Watch Manager', 'Station Manager'];

/**
 * The fire authority over a town's retained station, by era: [until, name]. Approximation: the
 * many county-borough brigades of 1948–74 are folded into their counties.
 */
const GB_FIRE = {
  manchester: [[1974, 'Lancashire County Fire Brigade'], [2004, 'Greater Manchester County Fire Service'], [9999, 'Greater Manchester Fire and Rescue Service']],
  birmingham: [[1974, 'Warwickshire Fire Brigade'], [2004, 'West Midlands Fire Service'], [9999, 'West Midlands Fire Service']],
  cornwall: [[2004, 'Cornwall County Fire Brigade'], [9999, 'Cornwall Fire and Rescue Service']],
  kendal: [[1974, 'Westmorland County Fire Brigade'], [2004, 'Cumbria Fire Service'], [9999, 'Cumbria Fire and Rescue Service']],
  lincoln: [[2004, 'Lincolnshire Fire Brigade'], [9999, 'Lincolnshire Fire and Rescue']],
  oxford: [[2004, 'Oxfordshire Fire Service'], [9999, 'Oxfordshire Fire and Rescue Service']],
  cambridge: [[2004, 'Cambridgeshire Fire Service'], [9999, 'Cambridgeshire Fire and Rescue Service']],
  hexham: [[2004, 'Northumberland Fire Brigade'], [9999, 'Northumberland Fire and Rescue Service']],
  barnstaple: [[2007, 'Devon Fire Brigade'], [9999, 'Devon & Somerset Fire and Rescue Service']],
  thetford: [[2004, 'Norfolk Fire Service'], [9999, 'Norfolk Fire and Rescue Service']],
  skipton: [[1974, 'West Riding Fire Brigade'], [2004, 'North Yorkshire Fire Brigade'], [9999, 'North Yorkshire Fire and Rescue Service']],
  edinburgh: [[1975, 'South Eastern Fire Brigade'], [2013, 'Lothian and Borders Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  glasgow: [[1975, 'Western Fire Brigade'], [2013, 'Strathclyde Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  oban: [[1975, 'Western Fire Brigade'], [2013, 'Strathclyde Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  inverness: [[1975, 'Northern Fire Brigade'], [2013, 'Highlands and Islands Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  fortwilliam: [[1975, 'Northern Fire Brigade'], [2013, 'Highlands and Islands Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  stornoway: [[1975, 'Northern Fire Brigade'], [2013, 'Highlands and Islands Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  dumfries: [[1975, 'South Western Fire Brigade'], [2013, 'Dumfries and Galloway Fire Brigade'], [9999, 'Scottish Fire and Rescue Service']],
  cardiff: [[1996, 'South Glamorgan Fire Service'], [9999, 'South Wales Fire and Rescue Service']],
  aberystwyth: [[1974, 'Mid Wales Fire Brigade'], [1996, 'Dyfed Fire Brigade'], [9999, 'Mid and West Wales Fire and Rescue Service']],
  brecon: [[1974, 'Mid Wales Fire Brigade'], [1996, 'Powys Fire Service'], [9999, 'Mid and West Wales Fire and Rescue Service']],
  llandudno: [[1974, 'Caernarvonshire Fire Brigade'], [1996, 'Gwynedd Fire Service'], [9999, 'North Wales Fire and Rescue Service']],
  belfast: [[2006, 'Northern Ireland Fire Brigade'], [9999, 'Northern Ireland Fire & Rescue Service']],
  enniskillen: [[2006, 'Northern Ireland Fire Brigade'], [9999, 'Northern Ireland Fire & Rescue Service']],
  omagh: [[2006, 'Northern Ireland Fire Brigade'], [9999, 'Northern Ireland Fire & Rescue Service']],
};
const fireAuthority = (p, y) => (GB_FIRE[p.cityId] ?? [[9999, `${p.area ?? p.town} Fire and Rescue Service`]]).find(([until]) => y < until)[1];
const retained = (from, until, ranks) => ({
  from, until, name: 'Retained Fire Service', ranks, except: ['london'],
  unit: (p) => `${p.town} Fire Station (${p.y < 2004 ? 'retained' : 'on-call'}) — ${fireAuthority(p, p.y)}`,
  parent: { name: (p) => `the ${fireAuthority(p, p.y)}`, level: 'municipal', funds: 1, grant: null, paid: 'oncall' },
  endNote: 'London has no retained stations',
});

/** RNLI lifeboat stations near the game's towns, with the year each opened. Approximation: years of the present station. */
const RNLI_STATIONS = {
  cornwall: ['Falmouth', 1867], cardiff: ['Penarth', 1861], belfast: ['Bangor', 1965], barnstaple: ['Appledore', 1825], stornoway: ['Stornoway', 1887],
  oban: ['Oban', 1972], llandudno: ['Llandudno', 1861], aberystwyth: ['Aberystwyth', 1861], edinburgh: ['Queensferry', 1967], glasgow: ['Helensburgh', 1965],
  inverness: ['Kessock', 1994], london: ['Tower', 2002], skibbereen: ['Baltimore', 1919], dublin: ['Howth', 1862], cork: ['Crosshaven', 1970],
  waterford: ['Dunmore East', 1884], clifden: ['Clifden', 1988], tralee: ['Fenit', 1879], galway: ['Galway', 1995], westportie: ['Achill Island', 1996],
  ballina: ['Ballyglass', 1989], donegaltown: ['Bundoran', 1994], letterkenny: ['Lough Swilly', 1988],
};
const lifeboats = (ids) => Object.entries(RNLI_STATIONS).filter(([id]) => ids.includes(id));
const rnli = (ids) => lifeboats(ids).flatMap(([id, [station, opened]]) => [
  // (Stations opened after 1854 were RNLI from the start.)
  { from: Math.max(1824, opened), until: 1854, name: 'Royal National Institution for the Preservation of Life from Shipwreck', only: [id], unit: () => `${station} Lifeboat Station (RNIPLS)` },
  { from: Math.max(1854, opened), name: 'RNLI', only: [id], unit: () => `${station} Lifeboat Station (RNLI)`, note: 'The Institution took the name Royal National Lifeboat Institution in 1854.' },
].filter((d) => d.until == null || d.from < d.until));

/** Mountain rescue teams near the game's towns (real teams; the nearest one where the town has none). */
const MRT = {
  kendal: 'Kendal Mountain Search and Rescue Team', skipton: 'Upper Wharfedale Fell Rescue Association', fortwilliam: 'Lochaber Mountain Rescue Team',
  brecon: 'Brecon Mountain Rescue Team', llandudno: 'Ogwen Valley Mountain Rescue Organisation', aberystwyth: 'Aberdyfi Search and Rescue Team',
  hexham: 'North of Tyne Mountain Rescue Team', barnstaple: 'Exmoor Search and Rescue Team', inverness: 'Cairngorm Mountain Rescue Team',
  oban: 'Glencoe Mountain Rescue Team', dumfries: 'Moffat Mountain Rescue Team', glasgow: 'Arrochar Mountain Rescue Team', edinburgh: 'Tweed Valley Mountain Rescue Team',
  manchester: 'Edale Mountain Rescue Team', cardiff: 'Central Beacons Mountain Rescue Team', belfast: 'Mourne Mountain Rescue Team', enniskillen: 'North West Mountain Rescue Team', omagh: 'North West Mountain Rescue Team',
};
/** Lowland rescue teams (searches for missing people in towns and countryside). */
const LOWLAND = {
  lincoln: 'Lincolnshire Search and Rescue', oxford: 'Oxfordshire Lowland Search and Rescue', cambridge: 'Cambridgeshire Search and Rescue',
  thetford: 'Norfolk Lowland Search and Rescue', birmingham: 'West Midlands Search and Rescue', cornwall: 'Cornwall Search and Rescue Team',
};

/** The territorial police force a special constable serves in: [until, name]. Approximation: amalgamations of 1968–74 by their last form. */
const GB_POLICE = {
  london: [[9999, 'Metropolitan Police']],
  manchester: [[1974, 'Manchester City Police'], [9999, 'Greater Manchester Police']],
  birmingham: [[1974, 'Birmingham City Police'], [9999, 'West Midlands Police']],
  cornwall: [[1967, 'Cornwall County Constabulary'], [9999, 'Devon and Cornwall Police']],
  barnstaple: [[1967, 'Devon Constabulary'], [9999, 'Devon and Cornwall Police']],
  kendal: [[1967, 'Westmorland Constabulary'], [9999, 'Cumbria Constabulary']],
  lincoln: [[1967, 'Lincoln City Police'], [9999, 'Lincolnshire Police']],
  oxford: [[1968, 'Oxford City Police'], [9999, 'Thames Valley Police']],
  cambridge: [[1965, 'Cambridge Borough Police'], [9999, 'Cambridgeshire Constabulary']],
  hexham: [[1969, 'Northumberland County Constabulary'], [9999, 'Northumbria Police']],
  thetford: [[9999, 'Norfolk Constabulary']],
  skipton: [[1968, 'West Riding Constabulary'], [9999, 'North Yorkshire Police']],
  edinburgh: [[1975, 'Edinburgh City Police'], [2013, 'Lothian and Borders Police'], [9999, 'Police Scotland']],
  glasgow: [[1975, 'City of Glasgow Police'], [2013, 'Strathclyde Police'], [9999, 'Police Scotland']],
  oban: [[1975, 'Argyll County Police'], [2013, 'Strathclyde Police'], [9999, 'Police Scotland']],
  inverness: [[1975, 'Inverness-shire Constabulary'], [2013, 'Northern Constabulary'], [9999, 'Police Scotland']],
  fortwilliam: [[1975, 'Inverness-shire Constabulary'], [2013, 'Northern Constabulary'], [9999, 'Police Scotland']],
  stornoway: [[1975, 'Ross and Sutherland Constabulary'], [2013, 'Northern Constabulary'], [9999, 'Police Scotland']],
  dumfries: [[1975, 'Dumfries and Galloway Constabulary'], [9999, 'Police Scotland']],
  cardiff: [[1969, 'Cardiff City Police'], [9999, 'South Wales Police']],
  aberystwyth: [[1968, 'Cardiganshire Constabulary'], [9999, 'Dyfed-Powys Police']],
  brecon: [[1968, 'Mid-Wales Constabulary'], [9999, 'Dyfed-Powys Police']],
  llandudno: [[1967, 'Caernarvonshire Constabulary'], [9999, 'North Wales Police']],
};
const force = (p, y) => (GB_POLICE[p.cityId] ?? [[9999, `${p.area ?? p.town} Constabulary`]]).find(([until]) => y < until)[1];
const specials = (from, until, ranks) => ({
  from, until, name: 'Special Constabulary', ranks, states: ['GB-ENG', 'GB-SCT', 'GB-WLS'],
  unit: (p) => `${force(p, p.y)} Special Constabulary — ${p.town}`,
  parent: { name: (p) => `the ${force(p, p.y)}`, level: 'municipal', funds: 1, grant: null },
});
// Approximation: forces moved from the old Commandant ladder to the Special Chief Officer one between the 1990s and 2010s.
const SPECIALS_OLD = ['Probationer Special Constable', 'Special Constable', 'Leading Special Constable', 'Section Officer', 'Sub-Divisional Officer', 'Divisional Officer', 'Commandant'];
const SPECIALS_NEW = ['Trainee Special Constable', 'Special Constable', 'Special Constable (Independent Patrol)', 'Special Sergeant', 'Special Inspector', 'Special Chief Inspector', 'Special Chief Officer'];

/** Irish towns' counties. */
const IE_COUNTY = { cork: 'Cork', galway: 'Galway', limerick: 'Limerick', waterford: 'Waterford', letterkenny: 'Donegal', clifden: 'Galway', tralee: 'Kerry', athlone: 'Westmeath', donegaltown: 'Donegal', cavan: 'Cavan', westportie: 'Mayo', ballina: 'Mayo', dingle: 'Kerry', skibbereen: 'Cork', tullamore: 'Offaly', dublin: 'Dublin' };

export const BRITAIN = {
  GB: {
    fire: [
      // Approximation: town brigades were a mix of volunteers and paid retained men before 1938.
      { from: 1800, until: 1938, name: 'Volunteer Fire Brigade', except: ['london'], ranks: ['Probationer', 'Fireman', 'Senior Fireman', 'Engineer', 'Foreman', 'Lieutenant', 'Captain'], unit: (p) => `${p.town} Volunteer Fire Brigade`, parent: null },
      { from: 1938, until: 1941, name: 'Auxiliary Fire Service', ranks: ['Recruit Auxiliary Fireman', 'Auxiliary Fireman', 'Senior Auxiliary Fireman', 'Pump Driver', 'Leading Fireman', 'Sub-Officer', 'Station Officer'],
        unit: (p) => `${p.town} Auxiliary Fire Service — Sub-Station ${p.n}`, parent: { name: 'the {town} fire brigade (Auxiliary Fire Service)', level: 'municipal', funds: 1, grant: null },
        note: 'The Fire Brigades Act 1938 gave every council a brigade, and the Auxiliary Fire Service was raised for the war.' },
      { from: 1941, until: 1948, name: 'National Fire Service', ranks: ['Recruit Fireman (part-time)', 'Fireman (part-time)', 'Senior Fireman', 'Leading Fireman', 'Section Leader', 'Company Officer', 'Column Officer'],
        unit: (p) => `National Fire Service — ${p.town} (Fire Force ${p.n + 20})`, parent: { name: 'the National Fire Service', level: 'national', funds: 1, grant: null },
        note: 'In August 1941 the 1,400 local brigades and the AFS were merged into one National Fire Service.' },
      { ...retained(1948, 1976, RETAINED_1948), note: 'The Fire Services Act 1947 handed firefighting back to the counties in April 1948.' },
      retained(1976, 2004, RETAINED_1976),
      { ...retained(2004, null, ON_CALL_2004), note: 'The new rank structure of 2004–05 replaced Leading Firefighter and Sub-Officer with Crew and Watch Managers.' },
    ],
    police: [
      specials(1831, 2000, SPECIALS_OLD),
      specials(2000, null, SPECIALS_NEW),
      // Northern Ireland had no Special Constabulary after 1970: the part-time police reserve.
      { from: 1921, until: 1970, name: 'Ulster Special Constabulary', states: ['GB-NIR'], unit: (p) => `Ulster Special Constabulary ('B' Specials) — ${p.town} platoon`, parent: { name: 'the Royal Ulster Constabulary', level: 'national', funds: 1, grant: null } },
      { from: 1970, until: 2001, name: 'RUC Reserve', states: ['GB-NIR'], unit: (p) => `RUC Reserve (part-time) — ${p.town}`, parent: { name: 'the Royal Ulster Constabulary', level: 'national', funds: 1, grant: null }, note: 'The Ulster Special Constabulary was disbanded in 1970; its part-time role passed to the RUC Reserve and the UDR.' },
      // Approximation: the PSNI's part-time reserve was wound down through the 2010s.
      { from: 2001, until: 2020, name: 'PSNI Reserve', states: ['GB-NIR'], unit: (p) => `PSNI Part-Time Reserve — ${p.town}`, parent: { name: 'the Police Service of Northern Ireland', level: 'national', funds: 1, grant: null }, note: 'The RUC became the Police Service of Northern Ireland in November 2001.', endNote: 'The PSNI part-time reserve was stood down' },
    ],
    sar: [
      // Approximation: the first teams formed 1946–53 (Keswick 1947, Coniston 1947); from 1947 everywhere.
      { from: 1947, name: 'Mountain Rescue', only: Object.keys(MRT), local: MRT, unit: (p) => p.local, parent: { name: (p) => (p.stateId === 'GB-SCT' ? 'Scottish Mountain Rescue' : p.stateId === 'GB-NIR' ? 'Mountain Rescue Ireland' : 'Mountain Rescue England and Wales'), level: 'national', funds: 0.2, grant: 'a mountain rescue equipment grant' } },
      // Approximation: lowland teams formed from the mid-1990s (ALSAR 2002).
      { from: 1995, name: 'Lowland Rescue', only: Object.keys(LOWLAND), local: LOWLAND, unit: (p) => p.local, parent: { name: 'Lowland Rescue (ALSAR)', level: 'national', funds: 0.2, grant: 'a Lowland Rescue equipment grant' } },
    ],
    ambulance: {
      // Approximation: the Brigade and the Association became one St John Ambulance in the 1970s.
      'GB-SCT': [{ from: 1882, name: "St Andrew's Ambulance Association", unit: (p) => `St Andrew's Ambulance Association — ${p.town} Corps`, parent: { name: "St Andrew's First Aid", level: 'national', funds: 0.5, grant: 'a charitable trust grant' } }],
      '*': [
        { from: 1887, until: 1974, name: 'St John Ambulance Brigade', ranks: ['Probationer', 'Ambulance Member', 'Corporal', 'Sergeant', 'Ambulance Officer', 'Divisional Superintendent', 'County Commissioner'], unit: (p) => `St John Ambulance Brigade — ${p.town} Division` },
        { from: 1974, name: 'St John Ambulance', unit: (p) => `St John Ambulance — ${p.town} Unit` },
      ],
    },
    auxiliary: rnli(Object.keys(RNLI_STATIONS).filter((id) => !['skibbereen', 'dublin', 'cork', 'waterford', 'clifden', 'tralee', 'galway', 'westportie', 'ballina', 'donegaltown', 'letterkenny'].includes(id))),
    cert: [
      { from: 1937, until: 1946, name: 'Air Raid Precautions', ranks: ['Air Raid Warden', 'Senior Warden', 'Post Warden', 'Head Warden'], unit: (p) => `ARP Warden Post ${p.n} — ${p.town}`, parent: { name: 'the {town} Air Raid Precautions committee', level: 'municipal', funds: 1, grant: null }, endNote: 'The Civil Defence Service was stood down in 1945' },
      { from: 1949, until: 1968, name: 'Civil Defence Corps', ranks: ['Corps Member', 'Section Leader', 'Section Officer', 'Divisional Officer'], unit: (p) => `Civil Defence Corps — ${p.town} Division`, parent: { name: 'the Home Office (Civil Defence Corps)', level: 'national', funds: 1, grant: null }, endNote: 'The Civil Defence Corps was stood down in March 1968' },
      // Approximation: community emergency volunteer schemes spread after the Civil Contingencies Act 2004.
      { from: 2005, name: 'Community Resilience Team', unit: (p) => `${p.town} Community Resilience Team` },
    ],
    redcross: [
      { from: 1870, until: 1905, name: 'British National Society for Aid to the Sick and Wounded in War', unit: (p) => `National Society for Aid to the Sick and Wounded — ${p.town} Branch` },
      { from: 1905, name: 'British Red Cross', unit: (p) => `British Red Cross — ${p.town} Detachment`, note: 'The National Society became the British Red Cross Society in 1905.' },
    ],
  },
  IE: {
    // Approximation: before 1922 Ireland's services were the UK's; from the Fire Brigades Act 1940 every council kept a retained service.
    fire: [
      { from: 1800, until: 1940, name: 'Town fire brigade', ranks: ['Probationer', 'Fireman', 'Senior Fireman', 'Engineer', 'Foreman', 'Second Officer', 'Captain'], unit: (p) => `${p.town} Fire Brigade`, except: ['dublin'] },
      { from: 1940, name: 'Retained fire service', except: ['dublin'], unit: (p) => `${p.town} Fire Station (retained) — ${IE_COUNTY[p.cityId] ?? p.town} County Fire Service` },
    ],
    police: [{ from: 2006, name: 'Garda Reserve', unit: (p) => `Garda Reserve — ${p.town} Garda Station`, note: 'The Garda Reserve was set up under the Garda Síochána Act 2005.' }],
    ambulance: [
      { from: 1903, until: 1938, name: 'St John Ambulance Brigade (Ireland)', unit: (p) => `St John Ambulance — ${p.town} Division` },
      { from: 1938, name: 'Order of Malta Ambulance Corps', unit: (p) => `Order of Malta Ambulance Corps — ${p.town} Unit` },
    ],
    auxiliary: [
      ...rnli(['skibbereen', 'dublin', 'cork', 'waterford', 'clifden', 'tralee', 'galway', 'westportie', 'ballina', 'donegaltown', 'letterkenny']),
      // The Irish Coast Guard's volunteer coast and cliff rescue units (the Irish Marine Emergency Service from 1991, renamed in 2000).
      { from: 2000, name: 'Irish Coast Guard', only: ['dingle', 'galway', 'tralee', 'cork', 'westportie'], unit: (p) => `Irish Coast Guard — ${p.town} Unit`, parent: { name: 'the Irish Coast Guard', level: 'national', funds: 1, grant: null } },
    ],
    cert: [{ from: 1951, name: 'Civil Defence', ranks: ['Civil Defence Volunteer', 'Section Leader', 'Assistant Civil Defence Officer', 'Civil Defence Officer'], unit: (p) => `Civil Defence — ${IE_COUNTY[p.cityId] ?? p.town} County Unit` }],
    redcross: [{ from: 1939, name: 'Irish Red Cross', unit: (p) => `Irish Red Cross — ${p.town} Branch` }],
    sar: [{ from: 1965, name: 'Mountain Rescue Ireland', only: ['galway', 'clifden', 'tralee', 'dingle', 'letterkenny', 'donegaltown', 'westportie', 'cork', 'dublin'], local: { galway: 'Galway Mountain Rescue Team', clifden: 'Galway Mountain Rescue Team', tralee: 'Kerry Mountain Rescue Team', dingle: 'Kerry Mountain Rescue Team', letterkenny: 'Donegal Mountain Rescue Team', donegaltown: 'Donegal Mountain Rescue Team', westportie: 'Mayo Mountain Rescue Team', cork: 'South Eastern Mountain Rescue Association', dublin: 'Dublin Wicklow Mountain Rescue Team' }, unit: (p) => p.local }],
  },
};
