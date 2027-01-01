/**
 * The street: the fire engine, the ambulance, the house next door, the new road and the cousin who
 * left, as they reached ordinary lives in their day. Lines only, no choices; each once a life, at
 * most one a year.
 *
 *   Emergency   the horse-drawn steam fire engine (to 1910), the first motor engine, chimney and
 *               chip-pan fires, the emergency number when it came (999 in Britain 1937, 000 in
 *               Australia 1961, 911 in America 1968, 112 across the European Community 1991),
 *               the home smoke detector, Ash Wednesday (1983) and Black Saturday (2009).
 *   Housing     the house next door sold, a burst pipe, the landlord, and the building of the day:
 *               council houses (Britain from the 1919 Addison Act), prefabs (1944–49), the
 *               post-war subdivision, the khrushchyovka (from 1957), Japan's danchi (from 1955),
 *               Right to Buy (1980), the foreclosure signs of 2008.
 *   Travel      the Sunday excursion train, the first motor car on the street, the package
 *               holiday, the jet age (transatlantic jets from October 1958), the Interstate
 *               (1956 Act), the Shinkansen (1964), the TGV (1981), the Channel Tunnel (1994),
 *               the low-cost airlines.
 *   Leaving     the relative who emigrated, where and when people did: Italians and Poles to
 *               America before 1914, the Chinese to Gold Mountain before the 1882 Exclusion Act,
 *               Britain's £10 assisted passage to Australia, Mexico's braceros (1942–64), Turkish
 *               workers to West Germany (1961–73), Korean miners and nurses to West Germany
 *               (1963–77), Pakistanis to the mill towns, Keralites and others to the Gulf, Filipino
 *               workers abroad.
 *
 * state.streetLife = { seen: [ids] }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { housingStatus } from '../realestate/HousingEngine.js';
import { inGDR } from '../sport/SportGates.js';

const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 61463 + state.character.age * 733 + 0x57e) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const INDUSTRIAL = ['US', 'GB', 'DE', 'FR', 'CA', 'AU', 'IT', 'ES', 'RU', 'PL', 'UA', 'JP', 'AR'];
const EARLY_CARS = ['US', 'CA', 'GB', 'DE', 'FR', 'AU'];
const NORTH_EUROPE = ['GB', 'IE', 'DE', 'NL', 'BE', 'DK', 'SE', 'NO', 'FI'];
const COLD = ['US', 'CA', 'GB', 'IE', 'DE', 'FR', 'PL', 'RU', 'UA', 'JP', 'KR', 'CN', 'IT', 'ES', 'TR'];
const housed = (s) => ['owner', 'renting'].includes(housingStatus(s));
const fireService = (s) => (['US', 'CA'].includes(cc(s)) ? 'the fire department' : 'the fire brigade');
const bellOrSiren = (y) => (y < 1960 ? 'its bell ringing' : 'its siren going');

/** id: { kind, from, until, where, minAge, maxAge, when(state), icon, text(state, y) } — from ≤ year < until. */
export const STREET = {
  /* ---- Emergency services -------------------------------------------------------------- */
  steamEngine: { kind: 'emergency', from: 1860, until: 1911, where: INDUSTRIAL, minAge: 4, icon: '🐎', text: () => 'A steam fire engine came down the street behind galloping horses, the boiler smoking and the bell going. Everyone ran after it to see whose house it was.' },
  // Approximation: cities motorised their engines through the 1910s and 1920s; towns later.
  motorEngine: { kind: 'emergency', from: 1915, until: 1940, where: INDUSTRIAL, minAge: 4, icon: '🚒', text: (s) => `The town's first motor fire engine went past, bright red, the crew hanging on the sides. ${fireService(s).replace(/^the /, 'The ')} had sold the horses.` },
  chimneyFire: { kind: 'emergency', from: 1800, until: 1960, where: COLD, minAge: 5, icon: '🔥', text: () => 'A chimney fire next door: sparks out of the pot, the neighbours with buckets, and soot on every windowsill in the row.' },
  chipPan: { kind: 'emergency', from: 1955, until: 2000, where: ['GB', 'IE', 'AU'], minAge: 6, icon: '🍟', text: () => 'A chip-pan fire two doors down. The fire brigade were there in minutes: the kitchen was black, and nobody was hurt.' },
  // Approximation: motor ambulances in industrial countries' towns from about 1920, elsewhere from the 1960s.
  ambulance: { kind: 'emergency', from: 1920, until: 9999, minAge: 6, when: (s) => INDUSTRIAL.includes(cc(s)) || yearNow(s) >= 1965, icon: '🚑', text: (s, y) => `An ambulance stopped outside the house opposite, ${bellOrSiren(y)}. The old man who lived there was home from hospital a fortnight later, with a stick.` },
  stationOpenDay: { kind: 'emergency', from: 1950, until: 9999, where: INDUSTRIAL, minAge: 4, maxAge: 11, icon: '🧑‍🚒', text: () => 'The fire station\'s open day: you sat in the cab of the engine and wore a helmet that came down over your eyes.' },
  // London's 999 opened on 30 June 1937; other cities followed (approximation: posters everywhere by the late 1940s).
  gb999: { kind: 'emergency', from: 1938, until: 1975, where: ['GB'], minAge: 8, icon: '☎️', text: () => 'A notice at the post office: in an emergency, dial 999 for police, fire or ambulance.' },
  au000: { kind: 'emergency', from: 1961, until: 1990, where: ['AU'], minAge: 8, icon: '☎️', text: () => 'Triple zero came in: 000 for police, fire or ambulance, from any telephone.' },
  // The first 911 call was made in Haleyville, Alabama, in February 1968; most of America had it by the late 1980s.
  us911: { kind: 'emergency', from: 1968, until: 1990, where: ['US'], minAge: 8, icon: '☎️', text: () => 'The local paper said the county was getting 911: three numbers for police, fire or an ambulance.' },
  eu112: { kind: 'emergency', from: 1992, until: 2010, where: ['DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'PT', 'DK', 'GR'], minAge: 8, icon: '☎️', text: () => '112 now worked across the European Community: the same number for an emergency from Lisbon to Copenhagen.' },
  // Approximation: battery smoke detectors reached ordinary American homes from the mid-1970s.
  smokeAlarm: { kind: 'emergency', from: 1976, until: 1995, where: ['US', 'CA'], minAge: 18, when: housed, icon: '🔔', text: () => 'You put a battery smoke detector up in the hall. It went off every time anyone made toast.' },
  ashWednesday: { kind: 'emergency', from: 1983, until: 1984, where: ['AU'], minAge: 5, icon: '🔥', text: () => 'Ash Wednesday: the sky went orange at four in the afternoon, and the radio read out the names of towns that were burning.' },
  blackSaturday: { kind: 'emergency', from: 2009, until: 2010, where: ['AU'], minAge: 5, icon: '🔥', text: () => 'Black Saturday: forty-six degrees in Melbourne, and the fires in the hills by evening. The volunteer brigades were out for days.' },

  /* ---- Housing ------------------------------------------------------------------------- */
  // Approximation: a market in houses where land was bought and sold, not held by custom.
  houseSold: { kind: 'housing', from: 1850, until: 9999, minAge: 8, when: (s) => INDUSTRIAL.includes(cc(s)) || yearNow(s) >= 1960, icon: '🏡', text: (s, y) => `The house next door was sold. ${y < 1920 ? 'A cart piled with furniture' : 'A removal van'}, new faces at the window, and a week of everyone pretending not to look.` },
  burstPipe: { kind: 'housing', from: 1890, until: 9999, where: COLD, minAge: 20, when: housed, icon: '🚰', text: () => 'A hard frost burst a pipe under the kitchen floor: a plumber, a week of damp, and a bill you hadn\'t planned for.' },
  landlord: { kind: 'housing', from: 1800, until: 9999, minAge: 18, when: (s) => housingStatus(s) === 'renting', icon: '🔑', text: () => 'The landlord came round about the rent, and about the damp, which he said was your fault.' },
  councilHouses: { kind: 'housing', from: 1920, until: 1975, where: ['GB'], minAge: 10, icon: '🏘️', text: () => 'The council was building new houses at the edge of town: a bathroom each, a garden front and back, and a waiting list as long as your arm.' },
  prefabs: { kind: 'housing', from: 1945, until: 1950, where: ['GB'], minAge: 6, icon: '🏠', text: () => 'Prefabs went up on the bomb site at the end of the road: four walls in a week, a fitted kitchen, and a fridge, the first most of the street had seen.' },
  subdivision: { kind: 'housing', from: 1947, until: 1965, where: ['US'], minAge: 8, icon: '🏡', text: () => 'A new subdivision went up where the fields had been: rows of houses all alike, a lawn each, and young families on GI mortgages.' },
  khrushchyovka: { kind: 'housing', from: 1957, until: 1975, where: ['RU', 'UA'], minAge: 6, icon: '🏢', text: () => 'New five-storey blocks went up across town. A family from your communal flat got an apartment of their own, with its own kitchen and its own bathroom.' },
  danchi: { kind: 'housing', from: 1956, until: 1975, where: ['JP'], minAge: 6, icon: '🏢', text: () => 'The new danchi estate: concrete blocks, a steel door, a flush toilet and a dining-kitchen. A neighbour won a flat in the lottery, and the whole lane went to see it.' },
  rightToBuy: { kind: 'housing', from: 1980, until: 1990, where: ['GB'], minAge: 10, icon: '🚪', text: () => 'Under the new Right to Buy, the couple across the road bought their council house and painted the front door a colour the council never would have.' },
  foreclosure: { kind: 'housing', from: 2008, until: 2012, where: ['US'], minAge: 8, icon: '🪧', text: () => 'A foreclosure sign went up on the house across the street. It stood empty for a year, the lawn growing.' },

  /* ---- Travel ------------------------------------------------------------------------- */
  excursion: { kind: 'travel', from: 1845, until: 1900, where: ['GB'], minAge: 5, icon: '🚂', text: () => 'A Sunday excursion train to the seaside, a shilling return: half the street seemed to be on it.' },
  firstCar: { kind: 'travel', from: 1905, until: 1930, where: EARLY_CARS, minAge: 5, icon: '🚗', text: () => 'The first motor car on your street: the doctor\'s. Children ran behind it, and the horses shied.' },
  // Approximation: the Spanish package holiday took off in the 1960s for northern Europeans.
  packageAbroad: { kind: 'travel', from: 1960, until: 1976, where: NORTH_EUROPE, minAge: 8, when: (s) => !inGDR(s), icon: '✈️', text: (s) => `A neighbour came back from ${cc(s) === 'DE' ? 'a fortnight in Italy' : 'a package holiday in Spain'}, brown as a nut, with a straw donkey and a bottle of something nobody would drink.` },
  jetAge: { kind: 'travel', from: 1959, until: 1970, where: ['US', 'GB', 'CA', 'FR'], minAge: 8, icon: '🛫', text: (s) => `A cousin flew to ${cc(s) === 'US' || cc(s) === 'CA' ? 'London' : 'New York'} by jet: hours, not days. The family went to the airport to wave.` },
  interstate: { kind: 'travel', from: 1958, until: 1975, where: ['US'], minAge: 8, icon: '🛣️', text: () => 'The new Interstate opened past the edge of town. The old main road went quiet, and the diner on it closed.' },
  shinkansen: { kind: 'travel', from: 1964, until: 1972, where: ['JP'], minAge: 6, icon: '🚄', text: () => 'You rode the new Shinkansen, Tokyo to Osaka in a few hours, the rice fields a blur through the window.' },
  tgv: { kind: 'travel', from: 1983, until: 1992, where: ['FR'], minAge: 6, icon: '🚄', text: () => 'The TGV: Paris to Lyon in under three hours. Nobody took the night train any more.' },
  chunnel: { kind: 'travel', from: 1995, until: 2002, where: ['GB', 'FR'], minAge: 8, icon: '🚆', text: (s) => `Through the Channel Tunnel by Eurostar: ${cc(s) === 'GB' ? 'London to Paris' : 'Paris to London'} in three hours, under the sea.` },
  lowCost: { kind: 'travel', from: 1998, until: 2012, where: ['GB', 'IE', 'DE', 'ES', 'IT', 'FR', 'NL', 'BE'], minAge: 16, icon: '🧳', text: () => 'A weekend in another country for less than the train to the next city: the low-cost airlines had arrived.' },
  lowCostPL: { kind: 'travel', from: 2005, until: 2014, where: ['PL'], minAge: 16, icon: '🧳', text: () => 'Cheap flights from the regional airport to London and Dublin: half your class seemed to be working there.' },

  /* ---- Someone leaves ----------------------------------------------------------------- */
  leaveItaly: { kind: 'travel', from: 1880, until: 1915, where: ['IT'], minAge: 6, icon: '🚢', text: () => 'An uncle sailed for America from Naples with a cardboard suitcase. A letter came a year later from New York: work, and money to follow.' },
  leavePoland: { kind: 'travel', from: 1880, until: 1915, where: ['PL'], minAge: 6, icon: '🚢', text: () => 'An uncle left for America, "za chlebem", for bread. Dollars came back folded into his letters.' },
  goldMountain: { kind: 'travel', from: 1852, until: 1882, where: ['CN'], minAge: 6, icon: '🚢', text: () => 'A cousin sailed from Guangdong for Gold Mountain, California, in debt for the passage. The village waited for his letters.' },
  tenPound: { kind: 'travel', from: 1947, until: 1973, where: ['GB'], minAge: 8, icon: '🚢', text: () => 'Friends emigrated to Australia on the ten-pound assisted passage. A photograph came back: a bungalow, a beach, and a lot of sky.' },
  bracero: { kind: 'travel', from: 1942, until: 1965, where: ['MX'], minAge: 8, icon: '🌾', text: () => 'A cousin went north as a bracero, to pick crops in California. He came back at the end of the season with a radio.' },
  gastarbeiter: { kind: 'travel', from: 1962, until: 1974, where: ['TR'], minAge: 8, icon: '🚆', text: () => 'A neighbour signed on to work in Germany and took the train from Istanbul to Munich. He sent back a photograph of himself beside a Mercedes.' },
  koreaGermany: { kind: 'travel', from: 1963, until: 1978, where: ['KR'], minAge: 8, icon: '✈️', text: () => 'A cousin went to West Germany to work down a mine in the Ruhr; his fiancée went as a nurse. The money they sent home paid for a sister\'s schooling.' },
  millTowns: { kind: 'travel', from: 1956, until: 1972, where: ['PK'], minAge: 8, icon: '🚢', text: () => 'A cousin left for England, to the night shift in a Bradford wool mill. His letters came with postal orders.' },
  gulf: { kind: 'travel', from: 1974, until: 9999, where: ['IN', 'PK', 'BD'], minAge: 8, icon: '🛫', text: (s, y) => `A cousin took a job in the Gulf, on a two-year contract. He came home with ${y < 1995 ? 'a cassette player' : 'presents for everyone'} and stories about the heat.` },
  // Approximation: balikbayan boxes became a fixture of Filipino migration from the early 1980s.
  ofw: { kind: 'travel', from: 1982, until: 9999, where: ['PH'], minAge: 8, icon: '📦', text: () => 'An aunt went abroad to work, and the balikbayan boxes began to arrive: tinned corned beef, chocolate, and clothes for everyone.' },
};

/** The lines that could come this year. */
export function streetLinesNow(state) {
  const y = yearNow(state);
  const age = state.character.age;
  const seen = new Set(state.streetLife?.seen ?? []);
  return Object.entries(STREET).filter(([id, d]) => !seen.has(id) && d.from <= y && y < d.until && (!d.where || d.where.includes(cc(state))) && age >= (d.minAge ?? 0) && age <= (d.maxAge ?? 200) && (!d.when || d.when(state)));
}

export function streetLifeTick(ctx) {
  const { state } = ctx;
  if (state.character.age < 4 || state.legal?.incarceration || state.military?.service) return;
  const rng = sideRng(state);
  if (!rng.chance(0.3)) return;
  const ready = streetLinesNow(state);
  if (!ready.length) return;
  const [id, d] = rng.pick(ready);
  (state.streetLife ??= { seen: [] }).seen.push(id);
  ctx.log(d.text(state, yearNow(state)), d.icon, 'info');
}

export const StreetLifeModule = { id: 'streetLife', order: 21.6, onAgeUp: streetLifeTick };
