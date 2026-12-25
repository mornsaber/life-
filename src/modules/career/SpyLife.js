/**
 * A life in the secret world, against the real history of the services.
 *
 * IntelCommunity.js runs the working life of an intelligence officer (polygraph, cover,
 * stations, assets) and Feats.js the Cold War tradecraft and the approach from the other side.
 * This module adds what happened around them:
 *
 *   The public episodes  the defections, exposures and scandals that shook each service, as
 *                 they reached the people who worked there: Gouzenko in Ottawa (1945), Fuchs
 *                 (1950), Burgess and Maclean (1951), the Petrov affair (1954), the Berlin tunnel
 *                 (1956), the U-2 (1960), Blake (1961), Penkovsky (1962), Philby in Moscow (1963),
 *                 Operation FOOT (1971), Guillaume and Brandt (1974), the Church Committee (1975),
 *                 Blunt (1979), the Year of the Spy and Gordievsky (1985), the Rainbow Warrior
 *                 (1985), the August coup (1991), Ames (1994), Hanssen (2001), the Illegals (2010),
 *                 Snowden (2013), Salisbury (2018). Each opens only in its year and country, for
 *                 the services it touched.
 *   Defection     an officer or diplomat of a Soviet-bloc service during the Cold War may be
 *                 offered a way out by the other side: a new name in the West, a death sentence in
 *                 absentia at home, and family left behind.
 *   The double life  once you have sold secrets (Feats.js, IntelCommunity.js), a handler expects
 *                 more each year: deliver and be paid, go quiet, or — during the Cold War — run for
 *                 Moscow (or, from the East, for the West) before the arrest comes.
 *
 * Agency names by era (the KGB before the SVR, SDECE before DGSE, 54 Broadway before Vauxhall
 * Cross) live in world/Eras.js RENAMES.
 *
 * state.spyLife = { seed, seen: [episodeId], defected: { year, to }, fled: { year, to }, meetings }
 * Its own random stream.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { arrive } from '../world/Migration.js';
import { addBuzz } from '../life/Fame.js';

const cc = (state) => state.character?.countryId ?? 'US';
const prof = (state) => String(state.career?.job?.professionId ?? '').replace(/^[a-z]{2}_/, '');
const coldWar = (y) => y >= 1947 && y <= 1991;
/** The Soviet bloc's services (the KGB and its allies) during the Cold War. */
export const EAST = ['RU', 'UA', 'BY', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];
const SPOOKS = ['caseOfficer', 'intelligence', 'sigint'];
const INSIDE = [...SPOOKS, 'foreignService'];
const SCIENCE = ['nuclearEng', 'research', 'nationalLab', 'aerospaceEng'];

const o = (id, label, text, effects = {}) => ({ id, label, text, ...effects });

/**
 * { id, year, countries, profs, title, text, options }. Options: { id, label, text, perf?, stress?, buzz? }.
 * Text is what an insider of that service would have lived through that year.
 */
export const EPISODES = [
  { id: 'gouzenko', year: 1945, countries: ['CA', 'GB', 'US'], profs: [...INSIDE, ...SCIENCE, 'fbi'], icon: '📁', title: 'The Cipher Clerk',
    text: 'September 1945, Ottawa: a cipher clerk from the Soviet embassy, Igor Gouzenko, has walked out with 109 documents. The newspapers wouldn\'t take him at first. Now there is a Soviet spy ring in the Allied atomic programme, and every security file is being reopened.', options: [
      o('help', '🗂️ Help work through the documents', 'You spent the winter matching cover names to real people. The Cold War, people would later say, began that week.', { perf: 6, stress: 4 }),
      o('vetting', '🧾 Sit your own security interview without fuss', 'They asked about your friends from the thirties. You answered.', { stress: 3 }),
    ] },
  { id: 'fuchs', year: 1950, countries: ['GB', 'US'], profs: [...SCIENCE, 'intelligence', 'fbi'], icon: '⚛️', title: 'The Fuchs Confession',
    text: 'January 1950: Klaus Fuchs, a physicist at Harwell who worked at Los Alamos, has confessed to passing the bomb to Moscow. Every scientist with a foreign accent or a radical past is now a question on a form.', options: [
      o('cooperate', '📝 Cooperate with the new vetting', 'Britain brought in "positive vetting" for secret work. Your file got thicker; your career survived.', { stress: 4 }),
      o('protest', '🗣️ Defend a colleague under suspicion', 'He kept his job. You were not invited to the next committee.', { perf: -3, stress: 5 }),
    ] },
  { id: 'burgess', year: 1951, countries: ['GB', 'US'], profs: INSIDE, icon: '🚢', title: 'Two Diplomats Vanish',
    text: 'May 1951: Guy Burgess and Donald Maclean of the Foreign Office have taken the night boat to France and vanished. Someone warned them. In the corridors they are already asking who the "third man" was.', options: [
      o('hunt', '🔦 Join the inquiry', 'You spent years on it. The suspect everyone whispered about was cleared in Parliament in 1955.', { perf: 4, stress: 8 }),
      o('head', '🤐 Keep your head down', 'You burned your Cambridge letters, just in case. You had nothing to hide; that was not the point.', { stress: 4 }),
    ] },
  { id: 'petrov', year: 1954, countries: ['AU'], profs: INSIDE, icon: '✈️', title: 'The Petrov Affair',
    text: 'April 1954: Vladimir Petrov of the Soviet embassy in Canberra has defected. His wife was marched across the tarmac at Sydney by two couriers; she was freed when the plane refuelled at Darwin. There is to be a Royal Commission on Espionage, weeks before an election.', options: [
      o('commission', '📜 Help prepare the evidence for the Royal Commission', 'The Commission found no one to prosecute. The Labor Party split over it anyway.', { perf: 5, stress: 4 }),
      o('quiet', '🤫 Stay out of the politics', 'You did your work. Your service\'s name was in every paper.', {}),
    ] },
  { id: 'tunnel', year: 1956, countries: ['US', 'GB'], profs: ['caseOfficer', 'sigint'], icon: '🚇', title: 'The Berlin Tunnel',
    text: 'April 1956: the Russians have "discovered" the tunnel the CIA and MI6 dug under the border in Berlin to tap Soviet telephone lines. For eleven months it brought in miles of tape.', options: [
      o('tapes', '🎧 Keep transcribing the tapes you have', 'It took until 1958 to finish them. Not until 1961 did anyone learn the Russians had known about the tunnel before it was dug.', { perf: 4, stress: 3 }),
      o('mole', '🔦 Ask how they found it', 'Nobody wanted the question. It had a name, five years later: George Blake.', { perf: 2 }),
    ] },
  { id: 'u2', year: 1960, countries: ['US'], profs: ['caseOfficer', 'sigint', 'aerospaceEng'], icon: '🛩️', title: 'May Day, 1960',
    text: 'A U-2 spy plane has been shot down over Sverdlovsk. Washington has put out a cover story about a weather plane. Khrushchev is about to produce the pilot, alive.', options: [
      o('story', '📢 Stick to the cover story', 'Khrushchev produced Francis Gary Powers, and the Paris summit collapsed. Powers came home in 1962, exchanged for a Soviet spy on a Berlin bridge.', { perf: -2, stress: 6 }),
      o('ground', '🛑 Argue to ground the flights', 'The overflights of the Soviet Union stopped. The satellites took over.', { perf: 3 }),
    ] },
  { id: 'eichmann', year: 1960, countries: ['IL'], profs: ['caseOfficer'], icon: '✈️', title: 'Buenos Aires',
    text: 'May 1960: a team from your service has taken Adolf Eichmann off a street in a Buenos Aires suburb. He has to be got out of Argentina on an El Al flight.', options: [
      o('support', '📡 Work the support side', 'He was flown out drugged, in an El Al uniform. Ben-Gurion announced it to the Knesset.', { perf: 8, buzz: 1 }),
    ] },
  { id: 'blake', year: 1961, countries: ['GB'], profs: SPOOKS, icon: '⚖️', title: 'Forty-Two Years',
    text: 'May 1961: George Blake of MI6 has been sentenced to forty-two years for betraying perhaps four hundred agents to the KGB. The service is going through its own files.', options: [
      o('damage', '📋 Work on the damage assessment', 'You read the names. Some had been shot.', { perf: 5, stress: 8 }),
      o('carry', '🚶 Carry on with your own cases', 'Five years later he went over the wall of Wormwood Scrubs and turned up in Moscow.', { stress: 2 }),
    ] },
  { id: 'bayofpigs', year: 1961, countries: ['US'], profs: ['caseOfficer'], icon: '🏝️', title: 'The Bay of Pigs',
    text: 'April 1961: the Cuban exile brigade trained by the Agency has landed at the Bay of Pigs. The air cover has been cancelled.', options: [
      o('loyal', '🤐 Close ranks', 'The brigade was killed or captured within three days. Within a year the Director and his deputy for plans were gone.', { perf: -3, stress: 8 }),
      o('report', '📝 Write down honestly what went wrong', 'The Inspector General\'s report agreed with you, and was locked away for thirty-seven years.', { perf: 2, stress: 4 }),
    ] },
  { id: 'penkovsky', year: 1962, countries: ['US', 'GB'], profs: ['caseOfficer', 'intelligence'], icon: '🚀', title: 'The Colonel',
    text: 'October 1962: missiles in Cuba. The manuals that let the analysts read the U-2 photographs came from a GRU colonel in Moscow, Oleg Penkovsky, run jointly with MI6. Now he has gone silent.', options: [
      o('signal', '📞 Hope the next signal is real', 'He had been arrested in October. He was shot in May 1963. His material had helped keep the crisis from becoming a war.', { perf: 4, stress: 8 }),
    ] },
  { id: 'philby', year: 1963, countries: ['GB', 'US'], profs: INSIDE, icon: '🌙', title: 'Beirut',
    text: 'January 1963: Kim Philby, once in line to head MI6, has vanished from Beirut. In July Moscow announces he has been granted asylum. He was the third man after all.', options: [
      o('trust', '🕯️ Wonder whom else to trust', 'Every Cambridge man of a certain age came under suspicion. Your service tore itself apart for a decade.', { stress: 8 }),
      o('angleton', '🔦 Join the mole hunt', 'The hunt found few moles and ruined many careers.', { perf: 2, stress: 10 }),
    ] },
  { id: 'foot', year: 1971, countries: ['GB'], profs: INSIDE, icon: '🧳', title: 'Operation FOOT',
    text: 'September 1971: after a KGB officer, Oleg Lyalin, defected in London, the government is expelling 105 Soviet officials in one go.', options: [
      o('list', '📋 Help draw up the list', 'The KGB\'s London station never recovered.', { perf: 6 }),
    ] },
  { id: 'guillaume', year: 1974, countries: ['DE'], profs: [...INSIDE, 'ministry'], icon: '🏛️', title: 'The Chancellor\'s Aide',
    text: 'April 1974: Günter Guillaume, one of Willy Brandt\'s closest aides, has been arrested as an East German spy. He was suspected for a year and left in place.', options: [
      o('own', '🙋 Own the failure', 'Brandt resigned in May. Heads rolled in your service too.', { perf: -2, stress: 6 }),
      o('blame', '👉 Let the blame fall elsewhere', 'It did, mostly.', { stress: 4 }),
    ] },
  { id: 'church', year: 1975, countries: ['US'], profs: ['caseOfficer', 'sigint', 'fbi', 'intelligence'], icon: '🏛️', title: 'The Church Committee',
    text: 'The Senate\'s Church Committee is laying it all out: assassination plots, letters opened, the telegrams NSA read for decades. You may be called to testify.', options: [
      o('candid', '🗣️ Answer candidly', 'Congress created intelligence committees and the FISA court. You were thanked by some and never forgiven by others.', { perf: -2, stress: 6 }),
      o('stonewall', '🧱 Say as little as the law allows', 'Your answers were in the report anyway, from the files.', { stress: 4 }),
    ] },
  { id: 'blunt', year: 1979, countries: ['GB'], profs: INSIDE, icon: '🖼️', title: 'The Fourth Man',
    text: 'November 1979: the Prime Minister has told the Commons that Sir Anthony Blunt, Surveyor of the Queen\'s Pictures, was a Soviet spy — and that he confessed in 1964 in exchange for immunity.', options: [
      o('knew', '🤐 Admit to yourself you\'d heard the rumour', 'Half the service had. He was stripped of his knighthood within days.', { stress: 4 }),
    ] },
  { id: 'gordievsky', year: 1985, countries: ['GB'], profs: SPOOKS, icon: '🚗', title: 'Operation PIMLICO',
    text: 'July 1985: your service\'s most valuable agent, a KGB colonel in Moscow, has been recalled and is under suspicion. The exfiltration plan sits in a sealed envelope: a man with a Safeway bag on a pavement, a lay-by near the Finnish border, the boot of a car.', options: [
      o('run', '🚙 Run the plan', 'Oleg Gordievsky crossed into Finland in the boot of a diplomatic car, to Sibelius on the cassette player. Thatcher read his reports for years.', { perf: 10, stress: 10 }),
    ] },
  { id: 'yearOfSpy', year: 1985, countries: ['US'], profs: ['caseOfficer', 'sigint', 'fbi', 'intelligence'], icon: '🕵️', title: 'The Year of the Spy',
    text: '1985: the Walker family ring, a Navy analyst spying for Israel, a former NSA man, an Agency officer who slipped his FBI watchers. And a KGB defector, Yurchenko, has just walked out of a Georgetown restaurant and gone back.', options: [
      o('tighten', '🔒 Tighten your own office', 'Polygraphs, need-to-know, locked safes. The worst traitor of all was not caught for another nine years.', { perf: 4, stress: 6 }),
      o('yurchenko', '🍽️ Ask why Yurchenko really went back', 'Nobody had a good answer. Some still think he was sent.', { stress: 3 }),
    ] },
  { id: 'rainbow', year: 1985, countries: ['FR', 'NZ'], profs: [...SPOOKS, 'foreignService'], icon: '⛵', title: 'The Rainbow Warrior',
    text: 'July 1985: Greenpeace\'s ship Rainbow Warrior has been sunk by two bombs in Auckland harbour; a photographer drowned. New Zealand police have arrested two French agents with Swiss passports.', options: [
      o('deny', '🤐 Hold the line: France knew nothing', 'By September the Defence Minister had resigned and the Prime Minister admitted the DGSE did it.', { perf: -3, stress: 8 }),
      o('truth', '📝 Push for the truth inside the service', 'The head of the DGSE was dismissed. You were not promoted for some years.', { perf: -1, stress: 4 }),
    ] },
  { id: 'coup', year: 1991, countries: ['RU', 'UA', 'BY'], profs: [...INSIDE, 'ministry'], icon: '📺', title: 'August 1991',
    text: 'August 1991: the KGB chairman is one of the eight men who have put Gorbachev under arrest in the Crimea. Tanks are in Moscow; Yeltsin is on one of them. Your orders are unclear.', options: [
      o('follow', '🫡 Follow your chairman\'s orders', 'The coup failed in three days. The KGB was broken up before the year was out, and your loyalty was noted by the new men.', { perf: -6, stress: 10 }),
      o('wait', '⏳ Find reasons to do nothing', 'Most of the KGB did the same. The statue of Dzerzhinsky came down outside the Lubyanka.', { stress: 6 }),
    ] },
  { id: 'ames', year: 1994, countries: ['US'], profs: ['caseOfficer', 'intelligence', 'fbi'], icon: '🚔', title: 'Aldrich Ames',
    text: 'February 1994: a CIA counterintelligence officer, Aldrich Ames, has been arrested. He sold the KGB the names of nearly every Soviet agent the Agency had; at least ten were executed. He drove a Jaguar and nobody asked.', options: [
      o('grief', '🕯️ Think of your own assets from those years', 'You had wondered for nine years why they vanished. Now you knew.', { stress: 10 }),
      o('reform', '🧾 Push the reforms through', 'Financial disclosure and counterintelligence came to every officer\'s life.', { perf: 4 }),
    ] },
  { id: 'hanssen', year: 2001, countries: ['US'], profs: ['fbi', 'intelligence', 'caseOfficer'], icon: '🌲', title: 'Robert Hanssen',
    text: 'February 2001: an FBI counterintelligence agent, Robert Hanssen, has been arrested at a dead drop in a Virginia park. He had spied for Moscow for twenty-two years.', options: [
      o('poly', '📈 Take the new polygraph without complaint', 'The Bureau began polygraphing its own.', { stress: 4 }),
    ] },
  { id: 'illegals', year: 2010, countries: ['US'], profs: ['fbi', 'intelligence', 'caseOfficer'], icon: '🏡', title: 'The Illegals',
    text: 'June 2010: ten Russian "illegals", living as ordinary Americans for years, have been arrested in the suburbs. Within two weeks they are swapped on the tarmac in Vienna.', options: [
      o('watch', '👀 You were on the surveillance', 'Ten years of watching suburban dinner parties, and it ended in an airport.', { perf: 5 }),
    ] },
  { id: 'snowden', year: 2013, countries: ['US', 'GB'], profs: ['sigint', 'intelligence'], icon: '💾', title: 'The Leak',
    text: 'June 2013: a contractor from your agency\'s Hawaii site has handed journalists tens of thousands of documents. Programs you worked on are on the front page.', options: [
      o('defend', '🛡️ Defend the programs internally', 'Congress ended the bulk collection of phone records in 2015.', { stress: 6 }),
      o('agree', '🤔 Admit to yourself some of it went too far', 'You never said it aloud at work.', { stress: 4 }),
    ] },
  { id: 'skripal', year: 2018, countries: ['GB'], profs: [...SPOOKS, 'foreignService'], icon: '☣️', title: 'Salisbury',
    text: 'March 2018: a former GRU officer who spied for Britain, and his daughter, have been found collapsed on a bench in Salisbury. Novichok.', options: [
      o('work', '🗂️ Work the attribution', 'Two GRU officers were identified from airport CCTV. More than two dozen countries expelled Russian diplomats.', { perf: 6, stress: 6 }),
    ] },
];

/** The episodes that touch this life this year. */
export function episodesNow(state) {
  const y = yearNow(state);
  const seen = state.spyLife?.seen ?? [];
  const p = prof(state);
  return EPISODES.filter((e) => e.year === y && !seen.includes(e.id) && e.countries.includes(cc(state)) && e.profs.includes(p));
}

/** An open espionage investigation: you are selling secrets and haven't been caught. */
const openEspionage = (state) => (state.legal?.investigations ?? []).filter((i) => i.offenseId === 'espionage');

const srng = (state) => {
  state.spyLife ??= { seen: [] };
  const s = state.spyLife;
  s.seed = ((s.seed ?? (((state.world?.seed ?? 17) * 2654435761) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(s.seed);
};

export function offerEpisode(ctx, e) {
  const s = ctx.state.spyLife ??= { seen: [] };
  s.seen.push(e.id);
  return ctx.prompt({ type: 'spyLife.episode', icon: e.icon, title: e.title, text: e.text, data: { id: e.id }, options: e.options.map(({ id, label }) => ({ id, label })) });
}

export const SpyLifeModule = {
  id: 'spyLife',
  order: 31.95,
  init(state) { state.spyLife ??= { seen: [] }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 18 || state.legal?.incarceration) return;
    if (state.prompts.some((p) => String(p.type).startsWith('spyLife.'))) return;
    const rng = srng(state);
    const y = yearNow(state);
    // The double life comes first: the handler doesn't wait.
    if (openEspionage(state).length && rng.chance(0.6)) {
      const east = EAST.includes(cc(state));
      return void ctx.prompt({
        type: 'spyLife.handler', icon: '🧥', title: 'Your Handler',
        text: `${y < 1992 && !east ? 'A chalk mark on a mailbox' : 'A message in the agreed place'}: your handler wants to meet. He has an envelope, and a list of what they want next.`,
        data: {},
        options: [
          { id: 'deliver', label: '📄 Bring what they want', hint: 'Paid well; every delivery is a risk' },
          { id: 'quiet', label: '🤫 Go quiet for a year', hint: 'They don\'t like it' },
          ...(coldWar(y) ? [{ id: 'flee', label: east ? '🌍 Run for the West' : '✈️ Run for Moscow', hint: 'Before they come for you', tone: 'danger' }] : []),
        ],
      });
    }
    const ep = episodesNow(state).find(() => rng.chance(0.8));
    if (ep) return void offerEpisode(ctx, ep);
    // A Soviet-bloc officer or diplomat, offered a way out.
    if (coldWar(y) && EAST.includes(cc(state)) && INSIDE.includes(prof(state)) && !state.spyLife.defected && !state.spyLife.offered && rng.chance(0.03)) {
      state.spyLife.offered = y;
      ctx.prompt({
        type: 'spyLife.defect', icon: '🚪', title: 'A Way Out',
        text: 'On a posting abroad, a man from the other side\'s service finds you alone. They know your file. If you come over — tonight, or after a year working for them in place — there will be a new name, a house, a pension. At home there will be a trial in your absence, and a sentence of death.',
        data: {},
        options: [
          { id: 'now', label: '🚗 Come over tonight', hint: 'Your family stays behind', tone: 'danger' },
          { id: 'report', label: '📋 Report the approach to your own service' },
          { id: 'ignore', label: '🙅 Walk away and say nothing', hint: 'If they find out you were approached and didn\'t report it…' },
        ],
      });
    }
  },
  resolvers: {
    episode(ctx, data, optionId) {
      const { state } = ctx;
      const e = EPISODES.find((x) => x.id === data.id);
      const opt = e?.options.find((x) => x.id === optionId);
      if (!opt) return;
      const job = state.career?.job;
      if (opt.perf && job) job.performance = Math.max(0, Math.min(100, (job.performance ?? 60) + opt.perf));
      if (opt.stress) ctx.stat('stress', opt.stress);
      if (opt.buzz) addBuzz(state, opt.buzz);
      ctx.log(opt.text, e.icon, 'info');
    },
    handler(ctx, data, optionId) {
      const { state, rng } = ctx;
      const cases = openEspionage(state);
      state.spyLife.meetings = (state.spyLife.meetings ?? 0) + 1;
      if (optionId === 'deliver') {
        ctx.earn(ctx.today(rng.int(20000, 60000)), 'Cash from your handler', { informal: true });
        for (const c of cases) { c.discovery = Math.min(0.9, (c.discovery ?? 0.3) + 0.05); c.yearsLeft = Math.max(c.yearsLeft ?? 0, 10); }
        ctx.stat('stress', 6);
        return ctx.log('You handed over the film in a park and took the envelope. You told yourself it was the last time.', '📄', 'warn');
      }
      if (optionId === 'quiet') {
        for (const c of cases) c.discovery = Math.max(0.05, (c.discovery ?? 0.3) - 0.05);
        ctx.stat('stress', 4);
        return ctx.log('You missed the meeting. A week later a photograph of your children arrived in the post, with no letter.', '🤫', 'warn');
      }
      // Flight: to Moscow from the West, to the West from the East.
      const to = EAST.includes(cc(state)) ? 'US' : 'RU';
      if (!rng.chance(0.75)) {
        for (const c of cases) c.discovery = 0.95;
        return ctx.log('They were watching the airport. You turned back at the gate and went home to wait.', '🛂', 'bad');
      }
      state.legal.investigations = state.legal.investigations.filter((i) => i.offenseId !== 'espionage');
      state.spyLife.fled = { year: yearNow(state), to };
      arrive(ctx, to, { visa: null, reason: to === 'RU' ? 'You took a ferry, then a plane, then a car with no plates. You surfaced in Moscow: a flat, a pension, a minder, and nobody to talk to.' : 'You got out through Vienna with a passport they gave you. A safe house in Virginia, months of debriefing, a new name.' });
      ctx.stat('happiness', -6);
      ctx.log(to === 'RU' ? 'At home you were tried in your absence. You will never see your country again.' : 'At home a court sentenced you to death in your absence.', '🌍', 'bad');
    },
    defect(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'report') {
        const job = state.career?.job;
        if (job) job.performance = Math.min(100, (job.performance ?? 60) + 4);
        return ctx.log('You reported it. Your service was pleased, and watched you a little more closely from then on.', '📋', 'info');
      }
      if (optionId === 'ignore') {
        if (rng.chance(0.2)) {
          ctx.stat('stress', 10);
          return ctx.log('Your own service found out you had been approached and said nothing. You were recalled and never posted abroad again.', '🛂', 'bad');
        }
        return ctx.log('You walked away. Nobody ever mentioned it.', '🙅', 'info');
      }
      const to = rng.chance(0.6) ? 'US' : 'GB';
      state.spyLife.defected = { year: yearNow(state), to };
      state.character.citizenships = [...new Set([...(state.character.citizenships ?? [cc(state)]), to])];
      arrive(ctx, to, { visa: null, reason: `You walked out of the embassy and into a car. A year of debriefing in a safe house, then a new name in ${to === 'US' ? 'America' : 'England'}.` });
      ctx.earn(ctx.today(120000), 'Resettlement from the service you came over to');
      ctx.stat('happiness', -4);
      ctx.stat('stress', 12);
      addBuzz(state, 2);
      ctx.log('At home a military court sentenced you to death in absentia. Your family lost their flat, and their letters stopped.', '⚖️', 'bad');
      for (const p of state.people?.list ?? []) if (p.alive !== false && ['mother', 'father', 'sibling'].includes(p.relation)) p.relationship = Math.max(0, (p.relationship ?? 50) - 25);
    },
  },
};
