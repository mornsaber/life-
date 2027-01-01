/**
 * Employer generation: size, benefits package, union presence and the
 * annual training & education budget that pays for sponsored credentials
 * and tuition assistance.
 *
 * Public employers' budgets float with their government's finances: a city's
 * fiscal health or federal political stability (owned by the public-service
 * module, read here).
 */
import { cityAgencies, pickAgency, agencyName } from '../world/CityAgencies.js';
import { localEmployer } from '../world/LocalEmployers.js';
import { stateEmployerFor, stateEnterpriseName, privateEmployerName, sectorOf } from '../world/Ownership.js';
import { REGIONS } from '../life/Regions.js';
import { EMPLOYER_SIZES } from './PayGrades.js';
import { STATES } from '../life/States.js';
import { attachOrg, orgOf } from '../org/Organizations.js';
import { cityPopulation, NATIONAL_POLICE, sizeForPlace } from '../org/Staffing.js';
import { GOV_SECTORS } from './Ladder.js';
import { rightToWork } from './LaborUnions.js';
import { lawValue } from '../politics/Laws.js';
import { unionLaw } from './BargainingUnits.js';
import { regionsInState, regionsIn } from '../life/Regions.js';
import { localUnionName, unionOfDay } from '../world/CountryLaw.js';
import { unionNameIn } from './UnionLife.js';
import { PENSION_PLANS, localPlanId } from '../retirement/PensionPlans.js';
import { isNationalService } from '../world/LocalAgencies.js';
import { UNIVERSITIES } from '../education/Universities.js';
import { COUNTRIES } from '../world/Countries.js';
import { periodEmployers, yearNow } from '../world/Eras.js';


export const cityName = (regionId) => (REGIONS[regionId] ?? REGIONS.midcity).name.split(',')[0].replace(/ (Bay Area|Metro(politan)? Area|Metroplex)$/, '');

export const stateNameOf = (regionId) => STATES[(REGIONS[regionId] ?? REGIONS.midcity).state].name;

/** Where a job with a duty station puts you (null = where you already live). */
/** Where a campus career exists: the cities of the country's maritime academies. */
export function campusRegions(regionId) {
  const cc = REGIONS[regionId]?.country ?? 'US';
  return [...new Set(Object.values(UNIVERSITIES).filter((u) => u.country === cc && u.pro?.includes('maritime') && REGIONS[u.region]).map((u) => u.region))];
}
const campusAt = (regionId) => Object.values(UNIVERSITIES).find((u) => u.region === regionId && u.pro?.includes('maritime'))?.name ?? null;

/** Is this place the national capital (where headquarters are)? */
export function isCapital(regionId) {
  const r = REGIONS[regionId];
  const cc = r?.country ?? 'US';
  if (cc === 'US') return regionId === 'dc';
  const capital = COUNTRIES[cc]?.capital;
  return Boolean(capital && String(r?.name ?? '').split(',')[0] === capital);
}
const HQ = /Headquarters|\bHQ\b/;
/** Headquarters sit in the capital: elsewhere, the agency's other offices. */
function headquartersHere(list, regionId) {
  // (US federal divisions — the FBI Cyber Division — are headquarters units too.)
  const hq = (n) => HQ.test(n) || ((REGIONS[regionId]?.country ?? 'US') === 'US' && / Division$/.test(n) && !/Field Division/.test(n));
  const field = list.filter((n) => !hq(n));
  if (!field.length || field.length === list.length) return list;
  return isCapital(regionId) ? list : field;
}

export function resolveDutyStation(rng, profession, regionId) {
  const stateId = (REGIONS[regionId] ?? REGIONS.midcity).state;
  // A campus job is where a campus is: here if there is one, else in your state, else anywhere in the country.
  if (profession.campus) {
    const list = campusRegions(regionId);
    if (!list.length || list.includes(regionId)) return null;
    const inState = list.filter((r) => REGIONS[r].state === stateId);
    return rng.pick(inState.length ? inState : list);
  }
  const inState = regionsInState(stateId);
  if (profession.dutyStation === 'statewide') return rng.pick(inState).id;
  if (profession.dutyStation === 'stateRural') return (inState.find((r) => r.type === 'Rural') ?? rng.pick(inState)).id;
  return profession.dutyStation ?? null;
}

/**
 * The smallest place with a career (paid) service: below it, the fire service is the volunteer
 * company and the ambulance a volunteer or county one — there are no career posts to apply for.
 */
export const CAREER_SERVICE_MIN = { fire: 15000, ems: 8000 };
/**
 * Where the fire service is volunteer except in the big cities: Germany's Berufsfeuerwehren serve
 * cities of about 100,000 and up (everywhere else the Freiwillige Feuerwehr), Austria's six cities,
 * Switzerland's largest.
 */
const COUNTRY_SERVICE_MIN = { DE: { fire: 100000 }, AT: { fire: 150000 }, CH: { fire: 100000 } };
export const careerServiceMin = (regionId, professionId) => COUNTRY_SERVICE_MIN[REGIONS[regionId]?.country]?.[professionId] ?? CAREER_SERVICE_MIN[professionId];
export const careerServiceHere = (regionId, professionId) => !careerServiceMin(regionId, professionId) || cityPopulation(regionId) >= careerServiceMin(regionId, professionId);
/** The nearest place that has one: in your state or province if possible, the smallest such town. */
export function nearestCareerRegion(regionId, professionId) {
  const here = REGIONS[regionId] ?? REGIONS.midcity;
  const all = regionsIn(here.country ?? 'US').filter((r) => r.id !== regionId && careerServiceHere(r.id, professionId));
  const same = all.filter((r) => r.state === here.state);
  return [...(same.length ? same : all)].sort((a, b) => cityPopulation(a.id) - cityPopulation(b.id))[0]?.id ?? null;
}

/** Local government size from the city's population (not a hand-picked label). */
export function citySize(regionId) {
  const pop = cityPopulation(regionId);
  return pop < 60000 ? 'small' : pop < 400000 ? 'medium' : pop < 1500000 ? 'large' : 'enterprise';
}

/** A government department's size bucket from how many people it actually employs. */
/** Police, fire and prison services: their rank structures by force strength, not a company's headcount bands. */
const UNIFORMED_TIERS = /police|sheriff|statePolice|transitPolice|fire|ems|jail|corrections|prison|constab/i;
export function governmentTier(state, employer, profession) {
  if (!GOV_SECTORS.includes(profession.sector) || ['college', 'university', 'nationalLab', 'research', 'courts'].includes(profession.id)) return null;
  const n = orgOf(state, employer)?.departments?.[employer.deptId]?.headcount;
  if (!n) return null;
  // A force of 1,500 (Boston, Toronto, Greater Manchester) has its full command structure: deputy
  // superintendents, bureau chiefs, a chief of department; 10,000 is a great city force (Chicago, the Met).
  const floors = UNIFORMED_TIERS.test(profession.template ?? profession.id) ? [25, 150, 600, 1500, 10000] : [40, 300, 2500, 8000, 15000];
  const tiers = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
  const k = floors.filter((x) => n >= x).length;
  // Hysteresis: an agency that has grown into a band keeps it until it falls a tenth below the
  // band's floor, so a force hovering at 600 officers doesn't lose and regain its ranks every year.
  const held = tiers.indexOf(employer.size);
  if (held === k + 1 && n >= floors[k] * 0.9) return employer.size;
  return tiers[k];
}

export { NATIONAL_POLICE };

/** Is this employer part of a single national body (a national police force or service, a federal or national agency)? */
export function nationalBody(state, employer, profession) {
  if (!GOV_SECTORS.includes(profession.sector)) return false;
  const cc = state.character?.countryId ?? 'US';
  if (employer.national || orgOf(state, employer)?.national) return true;
  if (isNationalService(cc, profession.id)) return true;
  if (profession.id === 'statePolice' && NATIONAL_POLICE.includes(cc)) return true;
  // National agencies abroad (gb_fbi → the NCA) and US federal agencies.
  return Boolean(profession.country) || profession.sector === 'federal';
}

function pickSize(rng, profession, regionId) {
  if (profession.stateAgency) return STATES[(REGIONS[regionId] ?? REGIONS.midcity).state].population;
  if (profession.sector === 'municipal') return citySize(regionId);
  if (profession.sector === 'federal') return rng.pick(['large', 'enterprise']);
  const entries = Object.entries(profession.sizes ?? { medium: 1 });
  return rng.weighted(entries, ([, w]) => w)[0];
}

function defaultBenefits(rng, profession, size, union) {
  const o = profession.benefits ?? {};
  switch (profession.sector) {
    case 'federal':
      return { health: true, pension: o.pension ?? 'fers', match: 0.05, dcPlan: 'TSP', tuition: 4000, housing: Boolean(o.housing), ssCovered: true };
    case 'municipal':
      return { health: true, pension: o.pension ?? 'municipal', match: o.match ?? 0, dcPlan: '457(b)', tuition: 2000, housing: false, ssCovered: o.ssCovered ?? true };
    case 'state':
      return { health: true, pension: o.pension ?? 'stateGov', match: o.match ?? 0, dcPlan: o.dcPlan ?? '457(b)', tuition: 3000, housing: false, ssCovered: o.ssCovered ?? true };
    default: {
      const pension = union && o.unionPension ? o.unionPension : size === 'enterprise' && rng.chance(0.15) ? 'corporate' : null;
      // About half of small businesses offer no retirement plan at all.
      const offersPlan = size === 'small' ? rng.chance(0.5) : size === 'medium' ? rng.chance(0.85) : true;
      return {
        health: size !== 'small' || rng.chance(0.5),
        pension,
        match: offersPlan ? { small: 0.02, medium: 0.035, large: 0.045, enterprise: 0.05 }[size] : 0,
        dcPlan: offersPlan ? '401(k)' : null,
        tuition: { small: 0, medium: 2500, large: 5250, enterprise: 10000 }[size],
        housing: Boolean(o.housing),
        ssCovered: true,
      };
    }
  }
}

/** Training budget multiplier from the employer's government finances. */
export function publicBudgetFactor(state, sector) {
  if (sector === 'federal') {
    const fed = state.publicService.federal;
    return fed.shutdown ? 0.3 : 0.5 + fed.stability / 100;
  }
  if (sector === 'municipal') {
    const city = state.publicService.city;
    return city ? 0.5 + city.fiscalHealth / 100 : 1;
  }
  return 1;
}

/** "SIS — Vauxhall Cross" for a national profession → the agency, and the site. */
export function splitAgencySite(profession, name) {
  if (!/^[a-z]{2}_/.test(profession?.id ?? '') || !String(name).includes(' — ')) return { name, site: null };
  const [, site] = String(name).split(' — ');
  return { name: profession.name, site };
}

/** City departments by their name of the year and of the city's politics (world/GovDepartments.js). */
let deptNamer = null;
export const setDeptNamer = (fn) => { deptNamer = fn; };
/** The big private firms by name (world/NamedFirms.js). */
/** The named workplace of a job (a prison officer's prison). */
let siteNamer = null;
export const setSiteNamer = (fn) => { siteNamer = fn; };
let firmNamer = null;
export const setFirmNamer = (fn) => { firmNamer = fn; };
/** world/ForeignFirms.js: a big private employer may belong to a group based abroad. */
let foreignOwner = null;
export const setForeignOwner = (fn) => { foreignOwner = fn; };

export function createEmployer(rng, state, profession, regionId, { agencyId = null } = {}) {
  // A firm or a ministry no bigger than its country can hold (no 'Major agency' on Pitcairn).
  let size = profession.intl || profession.religiousOrder ? pickSize(rng, profession, regionId) : sizeForPlace(REGIONS[regionId]?.country ?? state.character?.countryId ?? 'US', pickSize(rng, profession, regionId));
  // Abroad, the country's own union for that kind of work (or none where it's barred).
  const cc = REGIONS[regionId]?.country;
  const localName = profession.union ? unionOfDay(localUnionName(cc, profession.union.name), yearNow(state)) : null;
  const unionDef = localName ? { ...profession.union, name: localName } : null;
  // Right-to-work states have roughly half the union density.
  const rtw = rightToWork(state, REGIONS[regionId]?.state ?? 'IL');
  // Government workplaces unionize only where the state lets public employees bargain.
  const publicOk = profession.sector === 'private' || profession.sector === 'federal' || lawValue(state, 'publicBargaining', REGIONS[regionId]?.state ?? 'IL') !== false;
  // Country (and state) labour law: barred, a staff association, or a union that may or may not strike.
  const law = unionDef ? unionLaw(cc, profession, { publicBargaining: publicOk }) : null;
  const union = unionDef && !law.banned && rng.chance(unionDef.chance * (rtw ? 0.5 : 1) * (law.association ? 1.2 : 1))
    ? { name: law.name ?? unionDef.name, strike: law.strike, ...(law.association ? { association: true } : {}), duesRate: law.association ? 0.008 : 0.013, agencyFee: !rtw && !law.association, contractYearsLeft: rng.int(1, 3) }
    : null;
  let name;
  if (profession.campus && campusAt(regionId)) name = campusAt(regionId);
  else if (profession.employerName) name = profession.employerName(cityName(regionId), rng, stateNameOf(regionId), REGIONS[regionId]?.state, regionId, cc);
  else name = localEmployer(profession.id, cc, cityName(regionId), yearNow(state), rng, profession) ?? rng.pick(headquartersHere(periodEmployers(profession.id, profession.employers), regionId));
  // A city department (sanitation, public works, parks): its name here, this year, as reorganized.
  const dept = profession.sector !== 'private' ? deptNamer?.(state, profession, regionId) : null;
  if (dept) name = dept.name;
  // Cities with many agencies (New York, Washington): one of them, by name of the year (world/CityAgencies.js).
  const agency = pickAgency(rng, cityAgencies(regionId, profession.template ?? profession.id, yearNow(state)), agencyId);
  if (agency) { name = agencyName(agency, yearNow(state)); size = agency.size; }
  // The agency's own union (the PBA, the Police Protective League), where it has one.
  if (agency?.union && union) union.name = agency.union;
  else if (dept?.union && union) union.name = dept.union;
  // The union as it was called in the year (NALGO before Unison, ÖTV before ver.di, no AFSCME before 1936).
  if (union) { union.modern = union.name; union.name = unionNameIn(union.name, yearNow(state)); }
  // A service the government has merged hires under its new name.
  const merged = state.world?.serviceMergers?.[regionId]?.[profession.id]?.name;
  if (merged) name = merged;
  // A sector in state hands (or a planned economy): the state enterprise, not a private firm.
  const stateOwned = !merged && stateEmployerFor(state, profession, cc ?? 'US', rng);
  if (stateOwned) name = stateEnterpriseName(state, profession, cc ?? 'US', cityName(regionId), rng) ?? name;
  // International organisations, charities and churches are never a private firm of the day.
  const company = profession.sector === 'private' && !profession.intl && !profession.nonprofit && !profession.church && !profession.religiousOrder;
  const historic = !stateOwned && !merged && company ? privateEmployerName(state, profession, cc ?? 'US', cityName(regionId), rng) : null;
  if (historic) name = historic;
  // A big private employer may be a firm of the day by name (Pan Am, Arthur Andersen, Woolworths).
  // (An airline in state hands is still a named airline: BOAC, TAA, Air India.)
  const firm = (!stateOwned || sectorOf(profession) === 'airline') && !merged && !historic && !agency && company ? firmNamer?.(state, profession, cc ?? 'US', size, { stateOwned }) : null;
  if (firm?.name) { name = firm.name; size = firm.size ?? size; }
  // A national agency is the employer ("Secret Intelligence Service (MI6)"); what follows the
  // dash in its listing ("Vauxhall Cross", "Heathrow") is the site you work at.
  let site = null;
  ({ name, site } = splitAgencySite(profession, name));
  // A prison officer's own jail or prison, by name (legal/prisons/PrisonNames.js via career/JusticeCareers.js).
  if (!site) site = siteNamer?.(profession.template ?? profession.id, regionId, yearNow(state)) ?? null;
  const benefits = defaultBenefits(rng, profession, size, union);
  // Abroad, public servants join the country's own scheme (or none: a defined-contribution pot).
  if (cc && cc !== 'US') {
    // Everyone pays into the national pension abroad, unless the country's own civil-service scheme
    // replaces it (German Beamte, French fonctionnaires). US plan names (457(b), TSP) don't exist there.
    benefits.dcPlan = null;
    benefits.ssCovered = true;
  }
  if (cc && cc !== 'US' && benefits.pension) {
    benefits.pension = localPlanId(cc, benefits.pension);
    if (benefits.pension && PENSION_PLANS[benefits.pension]?.ssCovered === false) benefits.ssCovered = false;
    // No defined-benefit plan: the employer pays into your pot instead (super, KiwiSaver, the NPS, ISSSTE).
    if (!benefits.pension) benefits.match = Math.max(benefits.match ?? 0, { AU: 0.154, NZ: 0.03, IN: 0.14, MX: 0.065 }[cc] ?? 0);
  }
  const annual = Math.round(EMPLOYER_SIZES[size].budget * (profession.sector === 'private' ? 1 : 1.3) * publicBudgetFactor(state, profession.sector));
  const employer = {
    id: rng.id('emp_'),
    name,
    cityName: profession.sector === 'municipal' ? cityName(regionId) : null,
    // Where the job is (units are named after it: the Nashville Field Office, the Leeds Division).
    city: cityName(regionId),
    stateId: (REGIONS[regionId] ?? REGIONS.midcity).state,
    size,
    sector: profession.sector,
    union,
    benefits,
    budget: { annual, left: annual },
    remote: Boolean(profession.remote),
    ...(site ? { site } : {}),
    ...(agency ? { agencyId: agency.id, ...(agency.titles ? { titleMap: { ...agency.titles } } : {}), ...(agency.pay ? { payFactor: agency.pay } : {}) } : {}),
    ...(stateOwned ? { ownership: 'state' } : {}),
    ...(dept?.key && !merged && !stateOwned ? { dept: dept.key } : {}),
    ...(firm?.firmId ? { firmId: firm.firmId } : {}),
    ...(firm?.titles && !agency ? { titleMap: { ...firm.titles } } : {}),
  };
  // A big private employer may be a subsidiary of a foreign group (a Japanese car plant in Kentucky).
  if (profession.sector === 'private' && !stateOwned && !agency) foreignOwner?.(state, employer, profession, regionId, firm?.parent ?? null);
  // Every employer is a department of a persistent organization.
  attachOrg(state, employer, profession, regionId);
  if (merged && cc && cc !== 'US') employer.division = `${cityName(regionId)} ${profession.id === 'police' ? 'Division' : 'Area'}`;
  // A national service (FENZ, the PNP): you work for the nation's body, posted to your area.
  const body = orgOf(state, employer);
  if (body?.national) {
    employer.national = true;
    // (Where the employer is already the unit — "Busan Fire Headquarters" — that's the division.)
    if (!employer.division && body.name === employer.name) employer.division = `${cityName(regionId)} ${profession.id === 'police' ? 'District' : profession.id === 'ems' ? 'Ambulance Station' : 'District'}`;
  }
  // Government agencies: their size — and so their rank structure — follows the department's real headcount.
  // A named agency's own size stands (Kew's dozen constables are not a department's worth); only the
  // great city forces take the department's tier, which can make them bigger still.
  const tier = agency && agency.size !== 'enterprise' ? null : governmentTier(state, employer, profession);
  // The headcount can make a great city force bigger still, never smaller than its listing.
  const ORDER = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
  if (tier && (!agency || ORDER.indexOf(tier) >= ORDER.indexOf(agency.size))) {
    employer.size = tier;
    employer.agencyStaff = orgOf(state, employer)?.departments?.[employer.deptId]?.headcount ?? null;
  }
  // A national force or agency has the whole national rank structure, wherever you're posted
  // (your posting's headcount still sizes the unit you command).
  if (nationalBody(state, employer, profession)) employer.size = 'mega';
  // A country's own ladder can stop short of the biggest agencies' ranks: Police Scotland is large, but
  // the Met's Deputy Assistant Commissioners are the Met's (an agency marked \`mega\` keeps its size).
  const SIZES = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
  if (profession.maxSize && !agency?.mega && SIZES.indexOf(employer.size) > SIZES.indexOf(profession.maxSize)) employer.size = profession.maxSize;
  return employer;
}

export function resetBudget(state, employer, sector) {
  const base = EMPLOYER_SIZES[employer.size].budget * (sector === 'private' ? 1 : 1.3);
  employer.budget.annual = Math.round(base * publicBudgetFactor(state, sector));
  employer.budget.left = employer.budget.annual;
}

export function benefitsSummary(benefits) {
  const parts = [];
  parts.push(benefits.health ? '🩺 Health insurance' : '🚫 No health plan');
  if (benefits.pension) parts.push(`🏦 Pension`);
  // (A plan with no name abroad is just the employer's contribution to your retirement pot.)
  if (benefits.match > 0) parts.push(benefits.dcPlan ? `💼 ${benefits.dcPlan} ${Math.round(benefits.match * 100)}% match` : `💼 ${Math.round(benefits.match * 100)}% retirement contribution`);
  else if (benefits.dcPlan) parts.push(`💼 ${benefits.dcPlan}`);
  if (benefits.tuition) parts.push(`🎓 $${benefits.tuition.toLocaleString()}/yr tuition`);
  if (benefits.housing) parts.push('🏡 Housing provided');
  if (!benefits.ssCovered) parts.push('⚠️ No Social Security');
  return parts;
}
