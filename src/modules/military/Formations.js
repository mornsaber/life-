/**
 * How armies were actually organised, by country and year.
 *
 *  - Arm of service: infantry, armour, cavalry, artillery, engineers, signals and the rest. Each arm
 *    has its own unit shape (a battery of troops, a squadron of troops, a company of platoons).
 *  - Era-correct real units with lineage: what the regiment was called that year, the honours it
 *    carried, what it was amalgamated into; Black Americans in segregated units until integration.
 *  - The chain above the unit: brigade, division, corps, army, army group in a world war; a
 *    department, a command or a military district in peace.
 *  - War and peace establishment: companies at strength in war, understrength in peace, cadre
 *    units in the Soviet reserve.
 *  - Political officers in the armies of one-party states.
 *  - Arm colours (Waffenfarbe) on the shoulder strap.
 *  - Rank by appointment: a Commonwealth captain commanding a company is an acting major; local
 *    rank for a post abroad; temporary rank in the world wars; brevets for gallantry.
 *  - Posting cycles: the regimental system (you stay with your regiment and it moves), American
 *    three-year PCS moves, long Soviet postings.
 *
 * svc.regiment (lineage id you belong to), org.lineage, org.chain, org.establishment, org.raised
 */
import { LINEAGES, FORMATIONS } from './data/Lineages.js';
import { MOS } from './MOS.js';
import { eraYear, yearNow } from '../world/Eras.js';
import { warIn } from '../world/War.js';
import { ancestryOf } from '../people/Ancestry.js';
import { clamp } from '../../core/Random.js';

export const CW = ['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'ZA', 'IE', 'LK', 'BD'];
const famOf = (branch) => (branch === 'marines' ? 'marines' : branch === 'navy' || branch === 'coastguard' ? 'naval' : branch === 'airforce' || branch === 'spaceforce' ? 'air' : 'ground');
const BY_ID = Object.fromEntries(LINEAGES.map((e) => [e.id, e]));
export const lineageById = (id) => BY_ID[id] ?? null;

const ord = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'][n] ?? String(n);
const frOrd = (n) => (n === 1 ? '1er' : `${n}e`);
const frOrdF = (n) => (n === 1 ? '1re' : `${n}e`);

/* ------------------------------------------------------------------ */
/* Arm of service                                                      */
/* ------------------------------------------------------------------ */

/** Your arm of service, from your job. */
export function armOf(svc) {
  if (!svc) return 'infantry';
  const fam = famOf(svc.branch);
  if (fam === 'naval' || fam === 'air') return fam;
  const t = MOS[svc.mos]?.title ?? '';
  if (/Cannon|Artiller|Fire Support|Rocket|MLRS|HIMARS|Gunner/i.test(t)) return 'artillery';
  if (/Air Defen/i.test(t)) return 'artillery';
  if (/Tank|Armor|Armour/i.test(t)) return 'armour';
  if (/Cavalry|Scout/i.test(t)) return 'cavalry';
  if (/Signal|Network|Communicat|Radio|Satellite/i.test(t)) return 'signals';
  if (/Military Police|CID/i.test(t)) return 'police';
  return { engineer: 'engineers', medic: 'medical', medical: 'medical', logistics: 'logistics', aviation: 'aviation', intel: 'intel', cyber: 'signals', legal: 'legal', chaplain: 'chaplain' }[svc.specialty] ?? 'infantry';
}
export const ARM_NAMES = { infantry: 'Infantry', armour: 'Armour', cavalry: 'Cavalry', artillery: 'Artillery', engineers: 'Engineers', signals: 'Signals', police: 'Military Police', medical: 'Medical', logistics: 'Logistics', aviation: 'Aviation', intel: 'Intelligence', legal: 'Legal', chaplain: 'Chaplains', naval: 'Naval service', air: 'Air service' };

/* ------------------------------------------------------------------ */
/* Unit shapes and billet titles by arm                                */
/* ------------------------------------------------------------------ */

const shapeKey = (nation) => (CW.includes(nation) ? 'CW' : nation === 'US' || !nation ? 'US' : nation);
/** What each level of a unit is called in this arm (squad, platoon, company, battalion), or null. */
export function armShape(nation, arm, y = eraYear()) {
  const k = shapeKey(nation);
  const S = {
    US: { artillery: { squad: 'Section', platoon: 'Platoon', company: 'Battery', battalion: 'Battalion' }, cavalry: { squad: 'Section', platoon: 'Platoon', company: 'Troop', battalion: 'Squadron' }, armour: { squad: 'Crew', platoon: 'Platoon', company: 'Company', battalion: 'Battalion' } },
    CW: {
      artillery: { squad: 'Detachment', platoon: 'Troop', company: 'Battery', battalion: y < 1938 ? 'Brigade' : 'Regiment' },
      armour: { squad: 'Crew', platoon: 'Troop', company: 'Squadron', battalion: 'Regiment' },
      cavalry: { squad: 'Section', platoon: 'Troop', company: 'Squadron', battalion: 'Regiment' },
      engineers: y >= 1947 ? { squad: 'Section', platoon: 'Troop', company: 'Squadron', battalion: 'Regiment' } : { squad: 'Section', platoon: 'Section', company: 'Field Company', battalion: 'Divisional Engineers' },
      signals: y >= 1920 ? { squad: 'Detachment', platoon: 'Troop', company: 'Squadron', battalion: 'Regiment' } : null,
    },
    DE: {
      artillery: { squad: 'Geschützbedienung', platoon: 'Zug', company: 'Batterie', battalion: y < 1956 ? 'Abteilung' : 'Bataillon' },
      armour: { squad: 'Panzerbesatzung', platoon: 'Zug', company: 'Kompanie', battalion: y < 1956 ? 'Abteilung' : 'Bataillon' },
      cavalry: y < 1945 ? { squad: 'Gruppe', platoon: 'Zug', company: 'Schwadron', battalion: 'Regiment' } : null,
    },
    FR: {
      artillery: { squad: 'Pièce', platoon: 'Section', company: 'Batterie', battalion: 'Régiment' },
      armour: { squad: 'Équipage', platoon: 'Peloton', company: 'Escadron', battalion: 'Régiment' },
      cavalry: { squad: 'Équipage', platoon: 'Peloton', company: 'Escadron', battalion: 'Régiment' },
    },
    RU: {
      artillery: { squad: 'Gun crew', platoon: 'Platoon', company: 'Battery', battalion: 'Battalion (divizion)' },
      armour: { squad: 'Tank crew', platoon: 'Platoon', company: 'Company', battalion: 'Battalion' },
      cavalry: { squad: 'Section', platoon: 'Platoon', company: 'Squadron (eskadron)', battalion: 'Regiment' },
    },
  };
  return S[k]?.[arm] ?? null;
}

const ARM_BILLETS = {
  US: {
    artillery: { member: 'Cannon Crewmember', teamLeader: 'Gunner', squadLeader: 'Section Chief', platoonLeader: 'Firing Platoon Leader', xo: 'Battery Executive Officer', companyCommander: 'Battery Commander' },
    cavalry: { member: 'Cavalry Scout', squadLeader: 'Section Sergeant', platoonLeader: 'Scout Platoon Leader', xo: 'Troop Executive Officer', companyCommander: 'Troop Commander', battalionCommander: 'Squadron Commander' },
    armour: { member: 'Tank Crewman', teamLeader: 'Gunner', squadLeader: 'Tank Commander', platoonLeader: 'Tank Platoon Leader', companyCommander: 'Tank Company Commander' },
  },
  CW: {
    artillery: { member: 'Gunner', teamLeader: 'Layer', squadLeader: 'Number One (gun detachment commander)', platoonSergeant: 'Troop Sergeant', platoonLeader: 'Troop Commander', xo: 'Battery Captain', companyCommander: 'Battery Commander', firstSergeant: 'Battery Sergeant Major' },
    armour: { member: 'Trooper', teamLeader: 'Gunner', squadLeader: 'Crew Commander', platoonSergeant: 'Troop Sergeant', platoonLeader: 'Troop Leader', xo: 'Squadron Second-in-Command', companyCommander: 'Squadron Leader', firstSergeant: 'Squadron Sergeant Major' },
    cavalry: { member: 'Trooper', squadLeader: 'Section Corporal', platoonSergeant: 'Troop Sergeant', platoonLeader: 'Troop Leader', xo: 'Squadron Second-in-Command', companyCommander: 'Squadron Leader', firstSergeant: 'Squadron Sergeant Major' },
    engineers: { member: 'Sapper', squadLeader: 'Section Commander', platoonSergeant: 'Troop Sergeant', platoonLeader: 'Troop Commander', xo: 'Squadron Second-in-Command', companyCommander: 'Officer Commanding, Field Squadron', firstSergeant: 'Squadron Sergeant Major' },
    signals: { member: 'Signaller', squadLeader: 'Detachment Commander', platoonSergeant: 'Troop Sergeant', platoonLeader: 'Troop Commander', companyCommander: 'Officer Commanding, Signal Squadron', firstSergeant: 'Squadron Sergeant Major' },
  },
  DE: {
    artillery: { member: 'Kanonier', squadLeader: 'Geschützführer', companyCommander: 'Batteriechef', firstSergeant: 'Hauptfeldwebel der Batterie' },
    armour: { member: 'Panzerschütze', squadLeader: 'Panzerkommandant', companyCommander: 'Kompaniechef' },
    cavalry: { member: 'Reiter', companyCommander: 'Schwadronchef' },
  },
  FR: {
    artillery: { member: 'Canonnier', squadLeader: 'Chef de pièce', platoonLeader: 'Chef de section', companyCommander: 'Commandant de batterie' },
    armour: { member: 'Équipier', squadLeader: 'Chef de char', platoonLeader: 'Chef de peloton', companyCommander: 'Commandant d\'escadron' },
    cavalry: { member: 'Cavalier', squadLeader: 'Chef d\'équipage', platoonLeader: 'Chef de peloton', companyCommander: 'Commandant d\'escadron' },
  },
};
/** A billet's title in your arm (undefined: no arm-specific title). Ground units only. */
export function armBillet(nation, branch, arm, billet) {
  if (famOf(branch) !== 'ground') return undefined;
  return ARM_BILLETS[shapeKey(nation)]?.[arm]?.[billet];
}

/* ------------------------------------------------------------------ */
/* Arm colours                                                         */
/* ------------------------------------------------------------------ */

const DE_WAFFEN = (y) => ({
  infantry: y >= 1956 ? ['Jägergrün', '#2e7d32'] : ['Weiß', '#f2f2f2'], armour: ['Rosa', '#e79bb5'], cavalry: ['Goldgelb', '#e0a800'], artillery: ['Hochrot', '#c8102e'],
  engineers: ['Schwarz', '#151515'], signals: ['Zitronengelb', '#f2e14c'], medical: ['Dunkelblau', '#1b2a6b'], logistics: ['Hellblau', '#7fb3d5'], police: ['Orange', '#e8772e'], aviation: ['Hellgrau', '#b8bec4'], intel: ['Zitronengelb', '#f2e14c'],
});
const SU_COLOURS = { infantry: ['Crimson', '#b0123f'], armour: ['Red on black', '#c8102e'], artillery: ['Red on black', '#c8102e'], cavalry: ['Dark blue', '#1f4fa8'], engineers: ['Black', '#151515'], signals: ['Black', '#151515'], aviation: ['Sky blue', '#4fa3e0'], medical: ['Crimson', '#b0123f'], logistics: ['Crimson', '#b0123f'], police: ['Red', '#c8102e'], intel: ['Crimson', '#b0123f'] };
const US_COLOURS = { infantry: ['Light blue', '#7fb2e0'], artillery: ['Scarlet', '#cc2128'], cavalry: ['Yellow', '#f2c100'], armour: ['Yellow', '#f2c100'], engineers: ['Scarlet and white', '#cc2128'], signals: ['Orange and white', '#f58025'], medical: ['Maroon and white', '#7a1f3d'], logistics: ['Buff', '#d8b98a'], aviation: ['Ultramarine and golden orange', '#2a3f9e'], police: ['Green and yellow', '#1e5631'], intel: ['Oriental blue and silver grey', '#1e6fb0'], legal: ['Dark blue and white', '#1b2a6b'], chaplain: ['Black', '#151515'] };
/** Your arm's colour: { name, hex } (Waffenfarbe in Germany, branch colours in America, Soviet piping), or null. */
export function armColour(nation, arm, y = eraYear()) {
  let c = null;
  if (nation === 'DE' || nation === 'AT') c = y >= 1919 ? DE_WAFFEN(y)[arm] : null;
  else if (['RU', 'UA', 'BY', 'PL', 'CZ', 'HU', 'BG', 'RO'].includes(nation)) c = y >= 1935 ? SU_COLOURS[arm] : null;
  else if (!nation || nation === 'US') c = y >= 1902 ? US_COLOURS[arm] : null;
  return c ? { name: c[0], hex: c[1] } : null;
}

/* ------------------------------------------------------------------ */
/* Real units and their lineage                                        */
/* ------------------------------------------------------------------ */

export const nameIn = (e, y) => e?.names.find(([a, b]) => y >= a && y < b)?.[2] ?? null;
const existsIn = (e, y) => Boolean(nameIn(e, y));
const predecessors = (e) => LINEAGES.filter((x) => x.into === e.id);
/** Honours a unit carries in year y: its own and those of the regiments amalgamated into it. */
export function honoursOf(e, y, seen = new Set()) {
  if (!e || seen.has(e.id)) return [];
  seen.add(e.id);
  const own = (e.honours ?? []).filter(([, yr]) => yr <= y).map(([h]) => h);
  const inherited = predecessors(e).flatMap((p) => honoursOf(p, y, seen));
  return [...new Set([...own, ...inherited])];
}
/** Earlier names and amalgamated regiments, for the lineage card. */
export function lineageOf(e, y) {
  if (!e) return null;
  const formerNames = e.names.filter(([a]) => a <= y).map(([a, , n]) => ({ from: a, name: n })).filter((x) => x.name !== nameIn(e, y));
  const amalgamated = predecessors(e).filter((p) => p.names[0][0] <= y).map((p) => ({ name: p.names.at(-1)[2], until: p.names.at(-1)[1] }));
  return { founded: e.names[0][0], formerNames, amalgamated, honours: honoursOf(e, y) };
}

/** Units are segregated for Black Americans until the services integrated. */
function segregatedFor(state, nation, fam, y) {
  if (nation !== 'US') return false;
  const until = fam === 'air' ? 1949 : fam === 'naval' ? 1949 : fam === 'marines' ? 1952 : 1952;
  if (y >= until) return false;
  try { return ancestryOf(state) === 'black'; } catch { return false; }
}

/** A real unit for you this year, or null. Your own regiment if it still stands. */
export function pickLineage(state, svc, rng) {
  const nation = svc.nation ?? 'US';
  const fam = famOf(svc.branch);
  const arm = armOf(svc);
  const y = yearNow(state);
  if (svc.regiment && existsIn(BY_ID[svc.regiment], y) && fam !== 'naval' && fam !== 'air') return BY_ID[svc.regiment];
  const seg = segregatedFor(state, nation, fam, y);
  const fits = (e, f) => e.nation === nation && e.family === f && (f === 'naval' || f === 'air' || e.arm === arm) && existsIn(e, y) && Boolean(e.segregated) === seg && Boolean(e.colonial) === Boolean(svc.colonial);
  let list = LINEAGES.filter((e) => fits(e, fam));
  if (!list.length && fam === 'marines') list = LINEAGES.filter((e) => fits(e, 'ground'));
  return list.length ? rng.pick(list) : null;
}

/** The unit's full name from its lineage: "2nd Battalion, The Black Watch", "4th Royal Tank Regiment". */
export function unitTitle(e, y, bn) {
  const name = nameIn(e, y);
  if (!e.multi) return name;
  if (e.nation === 'GB' && e.arm === 'armour' && y >= 1939) return `${ord(bn)} ${name}`;
  if (e.arm === 'artillery') return e.nation === 'US' ? `${ord(bn)} Battalion, ${name}` : y < 1938 ? `${roman(bn * 7)} Brigade, ${name}` : `${bn * 7} Field Regiment, Royal Artillery`;
  if (e.arm === 'engineers') return y < 1947 ? `${bn + 22} Field Company, Royal Engineers` : `${bn * 11} Engineer Regiment`;
  if (e.arm === 'signals') return y >= 1959 ? `${bn + 1} Signal Regiment` : `${ord(bn)} Divisional Signals, ${name}`;
  if (e.nation === 'US' && e.family === 'ground' && y < 1898) return name;
  if (e.nation === 'US' && e.family === 'ground' && e.arm === 'infantry' && y >= 1957 && y < 1963) return `${ord(bn)} Battle Group, ${name}`;
  if (e.arm === 'cavalry' && e.nation === 'US' && y >= 1963) return `${ord(bn)} Squadron, ${name}`;
  return `${ord(bn)} Battalion, ${name}`;
}

/** A plausible unit name of the period when no real one fits. */
export function periodUnitName(nation, branch, arm, y, rng, forceName = 'National Forces') {
  const fam = famOf(branch);
  const n = rng.int(2, 60);
  const bn = rng.int(1, 3);
  if (fam === 'naval') {
    const p = { US: 'USS', GB: 'HMS', CA: 'HMCS', AU: 'HMAS', NZ: 'HMNZS', IN: 'INS' }[nation];
    const names = ['Valiant', 'Resolute', 'Intrepid', 'Vigilant', 'Endeavour', 'Defender', 'Swift', 'Dauntless'];
    if (p && !(nation === 'IN' && y < 1950)) return `${p} ${rng.pick(names)}`;
    return `${rng.pick(['1st', '2nd', '3rd'])} Flotilla, ${forceName}`;
  }
  if (fam === 'air') {
    if (nation === 'US') return y < 1942 ? `${ord(n)} ${y < 1918 ? 'Aero' : 'Pursuit'} Squadron` : `${ord(n)} ${rng.pick(['Fighter', 'Bombardment', 'Airlift'])} Squadron`;
    if (CW.includes(nation)) return y < 1918 ? `No. ${n} Squadron, ${nation === 'AU' ? 'Australian Flying Corps' : 'Royal Flying Corps'}` : `No. ${n} Squadron`;
    if (nation === 'DE') return y < 1919 ? `Jagdstaffel ${n}` : y < 1946 ? `Jagdgeschwader ${n}` : `Lufttransportgeschwader ${60 + bn}`;
    return `${ord(n)} Squadron, ${forceName}`;
  }
  if (nation === 'US') {
    if (arm === 'signals') return `${ord(n)} Signal ${y >= 1917 ? 'Battalion' : 'Company'}`;
    if (arm === 'medical') return `${ord(n)} Medical ${y >= 1917 ? 'Battalion' : 'Company'}`;
    if (arm === 'logistics') return y >= 2006 ? `${ord(n)} Brigade Support Battalion` : y >= 1940 ? `${ord(n)} Quartermaster Battalion` : `${ord(n)} Quartermaster Company`;
    if (arm === 'aviation') return y >= 1983 ? `${ord(bn)} Battalion, ${ord(n + 100)} Aviation Regiment` : `${ord(n)} Aviation Company`;
    if (arm === 'police') return y >= 1941 ? `${ord(n + 500)} Military Police Battalion` : `${ord(n)} Provost Guard Company`;
    if (arm === 'intel') return y >= 1962 ? `${ord(n + 100)} Military Intelligence Battalion` : `${ord(n)} Counter Intelligence Corps Detachment`;
    if (arm === 'engineers') return `${ord(n)} Engineer Battalion`;
    if (y >= 1957 && y < 1963 && arm === 'infantry') return `${ord(bn)} Battle Group, ${ord(n)} Infantry`;
    if (y < 1898) return `${ord(n % 25 + 1)} ${arm === 'cavalry' ? 'Cavalry' : arm === 'artillery' ? 'Artillery' : 'Infantry'} Regiment`;
    return `${ord(bn)} Battalion, ${ord(n)} ${arm === 'armour' ? 'Armor' : arm === 'artillery' ? 'Field Artillery' : arm === 'cavalry' ? 'Cavalry' : 'Infantry'} Regiment`;
  }
  if (CW.includes(nation)) {
    const corps = { signals: y >= 1920 ? 'Royal Corps of Signals' : 'Royal Engineers Signal Service', medical: 'Royal Army Medical Corps', logistics: y >= 1993 ? 'Royal Logistic Corps' : y >= 1965 ? 'Royal Corps of Transport' : 'Royal Army Service Corps', police: 'Royal Military Police', intel: 'Intelligence Corps', aviation: y >= 1957 ? 'Army Air Corps' : 'Glider Pilot Regiment' }[arm];
    const pre = nation === 'GB' ? '' : { CA: 'Royal Canadian ', AU: 'Royal Australian ', NZ: 'Royal New Zealand ', IN: 'Indian ' }[nation] ?? '';
    if (corps) return `${ord(n % 20 + 1)} ${arm === 'medical' ? 'Field Ambulance' : arm === 'signals' ? (y >= 1959 ? 'Signal Regiment' : 'Divisional Signals') : 'Company'}, ${pre ? corps.replace(/^Royal /, pre) : corps}`;
    if (nation === 'GB' && y < 1881) return `The ${ord(n)} Regiment of Foot`;
    return `${ord(bn)} Battalion, ${forceName}`;
  }
  if (nation === 'DE') {
    if (y < 1919) return `${arm === 'artillery' ? 'Feldartillerie' : arm === 'cavalry' ? 'Ulanen' : arm === 'engineers' ? 'Pionier-Bataillon' : 'Infanterie'}${arm === 'engineers' ? '' : '-Regiment'} Nr. ${n + 100}`;
    if (y < 1935) return `${arm === 'artillery' ? 'Artillerie' : arm === 'cavalry' ? 'Reiter' : 'Infanterie'}-Regiment ${n % 21 + 1}`;
    if (y < 1946) return arm === 'armour' ? `Panzer-Regiment ${n}` : arm === 'artillery' ? `Artillerie-Regiment ${n}` : arm === 'engineers' ? `Pionier-Bataillon ${n}` : arm === 'signals' ? `Nachrichten-Abteilung ${n}` : `${y >= 1942 ? 'Grenadier' : 'Infanterie'}-Regiment ${n}`;
    return arm === 'armour' ? `Panzerbataillon ${n + 200}` : arm === 'artillery' ? `Artilleriebataillon ${n + 100}` : arm === 'engineers' ? `Panzerpionierbataillon ${n + 100}` : arm === 'signals' ? `Fernmeldebataillon ${n + 200}` : arm === 'medical' ? `Sanitätsregiment ${bn}` : arm === 'logistics' ? `Logistikbataillon ${n + 400}` : `${rng.pick(['Jäger', 'Panzergrenadier'])}bataillon ${n + 100}`;
  }
  if (nation === 'FR') return arm === 'armour' || arm === 'cavalry' ? `${frOrd(n % 12 + 1)} régiment de ${rng.pick(['dragons', 'cuirassiers', 'chasseurs', 'hussards'])}` : arm === 'artillery' ? `${frOrd(n)} régiment d'artillerie` : arm === 'engineers' ? `${frOrd(n % 20 + 1)} régiment du génie` : arm === 'signals' ? `${frOrd(n % 50 + 1)} régiment de transmissions` : `${frOrd(n)} régiment d'infanterie`;
  if (nation === 'RU') {
    if (y < 1918) return `${ord(n + 100)} ${arm === 'artillery' ? 'Artillery Brigade' : arm === 'cavalry' ? 'Dragoon Regiment' : 'Infantry Regiment'}`;
    const gd = y >= 1941 && rng.chance(0.3) ? 'Guards ' : '';
    return arm === 'armour' ? `${ord(n + 100)} ${gd}Tank Regiment` : arm === 'artillery' ? `${ord(n + 100)} ${gd}Artillery Regiment` : arm === 'cavalry' && y < 1955 ? `${ord(n + 100)} ${gd}Cavalry Regiment` : arm === 'engineers' ? `${ord(n + 100)} Engineer Battalion` : y >= 2009 && y < 2013 ? `${ord(n)} ${gd}Motor Rifle Brigade` : `${ord(n + 100)} ${gd}${y >= 1957 ? 'Motor Rifle' : 'Rifle'} Regiment`;
  }
  return `${ord(bn)} Battalion, ${forceName}`;
}

/* ------------------------------------------------------------------ */
/* The chain above the unit                                            */
/* ------------------------------------------------------------------ */

const WORLD_WAR = /^ww[12]$/;
function levelsFor(nation, fam, y, war) {
  const big = war && (WORLD_WAR.test(war.id ?? '') || war.big);
  if (fam === 'naval') return ['fleet'];
  if (fam === 'air') return nation === 'US' ? (y >= 1941 ? ['wing', 'airForce', 'majorCommand'] : ['airCommand']) : CW.includes(nation) ? (y >= 1936 ? ['station', 'group', 'airCommand'] : ['wing', 'airCommand']) : ['wing', 'airCommand'];
  if (nation === 'US' || !nation) {
    if (y < 1861) return ['department'];
    if (y < 1866) return ['brigade', 'division', 'corps', 'army'];
    if (y < 1917) return war ? ['brigade', 'division', 'corps'] : ['department'];
    if (y < 1920) return ['brigade', 'division', 'corps', 'army', 'armyGroup'];
    if (y < 1941) return ['brigade', 'division', 'corpsArea'];
    if (y < 1946) return ['division', 'corps', 'army', 'armyGroup'];
    if (y < 1957) return ['division', 'corps', 'army'];
    if (y < 1963) return ['division', 'corps'];
    return ['brigade', 'division', 'corps'];
  }
  if (CW.includes(nation)) {
    if (y < 1902) return ['command'];
    if (big) return ['brigade', 'division', 'corps', 'army', 'armyGroup'];
    return y < 1946 || y >= 1994 ? ['brigade', 'division', 'command'] : ['brigade', 'division', 'army'];
  }
  if (nation === 'DE') {
    if (y < 1919) return big ? ['brigade', 'division', 'corps', 'army'] : ['brigade', 'division', 'corps'];
    if (y < 1935) return ['division'];
    if (y < 1946) return big ? ['division', 'corps', 'army', 'armyGroup'] : ['division', 'corps'];
    return y < 1995 ? ['brigade', 'division', 'corps'] : ['brigade', 'division', 'command'];
  }
  if (nation === 'RU') {
    if (y < 1918) return big ? ['division', 'corps', 'army', 'armyGroup'] : ['division', 'corps'];
    if (big) return ['division', 'corps', 'army', 'armyGroup'];
    return y >= 2009 && y < 2013 ? ['army', 'district'] : ['division', 'army', 'district'];
  }
  if (nation === 'FR') return big ? ['brigade', 'division', 'corps', 'army'] : ['brigade', 'division'];
  return ['brigade', 'division'];
}

const US_DEPTS = (y) => (y < 1853 ? ['Department of the West', 'Department of the East', 'Western Department'] : y < 1861 ? ['Department of Texas', 'Department of the West', 'Department of the Pacific', 'Department of New Mexico'] : ['Department of the Missouri', 'Department of Dakota', 'Department of Texas', 'Department of the East', 'Department of the Columbia', 'Department of Arizona']);
const FLEETS = {
  US: (y, rng) => (y < 1907 ? rng.pick(['North Atlantic Squadron', 'Asiatic Squadron', 'Pacific Squadron', 'European Squadron']) : y < 1943 ? rng.pick(['Atlantic Fleet', 'Pacific Fleet', 'Asiatic Fleet']) : rng.pick(y >= 1950 ? ['Sixth Fleet', 'Seventh Fleet', 'Second Fleet', 'Third Fleet'] : ['Third Fleet', 'Fifth Fleet', 'Seventh Fleet', 'Atlantic Fleet'])),
  GB: (y, rng) => (y >= 1914 && y < 1919 ? 'Grand Fleet' : y >= 1971 ? 'The Fleet (Fleet Command)' : rng.pick(y >= 1944 && y < 1946 ? ['Home Fleet', 'British Pacific Fleet'] : ['Home Fleet', 'Mediterranean Fleet', y < 1902 ? 'Channel Fleet' : 'China Station'])),
  DE: (y) => (y < 1919 ? 'Hochseeflotte' : y < 1946 ? 'Kriegsmarine, Flottenkommando' : 'Flottenkommando'),
  RU: (y, rng) => rng.pick(y < 1918 ? ['Baltic Fleet', 'Black Sea Fleet', 'Pacific Squadron'] : ['Northern Fleet', 'Baltic Fleet', 'Black Sea Fleet', 'Pacific Fleet']),
  JP: (y) => (y < 1946 ? 'Combined Fleet' : 'Self-Defense Fleet'),
  FR: (y, rng) => rng.pick(['Escadre de la Méditerranée', 'Escadre de l\'Atlantique']),
};
const AIR_TOP = {
  US: (y, lvl, rng) => (lvl === 'airCommand' ? (y < 1926 ? 'Air Service, U.S. Army' : y < 1935 ? 'Air Corps, U.S. Army' : 'GHQ Air Force') : lvl === 'wing' ? `${ord(rng.int(1, 99))} ${y < 1947 ? 'Bombardment' : 'Fighter'} Wing` : lvl === 'airForce' ? rng.pick(y < 1947 ? ['Eighth Air Force', 'Ninth Air Force', 'Fifth Air Force', 'Fifteenth Air Force'] : ['Eighth Air Force', 'Ninth Air Force', 'Twelfth Air Force', 'Fifth Air Force', 'Third Air Force']) : y < 1947 ? 'U.S. Army Air Forces' : y < 1992 ? rng.pick(['Strategic Air Command', 'Tactical Air Command', 'U.S. Air Forces in Europe', y < 1966 ? 'Military Air Transport Service' : 'Military Airlift Command', ...(y < 1980 ? ['Air Defense Command'] : [])]) : rng.pick(['Air Combat Command', 'Air Mobility Command', 'Air Force Global Strike Command', 'U.S. Air Forces in Europe'])),
  CW: (y, lvl, rng) => (lvl === 'station' ? `RAF ${rng.pick(['Coningsby', 'Marham', 'Lossiemouth', 'Brize Norton', 'Northolt', 'Leuchars', 'Waddington'])}` : lvl === 'group' ? `No. ${rng.pick([1, 2, 11, 12, 38])} Group` : lvl === 'wing' ? `${roman(rng.int(1, 9))} Wing, ${y < 1918 ? 'Royal Flying Corps' : 'RAF'}` : y < 1918 ? 'Royal Flying Corps in the Field' : y < 1936 ? 'Air Defence of Great Britain' : y < 1968 ? rng.pick(['Fighter Command', 'Bomber Command', 'Coastal Command', 'Transport Command']) : y < 2007 ? 'Strike Command' : 'Air Command'),
};

/** A generic formation name at this level. */
function genericLevel(nation, fam, level, y, rng) {
  const n = rng.int(1, 12);
  if (fam === 'naval') return FLEETS[nation]?.(y, rng) ?? 'Fleet Command';
  if (fam === 'air') return (nation === 'US' ? AIR_TOP.US : CW.includes(nation) ? AIR_TOP.CW : null)?.(y, level, rng) ?? (level === 'wing' ? `${ord(n)} Wing` : 'Air Command');
  if (level === 'department') return rng.pick(US_DEPTS(y));
  if ((nation === 'US' || !nation) && y >= 1861 && y < 1866) return { brigade: `${ord(n)} Brigade`, division: `${ord(n % 4 + 1)} Division`, corps: `${roman(n + 1)} Corps`, army: rng.pick(['Army of the Potomac', 'Army of the Cumberland', 'Army of the Tennessee', 'Army of the James', 'Army of the Ohio']) }[level];
  if ((nation === 'US' || !nation) && level === 'armyGroup') return null;
  if (level === 'corpsArea') return `${rng.pick(['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'])} Corps Area`;
  if (nation === 'DE') return { brigade: y < 1919 ? `${n}. Infanterie-Brigade` : `Panzergrenadierbrigade ${n + 10}`, division: `${n}. ${y >= 1956 ? 'Panzergrenadierdivision' : 'Infanterie-Division'}`, corps: `${roman(y < 1946 ? n : n % 3 + 1)}. ${y < 1946 ? 'Armeekorps' : 'Korps'}`, army: `${n}. Armee`, armyGroup: `Heeresgruppe ${rng.pick(['Nord', 'Süd', 'Mitte', 'B'])}`, command: 'Kommando Heer' }[level];
  if (nation === 'FR') return { brigade: `${frOrdF(n)} brigade ${y >= 1999 ? rng.pick(['mécanisée', 'blindée', 'd\'infanterie de montagne']) : 'd\'infanterie'}`, division: `${frOrdF(n + 10)} division d'infanterie`, corps: `${frOrd(n)} corps d'armée`, army: `${frOrdF(n)} Armée` }[level];
  if (nation === 'RU') return { division: `${ord(n * 10 + 7)} ${y >= 1941 && rng.chance(0.4) ? 'Guards ' : ''}${y >= 1957 ? 'Motor Rifle' : 'Rifle'} Division`, corps: `${ord(n)} Rifle Corps`, army: `${ord(n + 20)} Army`, armyGroup: y < 1918 ? `${rng.pick(['Northern', 'Western', 'South-Western'])} Front` : `${rng.pick(['1st Ukrainian', '2nd Belorussian', 'Leningrad', 'Volkhov', 'Bryansk'])} Front`, district: `${rng.pick(['Moscow', y < 1924 ? 'Petrograd' : 'Leningrad', 'Belorussian', 'Carpathian', 'Far Eastern', 'Volga', 'Siberian'])} Military District` }[level];
  if (CW.includes(nation)) return { brigade: `${ord(n + 3)} ${y >= 1946 ? 'Infantry' : 'Infantry'} Brigade`, division: `${ord(n)} ${nation === 'GB' ? '' : { CA: 'Canadian ', AU: 'Australian ', NZ: 'New Zealand ', IN: 'Indian ' }[nation] ?? ''}${y >= 1939 && y < 1946 ? 'Infantry ' : ''}Division`, corps: `${roman(n)} Corps`, army: y >= 1946 && y < 1994 && nation === 'GB' ? 'British Army of the Rhine' : `${rng.pick(['First', 'Second', 'Third', 'Fourth', 'Fifth'])} Army`, armyGroup: 'Army Group HQ', command: y >= 1995 ? 'Land Forces' : rng.pick(['Southern Command', 'Northern Command', 'Eastern Command', 'Western Command', 'Scottish Command']) }[level];
  return { brigade: `${ord(n)} ${nation === 'US' || !nation ? 'Infantry ' : ''}Brigade${nation === 'US' && y >= 2004 ? ' Combat Team' : ''}`, division: `${ord(n)} Infantry Division`, corps: `${roman(n)} Corps`, army: `${rng.pick(['First', 'Third', 'Sixth', 'Eighth'])} Army`, armyGroup: `${ord(n + 5)} Army Group` }[level];
}

const LEVEL_WORDS = { brigade: 'Brigade', division: 'Division', corps: 'Corps', army: 'Army', armyGroup: 'Army group', command: 'Command', department: 'Department', corpsArea: 'Corps area', district: 'Military district', fleet: 'Fleet', wing: 'Wing', station: 'Station', group: 'Group', airForce: 'Numbered air force', majorCommand: 'Major command', airCommand: 'Command' };
/** The formations above your unit, lowest first: [{ level, word, name }]. */
export function formationChain(state, svc, rng, war = null, e = null) {
  const nation = svc.nation ?? 'US';
  const fam = famOf(svc.branch);
  const y = yearNow(state);
  const arm = armOf(svc);
  let theatre = null;
  const own = e ? nameIn(e, y) ?? '' : '';
  const div = e?.div?.find(([a, b]) => y >= a && y < b)?.[2] ?? null;
  const hasDiv = /Division|Brigade$/.test(own);
  const hasWing = /Wing|Group\b/.test(own);
  return levelsFor(nation, fam, y, war).filter((l) => !(hasDiv && (l === 'division' || l === 'brigade')) && !(hasWing && l === 'wing')).map((level) => {
    if (level === 'division' && div) {
      theatre = war ? FORMATIONS.find((f) => f.name === div)?.theatre ?? null : null;
      return { level, word: /Brigade/.test(div) ? 'Brigade' : 'Division', name: div };
    }
    const real = FORMATIONS.filter((f) => f.nation === nation && f.level === level && y >= f.from && y < f.to && (!f.war || war) && (!f.marines === (fam !== 'marines') || level !== 'division') && (!theatre || !f.theatre || f.theatre === theatre) && (!f.armour || arm === 'armour' || arm === 'cavalry') && Boolean(f.segregated) === segregatedFor(state, nation, fam, y));
    const f = real.length && rng.chance(0.75) ? rng.pick(real) : null;
    if (f?.theatre && war) theatre = f.theatre;
    return { level, word: LEVEL_WORDS[level] ?? level, name: f?.name ?? genericLevel(nation, fam, level, y, rng) };
  }).filter((l) => l.name);
}

/* ------------------------------------------------------------------ */
/* Political officers                                                  */
/* ------------------------------------------------------------------ */

/** The political officer at your unit's headquarters, or null where there was none. */
export function politicalOfficerTitle(nation, y = eraYear()) {
  if (nation === 'RU') return y < 1918 ? null : y < 1942 ? 'Military Commissar (voyenkom)' : y < 1991 ? 'Deputy Commander for Political Affairs (zampolit)' : y < 2018 ? 'Deputy Commander for Work with Personnel' : 'Deputy Commander for Military-Political Work';
  if (nation === 'CN') return y >= 1949 ? 'Political Commissar' : null;
  if (nation === 'VN') return y >= 1945 ? 'Political Commissar (chính ủy)' : null;
  if (nation === 'KP') return y >= 1948 ? 'Political Officer' : null;
  if (nation === 'CU') return y >= 1960 ? 'Political Officer' : null;
  if (['PL', 'CZ', 'HU', 'BG'].includes(nation)) return y >= 1948 && y < 1990 ? 'Deputy Commander for Political Affairs' : null;
  if (nation === 'RO') return y >= 1948 && y < 1990 ? 'Deputy Commander for Political Affairs' : null;
  if (nation === 'DE') return y >= 1944 && y < 1945.5 ? 'Nationalsozialistischer Führungsoffizier (NSFO)' : null;
  return null;
}

/* ------------------------------------------------------------------ */
/* Establishment: war and peace                                        */
/* ------------------------------------------------------------------ */

/** A company's authorised strength in this army and year. */
export function companyEstablishment(nation, arm, y, atWar) {
  let n = y < 1900 ? 100 : y < 1919 ? (nation === 'US' ? 250 : 227) : y < 1939 ? 120 : y < 1946 ? (nation === 'US' ? 193 : nation === 'RU' ? 140 : 124) : y < 1991 ? 130 : 115;
  if (arm === 'armour') n = Math.round(n * 0.5);
  if (arm === 'artillery') n = Math.round(n * 0.75);
  if (arm === 'cavalry' && y < 1940) n = Math.round(n * 0.8);
  return atWar ? n : n;
}
/** How full a unit is kept: war strength in war; understrength between the wars; cadre in the Soviet reserve. */
export function manningFor(nation, y, atWar, category, rng) {
  if (atWar) return clamp(rng.float(nation === 'RU' && y < 1946 ? 0.4 : 0.65, 1), 0.3, 1);
  if (category === 'C') return rng.float(0.1, 0.3);
  if (category === 'B') return rng.float(0.5, 0.75);
  if (y >= 1919 && y < 1939) return rng.float(0.55, 0.75);
  return rng.float(0.82, 0.98);
}

/* ------------------------------------------------------------------ */
/* Posting cycles                                                      */
/* ------------------------------------------------------------------ */

/** How long you stay put, and how the army moves people. */
export function postingCycle(nation, branch, y) {
  const fam = famOf(branch);
  if (CW.includes(nation) && fam === 'ground') return { regimental: true, tour: [2, 5], text: 'the regimental system: you stay with your regiment, and the battalion moves station under the arms plot' };
  if (nation === 'RU') return { regimental: false, tour: [4, 6], text: 'long postings, often to a distant military district' };
  if (nation === 'DE' && y >= 1956) return { regimental: false, tour: [2, 4], text: 'officers are transferred every few years; NCOs often stay in one garrison' };
  if (nation === 'FR') return { regimental: true, tour: [3, 4], text: 'the annual posting plan (plan annuel de mutation); a soldier belongs to his régiment' };
  if (!nation || nation === 'US') return { regimental: false, tour: y < 1940 ? [3, 6] : [2, 3], text: y < 1940 ? 'regiments garrisoned for years at one post' : 'a permanent change of station every two or three years' };
  return { regimental: false, tour: [3, 4], text: 'a new posting every few years' };
}

/* ------------------------------------------------------------------ */
/* Identity for a new unit                                             */
/* ------------------------------------------------------------------ */

/** Name, lineage, chain and establishment for a unit you join this year. */
export function unitIdentity(state, svc, rng, forceName) {
  const y = yearNow(state);
  const nation = svc.nation ?? 'US';
  const arm = armOf(svc);
  const war = warIn(state, nation);
  const e = pickLineage(state, svc, rng);
  const bn = rng.int(1, 3);
  const name = e ? unitTitle(e, y, bn) : periodUnitName(nation, svc.branch, arm, y, rng, forceName);
  const category = nation === 'RU' && y >= 1960 && y < 1992 && !war ? rng.pick(['A', 'B', 'C', 'C']) : null;
  return { name, arm, lineageId: e?.id ?? null, raised: e?.raised ? (war?.id ?? e.raised) : war && (WORLD_WAR.test(war.id ?? '') || war.big) && !e && rng.chance(0.5) ? war.id : null, chain: formationChain(state, svc, rng, war, e), chainWar: war?.id ?? null, category };
}

/** Battalion numbers etc. for a raised (wartime) unit: Kitchener's service battalions, numbered divisions. */
export function raisedName(name, nation, y, rng) {
  if (CW.includes(nation) && y >= 1914 && y < 1919 && /^\d+\w\w Battalion, /.test(name)) return name.replace(/^\d+\w\w Battalion, /, `${ord(rng.int(8, 24))} (Service) Battalion, `);
  return name;
}
