/**
 * Canada, Israel, India and South America's volunteer services, era by era (see abroad/index.js).
 * Canada keeps the American rank titles (its volunteer fire departments use the same).
 */
const pick = (list, n) => list[(n - 1) % list.length];

const CA_COAST = ['halifax', 'yarmouth', 'gaspe', 'rimouski', 'ca_stjohns', 'vancouver', 'thunderbay', 'kenora', 'toronto', 'antigonish'];
const CA_RCMP = ['CA-BC', 'CA-AB', 'CA-SK', 'CA-NS', 'CA-NL', 'CA-MB', 'CA-NB', 'CA-PE', 'CA-YT', 'CA-NT', 'CA-NU'];
const caFire = (p) => {
  if (p.cityId === 'ottawa') return `Ottawa Fire Services — Station ${p.n + 60} (volunteer)`;
  if (p.cityId === 'halifax') return p.y >= 1996 ? `Halifax Regional Fire & Emergency — Station ${p.n + 40} (volunteer)` : `${pick(['Cole Harbour', 'Herring Cove', 'Hubbards', 'Musquodoboit Harbour', 'Fall River', 'Sambro'], p.n)} Volunteer Fire Department`;
  if (p.stateId === 'CA-QC') return p.y >= 2000 ? `Service de sécurité incendie de ${p.town} (pompiers à temps partiel)` : `Brigade des pompiers volontaires de ${p.town}`;
  return `${p.town} Volunteer Fire Department`;
};

// Valparaíso's and Santiago's companies kept the names of the communities that founded them.
const VALPO = { 1: 'Primera Compañía "Bomba Americana"', 2: 'Segunda Compañía "Germania"', 4: 'Cuarta Compañía "Pompe France"' };
const STGO = { 4: 'Cuarta Compañía "Pompe France"' };

export const WORLD = {
  CA: {
    fire: [{ from: 1800, name: 'Volunteer fire department', except: ['toronto', 'montreal', 'vancouver', 'calgary'], unit: caFire, parent: null, endNote: 'The big cities have only career fire departments' }],
    auxiliary: [
      { from: 1978, until: 1997, name: 'Canadian Marine Rescue Auxiliary', only: CA_COAST, unit: (p) => `Canadian Marine Rescue Auxiliary — ${p.town} Unit` },
      { from: 1997, name: 'Canadian Coast Guard Auxiliary', only: CA_COAST, except: [], states: ['CA-NS', 'CA-NL', 'CA-QC', 'CA-ON', 'CA-NB', 'CA-PE', 'CA-MB'], unit: (p) => `Canadian Coast Guard Auxiliary — ${p.town} Unit`, note: 'The Marine Rescue Auxiliary took the name Canadian Coast Guard Auxiliary.' },
      { from: 1997, until: 2012, name: 'Canadian Coast Guard Auxiliary', only: CA_COAST, states: ['CA-BC'], unit: (p) => `Canadian Coast Guard Auxiliary (Pacific) — ${p.town} Unit` },
      { from: 2012, name: 'RCM-SAR', only: CA_COAST, states: ['CA-BC'], unit: (p) => `Royal Canadian Marine Search and Rescue — Station ${p.n} (${p.town})`, note: 'In 2012 the Pacific auxiliary became Royal Canadian Marine Search and Rescue.' },
    ],
    // The Civil Air Search and Rescue Association, 1986.
    cap: [{ from: 1986, name: 'CASARA', unit: (p) => `CASARA — ${p.town} spotter team` }],
    ambulance: [
      { from: 1883, until: 1970, name: 'St John Ambulance Brigade', unit: (p) => `St. John Ambulance Brigade — ${p.town} Division` },
      { from: 1970, name: 'St. John Ambulance', unit: (p) => `St. John Ambulance — ${p.town} Branch` },
    ],
    // Approximation: ground search and rescue teams formed from about 1970 (BC's PEP teams, Ontario's OPP-trained teams).
    sar: [{ from: 1970, name: 'Ground search and rescue', unit: (p) => (p.stateId === 'CA-QC' ? `Sauvetage et recherche ${p.town}` : `${p.town} Search and Rescue`), parent: null }],
    police: [
      { from: 1957, name: 'City police auxiliary', only: ['toronto', 'ottawa', 'vancouver'], unit: (p) => (p.cityId === 'vancouver' ? 'Vancouver Police Department — Reserve Constable Program' : `${p.town} Police Auxiliary`) },
      { from: 1960, name: 'OPP Auxiliary', states: ['CA-ON'], except: ['toronto', 'ottawa'], unit: (p) => `Ontario Provincial Police Auxiliary — ${p.town} Detachment` },
      { from: 1963, name: 'RCMP Auxiliary Constable Program', states: CA_RCMP, except: ['vancouver'], unit: (p) => `RCMP Auxiliary Constable Program — ${p.town} Detachment` },
    ],
    skiPatrol: [{ from: 1941, name: 'Canadian Ski Patrol', unit: (p) => `Canadian Ski Patrol — ${p.town} Zone` }],
    redcross: [{ from: 1896, name: 'Canadian Red Cross', unit: (p) => `Canadian Red Cross — ${p.town} Branch` }],
  },
  IL: {
    // Magen David Adom, Tel Aviv 1930; United Hatzalah 2006.
    ambulance: [
      { from: 1930, name: 'Magen David Adom', unit: (p) => `Magen David Adom — ${p.town} station` },
      { from: 2006, name: 'United Hatzalah', unit: (p) => `United Hatzalah — ${p.town} chapter`, parent: null },
    ],
    // The Civil Guard, set up after the Ma'alot massacre of 1974.
    police: [{ from: 1974, name: 'Mishmar Ezrachi', unit: (p) => `Mishmar Ezrachi (Civil Guard) — ${p.town} station` }],
    fire: [
      { from: 1948, until: 2012, name: 'Municipal fire service', unit: (p) => `${p.town} fire station — volunteer firefighters`, parent: { name: 'the regional fire union (igud arim)', level: 'municipal', funds: 1, grant: null } },
      { from: 2012, name: 'Israel Fire and Rescue Authority', unit: (p) => `Israel Fire and Rescue Authority — ${p.town} station volunteers`, parent: { name: 'the Israel Fire and Rescue Authority', level: 'national', funds: 1, grant: null }, note: 'After the Carmel fire the fire services were made a national authority in 2012.' },
    ],
    cert: [
      { from: 1951, until: 1992, name: 'HAGA', unit: (p) => `HAGA (Civil Defence) — ${p.town}` },
      { from: 1992, name: 'Home Front Command', unit: (p) => `Home Front Command community emergency team — ${p.town}`, note: 'The Home Front Command took over civil defence in 1992.' },
    ],
  },
  IN: {
    police: [
      // Bombay's Home Guards, December 1946; nationwide after the 1962 war with China.
      { from: 1946, until: 1962, name: 'Bombay Home Guards', only: ['mumbai'], ranks: ['Home Guard (recruit)', 'Home Guard', 'Lance Naik', 'Section Leader', 'Platoon Sergeant', 'Platoon Commander', 'Company Commander'], unit: () => 'Bombay Home Guards' },
      { from: 1962, name: 'Home Guards', ranks: ['Home Guard (recruit)', 'Home Guard', 'Lance Naik', 'Section Leader', 'Platoon Sergeant', 'Platoon Commander', 'Company Commander'], unit: (p) => `Home Guards — ${p.cityId === 'mumbai' && p.y < 1995 ? 'Bombay' : p.town} Unit`, note: 'After the 1962 war every state raised Home Guards.' },
    ],
    cert: [
      { from: 1962, until: 1968, name: 'Emergency Relief Organisation', unit: (p) => `Emergency Relief Organisation — ${p.town}` },
      { from: 1968, name: 'Civil Defence', unit: (p) => `Civil Defence — ${p.town} (Civil Defence Town)`, note: 'The Civil Defence Act 1968 replaced the Emergency Relief Organisation.' },
    ],
    // Approximation: the St John Ambulance Brigade's divisions in India from about 1904.
    ambulance: [{ from: 1904, name: 'St John Ambulance', unit: (p) => `St John Ambulance Brigade — ${p.town} Division` }],
    // NDMA's community volunteer scheme, 2016 (the NDRF itself is a paid force).
    sar: [{ from: 2016, name: 'Aapda Mitra', unit: (p) => `Aapda Mitra — ${p.town} district volunteers`, parent: { name: 'the district disaster management authority', level: 'state', funds: 1, grant: null } }],
    redcross: [{ from: 1920, name: 'Indian Red Cross Society', unit: (p) => `Indian Red Cross Society — ${p.town} Branch` }],
  },
  CL: {
    // Every firefighter in Chile is a volunteer of a company; officers are elected each year.
    fire: [
      { from: 1851, name: 'Bomberos de Valparaíso', only: ['valparaiso'], ranks: ['Aspirante', 'Bombero', 'Maquinista', 'Ayudante', 'Teniente', 'Capitán', 'Director'], unit: (p) => `${VALPO[p.n] ?? `${p.ord} Compañía`} — Cuerpo de Bomberos de Valparaíso`, parent: null },
      { from: 1863, name: 'Bomberos de Santiago', only: ['santiagocl'], unit: (p) => `${STGO[p.n] ?? `${p.ord} Compañía`} de Bomberos de Santiago`, parent: null, note: 'The Cuerpo de Bomberos de Santiago was founded after the Iglesia de la Compañía fire of December 1863.' },
      // Approximation: Punta Arenas's corps from about 1890; most other towns' later.
      { from: 1890, name: 'Bomberos de Chile', except: ['valparaiso', 'santiagocl'], unit: (p) => `${p.ord} Compañía de Bomberos de ${p.town}`, parent: null },
    ],
    // The Cuerpo de Socorro Andino, Santiago 1940: volunteer mountain rescue.
    sar: [{ from: 1940, name: 'Cuerpo de Socorro Andino', only: ['santiagocl'], unit: () => 'Cuerpo de Socorro Andino — Santiago', parent: null }],
  },
  AR: {
    // The first volunteer fire brigade: La Boca, Buenos Aires, 2 June 1884.
    fire: [
      { from: 1884, name: 'Bomberos Voluntarios de La Boca', only: ['buenosaires'], unit: () => 'Asociación de Bomberos Voluntarios de La Boca', parent: null },
      // Approximation: the associations spread through the provinces from the 1890s.
      { from: 1890, name: 'Bomberos Voluntarios', except: ['buenosaires'], unit: (p) => `Asociación de Bomberos Voluntarios de ${p.town}`, parent: null },
    ],
  },
  BR: {
    // Brazil's volunteer fire associations are in the south (Joinville 1892 the first); elsewhere the military fire corps.
    // Approximation: open in Rio Grande do Sul's towns, which have some.
    fire: [{ from: 1892, name: 'Bombeiros Voluntários', states: ['BR-RS', 'BR-SC', 'BR-PR'], except: ['portoalegre'], unit: (p) => `Associação de Bombeiros Voluntários de ${p.town}`, parent: null }],
  },
};
