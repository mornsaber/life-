/**
 * The end of empire from the civil service's side: how you got into a colonial service, how
 * its posts passed to the colony's own people, what the officers posted out were paid when it
 * ended, and the settlers who left with them. (careers-colonial.js is the services' ladders;
 * world/ColonialLife.js a district officer's year; world/History.js handOver the night of
 * independence itself, with the kept-on officers' move into the new state's service.)
 *
 *   Training      the way in, by empire and year: the Indian Civil Service's open competition
 *                 (in London only until 1922, then also in Allahabad), Haileybury before it;
 *                 Colonial Office selection by interview, the Eastern Cadetships, the Tropical
 *                 African Services Course (1926) and the Devonshire Course (1946); the École
 *                 coloniale (1889) and the ENFOM (1934–59); Indology at Leiden; the Université
 *                 coloniale at Antwerp (1920); the Escola Colonial in Lisbon (1906).
 *   Indianisation the Lee Commission (1924): half the ICS to be Indian within fifteen years, and
 *                 the British officers offered retirement on a proportionate pension.
 *   Localisation  the drive in the colony's last years: Africanisation in the Gold Coast,
 *                 Nigerianisation, Sudanisation, Malayanisation; the africanisation des cadres
 *                 after the Loi-cadre (1956); the Belgian Congo's rush of 1959–60.
 *   Compensation  the officers posted out, at independence: Britain's lump sums for loss of
 *                 career (India 1947, then each colony from Ghana in 1957) and the Overseas
 *                 Service Aid Scheme (1961) for those who stayed on; France's reclassification
 *                 into the metropolitan corps and its coopérants; Dutch wachtgeld; the Belgian
 *                 guarantees; Portugal's Quadro Geral de Adidos (1975).
 *   The top post  a local officer, a few years on, asked to take the last expatriate's chair.
 *   Departures    the Dutch from Indonesia (the expulsion of December 1957) and the Belgians from
 *                 the Congo (July 1960). Algeria's pieds-noirs and the retornados are
 *                 world/Standing.js's; Kenya's and Rhodesia's settlers world/ColonialSociety.js's.
 *
 * Its own random stream. state.localisation = { seen: {} }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, colonialHere, colonyStage, stageEnd, rulerAdj } from './Eras.js';
import { COUNTRIES } from './Countries.js';
import { postingOf } from './Posting.js';
import { groupHere } from '../people/Ancestry.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { promote, leaveJob } from '../career/CareerEngine.js';
import { nextLevels } from '../career/Ladder.js';
import { arrive } from './Migration.js';
import { wageScale } from '../economy/EraEconomy.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 7243) ^ (state.character.age * 389 + 0x10ca + salt)) >>> 0);
const ensure = (state) => (state.localisation ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key] != null) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('localisation.'));
const cname = (cc) => (COUNTRIES[cc]?.name ?? cc).replace(/,.*$/, '');
const demonym = (cc) => COUNTRIES[cc]?.demonym ?? cname(cc);
const sum = (state, today) => Math.round(today * wageScale(state));
const round = (n) => Math.round(n / 100) * 100;
const COLONIAL_PROFS = ['colonialService', 'colonialPolice', 'colonialMedical'];
const tmpl = (job) => (job ? PROFESSIONS[job.professionId]?.template ?? job.professionId : null);

/** British Africa, for the Tropical African Services Course and the word "Africanisation". */
const AFRICA = ['KE', 'UG', 'TZ', 'MW', 'ZM', 'ZW', 'SO', 'NG', 'GH', 'SL', 'GM', 'SD', 'BW', 'LS', 'SZ'];
/** The Eastern Cadetships: Ceylon, Malaya and Hong Kong took their cadets by examination. */
const EASTERN = ['LK', 'MY', 'SG', 'HK', 'BN'];

/**
 * Where you serve, and as whom: posted out from the ruling country (expat) or a local officer.
 * A posting moves your country to the colony, so the posting decides.
 */
function where(state) {
  const p = postingOf(state);
  if (p && ['colonial', 'contract'].includes(p.kind) && p.colony) {
    const home = p.home?.countryId ?? null;
    return { cc: p.colony, expat: true, ruler: colonyStage(state, p.colony)?.ruler ?? home, home, posting: p };
  }
  const st = colonialHere(state);
  if (st) return { cc: state.character.countryId ?? 'US', expat: groupHere(state) === 'white', ruler: st.ruler, stage: st, settlerBorn: groupHere(state) === 'white' };
  return null;
}

/* ------------------------------------------------------------------ training */

/** The way into the administrative grade, by empire, year and who you are. Returns a log line or null. */
export function trainingLine(ruler, cc, y, expat) {
  if (ruler === 'GB' && cc === 'IN') {
    if (expat) {
      // The East India College at Haileybury trained the Company's writers, 1806–1858; open competition from 1855.
      if (y < 1806) return 'A director of the Company nominated you as a writer; you learned the rest on the voyage out and at the college in Calcutta.';
      if (y < 1855) return 'A director of the Company nominated you, and you spent two years at the East India College at Haileybury: law, Persian, Sanskrit and political economy.';
      return 'You passed the open competition for the Indian Civil Service in London, then a probationary year at a British university learning Indian law, history and a vernacular, and riding.';
    }
    // From 1922 the examination was also held in India (at Allahabad). Approximation: later sittings moved to Delhi.
    const exam = y < 1922 ? 'You sailed to London to sit the open competition for the Indian Civil Service: until 1922 it was held nowhere else.' : 'You sat the Indian Civil Service examination in Allahabad, held at the same time as the one in London, and came out high enough on the list.';
    const lee = y >= 1924 ? ' The Lee Commission has promised that half the service will be Indian within fifteen years.' : ' Indians are a small minority of the service; most of your batch is British.';
    return `${exam} Then a probationary year in England, at Oxford, Cambridge or London.${lee}`;
  }
  if (ruler === 'GB') {
    if (!expat) {
      // Approximation: the first Africans were admitted to the administrative grade in the Gold Coast in 1942; elsewhere later.
      return y < 1942 ? `You were taken into the administrative grade, one of a handful of ${demonym(cc)} officers; the rest are British.` : `You were among the first ${demonym(cc)} officers taken into the administrative grade, with a year on the Devonshire Course in Britain.`;
    }
    if (EASTERN.includes(cc) && y < 1932) return 'You passed the Eastern Cadetship examination, sat with the Home Civil Service candidates, and sailed east as a cadet to learn the language.';
    // The Devonshire Courses began in 1946; the Tropical African Services Course ran from 1926 at Oxford and Cambridge.
    if (y >= 1946) return 'Selected by interview at the Colonial Office, you spent a year on the Devonshire Course at Oxford, Cambridge or London: law, languages, anthropology and colonial economics.';
    if (y >= 1926 && AFRICA.includes(cc)) return 'Selected by interview at the Colonial Office, you spent a year on the Tropical African Services Course at Oxford or Cambridge before you sailed.';
    return 'The Colonial Office chose you by interview: your college, your tutor\'s letter, your games. There was no examination, and little training.';
  }
  if (ruler === 'FR') {
    if (!expat) {
      // The École William Ponty (Saint-Louis 1903, Gorée from 1913) trained West Africa's clerks, teachers and interpreters.
      if (y >= 1946 && y < 1959) return 'You were one of the few Africans admitted to the École nationale de la France d\'Outre-Mer in Paris, to be trained as an administrator beside the French.';
      return y >= 1913 ? 'You came up through the École William Ponty at Gorée, where French West Africa trains its clerks, teachers and interpreters.' : 'You learned the administration\'s French at the mission school and the district office.';
    }
    if (y >= 1934 && y < 1959) return 'You passed the concours for the École nationale de la France d\'Outre-Mer on the avenue de l\'Observatoire: three years of law, languages and colonial administration.';
    if (y >= 1889 && y < 1934) return 'You passed the entrance examination for the École coloniale in Paris, the school of the colonial administrators.';
    return y >= 1959 ? 'The colonial school is closing; you were taken on among the last of the corps.' : 'You were appointed by the Ministry of the Colonies on a patron\'s recommendation.';
  }
  if (ruler === 'NL') {
    if (!expat) return y >= 1900 ? 'You trained at the OSVIA, the school for native officials, to serve in the Inlands Bestuur under the Dutch controleurs.' : 'You came into the native administration through your family, as priyayi families did.';
    // Approximation: the Delft academy trained Indies officials 1842–64; Leiden taught Indology from 1902 (Utrecht from 1925).
    if (y >= 1902) return 'You read Indology at Leiden: Malay, Javanese, Islamic and adat law. Then the ship to Batavia, as an aspirant-controleur.';
    return y >= 1842 && y < 1864 ? 'You trained at the Royal Academy at Delft for the Indies service.' : 'You passed the examination for the Indies civil service and sailed for Batavia.';
  }
  if (ruler === 'BE') {
    if (!expat) return 'You trained as a clerk at the mission school. The administration takes Congolese as clerks and assistants, and almost never higher.';
    // The Université coloniale de Belgique, Antwerp, 1920 (renamed INUTOM in 1949). Approximation: earlier, a training course in Brussels.
    return y >= 1920 ? `You trained at the ${y >= 1949 ? 'Institut universitaire des territoires d\'outre-mer' : 'Université coloniale'} in Antwerp, for the Congo's territorial service.` : 'You took the colonial training course in Brussels before you sailed for Boma.';
  }
  if (ruler === 'PT') {
    if (!expat) return y < 1961 ? 'Only an assimilado can serve as an official: you passed the tests of language, dress and "civilised" habits, and carry the card.' : 'With the indigenato abolished in 1961, you joined the administration as a citizen.';
    // Escola Colonial 1906, Escola Superior Colonial 1927, Instituto Superior de Estudos Ultramarinos 1954.
    const school = y >= 1954 ? 'the Instituto Superior de Estudos Ultramarinos' : y >= 1927 ? 'the Escola Superior Colonial' : y >= 1906 ? 'the Escola Colonial' : null;
    return school ? `You trained at ${school} in Lisbon for the colonial administration.` : null;
  }
  return null;
}

function training(ctx, w) {
  const { state } = ctx;
  const job = state.career?.job;
  if (tmpl(job) !== 'colonialService' || job.nationalized || !['cadet', 'districtOfficer'].includes(job.levelId)) return false;
  if (w.settlerBorn && !w.posting) return false;
  if (!once(state, 'training')) return false;
  const line = trainingLine(w.ruler, w.cc, yearNow(state), w.expat);
  if (!line) return false;
  ctx.log(line, '🎓', 'info');
  return true;
}

/* ------------------------------------------------------------------ Indianisation */

function indianisation(ctx, w, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const job = state.career?.job;
  if (w.cc !== 'IN' || w.ruler !== 'GB' || !COLONIAL_PROFS.includes(tmpl(job)) || job.nationalized) return false;
  // Approximation: the right to retire early on a proportionate pension, given to the Secretary of State's
  // officers under the 1919 reforms and extended after the Lee Commission (1924); one window, 1920–26.
  if (w.expat && y >= 1920 && y <= 1926 && (job.grade ?? 0) >= 3 && rng.chance(0.35) && once(state, 'proportionate')) {
    ctx.prompt({ type: 'localisation.proportionate', icon: '🧾', title: 'A Proportionate Pension', text: 'The reforms have put Indian ministers over the provincial departments, and London has offered the British officers of the services a way out: retire now, on a pension in proportion to your years. Many of your contemporaries are taking it.', options: [
      { id: 'retire', label: '🧾 Retire on the proportionate pension', hint: 'Home, with a pension for the years you served' },
      { id: 'stay', label: '🏛️ Stay, and serve under Indian ministers' },
    ], data: {} });
    return true;
  }
  if (!w.expat && y >= 1924 && y <= 1946 && once(state, 'lee')) {
    ctx.log(y === 1924 ? 'The Lee Commission has reported: half the Indian Civil Service to be Indian within fifteen years, and the police to follow. The British officers at the club are talking about proportionate pensions.' : 'Indianisation: every year more of the district officers are Indian. The British officers at the club call it "the writing on the wall".', '📈', 'info');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ localisation drive */

/** The word each place used for filling the service's posts with its own people. */
export function localisationWord(cc, ruler) {
  if (ruler === 'FR' || ruler === 'BE') return 'africanisation des cadres';
  return { IN: 'Indianisation', PK: 'Indianisation', BD: 'Indianisation', NG: 'Nigerianisation', SD: 'Sudanisation', MY: 'Malayanisation', SG: 'Malayanisation', LK: 'Ceylonisation', MM: 'Burmanisation', GH: 'Africanisation' }[cc] ?? (AFRICA.includes(cc) ? 'Africanisation' : 'localisation');
}
/** The year the drive began, by empire. Approximation: Britain's after 1945 (India's after the Lee Commission); France's after the Loi-cadre. */
const DRIVE_FROM = { GB: 1946, FR: 1956, BE: 1959 };

function climb(ctx, steps) {
  const { state } = ctx;
  let rose = null;
  while (steps-- > 0) {
    const job = state.career.job;
    const next = nextLevels(PROFESSIONS[job.professionId], job.employer?.size ?? 'enterprise', job.levelId).find((l) => !l.appointed && !l.founder);
    if (!next) break;
    try { if (promote(ctx, next.id) === false) break; rose = state.career.job.title; } catch { break; }
  }
  return rose;
}

function drive(ctx, w, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const job = state.career?.job;
  if (w.expat || !w.stage || !COLONIAL_PROFS.includes(tmpl(job)) || job.nationalized || job.levelId === 'governor') return false;
  const from = w.cc === 'IN' ? 1935 : DRIVE_FROM[w.ruler];
  const end = stageEnd(state, w.stage);
  if (!from || !Number.isFinite(end) || y < Math.max(from, end - 5) || y >= end || !rng.chance(0.5) || !once(state, 'drive')) return false;
  const word = localisationWord(w.cc, w.ruler);
  const rose = climb(ctx, 1);
  ctx.log(`${word[0].toUpperCase()}${word.slice(1)}: with independence coming, the ${rulerAdj(w.ruler)} officers are being replaced by ${demonym(w.cc)} ones as fast as they can be trained.${rose ? ` You were promoted to ${rose}, over the heads of officers twenty years your senior.` : ''}`, '📈', rose ? 'milestone' : 'info');
  return true;
}

/* ------------------------------------------------------------------ compensation */

/** What the empire paid its officers posted out when a colony went free (as a multiple of a year's pay), and how it said so. */
export function compensationScheme(ruler, cc, y) {
  if (ruler === 'GB') {
    // Approximation: the lump sum rose with age and service to a cap; one multiple stands for the scale.
    if (cc === 'IN') return { mult: 2, text: 'As one of the Secretary of State\'s officers you are paid compensation for loss of career, on a scale by age and service.' };
    return { mult: 2.2, text: `Under the compensation scheme for ${cname(cc)} you are paid a lump sum for loss of career, whether you go or stay on.${y >= 1961 ? ' The Overseas Service Aid Scheme will keep topping up the pay of those who stay.' : ''}` };
  }
  // Approximation: the corps of overseas administrators was reclassified into metropolitan corps from 1959; the sum stands for the resettlement allowance.
  if (ruler === 'FR') return { mult: 0.5, text: 'Paris is reclassifying the corps of overseas administrators into the metropolitan service: a post in France is guaranteed, and a resettlement allowance paid.' };
  // Approximation: wachtgeld, the waiting pay of a Dutch official without a post, here for a year.
  if (ruler === 'NL') return { mult: 0.8, text: 'The Hague takes over the Indies officials: wachtgeld, waiting pay, until a post can be found for you at home.' };
  // Approximation: the Belgian guarantees to the Congo's officials, argued over well into the 1960s.
  if (ruler === 'BE') return { mult: 0.6, text: 'Brussels guarantees the careers of its Congo officials: your pay, and in time a place in a Belgian ministry.' };
  // The Quadro Geral de Adidos (1975) took in civil servants returning from the colonies.
  if (ruler === 'PT') return { mult: 0.4, text: 'Back in Lisbon you are placed in the Quadro Geral de Adidos, the pool of civil servants returned from the colonies, waiting for a post.' };
  return null;
}

function compensation(ctx) {
  const { state } = ctx;
  const p = postingOf(state);
  if (!p || !['colonial', 'contract'].includes(p.kind) || !p.colony || colonyStage(state, p.colony)) return false;
  const job = state.career?.job;
  const served = job && (COLONIAL_PROFS.includes(tmpl(job)) || job.nationalized?.cc === p.colony);
  if (!served || job.levelId === 'governor') return false;
  const ruler = p.home?.countryId;
  const s = compensationScheme(ruler, p.colony, yearNow(state));
  if (!s || !once(state, `comp.${p.colony}`)) return false;
  // Older officers near their pension were paid less; young ones had less career to lose. Approximation.
  const yrs = job.yearsAtEmployer ?? 5;
  const age = state.character.age;
  const scale = clamp(yrs / 10, 0.4, 1.5) * (age >= 50 ? 0.6 : 1);
  const comp = round((job.salary ?? 40000) * s.mult * scale);
  if (comp > 0) ctx.earn(comp, 'Compensation for loss of career');
  ctx.log(`${s.text} ${comp > 0 ? `$${comp.toLocaleString()}.` : ''}`.trim(), '🧾', 'info');
  return true;
}

/** Staying on, on contract: the officer from the old country training the one who will take the desk. */
function stayingOn(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const p = postingOf(state);
  if (!job?.nationalized?.contract || !p?.colony || !once(state, 'stayingOn')) return false;
  const ruler = p.home?.countryId;
  const y = yearNow(state);
  if (ruler === 'GB' && y >= 1961) {
    job.salary = Math.round((job.salary ?? 0) * 1.15);
    ctx.log(`Under the Overseas Service Aid Scheme London tops up your pay to the old rate, and ${cname(p.colony)} pays the local one. Your understudy, a ${demonym(p.colony)} graduate, sits at the next desk and will have yours.`, '📝', 'info');
    return true;
  }
  if (ruler === 'FR' && y >= 1961) {
    ctx.log(`You stay on as a coopérant under the cooperation agreements, paid by the Ministry of Cooperation in Paris and answering to ${cname(p.colony)}'s ministers.`, '📝', 'info');
    return true;
  }
  ctx.log(`You stay on, on contract, training the ${demonym(p.colony)} officer who will take your desk.`, '📝', 'info');
  return true;
}

/* ------------------------------------------------------------------ the top post */

function topPost(ctx, rng) {
  const { state } = ctx;
  const job = state.career?.job;
  const n = job?.nationalized;
  if (!n?.from || n.contract || n.cc !== (state.character.countryId ?? 'US') || groupHere(state) === 'white' || postingOf(state)) return false;
  const yrs = state.character.age - (n.since ?? state.character.age);
  if (yrs < 1 || yrs > 10 || (job.performance ?? 50) < 55 || !rng.chance(0.3)) return false;
  const next = nextLevels(PROFESSIONS[job.professionId], job.employer?.size ?? 'enterprise', job.levelId).find((l) => !l.appointed && !l.founder);
  if (!next || !once(state, 'topPost')) return false;
  ctx.prompt({ type: 'localisation.topPost', icon: '🪑', title: 'The Last Expatriate\'s Chair', text: `The last expatriate at the head of your department is going home at the end of his contract. The Minister wants a ${demonym(n.cc)} in the chair, and your name is on the list: younger than the post has ever been held, and with no one above you who knows more.`, options: [
    { id: 'take', label: '🪑 Take the post', hint: 'Two rungs at once, and the weight of it' },
    { id: 'wait', label: '⏳ Ask for a year as deputy first', hint: 'Someone else may take it' },
  ], data: { cc: n.cc } });
  return true;
}

/* ------------------------------------------------------------------ departures */

function departures(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = state.character.countryId ?? 'US';
  const g = groupHere(state);
  const p = postingOf(state);
  if (p || state.character.age < 14) return false;
  // 5 December 1957: Indonesia expelled Dutch nationals over West New Guinea ("Black Sinterklaas").
  if (c === 'ID' && y === 1957 && ['white', 'mixed'].includes(g) && once(state, 'exodus')) {
    ctx.prompt({ type: 'localisation.exodus', icon: '🧳', title: 'Black Sinterklaas', text: `On 5 December the government ordered the Dutch out, over New Guinea: the firms seized, the Dutch schools shut, the KPM's ships in the harbour waiting.${g === 'mixed' ? ' You could still opt for Indonesian citizenship, or go to a Netherlands you have never seen.' : ''}`, options: [
      { id: 'NL', label: '🇳🇱 Take the boat to the Netherlands', hint: 'A boarding house in The Hague, and a cold welcome' },
      { id: 'stay', label: '🏠 Stay', hint: g === 'mixed' ? 'As an Indonesian citizen' : 'If they let you' },
    ], data: { to: 'NL' } });
    return true;
  }
  // July 1960: the Force Publique mutinied against its Belgian officers days after independence; Sabena flew the Belgians out.
  if (c === 'CD' && y === 1960 && g === 'white' && once(state, 'exodus')) {
    ctx.prompt({ type: 'localisation.exodus', icon: '🧳', title: 'The Airlift', text: 'Five days after independence the Force Publique mutinied against its Belgian officers. Belgian paratroopers are landing, families are crossing the river to Brazzaville, and Sabena is flying everyone it can to Brussels.', options: [
      { id: 'BE', label: '🇧🇪 Fly to Brussels', hint: 'One suitcase' },
      { id: 'stay', label: '🏠 Stay and see', hint: 'Katanga, the mines, the risk', tone: 'danger' },
    ], data: { to: 'BE' } });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ the module */

export const LocalisationModule = {
  id: 'localisation',
  order: 61.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || state.character.age < 14 || pending(state)) return;
    const rng = rngOf(state);
    if (compensation(ctx) || stayingOn(ctx) || departures(ctx) || topPost(ctx, rng)) return;
    const w = where(state);
    if (!w) return;
    if (training(ctx, w) || indianisation(ctx, w, rng)) return;
    drive(ctx, w, rng);
  },
  resolvers: {
    proportionate(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (optionId !== 'retire' || !job) return ctx.log('You stayed, and learned to take your orders from an Indian minister. Some of them were better than the men before.', '🏛️', 'info');
      // Approximation: the pension paid as its commuted value, a year's pay for each ten of service.
      const lump = round((job.salary ?? 40000) * clamp((job.yearsAtEmployer ?? 5) / 10, 0.3, 2.5));
      leaveJob(ctx, 'Retired on a proportionate pension');
      ctx.earn(lump, 'Proportionate pension (commuted)');
      return ctx.log(`You retired on a proportionate pension, commuted to $${lump.toLocaleString()}. The tour is over; the boat home is yours to book.`, '🧾', 'milestone');
    },
    topPost(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'take') return ctx.log('You asked for a year as deputy. The Minister gave the chair to someone else, who took it with both hands.', '⏳', 'info');
      if (!state.career?.job) return undefined;
      ctx.stat('stress', 6);
      const rose = climb(ctx, 2);
      return ctx.log(rose ? `You took the chair as ${rose}: the first ${demonym(data.cc)} to hold it. The expatriate you replaced left you his files, his tea boy, and a note wishing you luck.` : 'The post went to you in all but name; the title will follow.', '🪑', 'milestone');
    },
    exodus(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== data.to || !COUNTRIES[data.to]) return ctx.log('You stayed. The streets emptied of the faces you knew; you learned the new names of the old ones.', '🏠', 'info');
      const lost = Math.min(state.finances?.cash ?? 0, sum(state, 8000));
      if (lost > 0) ctx.spend(lost, 'Left behind when you fled', { allowDebt: false });
      ctx.stat('stress', 10);
      const reason = data.to === 'NL' ? 'You sailed for Rotterdam with what you could carry, and spent the first winter in a boarding house the government found for repatriates.' : 'You flew to Brussels with one suitcase. At Zaventem the Red Cross handed out blankets and soup.';
      try { return arrive(ctx, data.to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); }
    },
  },
};
