/**
 * Main DOM driver. Re-renders synchronously on every engine 'change' event
 * (no diffing, no animation delays — state → HTML in one pass), manages the
 * active tab and shows toasts. Each tab's body lives in ui/views/.
 */
import { industryCard } from './views/IndustryView.js';
import { counsellorSeat, excoSeat } from '../modules/world/PrivyCouncil.js';
import { COURTS } from '../modules/legal/Judiciary.js';
import { resumeView } from './views/ResumeView.js';
import { titlesCard, titleMarketCard, walletCard } from './views/TitlesView.js';
import { uniformCard, insigniaHistoryCard, peakBadge, shieldOnStone, keepsakeCard, lifePortrait } from './Uniform.js';
import { finalBadge } from '../modules/career/Keepsakes.js';
import { addressOf } from '../modules/career/BadgeNumbers.js';
const addressOfJob = (state) => { try { return state.career?.job ? addressOf(state) : null; } catch { return null; } };
import { insigniaCodexCard } from './views/PublicSafetyView.js';
import { honourPatternsCard, periodRibbons } from './views/HonourPatternsCard.js';
import { warHere } from '../modules/world/War.js';
import { t as tr } from './i18n.js';
import { epilogueOf } from '../modules/people/Epilogue.js';
import { fandomOf, sportHere } from '../modules/life/Fandom.js';
import { courtView, successionView, householdView, estatesView, hasCourt } from './views/CrownCard.js';
import { courtTitle } from '../modules/legal/Judiciary.js';
import { ceremonialPosts } from '../modules/world/Ceremonial.js';
import { styledName, postNominals } from '../modules/world/Honours.js';
import { OFFICES } from '../modules/politics/Offices.js';
import { CROWNS } from '../modules/world/Crown.js';
import { STAT_META, STAT_KEYS, currentYear, netWorth, commitmentLoad, getCommitments, prestige, randomName, hasFelony, fixMoneySigns, tidyText } from '../core/State.js';
import { Random } from '../core/Random.js';
import {
  flagEmojiInPage,
  esc, money, compactMoney, button, card, chip, meter, select, statPanel, statStrip, kv, ribbonRack, medalCase, ribbon, ribbonFor, insignia, logView, logControls, promptModal, newLifeForm, tombstone, disclosure, setFolds,
} from './Components.js';
import { periodIcons } from './PeriodIcons.js';
import { savesPanel, settingsPanel, helpPanel, menuPanel } from './views/SystemViews.js';
import { getProfession, PROFESSIONS, tickCache } from '../modules/career/JobTrees.js';
import { drawingCache } from '../modules/career/CareerEngine.js';
import { docketRole } from '../modules/crime/Docket.js';
import { intlOrgsCard } from './views/IntlOrgsView.js';
import { rankOf } from '../modules/military/MilitaryEngine.js';
import { pensionMultiplier, militaryHonors } from '../modules/military/MedalEngine.js';
import { SERVICE_LIST, rankOfMember } from '../modules/emergency/EmergencyEngine.js';
import { PROGRAMS } from '../modules/education/Catalog.js';
import { ACTIVITIES, activityCost } from '../modules/life/Activities.js';
import { sportHistoryCard } from './views/SportHistoryCard.js';
import { paraSportCard } from './views/ParaSportCard.js';
import { HOBBIES, MAX_HOBBIES, hobbiesOf, tierOf, pursuitsOpen, governingBody, competeTier } from '../modules/life/Hobbies.js';
import { priceLevel } from '../modules/world/Countries.js';
import { regionOf } from '../modules/life/Regions.js';
import { careerView, isPublicProfession } from './views/CareerView.js';
import { govView, publicJobsView, agenciesView, intlTabView, clearanceCard } from './views/GovView.js';
import { charitiesView } from './views/CharitiesView.js';
import { licensesView } from './views/LicensesView.js';
import { schoolView } from './views/SchoolView.js';
import { businessView } from './views/BusinessView.js';
import { moneyView } from './views/MoneyView.js';
import { legalView } from './views/LegalView.js';
import { casesView, crimeView, underworldView } from './views/CrimeView.js';
import { militaryView, emergencyView } from './views/ServiceViews.js';
import { civicServiceView } from './views/CivicServiceView.js';
import { homeView } from './views/HomeView.js';
import { moveView } from './views/MoveView.js';
import { politicsView, chamberView, partyTabView, campaignView } from './views/PoliticsView.js';
import { healthOverview, conditionsTab, coverTab, lifestyleTab } from './views/HealthView.js';
import { peopleView, heirChoices } from './views/PeopleView.js';
import { achievementsView } from './views/AchievementsView.js';
import { challengeResultCard } from './views/ChallengeLifeCards.js';
import { reputationCard, frontPageCard, newsThreadCard } from './views/CirclesView.js';
import { weekCard, skillsCard, routineCard } from './views/GameplayView.js';
import { governmentCard, empireCard } from './views/PowerView.js';
import { yearReviewCard, whatNowCard, thisYearCard, tipsCard, aspirationsCard } from './views/YearReviewView.js';
import { firstLifeCard, firstLifeDone } from './FirstLife.js';
import { yourTimesCard } from './YourTimes.js';
import { bondageCard } from './views/BondageCard.js';
import { eraCard, timesCard } from './views/EraView.js';
import { honoursNote } from '../modules/world/HonoursOfTheDay.js';
import { featsCard } from './views/FeatsView.js';
import { worksCard, fameUseCard } from './views/WorksCard.js';
import { pressCard } from './views/PressView.js';
import { littleThingsCard } from './views/LittleThingsView.js';
import { sandboxCard } from './views/SandboxView.js';
/** The scenario you're playing, and how it's going. */
const scenarioCard = (state) => { const c = CHALLENGES[state.challenge?.id]; if (!c?.scenario) return ''; const st = state.challenge.status; return card(`Scenario: ${c.name}`, `<p>${esc(c.desc)}</p><p class="fine">${st === 'won' ? '🏆 Won!' : st === 'failed' ? `❌ ${esc(state.challenge.reason ?? 'Failed')}` : '⏳ In progress'}</p>`, { icon: c.icon }); };
import { societyView } from './views/SocietyView.js';
import { inSociety } from '../modules/life/HighSociety.js';
import { leisureNow, leisureCost, activityLabel } from '../modules/life/LeisureOfTheDay.js';
import { gamblingCard } from './views/GamblingCard.js';
import { animalsCard } from './views/AnimalsCard.js';
import { subcultureCard } from './views/SubcultureCard.js';
import { localCard } from './views/LocalCard.js';
import { readingCard } from './views/ReadingCard.js';
import { musicCard } from './views/MusicCard.js';
const fandomCard = (state) => {
  const f = fandomOf(state);
  const s = sportHere(state);
  if (!f) return s && state.character.age >= 6 ? card('Your Club', `<p class="muted">Pick a ${esc(s.sport)} club and follow it for life.</p>${button('🏟️ Follow the local club', 'fandom.follow', { variant: 'small' })}`, { icon: '🏟️' }) : '';
  const line = (x) => `<li><b>${x.year}</b> ${x.icon} ${esc(x.text)}</li>`;
  const recent = f.seasons.slice(-6).reverse();
  const rows = `${recent.slice(0, 2).map(line).join('')}`;
  const older = recent.slice(2).map(line).join('');
  return card(`Your Club: ${esc(f.club)}`, `${kv([['Following since', String(f.since)], ['Division', f.division === 1 ? 'First division' : `Division ${f.division}`], ['Titles', String(f.titles)], ['Cups', String(f.cups)]])}${rows ? `<ul class="history">${rows}</ul>` : ''}${older ? disclosure(`club.${f.club}`, 'Earlier seasons', `<ul class="history">${older}</ul>`) : ''}${state.character.age >= 16 ? button(f.ticket ? 'Give up the season ticket' : '🎟️ Buy a season ticket', 'fandom.ticket', { variant: 'small ghost' }) : ''}`, { icon: '🏟️', summary: `${f.titles} titles · ${f.cups} cups` });
};
const epilogueCard = (state) => {
  const e = epilogueOf(state);
  if (!e?.lines?.length) return '';
  return card('After You', `${e.obituary ? `<blockquote class="fine">${esc(e.obituary)}</blockquote>` : ''}<p class="muted">The ${e.to - e.from} years after ${e.from}.</p><ul class="history">${e.lines.map((l) => `<li><b>${l.year}</b> ${l.icon} ${esc(l.text)}</li>`).join('')}</ul>`, { icon: '🕰️' });
};
/** The Activities page's sections (also the dock menu's rows). */
export const ACT_VIEWS = {
  quick: { icon: '🏃', label: 'Quick', sub: 'Gym, library, a holiday, the doctor' },
  out: { icon: '🎟️', label: 'Going Out', sub: 'Nights out, shows, matches, your club' },
  hobbies: { icon: '🎯', label: 'Hobbies & Sport', sub: 'Take one up, practise, compete' },
  works: { icon: '✍️', label: 'Works', sub: 'Write, paint, compose, publish' },
  trips: { icon: '🧭', label: 'Expeditions', sub: 'Climbs, crossings and feats' },
  week: { icon: '🗓️', label: 'Your Week', sub: 'How you spend your hours' },
};
const leisureCard = (state) => { const ls = leisureNow(state).filter((l) => state.character.age >= l.minAge); return ls.length ? card('Going Out', `<p class="muted">What people did for fun in ${state.era ? 'this day' : 'our day'}. Once a year each.</p><div class="action-grid">${ls.map((l) => button(`${l.icon} ${l.label}`, 'leisure.go', { arg: l.id, variant: 'small', disabled: Boolean(state.yearly[`leisure.${l.id}`]), hint: state.yearly[`leisure.${l.id}`] ? 'Done this year' : leisureCost(state, l) ? `$${leisureCost(state, l).toLocaleString()}` : 'Free' })).join('')}</div>`, { icon: '🎟️' }) : ''; };
import { ACHIEVEMENTS, CHALLENGES } from '../modules/life/Achievements.js';
import { difficultyOf, difficultyId } from '../core/Difficulty.js';
import { communityView, warCard, warRolesCard } from './views/CommunityView.js';
import { garageView } from './views/GarageView.js';
import { propertyView } from './views/PropertyView.js';
import { farmView } from './views/FarmView.js';
import { housingStatus, STATUS_LABEL } from '../modules/realestate/index.js';
import { homeEquity } from '../core/State.js';
import { PHASES } from '../modules/economy/EconomyEngine.js';
import { causeOf } from '../modules/economy/Shocks.js';
import { obituaryHeadline, lifeStoryFacts } from '../modules/life/LifeStory.js';
import { obituaryPlacement } from '../modules/life/FameAfter.js';
import { COUNTRIES, countryOf, localizeHtml, localizeMoney, localizeTerms } from '../modules/world/Countries.js';
import { branchOf } from '../modules/military/MilitaryEngine.js';
import { postingLabel, postedMoneyCountry, whereNow } from '../modules/world/Posting.js';
import { gradeName } from '../modules/career/PayGrades.js';
import { fameSummary } from '../modules/life/Fame.js';
import { REACH_LABEL, mediaNow } from '../modules/life/FameOfTheDay.js';
import { officialResidence } from '../modules/world/Residences.js';
import { retirementLifeSummary } from '../modules/retirement/RetirementLife.js';
import { toned, skinToneOf } from '../modules/people/SkinTone.js';
import { armsOf, applicationFor } from '../modules/world/Heraldry.js';
import { armsSvg } from './Arms.js';
import { PRESENT as PRESENT_YEAR, periodCountryName, dcExists, creditScoresExist, periodText, periodTitle, hasTech } from '../modules/world/Eras.js';
import { flagHtml } from './Flags.js';
import { RELATION_LABEL } from '../modules/people/People.js';
import { avatarHtml } from './Avatar.js';
import { civilianPortrait, figuresOn } from './Civilian.js';
import { flagImg } from './Flags.js';
import { sideWorkView } from './views/CareerView.js';
import { eraCountryName } from '../modules/world/Eras.js';
import { openingFor } from '../modules/life/OpeningsState.js';

/** Eight sections across the top; related screens sit in a compact sub-tab row. */
export const SECTIONS = [
  { id: 'life', label: 'Life', icon: '📜', tabs: [{ id: 'life', label: 'Story', icon: '📜' }, { id: 'world', label: 'The World', icon: '🌍' }, { id: 'goals', label: 'Goals', icon: '🎯' }, { id: 'people', label: 'People', icon: '👪' }, { id: 'community', label: 'Community', icon: '🙏' }, { id: 'activities', label: 'Activities', icon: '🏃' }, { id: 'honors', label: 'Honours', icon: '🏅' }, { id: 'achievements', label: 'Achievements', icon: '🏆' }, { id: 'society', label: 'Society', icon: '🥂' }] },
  { id: 'work', label: 'Work', icon: '💼', tabs: [{ id: 'career', label: 'Career', icon: '💼' }, { id: 'business', label: 'Business', icon: '🏪' }, { id: 'licenses', label: 'Licenses & Certs', icon: '🪪' }, { id: 'charities', label: 'Charities', icon: '🤲' }, { id: 'resume', label: 'Résumé', icon: '📄' }] },
  { id: 'court', label: 'Court', icon: '👑', when: (st) => hasCourt(st), tabs: [{ id: 'court', label: 'Court', icon: '👑' }, { id: 'succession', label: 'Succession', icon: '🌳' }, { id: 'household', label: 'Household', icon: '🎗️' }, { id: 'estates', label: 'Estates', icon: '🏰' }] },
  { id: 'public', label: 'Public Service', icon: '🏛️', tabs: [{ id: 'gov', label: 'Jobs', icon: '🏛️' }, { id: 'govexams', label: 'Exams & Vetting', icon: '📝' }, { id: 'agencies', label: 'Agencies', icon: '🏢' }, { id: 'intlorgs', label: 'International', icon: '🌐' }] },
  { id: 'politics', label: 'Politics', icon: '🗳️', tabs: [{ id: 'politics', label: 'Office', icon: '🗳️' }, { id: 'chamber', label: 'Chamber', icon: '🏛️' }, { id: 'party', label: 'Party', icon: '🎗️' }, { id: 'campaign', label: 'Campaign', icon: '📣' }] },
  { id: 'service', label: 'Service', icon: '🎖️', tabs: [{ id: 'military', label: 'Military', icon: '🎖️' }, { id: 'emergency', label: 'Emergency Services', icon: '🚨' }, { id: 'civic', label: 'Civic Service', icon: '🤝' }] },
  { id: 'learn', label: 'School', icon: '🎓', tabs: [{ id: 'school', label: 'School', icon: '🎓' }] },
  { id: 'home', label: 'Home', icon: '🏠', tabs: [{ id: 'home', label: 'Home', icon: '🏠' }, { id: 'garage', label: 'Garage', icon: '🚗' }, { id: 'property', label: 'Property', icon: '🗝️' }, { id: 'farm', label: 'Farm', icon: '🚜' }] },
  { id: 'travel', label: 'Move & Travel', icon: '🗺️', tabs: [{ id: 'move', label: 'Move & Travel', icon: '🗺️' }] },
  { id: 'money', label: 'Money', icon: '💰', tabs: [{ id: 'money', label: 'Money', icon: '💰' }] },
  { id: 'health', label: 'Health', icon: '🩺', tabs: [{ id: 'health', label: 'Overview', icon: '👩‍⚕️' }, { id: 'conditions', label: 'Conditions', icon: '🫀' }, { id: 'cover', label: 'Cover', icon: '🏥' }, { id: 'wellbeing', label: 'Lifestyle', icon: '🏃' }] },
  { id: 'legal', label: 'Legal', icon: '⚖️', tabs: [{ id: 'legal', label: 'Status', icon: '⚖️' }, { id: 'cases', label: 'Cases', icon: '🗂️' }, { id: 'crime', label: 'Crime', icon: '🕶️' }, { id: 'underworld', label: 'Underworld', icon: '🕴️' }] },
];
/**
 * The dock: four menus around the Age button, each in headed groups. Each row opens a screen (a
 * VIEWS id); a screen that belongs to a SECTION with several tabs shows them as a small switcher
 * at the top. sub(state) is the one-line summary under the row's title; `when` hides a row that
 * doesn't apply yet (a six-year-old has no business to run). Your record — goals, honours,
 * achievements, the world — sits on the story page instead (YOUR_LIFE).
 */
const age = (st) => st.character.age;
/** The age each Activities section starts at (its cards are empty before: FeatsView, GameplayView). */
const ACT_FROM = { works: 12, trips: 18, week: 14 };
export const GROUPS = {
  occupation: {
    label: (st) => (st && st.character.age < 18 ? 'School' : 'Occupation'), icon: '💼',
    items: [
      { head: 'Study & work', tab: 'school', label: 'Education', icon: '🎓', sub: (st) => (st.education.enrolled ? `Studying: ${PROGRAMS[st.education.enrolled.programId]?.name ?? 'enrolled'}` : 'Schools, colleges, apprenticeships') },
      { head: 'Study & work', tab: 'career', label: 'Job', icon: '💼', when: (st) => age(st) >= 12, sub: (st) => (st.career.job ? `${st.career.job.title}` : age(st) < 14 ? 'Odd jobs and paper rounds' : 'Find work') },
      { head: 'Study & work', tab: 'sidework', label: 'Part-time Work', icon: '🕐', when: (st) => age(st) >= 16, sub: (st) => (st.career?.boardOffers?.length ? `${st.career.boardOffers.length} board invitation${st.career.boardOffers.length > 1 ? 's' : ''}` : st.career?.boards?.length ? `${st.career.boards.length} board seat${st.career.boards.length > 1 ? 's' : ''}` : 'Boards, teaching, gig work') },
      { head: 'Study & work', tab: 'business', label: 'Business', icon: '🏪', when: (st) => age(st) >= 14 || Boolean(st.business?.current), sub: (st) => (st.business?.current ? st.business.current.name : 'Start or buy a business') },
      { head: 'Study & work', tab: 'gov', label: 'Public Service', icon: '🏛️', when: (st) => age(st) >= 16, sub: (st) => (st.career.job && isPublicProfession(getProfession(st.career.job.professionId)) ? `${st.career.job.title}` : 'Government jobs, exams and agencies') },
      { head: 'Study & work', tab: 'resume', label: 'Résumé', icon: '📄', when: (st) => age(st) >= 14, sub: (st) => (st.career.history?.length || st.career.job ? `${(st.career.history?.length ?? 0) + (st.career.job ? 1 : 0)} position${(st.career.history?.length ?? 0) + (st.career.job ? 1 : 0) === 1 ? '' : 's'} on it` : 'Your working record, one page') },
      { head: 'Study & work', tab: 'licenses', label: 'Licences & Certificates', icon: '🪪', when: (st) => age(st) >= 15, sub: () => 'Qualifications that open jobs' },
      { head: 'Service & public life', tab: 'military', label: 'Military', icon: '🎖️', when: (st) => age(st) >= 15 || Boolean(st.military.service), sub: (st) => (st.military.service ? 'Serving' : 'Enlist or apply for a commission') },
      { head: 'Service & public life', tab: 'emergency', label: 'Emergency Services', icon: '🚨', when: (st) => age(st) >= 14, sub: () => 'Volunteer fire, rescue and reserves' },
      { head: 'Service & public life', tab: 'civic', label: 'Volunteering', icon: '🤝', when: (st) => age(st) >= 10, sub: () => 'Good causes and national service' },
      { head: 'Service & public life', tab: 'politics', label: 'Politics', icon: '🗳️', when: (st) => age(st) >= 16 || Boolean(st.politics.office), sub: (st) => (st.politics.office ? 'In office' : 'Run for office, join a party') },
      { head: 'Service & public life', tab: 'court', label: 'The Crown', icon: '👑', when: (st) => hasCourt(st), sub: () => 'Court, succession, household and estates' },
    ],
  },
  assets: {
    label: () => 'Assets', icon: '🏠',
    items: [
      { tab: 'money', label: 'Money', icon: '💰', sub: (st) => `${compactMoney(st.finances.cash)} cash · net worth ${compactMoney(netWorth(st))}` },
      { tab: 'home', label: 'Home & Property', icon: '🏠', sub: (st) => `${STATUS_LABEL[housingStatus(st)]?.label ?? 'Home'}${st.housing.properties.length ? ` · ${st.housing.properties.length} propert${st.housing.properties.length === 1 ? 'y' : 'ies'}` : ''}` },
      { tab: 'garage', label: 'Vehicles', icon: '🚗', when: (st) => age(st) >= 15 || (st.vehicles?.owned ?? []).length > 0, sub: (st) => `${(st.vehicles?.owned ?? []).length || 'No'} vehicle${(st.vehicles?.owned ?? []).length === 1 ? '' : 's'}` },
      { tab: 'property', label: 'Property & Staff', icon: '🗝️', when: (st) => age(st) >= 18, sub: (st) => `${(st.property?.staff ?? []).length || 'No'} in service` },
      { tab: 'farm', label: 'Farm', icon: '🚜', when: (st) => age(st) >= 18 || Boolean(st.farm?.acres || st.farm?.leased), sub: (st) => (st.farm?.acres ? `${st.farm.acres.toLocaleString()} acres` : 'Land, crops and livestock') },
    ],
  },
  relationships: {
    label: () => 'Relationships', icon: '❤️', people: true,
    items: [
      { tab: 'people', label: 'Family & Friends', icon: '👪', sub: (st) => `${(st.people?.list ?? []).filter((p) => p.alive).length} people in your life` },
      { tab: 'community', label: 'Faith & Community', icon: '🙏', sub: () => 'Congregation, clubs and causes' },
    ],
  },
  activities: {
    label: () => 'Activities', icon: '🎭',
    items: [
      ...['quick', 'out', 'hobbies', 'works', 'trips', 'week'].map((id) => ({ head: 'Things to do', tab: 'activities', set: `actView=${id}`, label: ACT_VIEWS[id].label === 'Quick' ? 'Activities' : ACT_VIEWS[id].label, icon: ACT_VIEWS[id].icon, sub: () => ACT_VIEWS[id].sub, when: ACT_FROM[id] ? (st) => age(st) >= ACT_FROM[id] : undefined })),
      { head: 'Health & the wider world', tab: 'society', label: 'High Society', icon: '🥂', when: (st) => inSociety(st), sub: (st) => `Standing ${Math.round(st.society?.standing ?? (st.character.peerage || st.noble || st.royal ? 60 : 30))}` },
      { head: 'Health & the wider world', tab: 'health', label: 'Doctor & Health', icon: '🩺', sub: (st) => `Health ${Math.round(st.stats.health)}%` },
      { head: 'Health & the wider world', tab: 'move', label: 'Move & Travel', icon: '🗺️', when: (st) => age(st) >= 16, sub: () => 'Another city, another country, a trip' },
      { head: 'The law', tab: 'legal', label: 'Legal', icon: '⚖️', when: (st) => age(st) >= 10 || (st.legal.record ?? []).length > 0, sub: (st) => ((st.legal.record ?? []).length ? `${st.legal.record.length} conviction${st.legal.record.length === 1 ? '' : 's'} on record` : 'A clean record') },
      { head: 'The law', tab: 'crime', label: 'Crime', icon: '🕶️', when: (st) => age(st) >= 10, sub: () => 'If you must' },
    ],
  },
};
/** The people closest to you, for the Relationships menu: partner first, then parents, children, siblings, friends. */
const CLOSE_ORDER = ['spouse', 'fiance', 'partner', 'mother', 'father', 'guardian', 'child', 'sibling', 'friend'];
export function closestPeople(state, n = 8) {
  return (state.people?.list ?? []).filter((p) => p.alive && CLOSE_ORDER.includes(p.relation))
    .sort((a, b) => CLOSE_ORDER.indexOf(a.relation) - CLOSE_ORDER.indexOf(b.relation) || (b.relationship ?? 0) - (a.relationship ?? 0))
    .slice(0, n);
}
const PERSON_ICON = { spouse: '💍', fiance: '💍', partner: '❤️', mother: '👩', father: '👨', guardian: '🧑', child: '🧒', sibling: '🧑‍🤝‍🧑', friend: '🙂' };

/** Your record, as a row of links on the story page. */
export const YOUR_LIFE = [
  { tab: 'goals', label: 'You', icon: '🎯' },
  { tab: 'honors', label: 'Honours', icon: '🏅' },
  { tab: 'achievements', label: 'Achievements', icon: '🏆' },
  { tab: 'world', label: 'World', icon: '🌍' },
];
/**
 * Sub-tabs that don't apply yet stay out of the switcher, as their menu rows do (a child has no farm
 * to run, a clean record no cases). The screen you are on always stays.
 */
const SUB_WHEN = {
  cases: (st) => Boolean((st.legal?.investigations ?? []).length || st.legal?.accused || (st.legal?.record ?? []).length || docketRole(st)),
  // International competitions only when one is open to you, or you are already in one of the organisations.
  intlorgs: (st) => age(st) >= 18 && Boolean(intlOrgsCard(st, { competitions: true })),
  underworld: (st) => age(st) >= 14,
};
const MENU_WHEN = new Map(Object.values(GROUPS).flatMap((g) => g.items).filter((i) => i.when && !i.set).map((i) => [i.tab, i.when]));
export function subTabShown(state, tabId) {
  const when = SUB_WHEN[tabId] ?? MENU_WHEN.get(tabId);
  return !when || !state || Boolean(when(state));
}
export const groupOf = (tabId) => Object.entries(GROUPS).find(([, g]) => g.items.some((i) => i.tab === tabId))?.[0] ?? Object.entries(GROUPS).find(([, g]) => g.items.some((i) => i.tab === tabId || sectionOf(i.tab).tabs.some((t) => t.id === tabId)))?.[0] ?? null;

/** Every screen, in section order (keyboard [ ] walks this list). */
export const TABS = SECTIONS.flatMap((s) => s.tabs.map((t) => ({ ...t, section: s.id })));
export const sectionOf = (tabId) => SECTIONS.find((s) => s.tabs.some((t) => t.id === tabId)) ?? SECTIONS[0];

const TAB_KEY = 'lifesim.ui.tab';
// v2: only folds you toggled are kept (v1 also recorded every default it rendered, freezing them).
const FOLD_KEY = 'lifesim.ui.folds2';

function loadFolds() {
  try {
    return JSON.parse(localStorage.getItem(FOLD_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
function saveFolds(folds) {
  try {
    localStorage.setItem(FOLD_KEY, JSON.stringify(folds));
  } catch {
    /* storage unavailable */
  }
}

function readTab() {
  try {
    const saved = localStorage.getItem(TAB_KEY);
    return TABS.some((t) => t.id === saved) ? saved : 'life';
  } catch {
    return 'life';
  }
}

/** Orders of chivalry and merit: one row per order, at the grade you hold, with its letters and insignia. */
function ordersCard(state, inOrder) {
  const held = state.honors.filter(inOrder).sort((a, b) => (a.precedence ?? 99) - (b.precedence ?? 99) || (b.prestige ?? 0) - (a.prestige ?? 0));
  const declined = state.honoursDeclined ?? [];
  if (!held.length && !declined.length) return '';
  const rows = held.map((h) => `<li class="order-row">
      <span class="order-icon" aria-hidden="true">${insignia(h)}${ribbon(ribbonFor(h), { device: h.order && (h.grade ?? 0) >= 2 ? '✦' : null })}</span>
      <span class="order-text"><small class="order-name">${esc((typeof h.order === 'string' ? h.order : null) ?? h.from?.replace(/^the /, '') ?? 'Order')}${h.country && COUNTRIES[h.country] ? ` · ${flagImg(h.country)}` : ''}</small>
        <span><b>${esc(h.name.replace(/ \([A-Z]{2,5}\)$/, ''))}</b>${h.post ? ` ${chip(esc(h.post), 'honor')}` : ''}</span>
        <small class="muted">${h.insignia ? `${esc(h.insignia)} · ` : ''}age ${h.age}${h.list ? ` · ${esc(h.list)}` : ''}${h.honorary ? ' · honorary' : ''}${h.source === 'foreign' ? ' · honorary or foreign' : ''}</small></span>
      ${h.source === 'order' && !/^stJohn\./.test(h.id) && !state.royal?.reigning ? button('Return', 'honours.renounce', { arg: h.id, variant: 'tiny ghost', title: 'Hand back the insignia' }) : ''}
    </li>`).join('');
  const no = declined.length ? `<p class="fine">${declined.map((d) => `${d.forfeited ? 'Forfeited' : d.returned ? 'Returned' : 'Declined'} ${esc(d.name)} at ${d.age}${d.public ? ' (publicly)' : ''}`).join(' · ')}</p>` : '';
  return card('Orders', `${held.length ? `<ul class="order-list">${rows}</ul>` : ''}${no}<p class="fine">A higher grade of an order replaces the lower one. Knighthoods and peerages are offered in confidence first, and can be declined.</p>`, { icon: '🎗️' });
}

/** Fame: one score, where it comes from, and what to do about it. */
function fameCard(state) {
  const f = fameSummary(state);
  if (!f || (f.score < 5 && !f.peak)) return '';
  const [, label, icon] = f.tier;
  return card('Fame', `
    ${meter(f.score, { max: 100, label: `${icon} ${label}${f.infamous ? ' (infamous)' : ''}`, suffix: '/100', tone: f.infamous ? 'bad' : 'good' })}
    ${kv([
      ['Reach', `${esc(REACH_LABEL[f.reach])} · ${mediaNow(state).slice(-2).map((m) => m.label).join(', ')}`],
      ['Known for', f.sources.slice(0, 4).map((s) => `${esc(s.label)} <small class="muted">${s.value}</small>`).join(' · ') || '—'],
      f.peak > f.score ? ['Peak', `${f.peak}/100`] : null,
      f.deals.length ? ['Endorsements', f.deals.map((d) => `${esc(d.brand)} ($${d.amount.toLocaleString()}/yr to ${d.until})`).join(' · ')] : null,
      f.security ? ['Security', '🛡️ A close-protection team'] : null,
      f.scandals.length ? ['Scandals', f.scandals.slice(-3).map((s) => `${esc(s.headline)} (${s.age})`).join(' · ')] : null,
      state.fame?.cancelled ? ['Status', `<span class="neg">🚫 Cancelled since ${state.fame.cancelled.since}</span>`] : state.fame?.comebacks ? ['Comebacks', state.fame.comebacks] : null,
    ])}
    <div class="toggle-row">
      ${button('🕶️ Lie low this year', 'fame.lieLow', { variant: 'small', disabled: f.lowThisYear, hint: 'Buzz fades fast; fewer cameras' })}
      ${button('📣 Publicity push', 'fame.publicity', { variant: 'small', disabled: f.pushedThisYear || f.lowThisYear, hint: `A publicist, a cover, ${hasTech(state, 'streaming') ? 'a podcast tour' : hasTech(state, 'tv') ? 'a chat-show tour' : 'a lecture tour'} — buzz, at a price and a risk` })}
      ${f.security ? button('Let security go', 'fame.dropSecurity', { variant: 'small ghost' }) : ''}
    </div>
    <p class="fine">Fame brings endorsements, talk shows and book deals — and paparazzi, stalkers and scandals that follow you into office, business and your audience.</p>`, { icon: '⭐', accent: 'yellow' });
}

/** Retirement: how you spend the years, the bucket list, where you live. */
function retirementLifeCard(state) {
  const s = retirementLifeSummary(state);
  if (!s) return '';
  const rhythms = Object.entries(s.rhythms).map(([id, r]) => button(r.label, 'retirementLife.rhythm', { arg: id, variant: s.r.rhythm === id ? 'small on' : 'small', disabled: r.needsGrandkids && !s.grandkids, hint: `${r.desc}${r.cost ? ` (~$${r.cost.toLocaleString()}/yr)` : ''}` })).join('');
  const entries = Object.entries(s.bucket);
  const doneList = entries.filter(([id]) => s.r.bucket[id] != null).map(([id, b]) => `<span class="chip good">✓ ${esc(b.label)} <small>${s.r.bucket[id]}</small></span>`).join(' ');
  const left = entries.filter(([id]) => s.r.bucket[id] == null);
  const bucket = `${doneList ? `<p>${doneList}</p>` : ''}${left.length ? `<div class="enroll-form" data-collect-root>${select('bucket', left.map(([id, b]) => ({ value: id, label: `${b.label} · ${b.cost ? `$${b.cost.toLocaleString()}` : 'free'}` })))}${button(s.bucketThisYear ? 'Done this year' : 'Do it', 'retirementLife.bucket', { collect: true, variant: 'small', disabled: s.bucketThisYear })}</div>` : '<p class="fine">You did it all.</p>'}`;
  return card('Retirement', `
    <h4 class="sub">How you spend the year</h4><div class="toggle-row">${rhythms}</div>
    <h4 class="sub">Bucket list <small class="muted">(one a year)</small></h4>${bucket}
    <h4 class="sub">Where you live</h4><div class="toggle-row">
      ${button(s.r.community ? '🏠 Leave the retirement community' : `🏡 Move into a retirement community (~$${s.communityFee.toLocaleString()}/yr)`, 'retirementLife.community', { variant: 'small' })}
      ${s.grandkids ? button('👨‍👩‍👧 Move near the grandchildren', 'retirementLife.nearFamily', { variant: 'small', hint: '~$8,000' }) : ''}
    </div>
    <p class="fine">Hobbies, volunteering and part-time work keep the mind sharp.</p>`, { icon: '🌅', accent: 'green' });
}

export const VIEWS = {
  // The war comes first when there is one: what's happening, and your part in it.
  world: (state) => warCard(state) + warRolesCard(state) + timesCard(state) + eraCard(state) + industryCard(state) + frontPageCard(state) + newsThreadCard(state),
  goals: (state) => sandboxCard(state) + scenarioCard(state) + littleThingsCard(state) + aspirationsCard(state) + reputationCard(state),
  life: (state, ui = {}) => {
    const limit = ui.logLimit ?? 30;
    const more = state.log.length > limit ? `<div class="row-end">${button(`Show ${Math.min(40, state.log.length - limit)} older years`, 'ui.logMore', { variant: 'small ghost' })}</div>` : '';
    return tipsCard(state, ui.tips !== false) + yearReviewCard(state) + whatNowCard(state) + thisYearCard(state) + aspirationsCard(state) + eraCard(state) + frontPageCard(state) + card('Life Story', `${logControls(ui.logFilter)}<div id="life-log">${logView(state.log, { limit, full: Boolean(ui.logFilter?.query) || (ui.logFilter?.kind ?? 'all') !== 'all' })}</div>${more}`, { icon: '📜' }) + reputationCard(state);
  },
  career: careerView,
  sidework: (state) => sideWorkView(state),
  society: (state) => societyView(state),
  business: (state, ui) => businessView(state, ui),
  community: communityView,
  garage: garageView,
  resume: resumeView,
  property: propertyView,
  farm: farmView,
  gov: (state, ui) => publicJobsView(state, ui),
  govexams: govView,
  agencies: agenciesView,
  intlorgs: intlTabView,
  charities: charitiesView,
  military: militaryView,
  emergency: emergencyView,
  civic: civicServiceView,
  school: (state, ui) => schoolView(state, ui) + skillsCard(state),
  licenses: licensesView,
  money: moneyView,
  health: (state) => healthOverview(state) + routineCard(state),
  conditions: (state) => conditionsTab(state),
  cover: (state) => coverTab(state),
  wellbeing: (state) => lifestyleTab(state),
  people: peopleView,
  legal: legalView,
  cases: casesView,
  crime: (state, ui) => crimeView(state, ui),
  underworld: (state, ui) => empireCard(state) + underworldView(state, ui),
  home: homeView,
  move: moveView,
  politics: (state, ui) => governmentCard(state) + politicsView(state, ui),
  chamber: (state) => chamberView(state),
  court: (state) => courtView(state),
  succession: (state) => successionView(state),
  household: (state) => householdView(state),
  estates: (state) => estatesView(state),
  party: (state) => partyTabView(state),
  campaign: (state) => campaignView(state),
  achievements: achievementsView,
  activities(state, ui = {}) {
    const items = ACTIVITIES.map((a) => {
      const done = Boolean(state.yearly[`activity.${a.id}`]);
      const tooYoung = state.character.age < a.minAge;
      const cost = activityCost(state, a);
      return button(`${a.icon} ${activityLabel(state, a)}`, 'activities.do', { arg: a.id, disabled: done || tooYoung, hint: done ? 'Done this year' : tooYoung ? `Age ${a.minAge}+` : `${cost ? a.desc.replace(/\s*\(\$[\d,]+\)/g, '') : a.desc}${cost ? ` ($${cost.toLocaleString()})` : ''}` });
    }).join('') + Object.keys(hobbiesOf(state)).map((id) => button(`🔁 Practise ${HOBBIES[id].label.toLowerCase()}`, 'hobbies.practise', { arg: id, disabled: Boolean(state.yearly[`hobby.practise.${id}`]), hint: state.yearly[`hobby.practise.${id}`] ? 'Done this year' : `${HOBBIES[id].icon} skill fades without it` })).join('');
    // Your hobbies' practice sits with the activities (the Hobbies screen keeps events, clubs and taking one up).
    // One page, in sections you can jump between (the dock's Activities menu links straight to each).
    const parts = {
      // The nights out sit with the everyday activities too: the common things to do, one tap each.
      quick: () => `${card('Activities', `<p class="muted">Each activity can be done once per year.</p><div class="action-grid">${items}</div>`, { icon: '🏃' })}${leisureCard(state)}${readingCard(state)}${retirementLifeCard(state)}${fameCard(state)}${fameUseCard(state)}`,
      out: () => leisureCard(state) + localCard(state) + subcultureCard(state) + musicCard(state) + fandomCard(state) + gamblingCard(state),
      hobbies: () => hobbiesCard(state) + animalsCard(state),
      works: () => worksCard(state),
      trips: () => featsCard(state),
      week: () => weekCard(state),
    };
    const pick = parts[ui.actView] ? ui.actView : 'quick';
    // Each section is built once: its html both decides its chip and, for the one picked, is the page.
    const built = Object.fromEntries(Object.keys(ACT_VIEWS).map((id) => [id, parts[id]?.() ?? '']));
    const shown = Object.entries(ACT_VIEWS).filter(([id]) => built[id]);
    const chips = `<div class="toggle-row chips-row act-tabs">${shown.map(([id, v]) => button(`${v.icon} ${v.label}`, 'ui.set', { arg: `actView=${id}`, variant: id === pick ? 'tiny on' : 'tiny' })).join('')}</div>`;
    const body = built[pick];
    return `${chips}${body || card(ACT_VIEWS[pick].label, '<p class="muted">Nothing here yet at your age.</p>', { icon: ACT_VIEWS[pick].icon })}
      <p class="fine">😈 Crime, the drug trade and the underworld are under ⚖️ Legal → 🕶️ Crime.</p>`;
  },
  honors(state) {
    const mil = militaryHonors(state);
    const inOrder = (h) => Boolean(h.order) || (h.source === 'order' && h.tier !== 'peer');
    const posts = ceremonialPosts(state);
    const duties = posts.length ? card('Ceremonial Duties', `${posts.map((p) => `<p><b>${esc(p.name)}</b>${p.rec ? ` <small class="muted">${p.rec.years} yr · ${p.rec.events} duties</small>` : ''}</p>${meter(p.rec?.standing ?? 50, { label: p.kind === 'lieutenancy' ? '🏰 Standing in the county' : '🎖️ Standing with the regiment' })}`).join('')}<p class="fine">Each year brings a duty: how you handle it decides whether the post is renewed and how you're remembered.</p>`, { icon: '🎖️' }) : '';
    // Privy councils and executive councils (world/PrivyCouncil.js): for life, or while you serve.
    const councils = (state.privyCouncil ?? []).map((m) => `<li>📜 <b>${esc(m.name.replace(/^./, (c) => c.toUpperCase()))}</b>${m.letters ? ` (${esc(m.letters)})` : ''} <small class="muted">since ${m.since}${m.until ? `, until ${m.until}` : ', for life'} · ${esc(m.style ?? '')}</small></li>`).join('');
    const councilCard = councils ? card('Councils', `<ul class="history">${councils}</ul>${councilActions(state)}<p class="fine">A Privy Counsellor keeps the style for life, in office or out of it.</p>`, { icon: '📜' }) : '';
    return `${titlesCard(state)}${titleMarketCard(state)}${walletCard(state)}${uniformCard(state)}${keepsakeCard(state)}${insigniaHistoryCard(state)}${insigniaCodexCard(state)}${armsCard(state)}${duties}${councilCard}${clearanceCard(state)}${honourPatternsCard(state)}${card('Ribbon Rack', `${ribbonRack(periodRibbons(state, state.honors))}${honoursNote(state) ? `<p class="fine">🏛️ ${esc(honoursNote(state))}</p>` : ''}${kv([['Total prestige', `⭐ ${prestige(state)}`], ['Military decorations', mil.length], ['Civil awards', state.honors.length - mil.length], ['Pension multiplier', `×${pensionMultiplier(state).toFixed(2)}`]])}`, { icon: '🎖️', accent: 'yellow' })}${ordersCard(state, inOrder)}${card('Medal Case', () => medalCase(periodRibbons(state, state.honors.filter((h) => !inOrder(h)), 'awarded')), { icon: '🏅' })}`;
  },
};

/** What a counsellor can do: attend, be briefed, chair a review, hear appeals; on a colony's council, advise, press for reform, resign. */
function councilActions(state) {
  const pc = counsellorSeat(state);
  const ex = excoSeat(state);
  const y = state.yearly ?? {};
  const rows = [];
  if (pc) {
    const judge = pc.council === 'GB' && (COURTS[state.judiciary?.seat?.court]?.rank ?? 0) >= 3;
    rows.push(`<div class="toggle-row">${[
      button('🏛️ Attend a meeting of the Council', 'privyCouncil.attend', { variant: 'small', disabled: Boolean(y['privyCouncil.attend']), hint: 'Orders in Council, read standing' }),
      state.politics?.office ? button('🤫 A briefing on Privy Council terms', 'privyCouncil.briefing', { variant: 'small', disabled: Boolean(y['privyCouncil.briefing']), hint: 'Secrets you can never repeat · +approval' }) : '',
      state.character.age >= 45 ? button('📑 Chair a Privy Counsellors\' review', 'privyCouncil.review', { variant: 'small', disabled: (pc.lastReview ?? -99) > currentYear(state) - 4, hint: 'Into a national failure · every few years' }) : '',
      judge ? button('⚖️ Sit on the Judicial Committee', 'privyCouncil.appeal', { variant: 'small', disabled: Boolean(y['privyCouncil.appeal']), hint: 'The final court of appeal for the Empire and Commonwealth' }) : '',
      button('🚪 Resign from the Council', 'privyCouncil.resign', { variant: 'small ghost', hint: 'Give up the style for good' }),
    ].join('')}</div>`);
  }
  if (ex) {
    rows.push(`${meter(ex.standing ?? 60, { label: 'The Governor\'s confidence' })}${meter(ex.voice ?? 40, { label: 'Standing with your own people' })}<div class="toggle-row">${[
      button('📜 Take the year\'s business', 'privyCouncil.advise', { variant: 'small', disabled: Boolean(y['privyCouncil.advise']), hint: 'A question before the Council' }),
      button('🗳️ Press for more local members', 'privyCouncil.pressReform', { variant: 'small', disabled: (ex.lastPress ?? -99) > currentYear(state) - 2, hint: 'Raises the pressure for self-government; the Governor won\'t like it' }),
      button('✊ Resign in protest', 'privyCouncil.resignProtest', { variant: 'small danger', hint: 'Leave, and say why in public' }),
    ].join('')}</div>`);
  }
  return rows.join('');
}

/** Your coat of arms, the blazon, and what each part of it records — or how to get arms where you live. */
function armsCard(state) {
  if (state.character.age < 16) return '';
  const a = armsOf(state);
  const name = `${state.character.firstName} ${state.character.lastName}`;
  if (!a.armigerous) {
    const app = applicationFor(state);
    const verb = { grant: 'Petition for a grant of arms', register: 'Register arms', roll: 'Record arms in the roll', assume: 'Adopt arms of your own' }[app.how] ?? 'Apply for arms';
    const status = app.pending ? `<p>📜 Your petition is with ${esc(app.pending.authority)}. Letters patent usually take about a year.</p>`
      : app.ok ? `<p class="fine">You qualify through ${esc(app.reason)}.</p>${button(`🛡️ ${verb}${app.cost ? ` (${money(app.cost)})` : ''}`, 'heraldry.apply', { variant: 'small' })}`
        : `<p class="fine">${state.character.age < 18 ? 'Arms are granted to adults.' : 'You don\'t qualify yet.'}</p>`;
    return card('Coat of Arms', `<div class="arms-wrap"><div class="arms-preview" aria-hidden="true">${armsSvg({ ...a, coronet: null, circlet: null, supporters: null, behind: null, badges: [] }, { size: 120, title: 'What your family\'s arms could look like' })}</div><div class="arms-notes">
      <p>You don't bear arms. ${esc(app.bar)}</p>${status}
      <p class="fine">Once you bear arms, your life adds to them: titles, orders, decorations, flag rank, vice-regal office.</p></div></div>`, { icon: '🛡️' });
  }
  return card('Coat of Arms', `<div class="arms-wrap">${armsSvg(a, { size: 280, title: `The arms of ${name}` })}<div class="arms-notes">
    <p class="blazon"><i>${esc(a.blazon)}.</i></p>${a.mon ? '' : `<p class="fine">Motto: <i>${esc(a.motto)}</i></p>`}
    <ul class="history">${a.legend.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div></div>`, { icon: a.mon ? '⭕' : '🛡️', accent: 'yellow' });
}

const HOBBY_KIND = { sport: '⚽ Sport', mind: '♟️ Mind games', art: '🎨 Art', craft: '🪚 Crafts', music: '🎵 Music' };
function hobbiesCard(state) {
  const mine = hobbiesOf(state);
  const ids = Object.keys(mine);
  const rows = ids.map((id) => {
    const d = HOBBIES[id];
    const h = mine[id];
    const body = governingBody(state, id);
    const tier = competeTier(state, id);
    const club = d.club ? button(h.club ? `🚪 Leave ${h.club.name}` : '🏟️ Join a club', 'hobbies.club', { arg: id, variant: h.club ? 'small ghost' : 'small', hint: h.club ? 'Saves the sub' : `$${Math.round(d.club.fee * priceLevel(state)).toLocaleString()}/yr · faster progress${['sport', 'mind'].includes(d.kind) ? ' · needed for club fixtures and up' : ''}` }) : '';
    return `<div class="case-file"><h4>${d.icon} ${esc(d.label)} ${chip(tierOf(h.skill, id).label, h.skill >= 75 ? 'good' : '')} <small class="muted">since ${h.since}${h.wins ? ` · 🏆 ${h.wins}` : ''}${h.earned ? ` · earned $${h.earned.toLocaleString()}` : ''}</small></h4>
      ${meter(h.skill, { label: 'Skill', suffix: '/100' })}
      ${h.club ? `<p class="fine">🏟️ ${esc(h.club.name)}${h.club.role ? ` · ${h.club.role}` : ''}${body ? ` · ${esc(body)}` : ''}</p>` : body ? `<p class="fine">Governed by ${esc(body)}</p>` : ''}
      ${h.best ? `<p class="fine">Best: ${esc(h.best)}</p>` : ''}${h.honours?.length ? `<p class="fine">Honours: ${h.honours.map((x) => esc(x.label)).join(', ')}</p>` : ''}
      <div class="action-grid">${button('🔁 Practise', 'hobbies.practise', { arg: id, variant: 'small', disabled: Boolean(state.yearly[`hobby.practise.${id}`]), hint: `$${Math.round(d.cost * priceLevel(state)).toLocaleString()} · skill fades without it` })}${button('🏆 Enter an event', 'hobbies.compete', { arg: id, variant: 'small', disabled: h.skill < 20 || Boolean(state.yearly[`hobby.compete.${id}`]), hint: h.skill < 20 ? 'Amateur level (20+) first' : `Up to ${tier >= 0 ? ['friendly', 'local', 'regional', 'national', 'international'][tier] : 'local'} level` })}${club}${button('✖ Give up', 'hobbies.drop', { arg: id, variant: 'small ghost' })}</div></div>`;
  }).join('<hr>');
  // Taking one up: a short list grouped by kind, not a wall of buttons.
  const open = ids.length < MAX_HOBBIES ? pursuitsOpen(state) : [];
  const kinds = [...new Set(open.map((id) => HOBBIES[id].kind))];
  const take = open.length ? `<div class="enroll-form" data-collect-root><label class="sel"><span>Take up</span><select data-part="hobby" aria-label="A hobby or sport to take up">${kinds.map((k) => `<optgroup label="${esc(HOBBY_KIND[k] ?? k)}">${open.filter((id) => HOBBIES[id].kind === k).map((id) => `<option value="${id}">${HOBBIES[id].icon} ${esc(HOBBIES[id].label)}</option>`).join('')}</optgroup>`).join('')}</select></label>${button('🎯 Take it up', 'hobbies.take', { collect: true, variant: 'small' })}</div>` : '';
  if (!rows && !take) return '';
  return card('Hobbies & Sport', `<p class="muted">Up to ${MAX_HOBBIES}. Practise every year; join a club to climb past the friendly level; enter the biggest event your level allows. Sport peaks young; the rest keeps improving.</p>${rows}${take}`, { icon: '🎯' }) + sportHistoryCard(state) + paraSportCard(state);
}

/** A very low stat (on the good side of the bar) offers the year's activity that raises it, if it's still to do. */
const BOOST_BELOW = 25;
const BOOST = { health: 'doctor', fitness: 'gym', smarts: 'library', stress: 'meditate', happiness: 'meditate', looks: 'salon' };
export function boostFor(state, stat) {
  const a = ACTIVITIES.find((x) => x.id === BOOST[stat]);
  if (!a || state.character.age < a.minAge || state.yearly?.[`activity.${a.id}`] || state.legal?.incarceration) return null;
  const cost = activityCost(state, a);
  if (cost && (state.finances?.cash ?? 0) < cost) return null;
  return { id: a.id, label: activityLabel(state, a) };
}

export class Renderer {
  constructor({ root, toastRoot, engine }) {
    this.root = root;
    this.toastRoot = toastRoot;
    this.engine = engine;
    this.tab = readTab();
    this.nameRng = new Random();
    /** Transient UI state: open panel, log paging and filter, settings. */
    this.panel = null;
    this.ui = { logLimit: 30, logFilter: { query: '', kind: 'all' }, bizTab: 'overview' };
    this.settings = {};
  }

  /** Open a dock menu (or close it if it's already open). */
  openMenu(id) {
    this.ui.menu = this.ui.menu === id || !GROUPS[id] ? null : id;
    this.root?.ownerDocument?.defaultView?.scrollTo?.(0, 0);
    this.render(this.engine.state);
  }

  goHome() {
    this.ui.menu = null;
    this.setTab('life');
  }

  openPanel(panel) {
    this.panel = this.panel === panel ? null : panel;
    this.render(this.engine.state);
  }

  /**
   * Open a section of a menu-list tab on its own screen ('tab:row', 'tab:row/child'), or go back
   * to the list (''). Focus follows: the new screen's back button, or the row you came from.
   */
  openSub(arg) {
    const prev = this.ui.sub ?? '';
    this.ui.sub = arg || null;
    const back = Boolean(prev) && (!arg || prev.startsWith(`${arg}/`));
    if (!back) this.root?.ownerDocument?.defaultView?.scrollTo?.(0, 0);
    this.render(this.engine.state);
    const doc = this.root?.ownerDocument;
    if (!doc) return;
    const rows = [...this.root.querySelectorAll('[data-action="ui.sub"]')];
    const target = back ? rows.find((b) => b.dataset.arg === prev) : this.root.querySelector('.sub-head button');
    target?.focus?.({ preventScroll: true });
  }

  /**
   * Bring a card on this page into view, opened (arg: its fold key, or several separated by commas,
   * the first found wins). One render at most, and only when it was shut.
   */
  jumpTo(arg) {
    const keys = String(arg ?? '').split(',').filter(Boolean);
    const find = () => keys.map((k) => this.root?.querySelector?.(`details[data-key="${k}"]`)).find(Boolean);
    let d = find();
    if (!d) return;
    if (!d.open) {
      this.disclosures ??= loadFolds();
      this.disclosures[d.dataset.key] = true;
      saveFolds(this.disclosures);
      this.render(this.engine.state);
      d = find();
    }
    (d?.closest('section') ?? d)?.scrollIntoView?.({ block: 'start' });
  }

  setTab(tab) {
    if (!VIEWS[tab]) return;
    this.tab = tab;
    this.ui.menu = null;
    this.ui.sub = null;
    this.root?.ownerDocument?.defaultView?.scrollTo?.(0, 0);
    (this.lastTab ??= {})[sectionOf(tab).id] = tab;
    try {
      localStorage.setItem(TAB_KEY, tab);
    } catch {
      /* ignore */
    }
    this.render(this.engine.state);
  }

  toast(text, kind = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    const country = this.engine?.state ? countryOf(this.engine.state) : null;
    const posted = this.engine?.state && postedMoneyCountry(this.engine.state);
    el.textContent = periodIcons(country ? localizeTerms(localizeMoney(tidyText(text), posted ? COUNTRIES[posted] : country), country) : tidyText(text));
    this.toastRoot.prepend(el);
    while (this.toastRoot.children.length > 3) this.toastRoot.lastChild.remove();
    setTimeout(() => el.remove(), 3200);
  }

  /**
   * The whole app re-renders from state on every change (synchronous, no
   * diffing). Only the active tab's view is built. Keyboard focus survives
   * re-renders: the focused control is found again by its action/arg.
   */
  render(state) {
    if (!this.root) return;
    const focusKey = focusKeyOf(document.activeElement);
    // Collapsible sections remember whether you opened or closed them (across reloads, too).
    this.disclosures ??= loadFolds();
    this.watchFolds();
    this.lastState = state;
    setFolds(this.disclosures);
    // Pressing a button re-renders the page: keep the reader where they were (age-up and tab changes scroll to the top themselves).
    const win = this.root.ownerDocument?.defaultView;
    const scrollY = win?.scrollY ?? 0;
    // While the year's decisions are being answered, the page waits behind the decision card: only the card and the
    // bars around it are redrawn, and the page itself once the last one is answered (a long life's page takes a while).
    const view = state?.character?.alive && state.prompts.length ? `${state.lifeId}|${state.character.age}|${this.tab}|${this.ui.menu ?? ''}|${this.ui.sub ?? ''}` : null;
    if (view && view === this.viewUnderPrompt && this.patchAroundPrompt(state)) {
      this.restoreFocus(focusKey, state);
      this.afterRender?.();
      return;
    }
    // Nothing changes while the page is drawn: lists asked for many times (the job board's careers) are worked out once.
    let html;
    tickCache(true); drawingCache(true, this.engine?.revision);
    try { html = this.html(state); } finally { tickCache(false); drawingCache(false); }
    this.root.innerHTML = this.finish(html, state);
    this.viewUnderPrompt = view;
    for (const d of this.root.querySelectorAll('details[data-key]')) if (d.dataset.key in this.disclosures) d.open = this.disclosures[d.dataset.key];
    this.restoreFocus(focusKey, state);
    if (win && scrollY && Math.abs((win.scrollY ?? 0) - scrollY) > 1) win.scrollTo(0, scrollY);
    this.applyLogFilter();
    this.applyJobFilter();
    this.afterRender?.();
  }

  /** Wording, money and flags for this life's country, applied to drawn HTML. */
  finish(html, state) {
    return flagEmojiInPage(localizeHtml(fixMoneySigns(html), state ? countryOf(state) : null, state && postedMoneyCountry(state) ? COUNTRIES[postedMoneyCountry(state)] : undefined));
  }

  /** Redraw the bar at the top, the stats and dock, and the decision card, leaving the page under them. False: draw it all. */
  patchAroundPrompt(state) {
    const doc = this.root.ownerDocument;
    const prompt = state.prompts[0];
    const old = [':scope > header.appbar', ':scope > .bottom-chrome', ':scope > .overlay'].map((q) => this.root.querySelector(q));
    if (!doc?.createElement || old.some((el) => !el)) return false;
    const tpl = doc.createElement('template');
    tickCache(true);
    try {
      tpl.innerHTML = this.finish(`${this.appBar(state)}<div class="bottom-chrome">${this.statBars(state)}${this.dock(state, prompt)}</div>${periodText(promptModal(prompt, state.prompts.length, { expanded: this.ui.promptMore === prompt.id }))}`, state);
    } finally { tickCache(false); }
    const fresh = [...tpl.content.children];
    if (fresh.length !== 3) return false;
    old.forEach((el, i) => el.replaceWith(fresh[i]));
    return true;
  }

  /**
   * Remember a fold when you toggle it: a tap (or Enter/Space) on its header. Rendering a card open
   * or shut by default records nothing, so a new default still reaches you.
   */
  watchFolds() {
    if (this.foldsWatched || !this.root?.addEventListener) return;
    this.foldsWatched = true;
    this.root.addEventListener('click', (e) => {
      const summary = e.target?.closest?.('summary');
      const d = summary?.parentElement;
      if (!d?.matches?.('details[data-key]') || summary !== d.querySelector(':scope > summary')) return;
      this.disclosures ??= loadFolds();
      this.disclosures[d.dataset.key] = !d.open;
      saveFolds(this.disclosures);
    }, true);
    // Toggle events don't bubble, so listen in the capture phase: a fold built only when opened gets built now.
    this.root.addEventListener('toggle', (e) => {
      // Only for a fold you opened (its key now remembered open), so no render can retrigger itself.
      const d = e.target;
      if (d?.open && d.hasAttribute?.('data-lazy') && this.disclosures?.[d.dataset.key] === true && this.lastState) this.render(this.lastState);
    }, true);
  }

  html(state) {
    const panel = this.panel ? this.panelHtml(state) : '';
    if (!state) {
      return `${newLifeForm(randomName(this.nameRng, this.nameRng.pick(['male', 'female'])))}<div class="layout single splash-saves">${savesPanel(this.engine.store, null, { inline: true })}</div>${panel}`;
    }
    if (!state.character.alive) {
      return `${this.topbar(state)}<main id="main">${tombstone(this.obituary(state), heirChoices(state))}${challengeResultCard(state)}${epilogueCard(state)}${newsThreadCard(state, { all: true })}<div class="row-end share-life">${button('📤 Share this life story', 'ui.share', { variant: 'small', hint: 'Copy or send a short account of this life' })}</div><div class="layout single">${VIEWS.life(state, { ...this.ui, tips: false })}</div></main>${panel}`;
    }
    const prompt = state.prompts[0];
    const menu = this.ui.menu;
    const body = menu ? this.menuHtml(state, menu) : this.tab === 'life' ? this.homeHtml(state) : this.pageHtml(state);
    return `
      <a class="skip-link" href="#tabpanel">Skip to content</a>
      ${this.appBar(state)}
      <main class="phone" id="main">${body}</main>
      <div class="bottom-chrome">${this.statBars(state)}${this.dock(state, prompt)}</div>
      ${prompt ? periodText(promptModal(prompt, state.prompts.length, { expanded: this.ui.promptMore === prompt.id })) : panel}`;
  }

  /** The bar at the top: who you are, how old, what you do, and your cash. */
  appBar(state) {
    const c = state.character;
    const year = c.birthYear != null && c.birthYear < PRESENT_YEAR ? ` · ${c.birthYear + c.age}` : '';
    const role = periodText(periodTitle(this.statusLine(state).replace(/<\/li><li>/g, ' · ').replace(/<\/?li>/g, '').split(' · ')[0]));
    return `<header class="appbar">
      <span class="appbar-who"><button class="linklike appbar-face" data-action="ui.home" aria-label="Back to your story">${avatarHtml(state)}</button><span class="appbar-text"><button class="linklike appbar-name" data-action="ui.tab" data-arg="honors" title="Your titles and honours"><b class="${styledName(state).length > 20 ? 'long' : ''}">${esc(styledName(state))}</b></button><small>Age ${c.age}${year} · ${role}</small></span></span>
      <span class="appbar-cash ${state.finances.cash < 0 ? 'neg' : 'pos'}">${this.hereFlag(state)}${compactMoney(state.finances.cash)}</span>
      <button class="btn ghost small appbar-menu" data-action="ui.panel" data-arg="menu" aria-haspopup="dialog" aria-label="Menu">☰</button>
    </header>`;
  }

  /** Home: the story of the life, newest year first. */
  homeHtml(state) {
    const ui = { ...this.ui, tips: this.settings.tips };
    const limit = ui.logLimit ?? 30;
    const more = state.log.length > limit ? `<div class="row-end">${button(`Show ${Math.min(40, state.log.length - limit)} older years`, 'ui.logMore', { variant: 'small ghost' })}</div>` : '';
    const yours = `<nav class="your-life" aria-label="Your life">${YOUR_LIFE.map((i) => { const war = i.tab === 'world' && warHere(state); return `<button class="chip-link" data-action="ui.tab" data-arg="${i.tab}"><span aria-hidden="true">${war ? '⚔️' : i.icon}</span> ${esc(tr(war ? 'War' : i.label))}</button>`; }).join('')}</nav>`;
    // The story reads first (Age N, then a line per event); the year's cards fold above it, the rest wait below.
    const firstLife = !firstLifeDone(this.settings ?? {});
    const review = yearReviewCard(state);
    const ideas = thisYearCard(state);
    const filtering = Boolean(ui.logFilter.query) || ui.logFilter.kind !== 'all';
    const search = disclosure('home.search', '🔎 Search the story', logControls(ui.logFilter), { open: filtering });
    const top = bondageCard(state) + (firstLife ? firstLifeCard(state, this.settings ?? {}) : '') + whatNowCard(state);
    const folds = `<div class="home-folds">${review ? disclosure('home.review', `🗓️ Age ${state.character.age}: the year in review`, review, { open: false }) : ''}${ideas ? disclosure('home.ideas', '🧭 Ideas for this year', ideas, { open: false }) : ''}</div>`;
    const below = yourTimesCard(state) + (firstLife ? '' : tipsCard(state, ui.tips !== false));
    // The story's lines are worded for their day as they're drawn (tidyText): only the cards around them need it here.
    return `<div class="tab-panel home" id="tabpanel" tabindex="-1">${yours}${periodText(top + folds)}<section class="feed story">${periodText(search)}<div id="life-log">${logView(state.log, { limit, full: filtering })}</div>${more}</section>${periodText(below)}</div>`;
  }

  /** A dock menu: one row per screen, with a line saying where you stand. */
  menuHtml(state, groupId) {
    const g = GROUPS[groupId];
    if (!g) return this.homeHtml(state);
    const shown = g.items.filter((i) => VIEWS[i.tab] && (!i.when || i.when(state)));
    const rows = shown.map((i, n) => {
      let sub = '';
      try { sub = i.sub?.(state) ?? ''; } catch { sub = ''; }
      const head = new Set(shown.map((x) => x.head)).size > 1 && i.head && i.head !== shown[n - 1]?.head ? `<li class="menu-head">${esc(tr(i.head))}</li>` : '';
      const invite = openingFor(state, i.tab, i.set);
      if (invite) sub = invite.label;
      return `${head}<li><button class="menu-row${invite ? ' invited' : ''}" data-action="${i.set ? 'ui.go' : 'ui.tab'}" data-arg="${i.set ? `${i.tab}|${i.set}` : i.tab}"><span class="menu-icon" aria-hidden="true">${i.icon}</span><span class="menu-text"><b>${esc(tr(i.label))}</b><small>${esc(sub)}</small></span><span class="menu-chev" aria-hidden="true">›</span></button></li>`;
    }).join('');
    // Relationships lists the people themselves, as well as the screens.
    const close = g.people ? closestPeople(state) : [];
    const peopleRows = close.length ? `<li class="menu-head">${esc(tr('Closest to you'))}</li>${close.map((p) => {
      const rel = Math.round(p.relationship ?? 0);
      return `<li><button class="menu-row" data-action="ui.go" data-arg="people|person=${esc(p.id)}"><span class="menu-icon" aria-hidden="true">${PERSON_ICON[p.relation] ?? '🙂'}</span><span class="menu-text"><b>${esc(`${p.firstName} ${p.lastName}`)}</b><small>${esc(RELATION_LABEL[p.relation] ?? 'Friend')} · age ${state.character.age + (p.ageOffset ?? 0)} · ${rel >= 70 ? '❤️' : rel >= 40 ? '🙂' : '😐'} ${rel}%</small></span><span class="menu-chev" aria-hidden="true">›</span></button></li>`;
    }).join('')}` : '';
    return `<div class="sheet" id="tabpanel" tabindex="-1"><div class="sheet-head"><button class="btn ghost small" data-action="ui.home" aria-label="Close">✕</button><h2>${g.icon} ${esc(tr(g.label(state)))}</h2></div><ul class="menu-list">${rows}${peopleRows}</ul></div>`;
  }

  /** A screen opened from a menu: a back button, the section's tabs if it has several, the view. */
  pageHtml(state) {
    const section = sectionOf(this.tab);
    const groupId = groupOf(this.tab);
    // The exact screen first; a sibling in the same section only when the screen has no menu row of its own.
    const exact = Object.values(GROUPS).flatMap((g) => g.items).find((i) => i.tab === this.tab);
    const item = exact ?? GROUPS[groupId]?.items.find((i) => sectionOf(i.tab).id === section.id);
    const title = exact?.label ?? section.tabs.find((t) => t.id === this.tab)?.label ?? item?.label ?? section.label;
    const shownTabs = section.tabs.filter((t) => t.id === this.tab || subTabShown(state, t.id));
    const subs = shownTabs.length > 1 && section.id !== 'life'
      ? `<nav class="subtabs" role="tablist" aria-label="${section.label}">${shownTabs.map((t) => `<button role="tab" id="tab-${t.id}" class="subtab ${t.id === this.tab ? 'active' : ''}" data-action="ui.tab" data-arg="${t.id}" aria-selected="${t.id === this.tab}" aria-controls="tabpanel"><span aria-hidden="true">${t.icon}</span> ${tr(t.label)}</button>`).join('')}</nav>`
      : '';
    const view = periodText(VIEWS[this.tab](state, { ...this.ui, tips: this.settings.tips }));
    // A section open on its own screen (MenuList) brings its own back button and title: one header, not two.
    const onSub = String(this.ui.sub ?? '').startsWith(`${this.tab}:`) && view.trimStart().startsWith('<div class="sub-head">');
    const backTo = tr(groupId ? GROUPS[groupId].label(state) : 'Story');
    const back = (label) => `<button class="btn ghost small" data-action="${groupId ? 'ui.menu' : 'ui.home'}" data-arg="${groupId ?? ''}" aria-label="Back to ${esc(backTo)}">${label}</button>`;
    // With sibling screens, their switcher is the title: back and the switcher share one line.
    const head = onSub ? '' : subs ? `<div class="page-head with-tabs">${back('‹')}${subs}</div>` : `<div class="page-head">${back(`‹ ${esc(backTo)}`)}<h2>${exact?.icon ?? section.tabs.find((t) => t.id === this.tab)?.icon ?? item?.icon ?? section.icon} ${esc(tr(title))}</h2></div>`;
    return `${head}
      <div class="tab-panel${onSub ? ' on-sub' : ''}" id="tabpanel" role="tabpanel" tabindex="-1">${view}</div>`;
  }

  /** The six stats as bars, above the dock. */
  statBars(state) {
    return `<div class="stat-bars" role="group" aria-label="Your stats">${STAT_KEYS.map((k) => {
      const meta = STAT_META[k];
      const v = Math.round(state.stats[k] ?? 0);
      const good = meta.inverse ? 100 - v : v;
      const tone = good >= 70 ? 'good' : good >= 40 ? 'mid' : 'bad';
      const boost = good < BOOST_BELOW ? boostFor(state, k) : null;
      const name = boost ? `<button class="stat-name stat-boost" data-action="activities.do" data-arg="${boost.id}" title="${esc(boost.label)}" aria-label="Boost ${esc(tr(meta.label))}: ${esc(boost.label)}"><span aria-hidden="true">${meta.icon}</span> ${tr(meta.label)} <small aria-hidden="true">+</small></button>` : `<span class="stat-name"><span aria-hidden="true">${meta.icon}</span> ${tr(meta.label)}</span>`;
      return `<div class="stat-bar ${tone}" title="${meta.label} ${v}%">${name}<span class="stat-track"><span style="width:${v}%"></span></span><b>${v}%</b></div>`;
    }).join('')}</div>`;
  }

  /** The dock: four menus and the Age button in the middle. */
  dock(state, prompt) {
    const item = (id) => { const g = GROUPS[id]; const on = this.ui.menu === id || (!this.ui.menu && this.tab !== 'life' && groupOf(this.tab) === id); return `<button class="dock-btn ${on ? 'on' : ''}" data-action="ui.menu" data-arg="${id}" aria-pressed="${on}"><span aria-hidden="true">${g.icon}</span><small>${esc(tr(g.label(state)))}</small></button>`; };
    return `<nav class="dock" aria-label="Menus">${item('occupation')}${item('assets')}
      <button class="age-orb" data-action="engine.ageUp" aria-keyshortcuts="Space" aria-label="Age up to ${state.character.age + 1}"${this.engine.canAgeUp() ? '' : ' disabled'}><b>${tr('Age')}</b><small>${prompt ? tr('Decide') : '+1'}</small></button>
      ${item('relationships')}${item('activities')}</nav>`;
  }

  /** Section bar plus (when the section has several screens) a compact sub-tab row. */
  tabNav() {
    const section = sectionOf(this.tab);
    const st = this.engine?.state;
    const top = SECTIONS.filter((s) => !s.when || (st && s.when(st)) || s.id === section.id).map((s) => {
      const on = s.id === section.id;
      const target = this.lastTab?.[s.id] ?? s.tabs[0].id;
      return `<button role="tab" id="section-${s.id}" data-section="${s.id}" class="tab ${on ? 'active' : ''}" data-action="ui.tab" data-arg="${target}" aria-selected="${on}" aria-controls="tabpanel" tabindex="${on ? 0 : -1}" title="${s.label}"><span aria-hidden="true">${s.icon}</span><span class="tab-label">${s.label}</span></button>`;
    }).join('');
    const subs = section.tabs.length > 1
      ? `<nav class="subtabs" role="tablist" aria-label="${section.label}">${section.tabs.map((t) => `<button role="tab" id="tab-${t.id}" class="subtab ${t.id === this.tab ? 'active' : ''}" data-action="ui.tab" data-arg="${t.id}" aria-selected="${t.id === this.tab}" aria-controls="tabpanel" tabindex="${t.id === this.tab ? 0 : -1}"><span aria-hidden="true">${t.icon}</span> ${t.label}</button>`).join('')}</nav>`
      : '';
    return `<nav class="tabs" role="tablist" aria-label="Sections">${top}</nav>${subs}`;
  }

  panelHtml(state) {
    switch (this.panel) {
      case 'menu': return menuPanel(state, { canUndo: this.engine.canUndo(), debugUndo: this.settings.debugUndo });
      case 'saves': return savesPanel(this.engine.store, state);
      case 'settings': return settingsPanel(this.settings, { canUndo: this.engine.canUndo() });
      case 'help': return helpPanel();
      default: return '';
    }
  }

  restoreFocus(key, state) {
    const doc = this.root.ownerDocument;
    // An open dialog takes focus.
    const dialog = this.root.querySelector('.overlay[role="dialog"]');
    if (dialog && !dialog.contains(doc.activeElement)) {
      const target = (key && dialog.querySelector(key)) || dialog.querySelector('.option:not([disabled])') || dialog.querySelector('button:not([disabled]), input, select');
      target?.focus();
      return;
    }
    if (!key) {
      if (!state) this.root.querySelector('input[name=firstName]')?.focus();
      return;
    }
    const el = this.root.querySelector(key);
    if (el && !el.disabled) el.focus({ preventScroll: true });
    else if (state && key.includes('engine.resolve')) this.root.querySelector('#tabpanel')?.focus({ preventScroll: true });
  }

  /** Job board search: show matching jobs (opening their field groups), hide the rest. */
  applyJobFilter() {
    const box = this.root.querySelector('#job-search');
    if (!box) return;
    const q = (this.ui.jobQuery ?? '').trim().toLowerCase();
    if (box.value !== (this.ui.jobQuery ?? '')) box.value = this.ui.jobQuery ?? '';
    const panel = box.closest('.card-body') ?? this.root;
    // A search reaches into job groups not drawn yet (folded): draw them all first, keeping your place in the box.
    if (q && panel.querySelector('.job-groups details[data-lazy]') && this.lastState) {
      const caret = this.root.ownerDocument?.activeElement === box ? box.selectionStart : null;
      this.render(this.lastState);
      const again = this.root.querySelector('#job-search');
      if (again && caret != null) try { again.focus(); again.setSelectionRange(caret, caret); } catch { /* not a text box */ }
      return;
    }
    let shown = 0;
    for (const li of panel.querySelectorAll('li.job-row')) {
      const match = !q || li.textContent.toLowerCase().includes(q);
      li.hidden = q ? !match : li.hasAttribute('data-extra');
      if (match && !li.hidden) shown += 1;
    }
    for (const group of panel.querySelectorAll('.job-groups details')) {
      const any = [...group.querySelectorAll('li.job-row')].some((li) => !li.hidden);
      group.hidden = Boolean(q) && !any;
      if (q && any) group.open = true;
    }
    const more = panel.querySelector('#job-more');
    if (more) more.hidden = Boolean(q);
    const count = panel.querySelector('#job-count');
    if (count) count.textContent = q ? `${shown} job${shown === 1 ? '' : 's'} match "${q}"` : '';
  }

  /** Hide log entries that don't match the search box / kind filter. */
  applyLogFilter() {
    const log = this.root.querySelector('#life-log');
    if (!log) return;
    const { query, kind } = this.ui.logFilter;
    const q = query.trim().toLowerCase();
    // Nothing to filter: every line is already shown (a fresh render hides none).
    if (!q && kind === 'all' && !this.logFiltered) return;
    this.logFiltered = Boolean(q) || kind !== 'all';
    // A search reaches into years drawn as headlines only: draw them in full first (once), keeping your place in the box.
    if (this.logFiltered && log.querySelector('details[data-lazy]') && this.lastState) {
      const box = this.root.ownerDocument?.activeElement?.id === 'log-search' ? this.root.ownerDocument.activeElement : null;
      const caret = box?.selectionStart;
      this.render(this.lastState);
      const again = box && this.root.querySelector('#log-search');
      if (again && caret != null) try { again.setSelectionRange(caret, caret); } catch { /* not a text box */ }
      return;
    }
    let shown = 0;
    for (const year of log.querySelectorAll('.log-year')) {
      let any = false;
      for (const li of year.querySelectorAll('li')) {
        const match = (kind === 'all' || li.dataset.kind === kind) && (!q || li.textContent.toLowerCase().includes(q));
        li.hidden = !match;
        if (match) {
          any = true;
          shown += 1;
        }
      }
      year.hidden = !any;
      // A search reaches into folded years.
      if ((q || kind !== 'all') && any && year.tagName === 'DETAILS') year.open = true;
    }
    const count = this.root.querySelector('#log-count');
    if (count) count.textContent = q || kind !== 'all' ? `${shown} match${shown === 1 ? '' : 'es'}` : '';
  }

  /* -------------------------------------------------------------- */
  /* Chrome                                                          */
  /* -------------------------------------------------------------- */

  /** Top of the sticky sidebar on desktop; a small corner button on phones. */
  ageButton(state, prompt) {
    return `<button class="btn age-up" data-action="engine.ageUp" aria-keyshortcuts="Space" aria-label="Age up to ${state.character.age + 1}"${this.engine.canAgeUp() ? '' : ' disabled'}>
      <span class="age-plus">AGE +1</span><span class="age-sub">${prompt ? 'Decide first' : `Turn ${state.character.age + 1} · Space`}</span>
    </button>`;
  }

  /** The flag of the country you're in now (its flag of the day), beside your money. */
  hereFlag(state) {
    const cc = whereNow(state).countryId;
    const name = eraCountryName(cc, COUNTRIES[cc]?.name ?? cc);
    return `<span class="here-flag" title="${esc(name)}" aria-label="In ${esc(name)}">${flagImg(cc)}</span>`;
  }
  topbar(state) {
    const region = regionOf(state);
    return `<header class="topbar">
      <div class="logo">LIFE<span>//</span>SIM</div>
      <div class="topbar-mid">${chip(`📅 ${currentYear(state)}`)} ${chip(`${PHASES[state.economy.phase].icon} ${PHASES[state.economy.phase].label}${causeOf(state) ? ` (${causeOf(state).label})` : ''}${state.world?.pandemic?.active ? ' · 🦠 pandemic' : ''} · ${(state.economy.unemployment * 100).toFixed(1)}% unemp · S&P ${Math.round(state.economy.marketIndex)}`, state.economy.phase === 'recession' ? 'bad' : state.economy.phase === 'peak' ? 'warn' : 'cyan')} ${state.character.posting ? chip(`📍 ${esc(postingLabel(state.character.posting))}`, 'cyan') : chip(`${region.icon} ${esc(region.name)}`)} ${chip(`💵 ${compactMoney(state.finances.cash)}`, state.finances.cash < 0 ? 'bad' : 'good')} ${chip(`⭐ ${prestige(state)}`, 'honor')}${difficultyId(state) !== 'normal' ? ` ${chip(`${difficultyOf(state).icon} ${difficultyOf(state).name}${state.difficulty?.assisted ? ' (assisted)' : ''}`, difficultyId(state) === 'story' ? 'cyan' : 'bad')}` : ''}</div>
      <div class="mobile-status" aria-hidden="true">${esc(state.character.firstName)} · ${state.character.age} · ${this.hereFlag(state)}<span class="${state.finances.cash < 0 ? 'neg' : 'pos'}">${compactMoney(state.finances.cash)}</span></div>
      <nav class="topbar-actions" aria-label="Game">
        ${this.settings.debugUndo ? `<button class="btn ghost small" data-action="engine.undo"${this.engine.canUndo() ? '' : ' disabled'} title="Debug: rewind the last age-up">↶ Undo</button>` : ''}
        <button class="btn ghost small" data-action="ui.panel" data-arg="menu" aria-haspopup="dialog"><span aria-hidden="true">☰</span> Menu</button>
      </nav>
      ${state.character?.alive === false ? '' : statStrip(state.stats)}
    </header>`;
  }

  statusLine(state, { links = false } = {}) {
    const parts = [];
    const tabs = [];
    const add = (tab, text) => { parts.push(text); tabs.push(tab); };
    if (state.legal.incarceration) add('legal', `🔒 Inmate, ${state.legal.incarceration.facility}`);
    if (state.education.enrolled) add('school', `🎓 ${PROGRAMS[state.education.enrolled.programId].name} student`);
    const job = state.career.job;
    if (job) add('career', `${getProfession(job.professionId).icon} ${job.title}${((g) => (g ? ` [${g}]` : ''))(gradeName(job, job.grade, { levelId: job.levelId, title: job.title, track: job.track }))}`);
    const biz = state.business?.current;
    if (biz) add('business', `🏪 ${biz.role === 'operator' ? 'Running' : 'Owner of'} ${biz.name}`);
    const svc = state.military.service;
    if (svc) add('military', `${branchOf(svc).icon} ${rankOf(svc).code} ${rankOf(svc).title}${svc.component === 'reserve' ? ' (Res.)' : ''}`);
    for (const s of SERVICE_LIST) {
      const m = state.emergency[s.id];
      if (m) add('emergency', `${s.icon} ${rankOfMember(s.id, m).title}`);
    }
    if (state.politics.office) {
      const o = state.politics.office;
      const SHORT = { governor: 'Governor', cityCouncil: 'City Council', stateRep: 'State Rep', stateSenator: 'State Senator', usRep: 'U.S. Rep', usSenator: 'U.S. Senator', mayor: 'Mayor', judge: 'Judge' };
      add('politics', `🗳️ ${SHORT[o.id] ?? o.title ?? OFFICES[o.id]?.name ?? o.id}`);
    }
    const seat = state.judiciary?.seat;
    if (seat && state.politics.office?.id !== 'judge') add('court', `🧑‍⚖️ ${courtTitle(state, seat.court)}`);
    if (state.career.emeritus && !job) add('career', `🎓 ${state.career.emeritus.title}`);
    // The Crown is a role, not unemployment.
    const r = state.royal;
    if (!parts.length && r && !r.abdicated && state.character.age >= 18) add('succession', r.reigning ? `👑 ${CROWNS[r.crownId]?.titles.monarch[state.character.gender === 'female' ? 1 : 0] ?? 'Sovereign'}` : r.working && !r.steppedBack ? '👑 Working royal' : '👑 Member of the royal family');
    if (!parts.length) add(state.character.age < 18 ? 'life' : 'career', state.character.age < 18 ? '🧒 Kid' : state.retirement.retired ? '🏖️ Retired' : '🛋️ Unemployed');
    const status = housingStatus(state);
    const res = status === 'official' ? officialResidence(state) : null;
    const hs = STATUS_LABEL[status];
    add('home', res ? `${res.icon} ${res.name.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase())}` : `${hs.icon} ${hs.label}`);
    // On the profile card each role opens its own page (the job → Career, the rank → Military…).
    return parts.map((p, i) => (links && tabs[i] ? `<li><button class="linklike" data-action="ui.tab" data-arg="${tabs[i]}">${esc(p)}</button></li>` : `<li>${esc(p)}</li>`)).join('');
  }

  sidebar(state) {
    const c = state.character;
    const f = state.finances;
    const load = commitmentLoad(state);
    const commitments = getCommitments(state);
    return `
      ${card('', `<div class="profile">
          ${avatarHtml(state)}
          <div><h2><button class="linklike" data-action="ui.tab" data-arg="honors" title="Your titles and honours">${esc(styledName(state))}${postNominals(state) ? ` <small class="muted">${esc(postNominals(state))}</small>` : ''}</button></h2><p class="age">Age <b>${c.age}</b>${c.birthYear != null && c.birthYear < PRESENT_YEAR ? ` · ${c.birthYear + c.age}` : ''}</p><p class="country-line"><button class="linklike" data-action="ui.tab" data-arg="world" title="Your country in the world">${flagHtml(state, c.countryId ?? 'US')} ${esc(periodCountryName(state, c.countryId ?? 'US', COUNTRIES[c.countryId ?? 'US']?.name ?? ''))}</button></p></div>
        </div>
        <ul class="status-line">${this.statusLine(state, { links: true })}</ul>`, { className: 'profile-card' })}
      ${card('Stats', statPanel(state.stats), { icon: '📊', className: 'stats-card' })}
      ${card('Money', kv([
        ['Cash', `<b class="${f.cash < 0 ? 'neg' : 'pos'}">${money(f.cash)}</b>`],
        dcExists(state) || state.retirement.dc ? ['Retirement', money(state.retirement.dc)] : null,
        state.housing.properties.length ? ['Home equity', money(homeEquity(state))] : null,
        creditScoresExist(state) ? ['Credit', `${state.housing.credit.score}`] : null,
        f.loans ? ['Student loans', `<span class="neg">${money(f.loans)}</span>`] : null,
        ['Net worth', `<b>${money(netWorth(state))}</b>`],
      ]), { icon: '💰' })}
      ${card('Time Commitments', `${meter(Math.min(load, 10), { max: 10, tone: load > 7 ? 'bad' : load > 4.5 ? 'mid' : 'good', label: 'Load', suffix: '/10' })}
        ${commitments.length ? `<ul class="commit-list">${commitments.map((x) => `<li>${esc(x.label)}<span>${x.load}</span></li>`).join('')}</ul>` : '<p class="muted">Free as a bird.</p>'}`, { icon: '⏱️' })}`;
  }

  /* -------------------------------------------------------------- */
  /* Death                                                           */
  /* -------------------------------------------------------------- */

  obituary(state) {
    const c = state.character;
    const jobs = [...state.career.history, state.career.job && { ...state.career.job, employerName: state.career.job.employer.name }].filter(Boolean);
    const peakJob = jobs.sort((a, b) => b.peakGrade - a.peakGrade)[0];
    const svc = state.military.service;
    const tours = [...state.military.history, svc && { ...svc, rankCode: rankOf(svc).code, rankTitle: rankOf(svc).title }].filter(Boolean);
    const topMil = tours.sort((a, b) => (b.track === 'officer') - (a.track === 'officer') || b.rankCode.localeCompare(a.rankCode, undefined, { numeric: true }))[0];
    const activeResponders = SERVICE_LIST.filter((s) => state.emergency[s.id]).map((s) => ({ rankTitle: rankOfMember(s.id, state.emergency[s.id]).title, saves: state.emergency[s.id].saves }));
    const responders = [...state.emergency.history, ...activeResponders];
    const responder = responders.sort((a, b) => b.saves - a.saves)[0];
    const moh = state.honors.some((h) => h.id === 'moh');
    const felon = hasFelony(state);

    let epitaph = 'They lived a quiet life.';
    if (moh) epitaph = 'Above and beyond the call of duty.';
    else if (topMil?.discharge === 'kia') epitaph = 'Greater love hath no one than this.';
    else if (responders.some((h) => h.saves >= 10)) epitaph = 'They ran toward danger so others could live.';
    else if (felon) epitaph = 'Complicated. Remembered anyway.';
    else if (topMil) epitaph = 'Served with honor.';
    else if (finalBadge(state) || addressOfJob(state)) epitaph = /fire/i.test(finalBadge(state)?.professionId ?? state.career.job?.professionId ?? '') ? 'They ran toward the fire.' : 'They kept the peace.';
    else if (peakJob?.peakGrade >= 9) epitaph = 'Made it to the top.';
    else if (netWorth(state) > 1e6) epitaph = 'Died rich.';

    // Rank, office and honours: what the stone says beneath the name.
    const r = state.royal;
    const g = c.gender === 'female' ? 1 : 0;
    const offices = [...(state.politics?.history ?? []), state.politics?.office && { officeId: state.politics.office.id, startAge: state.politics.office.startAge, endAge: c.age }]
      .filter((o) => o && OFFICES[o.officeId]);
    const topOffice = offices.sort((a, b) => (OFFICES[b.officeId].level ?? 0) - (OFFICES[a.officeId].level ?? 0))[0];
    const orders = state.honors.filter((h) => h.source === 'order').sort((a, b) => (b.prestige ?? 0) - (a.prestige ?? 0));
    const topHonours = [...orders, ...state.honors.filter((h) => h.source !== 'order').sort((a, b) => (b.prestige ?? 0) - (a.prestige ?? 0))]
      .map((h) => h.name).filter((n, i, a) => n && a.indexOf(n) === i).slice(0, 3);
    const distinctions = [
      r?.reigning ? `${CROWNS[r.crownId]?.titles.monarch[g] ?? 'Sovereign'}, reigned ${currentYear(state) - (state.world.crowns?.[r.crownId]?.since ?? currentYear(state))} years` : null,
      r && !r.reigning ? `${r.line === 1 ? CROWNS[r.crownId]?.titles.heir[g] : CROWNS[r.crownId]?.titles.royal[g]}${r.abdicated ? ', who once reigned' : ''}` : null,
      c.formerRoyal ? (c.formerRoyal.reigned ? `Once ${c.formerRoyal.regnal}, who gave up the throne` : 'Born royal; gave it all up') : null,
      c.style?.peerage ?? null,
      topOffice ? `${OFFICES[topOffice.officeId].name}${topOffice.endAge > topOffice.startAge ? ` (${topOffice.endAge - topOffice.startAge} yr)` : ''}` : null,
      ...topHonours,
    ].filter(Boolean);
    if (r?.reigning) epitaph = `Long live the ${c.gender === 'female' ? 'Queen' : 'King'}.`;
    else if (c.formerRoyal) epitaph = 'They chose their own life.';
    else if (moh) epitaph = 'Above and beyond the call of duty.';
    else if (topOffice && (OFFICES[topOffice.officeId].level ?? 0) >= 5) epitaph = `They served the nation as ${OFFICES[topOffice.officeId].name}.`;
    else if (c.peerage) epitaph = 'A voice in the councils of the realm.';
    else if (orders.length && !felon && epitaph === 'They lived a quiet life.') epitaph = `For services to ${orders[0].citation?.match(/For services to ([^.]+)/)?.[1] ?? 'the community'}.`;

    const headline = obituaryHeadline(state, {
      officeName: topOffice && (OFFICES[topOffice.officeId].level ?? 0) >= 4 ? OFFICES[topOffice.officeId].name : null,
      peakJob, topMil, militaryName: topMil ? branchOf(topMil).name : null, famous: (state.fame?.score ?? 0) >= 60,
    });
    let portrait = '';
    try { portrait = lifePortrait(state) || (figuresOn() ? civilianPortrait(state) : ''); } catch { portrait = ''; }
    return {
      portrait,
      headline,
      name: `${styledName(state)}${postNominals(state) ? ` ${postNominals(state)}` : ''}`,
      distinctions,
      born: c.birthYear,
      // A story passed on: the life ran on offstage to its own end.
      died: c.offstage?.diedYear ?? currentYear(state),
      age: c.offstage?.diedAge ?? c.age,
      cause: c.causeOfDeath,
      epitaph,
      honors: state.honors,
      badge: peakBadge(state),
      shield: shieldOnStone(state),
      arms: (() => { const a = armsOf(state); return a.armigerous ? armsSvg(a, { size: 130, title: `The arms of ${c.firstName} ${c.lastName}` }) : ''; })(),
      facts: [
        ['The obituary', obituaryPlacement(state)],
        ['Net worth', money(netWorth(state))],
        ['Lifetime earnings', money(state.finances.lifetimeEarnings)],
        peakJob ? ['Career peak', `${esc(peakJob.title)}${((g) => (g ? ` [${esc(g)}]` : ''))(gradeName({ ...peakJob, sector: peakJob.sector ?? PROFESSIONS[peakJob.professionId]?.sector }, peakJob.peakGrade))}`] : null,
        topMil ? ['Military', `${esc(topMil.rankTitle)}, ${esc(branchOf(topMil).name)}`] : null,
        responder ? ['First responder', esc(responder.rankTitle)] : null,
        ['Credentials', Object.values(state.credentials.held).filter((h) => h.status === 'active').length],
        ['Honours', `${state.honors.length} (⭐ ${prestige(state)})`],
        felon ? ['Record', 'Felony conviction'] : null,
        ...lifeStoryFacts(state),
        ['Difficulty', `${difficultyOf(state).icon} ${difficultyOf(state).name}${state.difficulty?.assisted ? ' (assisted)' : ''}`],
        ['Achievements', `${Object.keys(state.achievements ?? {}).length} of ${Object.keys(ACHIEVEMENTS).length}`],
        state.challenge && CHALLENGES[state.challenge.id] ? ['Challenge', `${CHALLENGES[state.challenge.id].icon} ${esc(CHALLENGES[state.challenge.id].name)} — ${state.challenge.status === 'won' ? 'won' : 'failed'}`] : null,
        state.hallOfFame ? ['Hall of Fame', `#${state.hallOfFame.rank} · score ⭐ ${state.hallOfFame.score}`] : null,
      ],
    };
  }
}

/** A CSS selector that finds the "same" control after a re-render. */
function focusKeyOf(el) {
  if (!el || el === el.ownerDocument?.body) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const action = el.dataset?.action;
  if (!action) return null;
  let key = `[data-action="${CSS.escape(action)}"]`;
  if (el.dataset.arg != null) key += `[data-arg="${CSS.escape(el.dataset.arg)}"]`;
  if (el.dataset.option != null) key += `[data-option="${CSS.escape(el.dataset.option)}"]`;
  return key;
}
