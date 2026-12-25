/**
 * Famous trials, from the jury box, the press bench and the counsel's table.
 *
 * LawOfTheDay prints the famous trials of the year in the newspaper. This module puts an
 * ordinary life inside one, in a supporting part only (never in the dock as the famous
 * defendant): a juror drawn from the right county, a reporter, a court stenographer, a junior
 * lawyer on one of the teams, an interpreter, an expert witness, a guard, or a survivor called
 * to testify. Each part is gated by country, place, year and the work you do, and jury duty by
 * the jury law of the day:
 *
 *   - A jury trial only where there was one: Nuremberg, Tokyo, Eichmann's trial (Israel has no
 *     juries), Rivonia and the Lockerbie trial at Camp Zeist were heard by judges alone.
 *   - Women on juries from their date: England 1920, France 1944, Massachusetts 1950; Tennessee's
 *     Scopes jury was twelve white men.
 *   - The Jim Crow South kept Black citizens off its juries.
 *   - Jurors were drawn locally: Old Bailey trials take Londoners, the Scopes jury Rhea County
 *     (approximated by the Tennessee cities the game has), and so on.
 *   - Minimum age: 21 almost everywhere until the 1970s (France: 30 until 1978, then 23).
 *
 * The verdict is always history's: a juror's choice is how to serve, not how the case ends.
 *
 * state.famousTrials = { seed, seen: [trialId], parts: [{ id, role, year }] }
 * Its own random stream, so the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { hasFelony, isIncarcerated } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { isCitizen } from '../world/Countries.js';
import { stateIdOf } from '../life/Regions.js';
import { africanDescent } from '../people/Ancestry.js';
import { addBuzz } from '../life/Fame.js';

const cc = (state) => state.character?.countryId ?? 'US';
const prof = (state) => String(state.career?.job?.professionId ?? '').replace(/^[a-z]{2}_/, '');
const level = (state) => state.career?.job?.levelId ?? '';
const JUNIOR = ['clerk', 'associate', 'midAssociate', 'senior'];
const ACADEMIC = ['college', 'communityCollege', 'research', 'nationalLab'];
const WRITERS = ['journalism', 'college'];
const CLERGY = ['clergy', 'anglicanClergy'];

/** The youngest a juror could be, by country and year. */
function jurorAge(c, y) {
  if (c === 'FR') return y < 1978 ? 30 : 23;
  return y < 1972 ? 21 : 18;
}

/* ------------------------------------------------------------------ */
/* Who can take a part                                                 */
/* ------------------------------------------------------------------ */
/**
 * Role tests. Each takes (state, trial) and says whether this life could plausibly have been
 * there. A trial's `jury` is { where: (state) => bool, men: true (men only), white: true }.
 */
const CAN = {
  juror(state, t) {
    const j = t.jury;
    if (!j || !j.where(state)) return false;
    const y = yearNow(state);
    if (state.character.age < jurorAge(cc(state), y) || state.character.age > 70) return false;
    if (!isCitizen(state, cc(state)) || hasFelony(state) || isIncarcerated(state)) return false;
    if (j.men && state.character.gender !== 'male') return false;
    if (j.white && africanDescent(state)) return false;
    return true;
  },
  press: (state, t) => prof(state) === 'journalism' && (t.press ?? [t.country]).includes(cc(state)),
  steno: (state, t) => prof(state) === 'legalSupport' && cc(state) === t.country,
  lawyer: (state, t) => prof(state) === 'law' && JUNIOR.includes(level(state)) && (t.counsel ?? [t.country]).includes(cc(state)),
  interpreter: (state, t) => prof(state) === 'interpreter' && (t.interpreters ?? []).includes(cc(state)),
  witness: (state, t) => (t.witnesses ?? []).includes(prof(state)) && cc(state) === t.country,
  guard: (state, t) => Boolean(t.guards) && state.military?.service && !state.military.service.nation && cc(state) === 'US' && /army/i.test(state.military.service.branch ?? 'army'),
  survivor(state, t) {
    if (!t.survivors || cc(state) !== t.country) return false;
    const s = state.shoah;
    return Boolean(s && (s.liberated || s.hidden?.survived || s.partisan?.survived || s.camp));
  },
};
/** How often a qualifying life is drawn into the trial (a juror is one of thousands on the roll). */
const ODDS = { juror: 0.05, press: 0.35, steno: 0.15, lawyer: 0.15, interpreter: 0.45, witness: 0.2, guard: 0.2, survivor: 0.25 };
/** Which part to offer first when several fit. */
const ORDER = ['survivor', 'interpreter', 'lawyer', 'witness', 'guard', 'steno', 'juror', 'press'];

/* ------------------------------------------------------------------ */
/* The trials                                                          */
/* ------------------------------------------------------------------ */
const inRegion = (...ids) => (state) => ids.includes(state.character.regionId);
const inState = (...ids) => (state) => ids.includes(stateIdOf(state));
const o = (id, label, text, effects = {}) => ({ id, label, text, ...effects });

/**
 * [id]: { years: [from, to], country, name, verdict (what history did), jury?, press?, counsel?,
 *         interpreters?, witnesses?, guards?, survivors?, parts: { role: { text, options } } }
 * Options: { id, label, text, stats?, buzz?, perf? }.
 */
export const TRIALS = {
  zola: {
    years: [1898, 1898], country: 'FR', name: 'the Zola trial',
    verdict: 'Zola was convicted of libel: a year in prison and a 3,000-franc fine. In July he fled to England.',
    jury: { where: inRegion('paris'), men: true },
    parts: {
      juror: { text: 'February 1898, the Cour d\'assises de la Seine. Émile Zola is on trial for "J\'accuse…!", his open letter on the Dreyfus affair. You are one of twelve jurors; outside, crowds shout "Death to Zola!" and worse.', options: [
        o('law', '⚖️ Judge only the libel, as the president instructs', 'You kept to the narrow question the court allowed: had Zola defamed the officers of the court-martial?', { stats: { stress: 4 } }),
        o('truth', '🔎 Wonder why the court won\'t let the Dreyfus case be discussed', '"The question will not be put," the presiding judge said, again and again. You noticed.', { stats: { smarts: 2, stress: 6 } }),
      ] },
      press: { text: 'The Zola trial has every paper in Paris at the Palais de Justice. Your editor wants a side.', options: [
        o('dreyfusard', '✊ Write for Zola and Dreyfus', 'Your column was torn up in the street by anti-Dreyfusard students. It was also read.', { buzz: 4, stats: { stress: 6 } }),
        o('army', '🎖️ Write for the honour of the army', 'Your paper sold well. Years later, when Dreyfus was cleared, you did not reread it.', { buzz: 2 }),
        o('report', '📝 Report what was said, no more', 'You reported the trial straight, which in 1898 almost nobody did.', { perf: 4 }),
      ] },
      lawyer: { text: 'You are a young avocat on Maître Labori\'s team defending Zola. The court will not let you call the evidence that matters.', options: [
        o('fight', '📜 Draft question after question the judge will refuse', 'Each refused question went into the record. The record outlived the verdict.', { perf: 6, stats: { stress: 5 } }),
        o('quiet', '🤫 Keep your head down: careers are ending over this', 'You did the work and kept your name out of the papers.', { perf: 2 }),
      ] },
    },
  },
  wilde: {
    years: [1895, 1895], country: 'GB', name: 'the trial of Oscar Wilde',
    verdict: 'Wilde was convicted of gross indecency and sentenced to two years\' hard labour.',
    // Approximation: before 1974 an English juror also needed a property qualification.
    jury: { where: inRegion('london'), men: true },
    press: ['GB', 'IE', 'US', 'FR'],
    parts: {
      juror: { text: 'May 1895, the Old Bailey. Oscar Wilde, the most famous playwright in London, is charged with gross indecency. The first jury could not agree; you sit on the second.', options: [
        o('law', '⚖️ Apply the law as the judge directs', 'The jury convicted. Mr Justice Wills called it the worst case he had ever tried. Someone in the gallery cried "Shame!"', { stats: { stress: 5 } }),
        o('doubt', '🤔 Argue that a man\'s private life is his own', 'You argued it in the jury room for an hour. The law left no room for your argument.', { stats: { stress: 8, happiness: -3 } }),
      ] },
      press: { text: 'The Wilde trial: the papers can barely print what is said in court, and print everything else.', options: [
        o('lurid', '🗞️ Give the readers what they want', 'Your paper sold out every edition. Wilde\'s plays came off the London stage.', { buzz: 3 }),
        o('restraint', '🖋️ Report with restraint', 'Your editor cut your copy to a paragraph and ran someone else\'s.', { perf: -2 }),
      ] },
    },
  },
  kelly: {
    years: [1880, 1880], country: 'AU', name: 'the trial of Ned Kelly',
    verdict: 'Kelly was convicted of murdering a police constable and hanged at the Melbourne Gaol on 11 November 1880.',
    jury: { where: inRegion('melbourne'), men: true },
    parts: {
      juror: { text: 'October 1880, the Central Criminal Court in Melbourne. Ned Kelly, the bushranger in the iron armour, is tried for the murder of Constable Lonigan at Stringybark Creek. Half the colony thinks him a hero.', options: [
        o('evidence', '⚖️ Weigh the evidence of the one surviving constable', 'The jury took half an hour. Judge Barry passed sentence; Kelly told him he would see him "where I go". Barry died twelve days after the hanging.', { stats: { stress: 5 } }),
        o('sympathy', '🌾 Think of the selectors and the police who hounded them', 'You understood why the poor of the north-east loved him. It did not change the evidence.', { stats: { stress: 7 } }),
      ] },
    },
  },
  riel: {
    years: [1885, 1885], country: 'CA', name: 'the trial of Louis Riel',
    verdict: 'Riel was convicted of high treason; the jury recommended mercy, and he was hanged at Regina on 16 November 1885.',
    // Approximation: the six-man jury was drawn round Regina (then the North-West Territories).
    jury: { where: inState('CA-SK'), men: true },
    press: ['CA'],
    parts: {
      juror: { text: 'July 1885, Regina. After the North-West Rebellion, the Métis leader Louis Riel is tried for high treason before a jury of six. His lawyers want to plead insanity; he refuses.', options: [
        o('mercy', '🙏 Convict, but recommend mercy', 'The six of you did exactly that. Ottawa ignored the recommendation; Quebec never forgot it.', { stats: { stress: 6 } }),
        o('convict', '⚖️ Convict, as the law of treason requires', 'Treason was treason. Years later you were less sure what to call it.', { stats: { stress: 4 } }),
      ] },
      press: { text: 'The Riel trial divides the Dominion: Ontario wants him hanged, Quebec wants him spared.', options: [
        o('ontario', '🪢 Write it as Ontario reads it', 'Your paper called for the rope, and got it.', { buzz: 2 }),
        o('quebec', '⚜️ Write of the Métis and their grievances', 'Your editor printed it on an inside page. Quebec\'s papers reprinted it on the front.', { buzz: 3 }),
      ] },
    },
  },
  crippen: {
    years: [1910, 1910], country: 'GB', name: 'the Crippen trial',
    verdict: 'The jury convicted Dr Crippen after 27 minutes. He was hanged at Pentonville in November 1910.',
    jury: { where: inRegion('london'), men: true },
    parts: {
      juror: { text: 'October 1910, the Old Bailey. Dr Hawley Crippen, caught at sea by wireless telegraph, is tried for murdering his wife. Remains were found under the cellar floor in Camden.', options: [
        o('science', '🔬 Follow the pathologist\'s evidence', 'Dr Bernard Spilsbury\'s scar tissue on a scrap of skin convinced you. It convinced all twelve.', { stats: { smarts: 2 } }),
        o('doubt', '🤔 Wonder whether the remains are even hers', 'You raised it. You were talked round in under half an hour.', { stats: { stress: 4 } }),
      ] },
    },
  },
  sacco: {
    years: [1921, 1921], country: 'US', name: 'the Sacco and Vanzetti trial',
    verdict: 'Sacco and Vanzetti were convicted of murder. After six years of appeals and protests around the world they were executed in August 1927.',
    jury: { where: inState('MA'), men: true },
    parts: {
      juror: { text: 'Summer 1921, the courthouse at Dedham. Two Italian anarchists, a shoemaker and a fish peddler, are tried for a payroll robbery and two murders. Judge Thayer makes no secret of what he thinks of them.', options: [
        o('evidence', '⚖️ Weigh the ballistics and the eyewitnesses', 'The jury convicted. The evidence was thinner than you let yourself think; the world would say so for a century.', { stats: { stress: 5 } }),
        o('prejudice', '✋ Push back on the talk of "dagos" and "Reds"', 'You said it out loud in the jury room. It made no difference to the verdict, and you were glad you had said it.', { stats: { stress: 7 } }),
      ] },
      press: { text: 'The Sacco and Vanzetti case is becoming a cause, in Boston and in Paris.', options: [
        o('cause', '✊ Write the case for a new trial', 'Your stories were reprinted abroad. Massachusetts did not budge.', { buzz: 3 }),
        o('order', '🗞️ Write for law and order', 'Your readers approved. You lived long enough to hear the governor declare in 1977 that they had not had a fair trial.', { buzz: 1 }),
      ] },
    },
  },
  scopes: {
    years: [1925, 1925], country: 'US', name: 'the Scopes trial',
    verdict: 'The jury found John Scopes guilty in nine minutes; he was fined $100. The conviction was overturned on a technicality in 1927. Bryan died five days after the trial.',
    // Approximation: the jury came from Rhea County; the game's Tennessee cities stand in for it.
    jury: { where: inState('TN'), men: true, white: true },
    press: ['US', 'GB'],
    witnesses: ACADEMIC,
    parts: {
      juror: { text: 'July 1925, the Rhea County Courthouse in Dayton. A young teacher is on trial for teaching evolution against the Butler Act. William Jennings Bryan prosecutes; Clarence Darrow defends. It is a hundred degrees and there are chimpanzees on the sidewalk.', options: [
        o('law', '📜 Decide only whether he taught it', 'He had taught it; the defence hardly denied it. You were out for nine minutes.', { stats: { stress: 2 } }),
        o('listen', '👂 Listen hard to what the scientists would have said', 'The judge sent the jury out while the scientists\' statements were read into the record. You heard about them in the barbershop.', { stats: { smarts: 2 } }),
      ] },
      press: { text: 'Two hundred reporters have come to Dayton for "the monkey trial"; the trial is the first broadcast on radio. Darrow is about to call Bryan himself as a witness.', options: [
        o('mock', '🐒 Write it as a circus, the way Mencken does', 'Your dispatches had the country laughing at Dayton. Dayton never forgave the press.', { buzz: 4 }),
        o('fair', '🖋️ Write fairly of the townspeople and their faith', 'Your editor called it soft. Your readers in the South called it the only honest account.', { perf: 4 }),
      ] },
      witness: { text: 'The ACLU wants scientists in Dayton to testify that evolution and the Bible can both be true. You are asked to come.', options: [
        o('go', '🚂 Go to Dayton', 'Judge Raulston refused to let the scientists testify before the jury. Your statement went into the record for the appeal.', { buzz: 2, stats: { smarts: 2 } }),
        o('decline', '🏛️ Decline: a university can\'t be seen in a circus', 'You followed it in the papers, and wished you had gone.', { stats: { happiness: -2 } }),
      ] },
      lawyer: { text: 'You are a junior lawyer on the case; Darrow, Malone and Hays defend, and Bryan prosecutes.', options: [
        o('defence', '🦍 Help the defence build the appeal record', 'The case was lost in Dayton by design: the point was the appeal. You learned how a test case is built.', { perf: 6 }),
        o('prosecution', '📖 Help the prosecution', 'You won in nine minutes, and lost in every newspaper outside Tennessee.', { perf: 3 }),
      ] },
    },
  },
  hauptmann: {
    years: [1935, 1935], country: 'US', name: 'the Lindbergh kidnapping trial',
    verdict: 'Bruno Richard Hauptmann was convicted of the murder of the Lindbergh baby and executed in April 1936, protesting his innocence.',
    jury: { where: inState('NJ') },
    parts: {
      juror: { text: 'January 1935, the Hunterdon County Courthouse in Flemington. Bruno Hauptmann, a German carpenter, is tried for kidnapping and murdering Charles Lindbergh\'s baby son. Crowds outside sell miniature ladders.', options: [
        o('evidence', '🪜 Follow the wood expert and the ransom money', 'The ladder rail matched the board in his attic, the expert said. Eight men and four women convicted him.', { stats: { stress: 5 } }),
        o('crowd', '📢 Try to shut out the circus outside', 'You could hear the crowd through the windows chanting for him to die. You tried not to.', { stats: { stress: 8 } }),
      ] },
      press: { text: 'The "trial of the century": seven hundred reporters in a town of three thousand.', options: [
        o('scoop', '📸 Get a picture from inside the courtroom', 'A newsreel camera did it first. Courtroom cameras were banned in America for decades after this trial.', { buzz: 3, perf: 2 }),
        o('copy', '📝 Write the testimony, day after day', 'You filed 6,000 words a day for six weeks.', { perf: 4, stats: { stress: 5 } }),
      ] },
    },
  },
  moscow: {
    years: [1936, 1938], country: 'RU', name: 'the Moscow show trials',
    verdict: 'Nearly all the defendants were shot. The confessions were extracted by the NKVD.',
    press: ['RU', 'US', 'GB', 'FR'],
    parts: {
      press: { text: 'The October Hall of the House of the Unions. Old Bolsheviks, heroes of the Revolution, confess one after another to impossible crimes: plotting with Trotsky, with the Gestapo, with Japan.', options: [
        o('line', '📰 Report the confessions as given', 'Your copy ran as written. If you are a Soviet journalist, nothing else was possible; if you are foreign, you kept your visa.', { perf: 4, stats: { stress: 6 } }),
        o('doubt', '🤔 Hint, carefully, that it does not add up', 'Your hint ran in a foreign paper; it was noticed in the Lubyanka too.', { buzz: 2, stats: { stress: 12 } }),
      ] },
    },
  },
  nuremberg: {
    years: [1945, 1946], country: 'DE', name: 'the Nuremberg trials',
    verdict: 'The International Military Tribunal sentenced twelve of the Nazi leaders to death and acquitted three. The hangings were on 16 October 1946.',
    press: ['US', 'GB', 'FR', 'RU', 'DE'], counsel: ['US', 'GB', 'FR', 'RU'], interpreters: ['US', 'GB', 'FR', 'RU', 'DE'], guards: true,
    parts: {
      interpreter: { text: 'The Palace of Justice, Nuremberg. For the first time, a trial is interpreted simultaneously: IBM headsets, four languages, a glass booth, and testimony about the camps coming through your earphones faster than you can bear it.', options: [
        o('booth', '🎧 Take your shift in the booth', 'You learned to say the words without hearing them. At night you heard them.', { stats: { smarts: 3, stress: 10 } }),
        o('documents', '📄 Ask for the document section instead', 'You translated captured orders, invoices for Zyklon B, rail timetables.', { stats: { smarts: 2, stress: 6 } }),
      ] },
      lawyer: { text: 'You are a junior lawyer on your country\'s prosecution staff at Nuremberg, sorting through tons of captured German documents.', options: [
        o('documents', '🗂️ Build the case from their own paperwork', 'The prosecution\'s case was made from the Nazis\' own records. Some of the documents you found were read in court.', { perf: 8, stats: { stress: 6 } }),
        o('witnesses', '🗣️ Prepare the witnesses', 'You sat with people who had come back from the camps and helped them tell it.', { perf: 6, stats: { stress: 10 } }),
      ] },
      press: { text: 'The trial of the century, in a city that is mostly rubble. Göring has lost weight and is enjoying himself.', options: [
        o('daily', '📝 File every day', 'You filed for eleven months, until the verdicts.', { perf: 6, buzz: 2 }),
        o('people', '🏚️ Write about the city outside the courthouse', 'Your pieces on Nurembergers in the ruins ran beside the trial news.', { perf: 3 }),
      ] },
      guard: { text: 'Your unit is detailed to guard the defendants at Nuremberg: white helmets, a man at every cell door, round the clock after Robert Ley hanged himself.', options: [
        o('cells', '🚪 Stand the cell watch', 'You watched Göring through a hatch for hours at a time. He killed himself anyway, the night before he was to hang.', { stats: { stress: 6 } }),
        o('court', '⚖️ Stand behind the dock', 'You stood behind the defendants for months. You were in the photographs that went round the world.', { buzz: 2 }),
      ] },
    },
  },
  redfort: {
    years: [1945, 1945], country: 'IN', name: 'the INA trials at the Red Fort',
    verdict: 'The three officers were sentenced to transportation for life; amid protests across India, the Commander-in-Chief remitted the sentences in January 1946.',
    press: ['IN'],
    parts: {
      lawyer: { text: 'November 1945, the Red Fort, Delhi. Three officers of the Indian National Army — a Hindu, a Muslim and a Sikh — are court-martialled for waging war against the King. Bhulabhai Desai leads the defence; Nehru has put on a barrister\'s gown again. You are a junior on the defence committee.', options: [
        o('law', '📜 Help draft the argument from international law', 'Desai argued that an army fighting for a nation\'s freedom has the rights of belligerents. The sentences were remitted.', { perf: 8, buzz: 2 }),
        o('crowds', '📣 Work the meetings outside', '"Lal Qila se aai awaz: Sahgal, Dhillon, Shah Nawaz." The whole country shouted it.', { buzz: 3 }),
      ] },
      press: { text: 'The INA trials are uniting Congress and the League as nothing else has.', options: [
        o('heroes', '🇮🇳 Write them as heroes', 'Every paper did. The Raj understood it could no longer count on the Indian Army.', { buzz: 3 }),
        o('court', '📝 Report the court-martial', 'You reported it straight; it read like an indictment of the Empire anyway.', { perf: 4 }),
      ] },
    },
  },
  tokyo: {
    years: [1946, 1948], country: 'JP', name: 'the Tokyo war crimes trial',
    verdict: 'The tribunal convicted all twenty-five remaining defendants; seven, among them Tōjō, were hanged in December 1948. The Indian judge, Radhabinod Pal, dissented on every count.',
    press: ['JP', 'US', 'GB', 'AU'], counsel: ['JP', 'US', 'GB', 'AU', 'NZ', 'CA', 'NL', 'FR', 'IN', 'PH'], interpreters: ['JP'],
    parts: {
      interpreter: { text: 'The old War Ministry building in Ichigaya. Japanese-English interpretation at the International Military Tribunal for the Far East, checked by Nisei monitors and argued over by a language board.', options: [
        o('booth', '🎧 Interpret the testimony', 'You interpreted for two years, the war you lived through retold in a language not your own.', { stats: { smarts: 3, stress: 8 } }),
        o('decline', '🙅 Ask to work on documents instead', 'You translated affidavits from Nanking and the Burma railway.', { stats: { stress: 6 } }),
      ] },
      lawyer: { text: 'You are a junior lawyer at the Tokyo tribunal: on the prosecution if you are from an Allied country, on the defence if you are Japanese.', options: [
        o('work', '⚖️ Work the case', 'Two and a half years of it. You were there for the verdicts, and for Judge Pal\'s dissent.', { perf: 6, stats: { stress: 6 } }),
        o('doubt', '🤔 Wonder aloud about victors\' justice', 'You said it over drinks. It was said, more carefully, in a 1,200-page dissent.', { stats: { smarts: 2 } }),
      ] },
    },
  },
  rosenberg: {
    years: [1951, 1951], country: 'US', name: 'the Rosenberg trial',
    verdict: 'Julius and Ethel Rosenberg were sentenced to death for conspiracy to commit espionage and executed at Sing Sing in June 1953.',
    // Approximation: the federal jury of the Southern District drew on the New York City area.
    jury: { where: inRegion('nyc') },
    parts: {
      juror: { text: 'March 1951, the federal courthouse at Foley Square. Julius and Ethel Rosenberg are on trial for passing atomic secrets to the Soviet Union. The star witness is Ethel\'s own brother.', options: [
        o('evidence', '⚖️ Weigh David Greenglass\'s testimony', 'The jury convicted both. Decades later Greenglass admitted he had lied about his sister.', { stats: { stress: 6 } }),
        o('ethel', '🤔 Ask what the evidence against Ethel actually is', 'You asked. The answer was a typewriter and her brother\'s word. You convicted with the others.', { stats: { stress: 10, happiness: -3 } }),
      ] },
      press: { text: 'The Rosenberg trial, in the year of Korea and the Bomb.', options: [
        o('reds', '🗞️ Write it as the atom spies\' day of reckoning', 'Your readers wanted nothing else.', { buzz: 2 }),
        o('mercy', '🕊️ Write for clemency for Ethel', 'Your column was quoted in Paris and denounced in Washington.', { buzz: 3, stats: { stress: 6 } }),
      ] },
      lawyer: { text: 'You are a young assistant in the U.S. Attorney\'s office for the Southern District, working on the Rosenberg case.', options: [
        o('work', '🗂️ Work the case', 'You won. The death sentences troubled even some who wanted the convictions.', { perf: 6 }),
        o('doubts', '🤔 Raise doubts about charging Ethel', 'Your doubts were noted and ignored.', { perf: -2, stats: { stress: 6 } }),
      ] },
    },
  },
  chatterley: {
    years: [1960, 1960], country: 'GB', name: 'the Lady Chatterley trial',
    verdict: 'The jury acquitted Penguin Books. Lady Chatterley\'s Lover sold three million copies.',
    jury: { where: inRegion('london') },
    witnesses: [...WRITERS, ...CLERGY],
    parts: {
      juror: { text: 'October 1960, Court No. 1 at the Old Bailey. Penguin Books is prosecuted under the new Obscene Publications Act for printing D. H. Lawrence\'s novel. Prosecuting counsel asks the jury: "Is it a book you would even wish your wife or your servants to read?"', options: [
        o('read', '📖 Read the whole book, as the judge says you must', 'You read it in the jury room in three days. The jury acquitted.', { stats: { smarts: 2, happiness: 2 } }),
        o('servants', '😏 Laugh, privately, at the question about servants', 'Most of the jury did. Neither of you had servants. You acquitted.', { stats: { happiness: 3 } }),
      ] },
      witness: { text: 'The defence is calling thirty-five witnesses to the book\'s literary merit, among them bishops, novelists and dons. Penguin\'s solicitors ask you to be one.', options: [
        o('testify', '🗣️ Testify for the book', 'You were cross-examined for forty minutes about four-letter words. The jury acquitted.', { buzz: 3 }),
        o('decline', '🙅 Decline: your employer would be appalled', 'You watched from the public gallery instead.', {}),
      ] },
      lawyer: { text: 'You are a junior barrister in the Chatterley case at the Old Bailey.', options: [
        o('defence', '📚 With the defence, marshalling the witnesses', 'Thirty-five witnesses, and not one called by the Crown in reply. A famous acquittal.', { perf: 6, buzz: 2 }),
        o('crown', '👨‍⚖️ With the Crown', 'You lost, and the sixties began.', { perf: 2 }),
      ] },
      press: { text: 'The Chatterley trial: the papers cannot print the words the court is reading aloud.', options: [
        o('wit', '✍️ Write it with wit', 'Your report of the "wives or servants" question was quoted for fifty years.', { buzz: 3 }),
        o('outrage', '😤 Write it with outrage', 'Your readers wrote in by the sackful, on both sides.', { buzz: 2 }),
      ] },
    },
  },
  eichmann: {
    years: [1961, 1961], country: 'IL', name: 'the Eichmann trial',
    verdict: 'Adolf Eichmann was convicted of crimes against the Jewish people and crimes against humanity, and hanged in June 1962.',
    press: ['IL', 'US', 'GB', 'DE', 'FR'], counsel: ['IL'], interpreters: ['IL'], survivors: true,
    parts: {
      survivor: { text: 'The prosecutor\'s office is gathering survivors to testify at Beit Ha\'am in Jerusalem, where Eichmann sits in a glass booth. For the first time, the world will hear it from the people it was done to.', options: [
        o('testify', '🕯️ Testify', 'You told it in Hebrew, to a hall that was utterly silent. Your children heard it for the first time on the radio.', { stats: { stress: 15, happiness: 4 } }),
        o('decline', '🤍 Decline: you cannot go back there', 'You listened to the broadcasts on the radio at home, like the whole country.', { stats: { stress: 6 } }),
      ] },
      lawyer: { text: 'You are a young lawyer on Gideon Hausner\'s prosecution team.', options: [
        o('witnesses', '🗣️ Find and prepare the survivor witnesses', 'You sat for weeks with people telling it for the first time. One of them collapsed on the stand.', { perf: 8, stats: { stress: 12 } }),
        o('documents', '🗂️ Work the documents', 'The paper trail of the deportations, with his signature on it.', { perf: 6, stats: { stress: 6 } }),
      ] },
      interpreter: { text: 'Beit Ha\'am, Jerusalem: the trial runs in Hebrew, German, English and French, through headsets.', options: [
        o('booth', '🎧 Take a shift in the booth', 'You interpreted the accused\'s flat German, and the witnesses\' Hebrew.', { stats: { smarts: 3, stress: 10 } }),
      ] },
      press: { text: 'The Eichmann trial has drawn the world\'s press to Jerusalem.', options: [
        o('daily', '📝 Cover the testimony', 'You filed every day for four months.', { perf: 6, buzz: 2 }),
        o('essay', '✍️ Write about the man in the glass booth', 'Your pieces asked how an ordinary bureaucrat could do this. Others asked it too, more famously.', { buzz: 3, stats: { smarts: 2 } }),
      ] },
    },
  },
  rivonia: {
    years: [1963, 1964], country: 'ZA', name: 'the Rivonia trial',
    verdict: 'Nelson Mandela and seven others were sentenced to life imprisonment in June 1964, and sent to Robben Island.',
    press: ['ZA', 'GB'],
    parts: {
      lawyer: { text: 'The Palace of Justice, Pretoria. The leaders of Umkhonto we Sizwe face the gallows for sabotage before Justice de Wet, sitting without a jury. You are a junior lawyer in the case.', options: [
        o('defence', '🛡️ Work with Bram Fischer\'s defence team', 'You heard Mandela say he was prepared to die for his ideal. The judge spared them the rope. The security police opened a file on you.', { perf: 6, stats: { stress: 10 } }),
        o('state', '🏛️ Work for the State', 'You won life sentences and wanted death. History has its own verdict on the case.', { perf: 4 }),
      ] },
      press: { text: 'The Rivonia trial: Mandela is about to speak from the dock for four hours.', options: [
        o('print', '🗞️ Print what he said', 'Banned words, carefully reported as court proceedings. Your editor was visited by the Special Branch.', { buzz: 3, stats: { stress: 8 } }),
        o('safe', '🤐 Print the verdict, not the speech', 'Your paper stayed open.', {}),
      ] },
    },
  },
  auschwitz: {
    years: [1963, 1965], country: 'DE', name: 'the Frankfurt Auschwitz trial',
    verdict: 'Seventeen former SS men from Auschwitz were convicted in August 1965; most received prison terms, six life.',
    // A Schwurgericht of three judges and six lay jurors (Geschworene).
    jury: { where: inRegion('frankfurt') },
    press: ['DE'],
    parts: {
      juror: { text: 'December 1963, Frankfurt. Prosecutor General Fritz Bauer has brought twenty-two men who served at Auschwitz before a German court. You are drawn as one of six Geschworene, sitting beside the three judges.', options: [
        o('serve', '⚖️ Serve: twenty months of testimony', 'Three hundred and fifty-nine witnesses. You learned what your country had done, one day at a time.', { stats: { stress: 14, smarts: 2 } }),
        o('excuse', '🙅 Ask to be excused', 'The court excused you. You followed it in the Frankfurter Allgemeine like everyone else, or didn\'t.', { stats: { stress: 3 } }),
      ] },
      press: { text: 'The Auschwitz trial: much of West Germany would rather not read about it.', options: [
        o('cover', '📝 Cover every day', 'Your reporting reached people who had never asked their parents a question.', { perf: 6, buzz: 2 }),
        o('soft', '🤐 Cover it briefly', 'Your editor preferred it that way.', {}),
      ] },
    },
  },
  chicago7: {
    years: [1969, 1970], country: 'US', name: 'the Chicago Seven trial',
    verdict: 'The defendants were acquitted of conspiracy; five were convicted of crossing state lines to incite a riot. The convictions were reversed on appeal in 1972.',
    jury: { where: inRegion('chicago') },
    witnesses: ['music', 'acting', 'college', 'journalism'],
    parts: {
      juror: { text: 'September 1969, the federal courthouse in Chicago. Eight men charged over the riots at the 1968 Democratic convention face Judge Julius Hoffman. Within weeks Bobby Seale is bound and gagged in the courtroom and severed from the case.', options: [
        o('law', '⚖️ Keep to the charges', 'After five days the jury split the verdict: no conspiracy; five guilty of incitement.', { stats: { stress: 8 } }),
        o('judge', '😠 Note how the judge treats the defence', 'The appeals court noted it too, and reversed.', { stats: { stress: 6, smarts: 1 } }),
      ] },
      witness: { text: 'The defence wants to put the counterculture on the stand: singers, poets, writers. They ask you to testify about what happened in Grant Park.', options: [
        o('testify', '🎤 Testify', 'The judge would not let you sing. You testified anyway.', { buzz: 4 }),
        o('decline', '🙅 Decline', 'You stayed out of it.', {}),
      ] },
      press: { text: 'The Chicago Seven: Abbie Hoffman in judicial robes, the judge citing everyone for contempt.', options: [
        o('theatre', '🎭 Write it as political theatre', 'It was; your editors loved it.', { buzz: 3 }),
        o('law', '📜 Write about what it means for the right to protest', 'Your piece was read into the appeal briefs.', { perf: 4 }),
      ] },
      steno: { text: 'You are one of the court reporters taking down the Chicago Seven trial: twenty thousand pages, and contempt citations to record word for word.', options: [
        o('record', '⌨️ Take down every word', 'Your transcript was the record the appeals court read when it reversed.', { perf: 6, stats: { stress: 8 } }),
      ] },
    },
  },
  manson: {
    years: [1970, 1971], country: 'US', name: 'the Manson trial',
    verdict: 'Charles Manson and three women followers were sentenced to death in 1971; when California abolished capital punishment in 1972, the sentences became life.',
    jury: { where: inRegion('losangeles') },
    parts: {
      juror: { text: 'June 1970, the Hall of Justice in Los Angeles. Charles Manson and three of his followers are tried for the Tate–LaBianca murders. The jury will be sequestered in a hotel for seven months.', options: [
        o('serve', '🏨 Serve, sequestered', 'Seven months in a hotel under guard, no newspapers, no television. You convicted, then voted on death.', { stats: { stress: 12, happiness: -6 } }),
        o('excuse', '🙅 Ask to be excused for hardship', 'The judge excused you. You were glad every day for seven months.', {}),
      ] },
      press: { text: 'The Manson trial: the "family" keep vigil on the sidewalk and carve X\'s into their foreheads.', options: [
        o('cover', '📝 Cover it all', 'Nine and a half months of it.', { perf: 5, buzz: 2 }),
      ] },
    },
  },
  watergate: {
    years: [1973, 1974], country: 'US', name: 'the Watergate trials',
    verdict: 'The burglars were convicted; President Nixon resigned in August 1974 and his aides went to prison.',
    press: ['US'],
    parts: {
      lawyer: { text: 'Watergate: Judge Sirica is squeezing the burglars, the Senate committee is holding hearings, and the special prosecutor\'s office is hiring young lawyers.', options: [
        o('prosecutor', '⚖️ Join the Watergate Special Prosecution Force', 'You worked the tapes case. In October you came to work to find FBI agents sealing the office.', { perf: 8, buzz: 2 }),
        o('senate', '🏛️ Join the Senate committee staff', 'You were in the room when a White House aide revealed the taping system.', { perf: 6, buzz: 2 }),
      ] },
      press: { text: 'Watergate: two young reporters at the Post have the story of the decade, and everyone else is chasing.', options: [
        o('chase', '🕵️ Chase your own sources', 'You broke a smaller story of your own. It held up.', { perf: 6, buzz: 3 }),
        o('hearings', '📺 Cover the hearings', 'The whole country was watching them on television.', { perf: 3 }),
      ] },
    },
  },
  barbie: {
    years: [1987, 1987], country: 'FR', name: 'the trial of Klaus Barbie',
    verdict: 'Klaus Barbie, the "Butcher of Lyon", was sentenced to life imprisonment for crimes against humanity.',
    jury: { where: inRegion('lyon') },
    press: ['FR', 'DE'],
    parts: {
      juror: { text: 'May 1987, the cour d\'assises of the Rhône in Lyon. The former Gestapo chief of Lyon is tried for crimes against humanity: the deportation of the children of Izieu among them. You are drawn as a juré.', options: [
        o('serve', '⚖️ Serve', 'Barbie refused to attend his own trial after the first days. The witnesses came anyway. You voted with the court: life.', { stats: { stress: 10, smarts: 2 } }),
      ] },
      press: { text: 'The Barbie trial, in the city he terrorised.', options: [
        o('cover', '📝 Cover the witnesses', 'You wrote about the mothers of Izieu.', { perf: 5, buzz: 2 }),
      ] },
    },
  },
  chamberlain: {
    years: [1982, 1982], country: 'AU', name: 'the Chamberlain trial',
    verdict: 'Lindy Chamberlain was convicted of murdering her baby daughter Azaria. In 1986 a matinée jacket was found near a dingo lair; the convictions were quashed in 1988.',
    jury: { where: inRegion('darwin') },
    parts: {
      juror: { text: 'September 1982, the Supreme Court in Darwin. A pastor\'s wife says a dingo took her baby from a tent at Uluru. The forensic evidence of "foetal blood" in the family car is against her, and so is the whole country.', options: [
        o('science', '🔬 Trust the forensic evidence', 'The jury convicted. The "blood" turned out years later to be sound-deadening spray.', { stats: { stress: 8 } }),
        o('doubt', '🐕 Hold on to your doubts about the dingo', 'You held on for hours, then gave in. When she was cleared in 1988, you wept.', { stats: { stress: 12, happiness: -5 } }),
      ] },
      press: { text: 'The dingo trial: the press has already convicted Lindy Chamberlain for not crying enough.', options: [
        o('pack', '📰 Run with the pack', 'Your paper sold well. You were not proud of it in 1988.', { buzz: 2 }),
        o('doubt', '🔎 Look into the dingo evidence', 'Rangers told you dingoes had been taking food from campers for months.', { perf: 4 }),
      ] },
    },
  },
  oj: {
    years: [1995, 1995], country: 'US', name: 'the O. J. Simpson trial',
    verdict: 'The jury acquitted O. J. Simpson after less than four hours of deliberation, live on television.',
    jury: { where: inRegion('losangeles') },
    parts: {
      juror: { text: 'January 1995, the Criminal Courts Building in downtown Los Angeles. The football star O. J. Simpson is on trial for the murders of his ex-wife and her friend. The jury will be sequestered for 265 days.', options: [
        o('serve', '🏨 Serve, sequestered', 'Nine months in a hotel. A glove that didn\'t fit, a detective caught on tape, DNA experts for weeks. Under four hours of deliberation.', { stats: { stress: 14, happiness: -6 }, buzz: 3 }),
        o('excuse', '🙅 Plead hardship', 'You were excused, and watched the verdict on television like ninety-five million others.', {}),
      ] },
      steno: { text: 'You are a court reporter on the Simpson trial: every word goes out live on Court TV, and every word is also yours to take down.', options: [
        o('record', '⌨️ Take it down', 'Tens of thousands of pages of transcript, and DNA evidence spelled out letter by letter.', { perf: 6, stats: { stress: 8 } }),
      ] },
      lawyer: { text: 'You are a junior lawyer in the Simpson case: in the District Attorney\'s office, or on the "Dream Team".', options: [
        o('prosecution', '⚖️ Work for the prosecution', 'You lost a case you were sure of.', { perf: 4, stats: { stress: 10 } }),
        o('defence', '🛡️ Work for the defence', 'You won, and found people stopped talking when you came into a room.', { perf: 6, buzz: 2 }),
      ] },
      press: { text: 'The trial of the decade, live on television, every day.', options: [
        o('cover', '📺 Cover it all', 'You learned the names of DNA labs and the LAPD\'s detectives.', { perf: 5, buzz: 2 }),
      ] },
    },
  },
  papon: {
    years: [1997, 1998], country: 'FR', name: 'the trial of Maurice Papon',
    verdict: 'Maurice Papon, a Vichy official who went on to be a minister, was sentenced to ten years for complicity in crimes against humanity.',
    jury: { where: inRegion('bordeaux') },
    parts: {
      juror: { text: 'October 1997, the cour d\'assises of the Gironde in Bordeaux. A former Budget minister is tried for signing the orders that deported Jews from Bordeaux during the Occupation. The trial will last six months.', options: [
        o('serve', '⚖️ Serve', 'Six months, and a verdict on what a functionary owes his conscience.', { stats: { stress: 10, smarts: 2 } }),
      ] },
    },
  },
  lockerbie: {
    years: [2000, 2001], country: 'GB', name: 'the Lockerbie trial',
    verdict: 'At Camp Zeist, the Scottish judges convicted one Libyan intelligence officer of the bombing of Pan Am 103 and acquitted the other.',
    press: ['GB', 'US', 'NL'], counsel: ['GB'],
    parts: {
      lawyer: { text: 'A Scottish court sitting in the Netherlands, at a former air base called Camp Zeist, with three judges and no jury. You are a junior on the Crown team or the defence.', options: [
        o('work', '⚖️ Work the case', 'You spent a year on circuit boards, a timer fragment and a Maltese shopkeeper\'s memory.', { perf: 6 }),
      ] },
      press: { text: 'The Lockerbie trial, twelve years after Pan Am 103 fell on a Scottish town.', options: [
        o('cover', '📝 Cover it', 'You sat with the families from Lockerbie and from America.', { perf: 4 }),
      ] },
    },
  },
};
// Only Scottish lawyers practise before the High Court of Justiciary.
TRIALS.lockerbie.counselWhere = (state) => stateIdOf(state) === 'GB-SCT';

/** The parts this life could take in a trial (in order of preference). */
export function partsFor(state, id) {
  const t = TRIALS[id];
  const y = yearNow(state);
  if (!t || y < t.years[0] || y > t.years[1]) return [];
  if (state.character.age < 18 || !state.character.alive) return [];
  return ORDER.filter((role) => t.parts[role] && CAN[role](state, t) && (role !== 'lawyer' || !t.counselWhere || t.counselWhere(state)));
}
/** The trial running this year that this life could be drawn into, with the part. */
export function trialsNow(state) {
  const seen = state.famousTrials?.seen ?? [];
  return Object.keys(TRIALS).filter((id) => !seen.includes(id)).map((id) => ({ id, parts: partsFor(state, id) })).filter((x) => x.parts.length);
}

const frng = (state) => {
  state.famousTrials ??= { seen: [], parts: [] };
  const f = state.famousTrials;
  f.seed = ((f.seed ?? (((state.world?.seed ?? 11) * 2246822519) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(f.seed);
};

const ROLE_TITLE = { juror: 'On the Jury', press: 'On the Press Bench', steno: 'The Court Reporter', lawyer: 'On the Team', interpreter: 'In the Interpreters\' Booth', witness: 'Called as a Witness', guard: 'Guard Duty', survivor: 'Called to Testify' };
const ROLE_ICON = { juror: '🧑‍⚖️', press: '📰', steno: '⌨️', lawyer: '⚖️', interpreter: '🎧', witness: '🗣️', guard: '🪖', survivor: '🕯️' };

/** Offer the part. Returns the prompt (or null). */
export function offerPart(ctx, id, role) {
  const t = TRIALS[id];
  const part = t?.parts[role];
  if (!part) return null;
  const f = ctx.state.famousTrials ??= { seen: [], parts: [] };
  if (!f.seen.includes(id)) f.seen.push(id);
  return ctx.prompt({
    type: 'famousTrials.part', icon: ROLE_ICON[role], title: ROLE_TITLE[role],
    text: part.text,
    data: { id, role },
    options: part.options.map(({ id: oid, label }) => ({ id: oid, label })),
  });
}

export const FamousTrialsModule = {
  id: 'famousTrials',
  order: 61.6,
  init(state) { state.famousTrials ??= { seen: [], parts: [] }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 18) return;
    if (state.prompts.some((p) => p.type === 'famousTrials.part')) return;
    const rng = frng(state);
    for (const { id, parts } of trialsNow(state)) {
      const role = parts.find((r) => rng.chance(ODDS[r] ?? 0.1));
      if (role) return void offerPart(ctx, id, role);
    }
  },
  resolvers: {
    part(ctx, data, optionId) {
      const { state } = ctx;
      const t = TRIALS[data.id];
      const opt = t?.parts[data.role]?.options.find((x) => x.id === optionId);
      if (!opt) return;
      for (const [k, v] of Object.entries(opt.stats ?? {})) ctx.stat(k, v);
      if (opt.buzz) addBuzz(state, opt.buzz);
      const job = state.career?.job;
      if (opt.perf && job) job.performance = Math.max(0, Math.min(100, (job.performance ?? 60) + opt.perf));
      if (data.role === 'juror' && state.civil) state.civil.juries = (state.civil.juries ?? 0) + 1;
      state.famousTrials.parts.push({ id: data.id, role: data.role, year: yearNow(state) });
      ctx.log(`${opt.text} ${t.verdict}`, ROLE_ICON[data.role], 'milestone');
    },
  },
};

/** For the record: the famous trials you had a part in. */
export const trialPartsOf = (state) => (state.famousTrials?.parts ?? []).map((p) => ({ ...p, name: TRIALS[p.id]?.name ?? p.id }));
