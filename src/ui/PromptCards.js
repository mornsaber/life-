/**
 * Event pop-ups, BitLife-style: a coloured strip naming what the moment is about (career,
 * school, people, health, crime, war, money, the world), a short bold title, the text (long
 * texts shortened to two sentences behind a "More" button), and the choices stacked full width.
 *
 *   promptCategory(prompt)    { id, label, icon } from the prompt's type (its module's id)
 *   shortText(text)           { short, cut } — the first two sentences, when the text runs long
 *   surpriseOptions(prompt)   the choices "Surprise me" may pick: not disabled, not dangerous,
 *                             not against the law (empty unless there are at least two)
 *   outcomeLine(state, mark)  after a decision: the last new line in the story, for a toast
 */

/** First match wins: a module id (the type's prefix) or a whole type. */
const CATEGORIES = [
  ['war', 'War & service', '🎖️', /^(doctrine|afterService|serviceWear|serviceEras|uniformFamily|military|wartime|orderOfBattle|warRoles|conscription|coups|revolution|revolutionArcs|resistance|shoah|homeFront|peacekeeping|purges|demobilization|militaryCommands|command|assignments|postingLife|serviceMedals|kingmakers|pmcContracts|merchantReserve|foreignForces|royalGuards|colonialSoldiers|honoraryRanks|aftermaths|exile)\b/],
  ['crime', 'Crime & law', '⚖️', /^(empire|crime|legal|underworld|syndicates|famousTrials|deathRow|courtsDay|lawDay|gambling|dry|unfreedom|bondage|grudges)\b/],
  ['health', 'Health', '🩺', /^(health|mental|psychiatry|outbreaks|addictionEras|fertility|ssdi|periodHealth|asylums|disabilityLives|healthcareMoments|medicineArrives|oldAge|lateLife|elderCare)\b/],
  ['education', 'School', '🎓', /^(education|schooling|k12|campus|higherEd|academiaPhd|medSchool|lawSchool|credentials|childEducation|schoolPaths|schoolDays|schoolLife|languages|languageLife|jobLicensing)\b/],
  ['people', 'People', '❤️', /^(community|laterLife|privateLives|letters|names|people|parenting|familyCourt|relationships|friends|friendGroups|bonds|openMarriage|conversations|rivals|familyFeuds|siblinghood|loveLoss|courtship|divorceWays|adoptees|royalMarriage|pets|petsByEra|dynasty|household|gatherings|holidays|npcLives|kinInHistory|familyHist|familyAbroad|immigrantFamily|relativeService|familyLegacy|succession|lifeEvents)\b/],
  ['money', 'Money', '💰', /^(hardTimes|housingDay|vehicles|homeGadgets|collecting|boughtTitles|fundraising|charity|concerns|familyFirm|finances|investing|stocks|hedgeFund|taxes|cards|debtDay|moneyDay|shocks|moneyShocks|business|founder|founderExits|businessLife|claims|deals|property|propertyEmpire|housing|homesDay|estate|retirement|retirementLife|economy|condominium|ownership|clubOwnership|inventions|realInventions|farm|farmDay)\b/],
  ['world', 'The world', '🌍', /^(region|nationality|politicsOfTheDay|europarl|coalitions|stateVisits|colonialGovernor|colonialLife|colonialSociety|colonialSubjects|peoples|policed|privyCouncil|publicLife|publicScandals|stateEnterprises|statecraft|viceRegal|ceremonial|royalHousehold|dynastic|nobilityLaw|nobleWays|highSociety|intlOrgs|campaignEras|discoveries|spaceRace|atomic|pollution|greenMovement|smallStates|landReform|frontier|crossings|livingHistory|remembered|secretSocieties|neighbourhood|world|history|news|politics|party|colonyPolitics|presidency|legislature|budgets|executive|cpc|civic|movements|protestMovements|referendum|regime|mandate|stateChanges|disasters|disasterSeason|climateMigration|migration|expat|travel|crown|royalLine|houses|throne|sovereign|royalLife|courtLife|nobility|nobleLife|peerage|honours|fame|celebrity)\b/],
  ['career', 'Career', '💼', /^(serviceBudget|safety|civilPower|topPosts|protectionDuty|chiefPolitics|industrialLife|desk|orgs|healthScience|audience|institutions|missions|majorIncidents|scenes|civilianStaff|sheriffOffice|emergencyMgmt|cityServices|serviceMergers|chiefsOffice|chiefsCommand|overseasPosts|appointees|mobility|remoteLife|foreignFirms|holyOrders|religiousOrders|faithInstitutions|holySee|career|jobMarket|advancement|office|officeLife|workDay|workLife|firmLife|companyLife|boardroom|unions|unionLife|companyUnions|police|fireLife|emsLife|medLife|teaching|classroom|trades|tradeWork|contractors|vocation|clinical|lab|academia|publishing|civilService|govDept|departments|federal|publicservice|municipal|stateAgencies|intel|cleared|spyLife|showbiz|sport|sportClubs|proSport|correspondent|diplomacy|staffers|contract|gig|seafaring|broadcast|studio|performing|atelier|pen|shiftWork|projectWork|seasonWork|routeWork|caseload|clientBook|investigations|detectiveCases|crew|serviceLife|serviceYear|secondCareer|expatCareer|careerPlay|careerStory|castAtWork|workByEra|judiciary|careerBench|lawLife|caseFiles|ses|justiceJobs|medicine|emergency|cityAgency|firms|ministries|ministers)\b/],
];
const LIFE = { id: 'life', label: 'Life', icon: '✨' };

export function promptCategory(prompt) {
  const type = String(prompt?.type ?? '');
  const prefix = type.split('.')[0];
  const hit = CATEGORIES.find(([, , , re]) => re.test(prefix) || re.test(type));
  return hit ? { id: hit[0], label: hit[1], icon: hit[2] } : LIFE;
}

/** Sentences, kept whole: split after . ! ? (and a closing quote or bracket) before a capital or a digit. */
const sentences = (text) => String(text).split(/(?<=[.!?…]["'”’)\]]?)\s+(?=["'“‘(]?[A-Z0-9])/);
/** Long texts show two sentences first. */
export const LONG_TEXT = 240;
export function shortText(text) {
  const s = String(text ?? '');
  if (s.length <= LONG_TEXT) return { short: s, cut: false };
  const parts = sentences(s);
  if (parts.length <= 2) return { short: s, cut: false };
  const short = parts.slice(0, 2).join(' ');
  // Not worth hiding a few words.
  return s.length - short.length < 60 ? { short: s, cut: false } : { short, cut: true };
}

export function surpriseOptions(prompt) {
  const ok = (prompt?.options ?? []).filter((o) => !o.disabled && o.tone !== 'danger' && !o.illegal);
  return ok.length >= 2 ? ok : [];
}

/**
 * Remember where the story stood before a decision, so the outcome can be found after.
 * Returns { age, n } — the year's age and its number of lines.
 */
export function storyMark(state) {
  const last = state?.log?.[state.log.length - 1];
  return { age: state?.character?.age, n: last?.entries?.length ?? 0, years: state?.log?.length ?? 0 };
}
const TOAST_KIND = { good: 'good', milestone: 'good', honor: 'honor', bad: 'bad', death: 'bad', warn: 'warn' };
/** The newest line a decision added to the story, as { text, kind } for a toast (null if none). */
export function outcomeLine(state, mark) {
  if (!state?.character?.alive || state.character.age !== mark?.age) return null;
  const last = state.log?.[state.log.length - 1];
  const fresh = state.log.length === mark.years ? (last?.entries ?? []).slice(mark.n) : (last?.entries ?? []);
  const e = [...fresh].reverse().find((x) => x.kind !== 'muted' && x.text);
  if (!e) return null;
  const text = String(e.text);
  const one = text.length > 140 ? `${text.slice(0, 137).replace(/\s+\S*$/, '')}…` : text;
  return { text: `${e.icon ? `${e.icon} ` : ''}${one}`, kind: TOAST_KIND[e.kind] ?? 'info' };
}
