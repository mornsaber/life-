/**
 * Organised crime through history: the outfits of legal/Underworld.js, by country and era.
 *
 *   Who runs the city   Each country's kinds of outfit in their years: American Mafia families
 *                       from the 1890s, outlaw motorcycle clubs from 1948, the cartels from the
 *                       1970s; Sicily's Cosa Nostra; the yakuza; the triads (crushed on the
 *                       mainland after 1949, back from the 1980s); the Soviet thieves-in-law and
 *                       the bratva of the 1990s; London's firms from the racecourse gangs of the
 *                       1920s. New kinds arrive in your city in their year; old ones go.
 *   Who can be made     American and Sicilian Mafia families made only men of Italian descent;
 *                       Mafia, 'Ndrangheta, yakuza and the thieves' world swore in only men. The
 *                       American families' "books" were closed to new members 1931–54 and 1957–76.
 *   The consigliere     An older, trusted capo may be asked to be the boss's counsellor.
 *   Yubitsume           A yakuza who has failed his oyabun may offer a finger joint in apology.
 *   The law             Prosecuting a whole enterprise came late: RICO in America (1970), article
 *                       416-bis in Italy (1982), the Anti-Boryokudan Act in Japan (1992), Hong
 *                       Kong's OSCO (1994) — before them, the bosses were insulated. Witness
 *                       protection with a new name came later still: WITSEC (1971), Italy's law
 *                       for pentiti (1991)…; before it, a witness who testified was on his own.
 *   The news            The real turning points: the 1891 New Orleans lynching, the Commission
 *                       (1931), Apalachin (1957), Mori's siege of the Sicilian Mafia, the Maxi
 *                       Trial (1986–87), Capaci, Escobar's death, the Kray twins' sentencing.
 *
 * state.syndicates = { news: [id], spawned: { [regionId:type]: year } }
 */
import { Random, clamp } from '../../core/Random.js';
import { currentYear, randomName, setNameCountry } from '../../core/State.js';
import { OUTFIT_TYPES, UNDERWORLD_HOOKS, meOf } from '../legal/Underworld.js';
import { COUNTRIES } from '../world/Countries.js';
import { birthCountry } from '../people/Ancestry.js';
import { regionsHere, changeRegion, REGIONS } from '../life/Regions.js';
import { leaveJob } from '../career/CareerEngine.js';

const cc = (state) => state.character?.countryId ?? 'US';
const cityName = (regionId) => REGIONS[regionId]?.name?.split(',')[0] ?? 'the city';

/* ------------------------------------------------------------------ */
/* Kinds of outfit added here                                          */
/* ------------------------------------------------------------------ */
const ITALIAN_SURNAMES = ['Russo', 'Esposito', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Costa', 'Giordano', 'Mancini', 'Rizzo',
  'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Caruso', 'Ferrara', 'Santoro', 'Rinaldi', 'Leone', 'Longo', 'Gentile', 'Vitale', 'Lombardo', 'Coppola', 'Messina', 'Amato',
  'Grasso', 'Carbone', 'Barone', 'Caputo', 'Palmieri', 'Fiore', 'De Rosa', 'Basile', 'Battaglia', 'Pagano', 'Ruggiero', 'Sorrentino', 'D\'Amico', 'Orlando', 'Rossi', 'Ferrari', 'Bianchi'];
const italianSurname = (rng) => rng.pick([...new Set([...(COUNTRIES.IT?.names?.last ?? []), ...ITALIAN_SURNAMES])]);

OUTFIT_TYPES.cosa ??= {
  label: 'Cosa Nostra family', icon: '🍋', ranks: ['Avvicinato', 'Uomo d\'onore', 'Capodecina', 'Sottocapo', 'Capofamiglia'],
  made: 'You were "combined" in the punciuta: your finger pricked, a saint\'s image burning in your cupped hands, an oath to Cosa Nostra. You are a man of honour now.',
  name: (rng) => `the ${italianSurname(rng)} cosca`,
};
OUTFIT_TYPES.vory ??= {
  label: 'thieves\' circle (vory v zakone)', icon: '⭐', ranks: ['Shestyorka', 'Blatnoy', 'Polozhenets', 'Smotryashchiy', 'Vor v zakone'],
  made: 'The thieves accepted you as one of their own. You live by the thieves\' law now: no work for the state, no talking to the authorities, the common fund before yourself.',
  name: (rng) => `the ${randomName(rng, 'male').lastName} circle`,
};
// The American families were Italian (Sicilian, Neapolitan, Calabrian) by blood: their names are too.
OUTFIT_TYPES.family.name = (rng) => `the ${italianSurname(rng)} family`;
// Street gangs by the names of their day: no Bloods in 1900.
let namingYear = 2026;
let namingCountry = 'US';
const ENGLISH = new Set(['US', 'GB', 'IE', 'CA', 'AU', 'NZ']);
const SPANISH = new Set(['MX', 'CO', 'ES', 'AR', 'CL', 'PE', 'VE', 'CU']);
/**
 * A street gang's name in its country's words and its day's fashion. Approximations: the
 * neighbourhoods are typical, not real gangs; Rio's capoeira maltas (Nagoas and Guaiamuns) ran the
 * streets to the 1890s; the Paris "Apaches" of the Belle Époque; Berlin's Ringvereine, 1890–1933.
 */
function gangName(rng) {
  const y = namingYear; const c = namingCountry;
  if (ENGLISH.has(c)) {
    const old = c === 'US' ? ['Bowery', 'Wharf', 'Canal Street', 'Five Points', 'Market Street', 'Dockside'] : c === 'GB' || c === 'IE' ? ['Elephant', 'Old Nichol', 'Dockside', 'Market Street', 'Scuttler', 'Canal Street'] : ['Rocks', 'Wharf', 'Market Street', 'Dockside', 'Push', 'Canal Street'];
    if (y < 1940) return `the ${rng.pick(old)} ${rng.pick(['Boys', 'Gang', 'Rats', 'Dusters', 'Hounds'])}`;
    if (y < 1970) return `the ${rng.pick(['Eastside', 'Westside', 'Avenue', 'Harbor', 'Southside'])} ${rng.pick(['Lords', 'Counts', 'Aces', 'Dragons', 'Knights'])}`;
    return `the ${rng.pick(['Eastside', 'Westside', 'Southside', 'North End', 'Harbor', 'Avenue'])} ${rng.pick(c === 'US' ? ['Kings', 'Bloods', 'Crew', 'Boys', 'Disciples', 'Lords'] : ['Crew', 'Boys', 'Firm', 'Mob', 'Lot'])}`;
  }
  if (c === 'BR' || c === 'PT') {
    if (c === 'BR' && y < 1900) return `the ${rng.pick(['Nagoas', 'Guaiamuns'])} capoeira malta of ${rng.pick(['Santana', 'Saúde', 'Lapa', 'Cidade Nova', 'São José'])}`;
    return `the ${rng.pick(['Morro do Pinto', 'Gamboa', 'Lapa', 'Madureira', 'Saúde', 'Alfama', 'Mouraria'])} ${rng.pick(y < 1970 ? ['malandros', 'turma', 'bando'] : ['crew', 'bonde', 'turma'])}`;
  }
  if (SPANISH.has(c)) return `the ${rng.pick(y < 1950 ? ['barrio', 'arrabal', 'puerto', 'mercado'] : ['barrio', 'colonia', 'comuna', 'población'])} ${rng.pick(['banda', 'pandilla', 'gang'])} of ${rng.pick(['San Juan', 'La Merced', 'El Puerto', 'Santa Ana', 'La Candelaria', 'Tepito'])}`;
  if (c === 'FR' || c === 'BE') return y < 1920 ? `the Apaches of ${rng.pick(['Belleville', 'Charonne', 'La Villette', 'Montmartre', 'Ménilmontant'])}` : `the ${rng.pick(['Belleville', 'Pigalle', 'Barbès', 'La Goutte-d\'Or', 'Saint-Denis'])} bande`;
  if (c === 'DE' || c === 'AT') return y >= 1890 && y < 1933 ? `the Ringverein "${rng.pick(['Immertreu', 'Felsenfest', 'Treue Freunde', 'Norden', 'Hand in Hand'])}"` : `the ${rng.pick(['Wedding', 'Kreuzberg', 'St. Pauli', 'Neukölln', 'Moabit'])} Bande`;
  if (c === 'NL') return `the ${rng.pick(['Jordaan', 'Zeedijk', 'Pijp', 'Katendrecht'])} bende`;
  if (c === 'RU' || c === 'UA') return `the ${rng.pick(['Khitrovka', 'Moldavanka', 'Ligovka', 'Sukharevka', 'Podol'])} ${rng.pick(['gang', 'shpana', 'band'])}`;
  return `the ${rng.pick(['Harbour', 'Market', 'Old Town', 'Riverside', 'Station', 'Bazaar'])} gang`;
}
// Street gangs by the names of their day and country: no Bloods in 1900, no Bowery in Rio.
OUTFIT_TYPES.gang.name = (rng) => gangName(rng);

/* ------------------------------------------------------------------ */
/* Who runs what, when                                                 */
/* ------------------------------------------------------------------ */
/**
 * [type, from, until?], most prominent first. Approximations: the year each kind became a real
 * presence (New Orleans' Sicilian families c. 1890; the Hells Angels 1948; the Guadalajara and
 * Medellín cartels from the mid-1970s; the Sabini racecourse gangs of the 1920s for London's firms;
 * Arab family clans in Germany from the mid-1980s).
 */
export const OUTFIT_ERAS = {
  US: [['family', 1890], ['gang', 1800], ['cartel', 1975], ['mc', 1948]],
  CA: [['family', 1910], ['mc', 1965], ['gang', 1800]],
  MX: [['cartel', 1975], ['gang', 1800]],
  CO: [['cartel', 1976], ['gang', 1800]],
  BR: [['gang', 1800], ['cartel', 1980]],
  GB: [['firm', 1920], ['gang', 1800]],
  IE: [['firm', 1975], ['gang', 1800]],
  IT: [['clan', 1820], ['cosa', 1865]],
  JP: [['yakuza', 1800]],
  CN: [['triad', 1800, 1950], ['gang', 1950, 1980], ['triad', 1980]],
  HK: [['triad', 1842]],
  TW: [['gang', 1800, 1950], ['triad', 1950]],
  SG: [['triad', 1819], ['gang', 1960]],
  MY: [['triad', 1820], ['gang', 1960]],
  RU: [['gang', 1800, 1930], ['vory', 1930, 1992], ['bratva', 1988]],
  UA: [['gang', 1800, 1930], ['vory', 1930, 1992], ['bratva', 1991]],
  AU: [['gang', 1800], ['mc', 1965], ['triad', 1975]],
  NZ: [['gang', 1800], ['mc', 1965]],
  DE: [['gang', 1800], ['mc', 1970], ['clan', 1985], ['bratva', 1991]],
  NL: [['gang', 1800], ['mc', 1975]],
  FR: [['gang', 1800], ['clan', 1920]],
  ES: [['gang', 1800], ['clan', 1975]],
};
/** When an old kind gives way to a new one, its outfits carry on under the new name. */
const SUCCESSOR = { vory: 'bratva' };
const open = ([, from, until], y) => y >= from && !(until <= y);

/** The kinds of outfit a country has in a year (null: Underworld's own list). */
export function outfitTypesIn(c, y) {
  const eras = OUTFIT_ERAS[c];
  if (!eras) return null;
  const list = [...new Set(eras.filter((e) => open(e, y)).map(([t]) => t))];
  return list.length ? list : ['gang'];
}
UNDERWORLD_HOOKS.types = (state, c) => {
  const y = currentYear(state);
  namingYear = y;
  namingCountry = c ?? 'US';
  const listed = outfitTypesIn(c, y);
  if (listed) return listed;
  // Elsewhere: no motorcycle clubs before 1948, no cartels before the 1970s.
  return null;
};

/* ------------------------------------------------------------------ */
/* The law                                                             */
/* ------------------------------------------------------------------ */
/** The law that made the enterprise itself a crime: [year, name]. */
export const ENTERPRISE_LAW = {
  US: [1970, 'the RICO Act'], IT: [1982, 'the Rognoni–La Torre law (article 416-bis)'], JP: [1992, 'the Anti-Boryokudan Act'],
  HK: [1845, 'the ordinance making triad membership a crime'], CA: [1997, 'the criminal-organisation offence'],
  GB: [2015, 'the Serious Crime Act (participating in an organised crime group)'], FR: [1810, 'the Penal Code\'s "association de malfaiteurs"'],
};
/** Witness protection with a new identity: [year, name]. Approximation: the year a national programme was set in law. */
export const WITNESS_PROTECTION = {
  US: [1971, 'the U.S. Marshals\' Witness Security Program'], IT: [1991, 'the state protection programme for collaboratori di giustizia'],
  AU: [1994, 'the National Witness Protection Program'], CA: [1996, 'the federal Witness Protection Program'], DE: [1998, 'the witness-protection law'],
  HK: [2000, 'the Witness Protection Programme'], GB: [2005, 'statutory witness protection'], NL: [1994, 'the national witness-protection unit'],
};
const lawIn = (table, c, y) => { const l = table[c]; return l && y >= l[0] ? { year: l[0], name: l[1] } : null; };
export const enterpriseLawHere = (state) => lawIn(ENTERPRISE_LAW, cc(state), currentYear(state));
export const witnessProtectionHere = (state) => lawIn(WITNESS_PROTECTION, cc(state), currentYear(state));

// Before an enterprise law, only the men on the street could be tied to a crime: bosses were insulated.
UNDERWORLD_HOOKS.exposure = (state, me) => {
  let f = 1;
  if (ENTERPRISE_LAW[cc(state)] && !enterpriseLawHere(state) && me.rank >= 3) f *= 0.4;
  if (me.consigliere) f *= 0.6;
  return f;
};

/** Testifying where there was no programme: no new name, no marshals. */
UNDERWORLD_HOOKS.witsec = (ctx) => {
  const { state, rng } = ctx;
  const prog = witnessProtectionHere(state);
  if (prog) return false;
  const me = meOf(state);
  const o = state.underworld.outfits[me.outfitId];
  me.left = state.character.age;
  me.marked = true;
  me.informant = true;
  me.testified = true;
  state.underworld.witsec = true;
  if (state.career?.job) leaveJob(ctx, 'Testified against the outfit');
  if (o) { o.strength = Math.max(5, o.strength - rng.int(10, 25)); o.heat = Math.max(0, o.heat - 15); }
  const others = regionsHere(state).filter((r) => r.id !== state.character.regionId);
  if (others.length) changeRegion(ctx, rng.pick(others).id, 'You left town on your own money.');
  ctx.log(`You testified against ${o?.name ?? 'the outfit'}. There was no witness protection here in ${currentYear(state)}: the police kept you in a hotel until the trial, then gave you a train ticket. You still have your own name — and so does everyone looking for you.`, '🐀', 'bad');
  return true;
};

/* ------------------------------------------------------------------ */
/* Who can be made                                                     */
/* ------------------------------------------------------------------ */
const MEN_ONLY = new Set(['family', 'cosa', 'clan', 'yakuza', 'vory']);
/** Approximation: Italian descent read from where you were born and your surname (the paternal line). */
export function italianDescent(state) {
  if (birthCountry(state) === 'IT') return true;
  const ln = state.character.lastName;
  return Boolean(ln) && (ITALIAN_SURNAMES.includes(ln) || (COUNTRIES.IT?.names?.last ?? []).includes(ln) || /^(De|Di|Lo|La|Del|Della) [A-Z]/.test(ln) || /(ino|elli|etti|ucci|ini)$/.test(ln));
}
/** Approximation: the "books" closed 1931–54 and again after Apalachin, 1957–76. */
export const booksClosed = (y) => (y >= 1931 && y < 1954) || (y >= 1957 && y < 1976);
UNDERWORLD_HOOKS.promoteBar = (state, me, o) => {
  if (me.rank !== 0) return null;
  if (MEN_ONLY.has(o.type) && state.character.gender !== 'male') return `${o.name} will never swear in a woman. You can earn for them; you can't be one of them.`;
  if ((o.type === 'family' || o.type === 'cosa') && !italianDescent(state)) return `You'll never be made: ${o.name} only makes men of Italian blood. Associates can earn — but never sit at the table.`;
  if (o.type === 'family' && cc(state) === 'US' && booksClosed(currentYear(state))) return 'The books are closed: the Commission isn\'t letting the families make anyone new. You wait.';
  return null;
};

/* ------------------------------------------------------------------ */
/* The news                                                            */
/* ------------------------------------------------------------------ */
/** [year, country, id, text, hit?: { types, strength, heat }] */
export const MOB_NEWS = [
  [1891, 'US', 'nola', 'In New Orleans a mob lynched eleven Italian men after the murder of the police chief, David Hennessy, was blamed on "the Mafia".'],
  [1926, 'IT', 'mori', 'Mussolini has sent Prefect Cesare Mori to Sicily with full powers to crush the Mafia: mass arrests, whole towns besieged.', { types: ['cosa', 'clan'], strength: -20, heat: 20 }],
  [1929, 'US', 'valentine', 'Seven men were machine-gunned against a garage wall in Chicago on St Valentine\'s Day.', { types: ['family'], heat: 15 }],
  [1931, 'US', 'commission', 'After a gang war in New York, the Italian-American families have set up a Commission to settle disputes among themselves. Al Capone was convicted of tax evasion and sentenced to eleven years.'],
  [1936, 'GB', 'lewes', 'A racecourse gang war ended in a battle at Lewes races; sixteen men went to prison.', { types: ['firm'], strength: -5 }],
  [1943, 'IT', 'allies', 'The Allies took Sicily. In some towns their military government made local "men of respect" mayor: the Mafia is back in the open.', { types: ['cosa'], strength: 15 }],
  [1951, 'US', 'kefauver', 'Senator Kefauver\'s organised-crime committee held televised hearings: millions watched mobsters take the Fifth.', { types: ['family'], heat: 10 }],
  [1956, 'HK', 'tenth', 'The Double Tenth riots: triad gangs joined the rioting in Kowloon and dozens died. The police are rounding up triad members.', { types: ['triad'], heat: 20 }],
  [1957, 'US', 'apalachin', 'State police broke up a meeting of mob bosses at Apalachin, New York. The FBI can no longer say there is no Mafia.', { types: ['family'], heat: 20 }],
  [1963, 'US', 'valachi', 'A mob soldier, Joseph Valachi, described "Cosa Nostra" to a Senate committee: the first member to talk in public.', { types: ['family'], heat: 10 }],
  [1963, 'IT', 'ciaculli', 'A car bomb meant for a Mafia boss killed seven policemen and soldiers at Ciaculli, outside Palermo. Parliament\'s Antimafia Commission has begun work.', { types: ['cosa'], heat: 20 }],
  [1969, 'GB', 'krays', 'The Kray twins were sentenced to life at the Old Bailey, with a recommendation that they serve at least thirty years.', { types: ['firm'], strength: -10 }],
  [1970, 'US', 'rico', 'Congress passed the Organized Crime Control Act. Its RICO statute lets prosecutors charge a whole criminal enterprise — bosses included.', { types: ['family'], heat: 10 }],
  [1971, 'US', 'witsec', 'The U.S. Marshals have started the Witness Security Program: informants can testify and disappear under new names.'],
  [1974, 'HK', 'icac', 'The Independent Commission Against Corruption was set up after a police superintendent fled with his fortune; the police syndicates that protected the triads are being broken.', { types: ['triad'], heat: 15 }],
  [1982, 'IT', 'dallachiesa', 'General Carlo Alberto dalla Chiesa, prefect of Palermo, was murdered. Days later Parliament made membership of a mafia-type association a crime, and mafia assets can be seized.', { types: ['cosa', 'clan'], heat: 20 }],
  [1984, 'CO', 'lara', 'Justice Minister Rodrigo Lara Bonilla was assassinated on the orders of the Medellín cartel.', { types: ['cartel'], heat: 20 }],
  [1985, 'JP', 'yamaichi', 'The Yamaguchi-gumi\'s new kumichō was shot dead by a breakaway faction: a gang war has begun.', { types: ['yakuza'], heat: 15 }],
  [1985, 'MX', 'camarena', 'An American DEA agent, Enrique Camarena, was kidnapped and murdered in Guadalajara.', { types: ['cartel'], heat: 20 }],
  [1986, 'IT', 'maxi', 'The Maxi Trial opened in a bunker courtroom beside Palermo\'s Ucciardone prison: 475 defendants, built on the testimony of Mafia turncoats.', { types: ['cosa'], heat: 25 }],
  [1986, 'US', 'commissiontrial', 'In the Commission Trial in Manhattan, the bosses of three New York families were convicted under RICO.', { types: ['family'], strength: -10 }],
  [1987, 'IT', 'maxiverdict', 'The Maxi Trial ended: more than three hundred convicted, nineteen sentenced to life.', { types: ['cosa'], strength: -20 }],
  [1989, 'CO', 'galan', 'Presidential candidate Luis Carlos Galán was assassinated; in November a cartel bomb brought down Avianca Flight 203 over Bogotá.', { types: ['cartel'], heat: 25 }],
  [1989, 'MX', 'gallardo', 'The head of the Guadalajara cartel was arrested; his network has split into rival plazas — Tijuana, Sinaloa, Juárez.', { types: ['cartel'], strength: -5 }],
  [1991, 'IT', 'pentiti', 'A new law gives mafia turncoats — pentiti — state protection, new identities and reduced sentences.'],
  [1992, 'IT', 'capaci', 'Giovanni Falcone was killed by a bomb under the motorway at Capaci. Fifty-seven days later Paolo Borsellino was killed in Via D\'Amelio.', { types: ['cosa'], heat: 30 }],
  [1992, 'JP', 'boryokudan', 'The Anti-Boryokudan Act came into force: the police can designate gangs and ban their extortion.', { types: ['yakuza'], strength: -10 }],
  [1992, 'US', 'gotti', 'John Gotti, boss of the Gambino family, was convicted of murder and racketeering after his underboss testified against him.', { types: ['family'], strength: -5 }],
  [1993, 'IT', 'riina', 'Totò Riina, boss of the Corleonesi, was arrested in Palermo after more than twenty years on the run.', { types: ['cosa'], strength: -15 }],
  [1993, 'CO', 'escobar', 'Pablo Escobar was shot dead on a Medellín rooftop by security forces.', { types: ['cartel'], strength: -15 }],
  [1994, 'RU', 'banditry', 'President Yeltsin decreed emergency measures against banditry and organised crime: contract killings are in the papers every week.', { types: ['bratva'], heat: 15 }],
  [1994, 'HK', 'osco', 'The Organized and Serious Crimes Ordinance lets prosecutors go after triad money.', { types: ['triad'], heat: 10 }],
  [1995, 'CO', 'cali', 'The Rodríguez Orejuela brothers, heads of the Cali cartel, were arrested.', { types: ['cartel'], strength: -15 }],
  [2006, 'MX', 'drugwar', 'President Calderón has sent the army into Michoacán against the cartels.', { types: ['cartel'], heat: 25 }],
  [2011, 'JP', 'exclusion', 'Organised-crime exclusion ordinances now cover every prefecture: doing business with yakuza is itself an offence.', { types: ['yakuza'], strength: -10 }],
];

function news(ctx) {
  const { state } = ctx;
  const y = currentYear(state);
  const c = cc(state);
  const s = state.syndicates;
  const home = new Set(regionsHere(state).map((r) => r.id));
  for (const [year, where, id, text, hit] of MOB_NEWS) {
    if (year !== y || where !== c || s.news.includes(id)) continue;
    s.news.push(id);
    if (state.character.age >= 12) ctx.log(`In the papers: ${text}`, '📰', 'info');
    if (!hit) continue;
    for (const o of Object.values(state.underworld?.outfits ?? {})) {
      if (o.dissolved || !hit.types.includes(o.type) || !home.has(o.regionId)) continue;
      o.strength = Math.round(clamp(o.strength + (hit.strength ?? 0), 5, 100));
      o.heat = Math.round(clamp(o.heat + (hit.heat ?? 0), 0, 100));
    }
  }
}

/* ------------------------------------------------------------------ */
/* The city's outfits change with the times                            */
/* ------------------------------------------------------------------ */
function eraShift(ctx, rng) {
  const { state } = ctx;
  const u = state.underworld;
  const regionId = state.character.regionId;
  const local = Object.values(u?.outfits ?? {}).filter((o) => o.regionId === regionId && !o.dissolved);
  if (!local.length) return;
  const types = outfitTypesIn(cc(state), currentYear(state));
  if (!types) return;
  const me = meOf(state);
  // Kinds whose day is over: renamed, or broken up.
  for (const o of local) {
    if (types.includes(o.type)) continue;
    const next = SUCCESSOR[o.type];
    const mine = me?.outfitId === o.id;
    if (next && types.includes(next)) {
      o.type = next;
      if (mine || state.character.age >= 16) ctx.log(`The old thieves' world is giving way: ${o.name} runs like a business now, a brotherhood of the new markets.`, OUTFIT_TYPES[next].icon, 'info');
      continue;
    }
    o.dissolved = true;
    const heir = local.find((x) => x !== o && !x.dissolved);
    if (heir) heir.territory += o.territory;
    o.territory = 0;
    if (mine && !me.left) { me.left = state.character.age; ctx.log(`${o.name} is finished — broken by the new authorities. Its men are dead, in camps, or gone abroad. So is your place in it.`, '🏚️', 'bad'); }
    else if (state.character.age >= 16) ctx.log(`${o.name} is gone from ${cityName(regionId)}: broken up, its men scattered.`, '🏚️', 'info');
  }
  // Kinds whose day has come.
  const s = state.syndicates;
  for (const type of types) {
    if (local.some((o) => o.type === type && !o.dissolved) || s.spawned[`${regionId}:${type}`]) continue;
    s.spawned[`${regionId}:${type}`] = currentYear(state);
    const live = Object.values(u.outfits).filter((o) => o.regionId === regionId && !o.dissolved);
    const big = live.sort((a, b) => b.territory - a.territory)[0];
    const share = big ? Math.min(big.territory - 5, rng.int(8, 18)) : 100;
    if (big) big.territory -= Math.max(0, share);
    namingYear = currentYear(state);
    namingCountry = cc(state) ?? 'US';
    setNameCountry(cc(state));
    const id = `uw${Object.keys(u.outfits).length + 1}`;
    const boss = randomName(rng, 'male');
    u.outfits[id] = { id, regionId, type, name: OUTFIT_TYPES[type].name(rng), strength: rng.int(20, 50), territory: Math.max(0, share), heat: rng.int(0, 20), boss: `${boss.firstName} ${boss.lastName}`, war: null, task: null, policy: 'expand' };
    if (state.character.age >= 16) ctx.log(`Something new in ${cityName(regionId)}'s underworld: ${u.outfits[id].name}, a ${OUTFIT_TYPES[type].label}, has moved in.`, OUTFIT_TYPES[type].icon, 'info');
  }
}

/* ------------------------------------------------------------------ */
/* A life inside: the consigliere, yubitsume, the Commission           */
/* ------------------------------------------------------------------ */
function insideYear(ctx, rng) {
  const { state } = ctx;
  const me = meOf(state);
  const o = me ? state.underworld.outfits[me.outfitId] : null;
  if (!me || !o || me.left || me.witsec || state.legal?.incarceration) return;
  const age = state.character.age;
  // The consigliere: an older capo the boss trusts.
  if ((o.type === 'family' || o.type === 'cosa') && !me.consigliere && me.rank >= 2 && me.rank < 4 && age >= 50 && me.respect >= 55 && me.trust >= 70
    && !state.prompts.some((p) => p.type === 'syndicates.consigliere') && rng.chance(0.2)) {
    ctx.prompt({ type: 'syndicates.consigliere', icon: '🕊️', title: 'Consigliere', text: `${o.boss} wants you at his side as consigliere: his counsel, the go-between in disputes, the man the soldiers can come to. No crew, no rackets of your own to run on the street.`, options: [
      { id: 'yes', label: '🕊️ Accept', hint: 'A share of everything; further from the street' },
      { id: 'no', label: '🙏 Thank him and stay a capo' },
    ] });
  }
  if (me.consigliere) {
    ctx.earn(ctx.today(rng.int(20000, 60000)), 'Undisclosed income', { informal: true });
    me.trust = Math.min(100, me.trust + 2);
  }
  // Yubitsume: a yakuza who has failed his oyabun.
  if (o.type === 'yakuza' && me.rank >= 1 && me.trust < 40 && !state.prompts.some((p) => p.type === 'syndicates.yubitsume') && rng.chance(0.35)) {
    ctx.prompt({ type: 'syndicates.yubitsume', icon: '🎴', title: 'An Apology', text: `You've failed the oyabun, and the whole ${o.name} knows it. There is an old way to apologise.`, options: [
      { id: 'cut', label: '🔪 Cut off the top joint of your little finger', tone: 'danger', hint: 'Yubitsume: the oyabun\'s trust returns' },
      { id: 'no', label: '🙇 Apologise in words' },
    ] });
  }
  // A boss of an American family in 1931 or after sits on the Commission.
  if (o.type === 'family' && cc(state) === 'US' && me.rank === 4 && currentYear(state) >= 1931 && !me.commission) {
    me.commission = currentYear(state);
    ctx.log('As boss of a family you take a seat on the Commission: the bosses settle disputes, approve new members, and sanction killings of made men.', '🪑', 'milestone');
  }
}

export const SyndicatesModule = {
  id: 'syndicates',
  order: 61.6,
  init(state) { state.syndicates ??= { news: [], spawned: {} }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    state.syndicates ??= { news: [], spawned: {} };
    // Its own stream, so history's underworld doesn't reshuffle the rest of a life.
    const rng = new Random(((state.world?.seed ?? 1) * 4241 + currentYear(state) * 613 + 0x0e) >>> 0);
    news(ctx);
    if (state.character.age < 16 || !state.underworld) return;
    eraShift(ctx, rng);
    insideYear(ctx, rng);
  },
  resolvers: {
    consigliere(ctx, data, optionId) {
      const me = meOf(ctx.state);
      if (!me) return;
      if (optionId !== 'yes') return ctx.log('You thanked the boss and kept your crew.', '🙏', 'info');
      me.consigliere = true;
      me.rank = Math.max(me.rank, 3);
      (me.history ??= []).push({ age: ctx.state.character.age, rank: 'Consigliere' });
      ctx.log('You are the consigliere now. The boss listens to you; the soldiers bring you their quarrels.', '🕊️', 'milestone');
    },
    yubitsume(ctx, data, optionId) {
      const { state, rng } = ctx;
      const me = meOf(state);
      if (!me) return;
      if (optionId === 'cut') {
        me.trust = Math.min(100, me.trust + 30);
        me.fingers = (me.fingers ?? 0) + 1;
        ctx.stat('health', -rng.int(3, 8));
        return ctx.log('You wrapped the joint in a white cloth and presented it to the oyabun with both hands. He accepted it.', '🎴', 'warn');
      }
      me.trust = Math.max(0, me.trust - 5);
      return ctx.log('You bowed low and apologised. It wasn\'t enough.', '🙇', 'warn');
    },
  },
};
