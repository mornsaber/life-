/**
 * The crossing in detail: what happened at the far end of the gangway. LivingHistory.js narrates
 * the voyage (sail or steam, steerage or cabin, the arrival hall); TravelOfTheDay.js and
 * Migration.js decide who may come (steerage routes, exclusion, the 1924 quotas). This layer is
 * the inspection, the papers and the detention.
 *
 *   Ellis Island (1892–1924 as the great arrival hall): the doctors on the stairs and the chalk
 *                letters (E eyes, H heart, L lameness, X the mind), the registry clerk's questions
 *                from the ship's manifest; excluded as "likely to become a public charge" or, under
 *                the Alien Contract Labor Law (1885), for saying a job was waiting; the literacy
 *                test from 1917. About one in fifty was sent back. After the 1924 Act inspection
 *                moved to the consulates abroad and Ellis became a place of detention.
 *   Angel Island (1910–40): detention in the barracks while the Board of Special Inquiry
 *                cross-examined Chinese arrivals on their village, house by house, to catch
 *                "paper sons", the men who bought papers as sons of citizens after the 1906 fire
 *                burned San Francisco's records; poems cut into the walls; an appeal to Washington.
 *                The Chinese Confession Program (1956–65).
 *   Boat people  the first-asylum camps (Pulau Bidong, Galang, the Thai border camps, Hong Kong's
 *                closed centres from 1982) and the Bataan processing centre (1980–94); screening
 *                under the Comprehensive Plan of Action (1989).
 *   The Mediterranean (2011–): Libya to Lampedusa, Turkey to the Greek islands (to the EU–Turkey
 *                statement of March 2016), Morocco to Spain; the hotspot, Eurodac fingerprints and
 *                the Dublin rule that your claim belongs to the first country you reach.
 *   (Windrush is ColonialSociety's, the Gastarbeiter ContractLabour's, Partition's columns
 *   WorldEpisodes' and MoreEpisodes', money sent home FamilyAbroad's.)
 *
 * state.crossings = { seen: { [id]: year }, paper, detained }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { COUNTRIES, isCitizen } from './Countries.js';
import { CONTINENT } from './Travel.js';
import { arrive } from './Migration.js';
import { crossingOf } from './LivingHistory.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 5) * 69621 + state.character.age * 1213 + 0x3c5 + salt) >>> 0);
const ensure = (state) => (state.crossings ??= { seen: {} });
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const inCont = (c, name) => (CONTINENT[name] ?? []).includes(c);
const name = (c) => COUNTRIES[c]?.name ?? c;
const MED_LANDING = ['IT', 'GR', 'ES', 'MT'];
const MED_FROM_ASIA = ['AF', 'PK', 'BD', 'IQ', 'SY', 'IR', 'PS', 'LB', 'YE'];
const INDOCHINA = ['VN', 'KH', 'LA'];
const FIRST_ASYLUM = ['MY', 'ID', 'TH', 'PH', 'HK', 'SG'];
const REFUGEE_VISAS = ['asylum', 'temporary', 'irregular'];

/** Send someone back where they came from, if they still belong there. */
function sendBack(ctx, from, reason) {
  if (!isCitizen(ctx.state, from)) return false;
  arrive(ctx, from, { reason });
  return true;
}

function onMoved(ctx, { from, to, visa }) {
  const { state } = ctx;
  if (visa === undefined || !from || !to || from === to) return; // a posting, not an emigrant
  const y = yearNow(state);
  const age = state.character.age;
  const c = crossingOf(from, to, y);
  const citizen = isCitizen(state, to);
  // Ellis Island.
  if (c?.arrival === 'Ellis Island' && !citizen) {
    if (age < 12) return ctx.log('At Ellis Island a doctor turned back your eyelids with a buttonhook, looking for trachoma. You held your mother\'s hand all the way up the stairs.', '🗽', 'info');
    const health = state.stats?.health ?? 70;
    const mark = rngOf(state, 1).chance(health < 50 ? 0.4 : 0.08) ? (health < 40 ? 'H' : 'E') : null;
    return ctx.prompt({
      type: 'crossings.ellis', icon: '🗽', title: 'Ellis Island',
      text: `You climbed the stairs to the Registry Room under the eyes of the Public Health Service doctors.${mark ? ` One of them chalked an "${mark}" on your coat and sent you aside for a closer look.` : ' Nobody chalked your coat.'} Now an inspector at a high desk has the ship's manifest open at your name: Who paid your passage? How much money do you have? Do you have work waiting?`,
      options: [
        { id: 'cousin', label: '🏠 Give the address of the relatives who will meet you' },
        { id: 'job', label: '🧑‍🏭 Say a job is waiting for you', hint: 'Proof you won\'t be a burden?' },
        { id: 'money', label: '💵 Show your money and say you\'ll find work' },
      ],
      data: { from, mark, literacy: y >= 1917 && age >= 16 },
    });
  }
  // After 1924, the inspection was done abroad.
  if (to === 'US' && !citizen && y >= 1925 && y <= 1954 && inCont(from, 'Europe') && once(state, 'consular')) {
    ctx.log('Under the 1924 Act your quota visa was issued at the American consulate before you sailed, after the medical and the paperwork there. At the pier, the inspector just checked it against your face.', '🛂', 'info');
  }
  // Angel Island.
  if (c?.arrival === 'Angel Island' && !citizen && age >= 12) {
    const paper = Boolean(ensure(state).paper);
    return ctx.prompt({
      type: 'crossings.angel', icon: '🏝️', title: 'Angel Island',
      text: `The ferry took you from the ship to the immigration station on Angel Island. You will wait in the barracks behind wire until the Board of Special Inquiry calls you. Men who have waited for months have carved poems into the wooden walls. ${paper ? 'Your "father" was examined years ago: they will check your answers against his.' : 'They will ask about your home, your family, your village.'}`,
      options: [
        { id: 'study', label: '📖 Go over the coaching book again', hint: 'How many houses in your row? Which way does the door face?' },
        { id: 'plain', label: '🙂 Answer plainly, as it comes' },
      ],
      data: { from, paper },
    });
  }
  // Boat people: the camps before resettlement.
  if (INDOCHINA.includes(from) && y >= 1975 && y <= 1996 && (REFUGEE_VISAS.includes(visa) || visa === null) && !citizen && once(state, 'camp')) {
    const firstAsylum = FIRST_ASYLUM.includes(to);
    ctx.stat('stress', 8);
    if (firstAsylum) {
      return ctx.log(to === 'HK' && y >= 1982
        ? 'Hong Kong put you in a closed centre behind wire. After 1988 newcomers were "screened": a refugee would be resettled, an "economic migrant" sent back.'
        : `You landed at a camp in ${name(to)}${to === 'MY' ? ', on Pulau Bidong: an island of forty thousand in huts of plastic sheeting' : to === 'ID' ? ', on Galang' : ''}. You wait for a country to take you.`, '⛺', 'warn');
    }
    return ctx.log(`Before ${name(to)} came months in a first-asylum camp${y >= 1980 ? ', then the processing centre at Bataan in the Philippines: English lessons, "cultural orientation", and a medical' : ''}. ${y >= 1989 ? 'Under the Comprehensive Plan of Action you were screened and found to be a refugee.' : 'An interview with a resettlement officer decided which country.'}`, '⛺', 'info');
  }
  // The Mediterranean.
  if (MED_LANDING.includes(to) && y >= 2011 && REFUGEE_VISAS.includes(visa) && (inCont(from, 'Africa') || MED_FROM_ASIA.includes(from)) && !citizen) {
    const east = to === 'GR' || MED_FROM_ASIA.includes(from);
    const west = to === 'ES';
    const rng = rngOf(state, 2);
    const route = east
      ? `Over the mountains into Turkey, then at night to the coast near Izmir and a rubber boat to ${y <= 2016 ? 'Lesbos' : 'a Greek island'}. The engine failed a mile out; a fishing boat towed you in.`
      : west
        ? 'Months in the forest camps near Nador, then a dinghy across the Alborán Sea. The Salvamento Marítimo picked you up off Almería.'
        : `Across the Sahara in the back of a pickup to Libya, where the smugglers held you in a warehouse until the family paid again. Then a rubber boat from Zuwara with a hundred and twenty others. ${y >= 2013 && y <= 2014 ? 'An Italian navy ship of Mare Nostrum' : y >= 2015 ? 'A rescue ship run by a charity' : 'A fishing boat'} pulled you out and took you to ${to === 'MT' ? 'Valletta' : 'Lampedusa'}.`;
    ctx.stat('health', -rng.int(5, 15));
    ctx.stat('stress', 15);
    ctx.log(route + (rng.chance(0.35) ? ' Not everyone who set out with you is alive.' : ''), '🌊', 'bad');
    if (once(state, 'hotspot')) {
      return ctx.prompt({
        type: 'crossings.hotspot', icon: '🖐️', title: 'The Hotspot',
        text: `At the reception centre${to === 'GR' && y >= 2015 && y <= 2020 ? ' (Moria, built for three thousand, holding many times that)' : ''} officials want your fingerprints for Eurodac. Under the Dublin rule, the country that takes them is the one that decides your claim, and the one you can be sent back to.`,
        options: [
          { id: 'register', label: `🖐️ Give your fingerprints and claim asylum in ${name(to)}` },
          { id: 'north', label: '🚆 Keep moving north to Germany', hint: 'Without papers, if you can' },
        ],
        data: { to },
      });
    }
  }
}

export function crossingsTick(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  if (state.prompts.some((p) => p.type?.startsWith('crossings.')) || state.legal?.incarceration) return;
  const cr = ensure(state);
  // A paper son: papers bought as the son of an American citizen.
  if (['CN', 'HK'].includes(c) && y >= 1910 && y <= 1940 && age >= 16 && age <= 30 && state.character.gender !== 'female' && !cr.seen.paperOffer && rngOf(state, 3).chance(0.08)) {
    cr.seen.paperOffer = y;
    return ctx.prompt({
      type: 'crossings.paperSon', icon: '📄', title: 'A Paper Son',
      text: 'The Exclusion Act shuts America to Chinese labourers, but not to the sons of American citizens. A man in the next village, who says he was born in San Francisco before the fire, has a "slot": a son he registered years ago who never existed. For a price, you can be that son. There is a coaching book to learn by heart.',
      options: [
        { id: 'buy', label: '📄 Buy the papers', hint: 'The whole family borrows' },
        { id: 'no', label: '🏡 Stay' },
      ],
      data: {},
    });
  }
  // The Chinese Confession Program.
  if (cr.paper && c === 'US' && y >= 1956 && y <= 1965 && !cr.seen.confession) {
    cr.seen.confession = y;
    return ctx.prompt({
      type: 'crossings.confession', icon: '🗂️', title: 'The Confession Program',
      text: 'The Immigration and Naturalization Service is inviting Chinese who came on false papers to come forward: confess, name the others on your paper family tree, and your status may be put right. Or you may be the one they make an example of.',
      options: [{ id: 'confess', label: '🗂️ Come forward' }, { id: 'silent', label: '🤐 Keep your paper name' }],
      data: {},
    });
  }
}

export const CrossingsModule = {
  id: 'crossings',
  order: 33.5,
  setup(engine) {
    engine.bus.on('migration:moved', ({ ctx, from, to, visa }) => onMoved(ctx, { from, to, visa }));
    engine.bus.on('crossings:north', ({ ctx }) => {
      const a = engine.actions.get('migration.emigrate');
      if (a) a(ctx, 'DE:asylum');
      if (cc(ctx.state) !== 'DE') ctx.log('The border police turned you back on the Balkan route. You claimed asylum where you were.', '🚧', 'warn');
    });
  },
  onAgeUp(ctx) {
    crossingsTick(ctx);
  },
  resolvers: {
    ellis(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 4);
      let risk = data.mark ? 0.05 : 0.01;
      let why = data.mark ? 'The doctors certified you as having a disease that barred you' : 'The Board of Special Inquiry ruled you "likely to become a public charge"';
      if (optionId === 'job') { risk += 0.25; why = 'You said a job was waiting: under the Alien Contract Labor Law, a promised job is a reason to exclude you'; }
      if (optionId === 'money' && (state.finances?.cash ?? 0) < ctx.today(1000)) risk += 0.06;
      if (data.literacy && (state.stats?.smarts ?? 50) < 20) { risk += 0.3; why = 'You couldn\'t read the forty words of the literacy test'; }
      if (data.literacy) ctx.log('The inspector handed you a card with a verse of scripture in your own language to read aloud: the literacy test of 1917.', '📖', 'info');
      if (rng.chance(risk)) {
        ensure(state).detained = yearNow(state);
        ctx.stat('stress', 15);
        if (rng.chance(0.5)) {
          ctx.stat('happiness', -20);
          ctx.log(`${why}. After ${rng.int(1, 4)} weeks in the detention dormitory the steamship line, which must carry the rejected back free, took you home.`, '⛴️', 'bad');
          if (sendBack(ctx, data.from, 'You were sent back on the ship you came on.')) return;
          return ctx.log('With nowhere to be sent, you were paroled to a relief society.', '🏛️', 'warn');
        }
        return ctx.log(`${why}, and held over for the Board of Special Inquiry. After ${rng.int(3, 20)} days in the dormitory, a relative's affidavit and a hearing set you free.`, '🗽', 'warn');
      }
      ctx.stat('happiness', 8);
      ctx.log(optionId === 'cousin'
        ? 'The inspector stamped the manifest. At the Kissing Post your cousin was waiting. You changed your money, bought a box lunch and took the ferry to the Battery.'
        : 'A few questions, a nod, and you were through: the whole inspection took hours, not the days you\'d feared. The ferry to Manhattan was waiting.', '🗽', 'milestone');
    },
    angel(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 5);
      const weeks = rng.int(2, data.paper ? 12 : 6);
      ctx.stat('stress', 12);
      ctx.stat('happiness', -5);
      const fail = data.paper ? (optionId === 'study' ? 0.12 : 0.35) : (optionId === 'study' ? 0.05 : 0.08);
      if (!rng.chance(fail)) {
        return ctx.log(`${weeks} weeks in the barracks, a day of questions through an interpreter (how many windows in your father's house, who lived at the head of the lane, where the rice bin stood) and the Board landed you. The ferry took you across to San Francisco.`, '🏝️', 'milestone');
      }
      ctx.spend(ctx.today(2500), 'A lawyer\'s appeal to Washington', { allowDebt: true });
      if (rng.chance(0.75)) return ctx.log(`Your answers didn't match the file and the Board excluded you. A lawyer appealed to Washington; after ${weeks + rng.int(8, 30)} weeks on the island, the appeal was allowed.`, '🏝️', 'warn');
      ctx.stat('happiness', -15);
      ctx.log('Your answers didn\'t match the file. The appeal failed, and you were deported on the next ship.', '⛴️', 'bad');
      sendBack(ctx, data.from, 'You were deported from Angel Island.');
    },
    paperSon(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You stayed in the village. The Gold Mountain would have to wait.', '🏡', 'muted');
      // Approximation: a slot cost about $100 a year of the "son's" age in the 1920s, a fortune in a Guangdong village; written here in today's money.
      ctx.spend(ctx.today(40000), 'Papers as a paper son', { allowDebt: true });
      ensure(state).paper = yearNow(state);
      ctx.log('You learned a stranger\'s family by heart, down to the number of steps up to his door, and sailed for San Francisco under a new surname.', '📄', 'milestone');
      // A citizen's son: admitted as such once past the Board (resident, by approximation).
      arrive(ctx, 'US', { visa: 'resident', reason: 'You crossed the Pacific under your paper name.' });
    },
    confession(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'silent') return ctx.log('You kept your paper name, and the fear that went with it. Your children carry that surname.', '🤐', 'info');
      ctx.stat('stress', 10);
      if (rngOf(state, 6).chance(0.85)) {
        ensure(state).paper = null;
        ctx.stat('happiness', 8);
        return ctx.log('You confessed. After months of interviews your status was adjusted: legal at last, under your real name or the paper one.', '🗂️', 'good');
      }
      ctx.stat('happiness', -10);
      ctx.log('You confessed, and the INS opened deportation proceedings. A lawyer kept you in the country, but the citizenship you had lived under was gone.', '🗂️', 'bad');
    },
    hotspot(ctx, data, optionId) {
      if (optionId === 'register') return ctx.log(`You gave your fingerprints. Your claim will be decided in ${name(data.to)}.`, '🖐️', 'info');
      ctx.stat('stress', 10);
      ctx.log('You refused the fingerprints and set out north with the others: buses, trains, walking along the railway lines.', '🚆', 'warn');
      ctx.emit('crossings:north', {});
    },
  },
};

/** For tests: whether a move from `from` to `to` this year would meet Ellis or Angel Island. */
export const arrivalHall = (state, from, to) => crossingOf(from, to, yearNow(state))?.arrival ?? null;
