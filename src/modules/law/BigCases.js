/**
 * The big cases: a lawyer of the day is asked onto one of the landmark matters of the country,
 * as a junior on the team (never the famous counsel who argued it). LegalPractice.js deals the
 * ordinary matters of a practice; FamousTrials.js covers the great criminal trials. These are the
 * class actions, the civil-rights cases and the pro bono causes:
 *
 *   US   Brown v. Board (NAACP Legal Defense Fund, 1950–54), Freedom Summer's volunteer lawyers
 *        in Mississippi (1964), Loving v. Virginia (ACLU, 1964–67), asbestos after Borel (1973–),
 *        Agent Orange (settled May 1984), the states against Big Tobacco (1994–98: the Master
 *        Settlement Agreement), Guantánamo habeas pro bono (2004–08: Boumediene).
 *   GB   thalidomide and Distillers (1968–73), the Hillsborough inquests (2014–16).
 *   DE   the Contergan trial at Alsdorf (1968–70).
 *   JP   the Minamata disease suit against Chisso (1969–73).
 *   IN   Kesavananda Bharati (1972–73: the basic structure).
 *   ZA   the Treason Trial (1956–61).
 *   AU   Mabo (1982–92).
 *   CA   the residential schools class actions and settlement (2003–06).
 *
 * Joining runs the case over its years; the outcome is history's. Plaintiffs' firms take a share
 * of the fee, defence firms bill the hours; civil-rights and pro bono work pays in reputation.
 *
 * And from the other side of the table: someone dying of mesothelioma can bring an asbestos claim
 * (America after Borel, 1973; from the Manville Trust, 1988; Britain's courts).
 *
 * state.bigCases = { seed, seen: [id], active: { id, side, since, ends }, done: [{ id, side, year }], meso }
 * Its own random stream.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { isLawyer, areaOf } from './LegalPractice.js';

const cc = (state) => state.character?.countryId ?? 'US';
const BIG = ['large', 'enterprise', 'mega'];
const bc = (state) => (state.bigCases ??= { seen: [], done: [] });
const brng = (state) => {
  const b = bc(state);
  b.seed = ((b.seed ?? (((state.world?.seed ?? 5) * 2246822519) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(b.seed);
};
const area = (state) => areaOf(state);
const bigFirm = (state) => BIG.includes(state.career?.job?.employer?.size);
const civilSide = (state) => ['litigation', 'injury', 'employment'].includes(area(state));

/**
 * join: [from, to] the years you can be brought on; ends: the year of the outcome (or `lasts`:
 * years after joining). who(state): what practice gets the call. sides: who you'd act for.
 * rep / fee per side: reputation, and a bonus in today's dollars.
 */
export const CASES = {
  brown: {
    name: 'Brown v. Board of Education', icon: '🏫', cc: ['US'], join: [1950, 1953], ends: 1954, who: () => true,
    text: 'The NAACP Legal Defense Fund is bringing five school segregation cases (Kansas, South Carolina, Virginia, Delaware and the District) up to the Supreme Court together. Thurgood Marshall\'s team needs juniors to dig out the history of the Fourteenth Amendment, for no money and many nights.',
    sides: { ldf: '✊ Join the Legal Defense Fund\'s team' },
    progress: ['You spent the year in law libraries on what the framers of the Fourteenth Amendment meant.', 'You helped prepare the social scientists\' brief, the dolls study among it.', 'The Court asked for re-argument. Another year of history.'],
    outcome: { ldf: 'On 17 May 1954 the Court ruled, unanimously, that separate educational facilities are inherently unequal. You were in the room.' },
    rep: { ldf: 10 },
  },
  freedomSummer: {
    name: 'Freedom Summer', icon: '🚌', cc: ['US'], join: [1964, 1964], lasts: 0, who: () => true,
    text: 'The Lawyers Constitutional Defense Committee and the new Lawyers\' Committee for Civil Rights Under Law are sending volunteer lawyers to Mississippi for the summer, to get registration workers out of county jails. Nobody pretends it is safe: the Klan is watching the roads.',
    sides: { volunteer: '🚌 Go to Mississippi for the summer' },
    progress: [],
    outcome: { volunteer: 'You spent the summer in Mississippi courthouses where white clerks wouldn\'t file your papers, bailing out students. In August the bodies of Chaney, Goodman and Schwerner were found in an earthen dam.' },
    rep: { volunteer: 6 }, stress: 14,
  },
  loving: {
    name: 'Loving v. Virginia', icon: '💍', cc: ['US'], join: [1964, 1966], ends: 1967, who: () => true,
    text: 'The ACLU has taken the case of Richard and Mildred Loving, banished from Virginia for marrying across the colour line. Two young volunteer lawyers are carrying it; they could use another pair of hands.',
    sides: { aclu: '💍 Work on the Lovings\' case' },
    progress: ['Virginia\'s highest court upheld the law. The trial judge\'s words were quoted back at you: "Almighty God created the races white, black, yellow, malay and red."', 'You drafted sections of the brief to the Supreme Court.'],
    outcome: { aclu: 'On 12 June 1967 the Supreme Court struck down the laws against interracial marriage in Virginia and fifteen other states.' },
    rep: { aclu: 7 },
  },
  asbestos: {
    name: 'The Asbestos Cases', icon: '🫁', cc: ['US'], join: [1974, 1995], lasts: 4, who: (s) => civilSide(s),
    text: 'Since Borel v. Fibreboard (1973) the manufacturers can be held liable for what their insulation did to the men who installed it. Shipyard workers and pipefitters are dying of mesothelioma by the thousand, and the firms are filling with their cases.',
    sides: { plaintiff: '🫁 Represent the workers, on contingency', defense: '🏭 Defend the manufacturers' },
    progress: ['Depositions in a dying man\'s living room.', 'The documents showed the companies knew in the 1930s.', 'Another trial, another shipyard, another widow on the stand.'],
    outcome: { plaintiff: 'You won verdicts and settlements for dozens of families. Johns-Manville had gone into Chapter 11 in 1982 to escape them; its trust paid claims from 1988, at cents on the dollar.', defense: 'You held the line in some trials and settled the rest. One by one your clients went bankrupt under the claims.' },
    rep: { plaintiff: 6, defense: 4 }, fee: { plaintiff: 180000, defense: 60000 },
  },
  agentOrange: {
    name: 'The Agent Orange Class Action', icon: '🌫️', cc: ['US'], join: [1979, 1983], ends: 1984, who: (s) => civilSide(s),
    text: 'Vietnam veterans say the herbicide sprayed over the jungle gave them cancers and their children birth defects. Their class action against Dow, Monsanto and the other makers is in federal court in Brooklyn.',
    sides: { plaintiff: '🎖️ Join the veterans\' lawyers', defense: '🏭 Join a chemical company\'s defence' },
    progress: ['Years of discovery over dioxin and the science of causation.', 'Thousands of veterans\' files, each one a life.'],
    outcome: { plaintiff: 'On 7 May 1984, hours before the jury was to be picked, the makers settled for 180 million dollars. Spread over the veterans, it came to a few thousand each. Many felt betrayed.', defense: 'On 7 May 1984, hours before jury selection, your clients settled for 180 million dollars without admitting anything.' },
    rep: { plaintiff: 5, defense: 3 }, fee: { plaintiff: 40000, defense: 50000 },
  },
  tobacco: {
    name: 'The States v. Big Tobacco', icon: '🚬', cc: ['US'], join: [1994, 1997], ends: 1998, who: (s) => civilSide(s),
    text: 'Mississippi\'s attorney general has sued the tobacco companies to get back what the state spent treating smokers, and other states are following, hiring outside firms on contingency. The other side is the best-funded defence in America.',
    sides: { plaintiff: '🏛️ Work for the states\' outside counsel', defense: '🚬 Join a tobacco company\'s defence team' },
    progress: ['The leaked Brown & Williamson papers showed what the companies knew about nicotine.', 'Seven tobacco chiefs swore to Congress that nicotine wasn\'t addictive.', 'Minnesota\'s trial put the internal documents in front of a jury.'],
    outcome: { plaintiff: 'On 23 November 1998 forty-six states signed the Master Settlement Agreement: 206 billion dollars over twenty-five years, and an end to cartoon characters in cigarette advertising. The fees made some of your partners very rich.', defense: 'Your clients signed the Master Settlement Agreement in November 1998: 206 billion dollars over 25 years, but no more suits from the states. The billings had been enormous.' },
    rep: { plaintiff: 8, defense: 4 }, fee: { plaintiff: 250000, defense: 90000 },
  },
  guantanamo: {
    name: 'The Guantánamo Habeas Cases', icon: '🔒', cc: ['US'], join: [2004, 2007], ends: 2008, who: (s) => bigFirm(s) && s.career.job.professionId === 'law',
    text: 'After Rasul v. Bush the detainees at Guantánamo Bay can challenge their detention in federal court, and big firms are taking them on pro bono. Your firm has a client: a man held for three years without charge. Some clients of the firm won\'t like it.',
    sides: { proBono: '🔒 Take the case pro bono' },
    progress: ['You flew to Guantánamo and met your client through a shackle bolt in the floor.', 'Congress stripped the courts of habeas jurisdiction. The fight started over.'],
    outcome: { proBono: 'On 12 June 2008, in Boumediene v. Bush, the Supreme Court held the detainees had the constitutional right to habeas corpus. Your client\'s hearing came; it was years more before he left.' },
    rep: { proBono: 6 }, stress: 8,
  },
  thalidomideGB: {
    name: 'The Thalidomide Children', icon: '💊', cc: ['GB'], join: [1968, 1972], ends: 1973, who: (s) => civilSide(s) || s.law?.chambers,
    text: 'Hundreds of families are claiming against Distillers, which sold thalidomide in Britain, and the cases have dragged on for years while the company offers a pittance. Newspapers risk contempt of court if they write about it while the cases are pending.',
    sides: { families: '👶 Act for the families', defense: '🥃 Act for Distillers' },
    progress: ['Another year of settlement talks. Distillers offered a sum the families\' parents called an insult.', 'In September 1972 the Sunday Times began its campaign; the Attorney General went to court to stop it.'],
    outcome: { families: 'Under the pressure of the press, the shareholders and the boycott, Distillers settled in 1973: a trust of about twenty million pounds for the children.', defense: 'Distillers gave way in 1973 and put about twenty million pounds into a trust for the children.' },
    rep: { families: 7, defense: 2 }, fee: { families: 20000, defense: 30000 },
  },
  hillsborough: {
    name: 'The Hillsborough Inquests', icon: '⚽', cc: ['GB'], join: [2013, 2014], ends: 2016, who: () => true, where: (s) => stateIdOf(s) !== 'GB-SCT',
    text: 'The 1991 verdicts of accidental death have been quashed, and new inquests into the 96 deaths at Hillsborough will sit at Warrington. The families\' legal teams need juniors for what will be the longest case ever heard by a jury in Britain.',
    sides: { families: '⚽ Join a families\' team' },
    progress: ['Two years of evidence: the police, the stadium, the ambulances, the altered statements.', 'Every family gave a statement about the one they lost.'],
    outcome: { families: 'On 26 April 2016 the jury found that the 96 were unlawfully killed, and that the fans were not to blame. The families sang outside.' },
    rep: { families: 7 }, stress: 8,
  },
  contergan: {
    name: 'The Contergan Trial', icon: '💊', cc: ['DE'], join: [1967, 1968], ends: 1970, who: () => true,
    text: 'The state prosecutor in Aachen has charged executives of Grünenthal over Contergan, the sleeping pill that maimed thousands of babies. The trial will sit in a casino hall in Alsdorf; the families are joint plaintiffs and need counsel.',
    sides: { families: '👶 Act for the families as joint plaintiffs', defense: '🏭 Join the defence' },
    progress: ['Day after day of expert evidence on whether a drug company should have known.', 'Grünenthal\'s defence fought every point of the science.'],
    outcome: { families: 'In December 1970 the court halted the trial when Grünenthal agreed to pay 100 million marks. The federal government added as much, and the Contergan foundation was set up in 1972. Nobody was convicted.', defense: 'In December 1970 the trial was halted when Grünenthal paid 100 million marks; your clients were never convicted.' },
    rep: { families: 6, defense: 2 },
  },
  minamata: {
    name: 'The Minamata Suit', icon: '🐟', cc: ['JP'], join: [1969, 1971], ends: 1973, who: () => true,
    text: 'Twenty-nine families of Minamata disease patients are suing Chisso, whose factory poured mercury into the bay for decades. The company says it couldn\'t have known. The patients\' lawyers are working for almost nothing.',
    sides: { patients: '🐟 Join the patients\' legal team' },
    progress: ['You took depositions from fishing families who can no longer hold a cup.', 'A Chisso doctor\'s cat experiments of 1959 came to light: the company had known.'],
    outcome: { patients: 'On 20 March 1973 the Kumamoto District Court found Chisso negligent and ordered the largest damages in Japanese history.' },
    rep: { patients: 8 },
  },
  kesavananda: {
    name: 'Kesavananda Bharati', icon: '📜', cc: ['IN'], join: [1972, 1972], ends: 1973, who: () => true,
    text: 'A Kerala seer\'s challenge to land reform has become a fight over whether Parliament can amend any part of the Constitution. Thirteen judges, the largest bench ever, will hear it. Both sides need juniors to carry the volumes.',
    sides: { petitioner: '📜 Junior for the petitioner', state: '🏛️ Junior for the governments' },
    progress: ['Sixty-eight days of argument before thirteen judges.'],
    outcome: { petitioner: 'On 24 April 1973, by seven to six, the Court held Parliament can amend the Constitution but not its basic structure. The next day the government superseded three judges to make a new Chief Justice.', state: 'On 24 April 1973 your side lost by seven to six: Parliament can amend the Constitution, but not its basic structure.' },
    rep: { petitioner: 8, state: 5 },
  },
  treasonTrial: {
    name: 'The Treason Trial', icon: '✊', cc: ['ZA'], join: [1956, 1958], ends: 1961, who: () => true,
    text: 'One hundred and fifty-six leaders of the Congress Alliance have been charged with high treason over the Freedom Charter. The defence team of advocates and attorneys is working for a fund raised abroad.',
    sides: { defence: '✊ Join the defence' },
    progress: ['The prosecution read speeches into the record for months.', 'The charges were withdrawn against most; thirty went on to trial in Pretoria.', 'A State of Emergency after Sharpeville; the accused were detained mid-trial.'],
    outcome: { defence: 'On 29 March 1961, after more than four years, the court found every one of the accused not guilty.' },
    rep: { defence: 8 }, stress: 6,
  },
  mabo: {
    name: 'Mabo v Queensland', icon: '🏝️', cc: ['AU'], join: [1982, 1990], ends: 1992, who: () => true,
    text: 'Eddie Mabo and other Meriam people of Mer in the Torres Strait are claiming that their land was never the Crown\'s. The case has been running in the High Court since 1982; the plaintiffs\' team needs a junior.',
    sides: { plaintiffs: '🏝️ Join the plaintiffs\' team', state: '🏛️ Act for Queensland' },
    progress: ['Hearings on Mer and in Brisbane on the Meriam people\'s gardens and boundaries.', 'Queensland passed a law to wipe out the claim; the High Court struck it down in 1988.'],
    outcome: { plaintiffs: 'On 3 June 1992 the High Court rejected terra nullius and recognised native title. Eddie Mabo had died that January.', state: 'On 3 June 1992 Queensland lost: the High Court rejected terra nullius and recognised native title.' },
    rep: { plaintiffs: 8, state: 3 },
  },
  residentialSchools: {
    name: 'The Residential Schools Settlement', icon: '🪶', cc: ['CA'], join: [2003, 2005], ends: 2006, who: (s) => civilSide(s) || ['prosecution'].includes(s.career?.job?.professionId),
    text: 'Thousands of former students of the Indian residential schools are suing the federal government and the churches that ran them. A national class action is coming together.',
    sides: { survivors: '🪶 Act for the survivors', crown: '🏛️ Act for the Crown' },
    progress: ['Survivors\' statements, one after another, about what happened in the schools.', 'The talks with the government and the churches went on for months.'],
    outcome: { survivors: 'In May 2006 the parties signed the Indian Residential Schools Settlement Agreement: payments for every former student, a process for abuse claims, and a truth and reconciliation commission.', crown: 'In May 2006 the government signed the Indian Residential Schools Settlement Agreement, the largest class settlement in Canadian history.' },
    rep: { survivors: 7, crown: 3 }, fee: { survivors: 40000 },
  },
};

/** The cases this lawyer could be asked onto this year. */
export function casesOpen(state) {
  const b = bc(state);
  const y = yearNow(state);
  if (!isLawyer(state.career?.job) || b.active) return [];
  return Object.entries(CASES).filter(([id, c]) => !b.seen.includes(id) && c.cc.includes(cc(state)) && y >= c.join[0] && y <= c.join[1] && c.who(state) && (!c.where || c.where(state))).map(([id]) => id);
}

function finish(ctx, b) {
  const { state } = ctx;
  const a = b.active;
  const c = CASES[a.id];
  b.active = null;
  b.done.push({ id: a.id, side: a.side, year: yearNow(state) });
  const law = (state.law ??= { reputation: 30, wins: 0, losses: 0, settled: 0, book: 0, hours: 2000, burnout: 0, seen: [] });
  law.reputation = Math.min(100, (law.reputation ?? 30) + (c.rep?.[a.side] ?? 3));
  if (c.fee?.[a.side]) ctx.earn(ctx.today(c.fee[a.side]), `${c.name}: bonus`, { wage: true });
  ctx.log(c.outcome[a.side], c.icon, 'milestone');
}

export const BigCasesModule = {
  id: 'bigCases',
  order: 61.8,
  init(state) { bc(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 18) return;
    const b = bc(state);
    const y = yearNow(state);
    const rng = brng(state);
    // A case you're on.
    if (b.active) {
      const c = CASES[b.active.id];
      if (!isLawyer(state.career?.job)) {
        ctx.log(`You left the ${c.name} team when you left the law.`, c.icon);
        b.active = null;
      } else if (y >= b.active.ends) finish(ctx, b);
      else {
        ctx.stat('stress', 4);
        if (c.progress.length) ctx.log(rng.pick(c.progress), c.icon);
      }
    }
    if (state.prompts.some((p) => String(p.type).startsWith('bigCases.'))) return;
    // Mesothelioma: an asbestos claim.
    const meso = state.conditions?.seen?.mesothelioma;
    if (meso != null && !b.meso && ((cc(state) === 'US' && y >= 1973) || (cc(state) === 'GB' && y >= 1970))) {
      b.meso = state.character.age;
      const trust = cc(state) === 'US' && y >= 1988;
      return void ctx.prompt({
        type: 'bigCases.meso', icon: '🫁', title: 'A Claim for the Dust',
        text: trust ? 'A lawyer who advertises on television says the companies that made the asbestos you breathed went bankrupt, but left trusts to pay men like you. And the ones still trading can be sued.' : `A lawyer says the companies that made the asbestos you breathed knew what it did. ${cc(state) === 'GB' ? 'You can sue your old employer for negligence.' : 'Since the Borel case, they can be made to pay.'}`,
        data: { trust },
        options: [{ id: 'claim', label: '⚖️ Bring the claim', hint: 'The lawyer takes a share' }, { id: 'no', label: '🙅 Leave it' }],
      });
    }
    // An invitation onto a case.
    const open = casesOpen(state);
    if (!open.length || state.character.age < 23 || !rng.chance(0.4)) return;
    const id = rng.pick(open);
    const c = CASES[id];
    b.seen.push(id);
    ctx.prompt({
      type: 'bigCases.join', icon: c.icon, title: c.name, text: c.text,
      data: { id },
      options: [...Object.entries(c.sides).map(([side, label]) => ({ id: side, label })), { id: 'no', label: '🙅 Not for me' }],
    });
  },
  resolvers: {
    join(ctx, data, optionId) {
      const { state } = ctx;
      const b = bc(state);
      const c = CASES[data.id];
      if (!c || optionId === 'no' || !c.sides[optionId]) return ctx.log(`You passed on ${c?.name ?? 'the case'}.`, '🙅');
      const y = yearNow(state);
      b.active = { id: data.id, side: optionId, since: y, ends: c.ends ?? y + (c.lasts ?? 2) };
      ctx.stat('stress', c.stress ?? 5);
      const job = state.career?.job;
      if (job) job.performance = Math.min(100, (job.performance ?? 60) + 3);
      ctx.log(`You joined the team on ${c.name}.`, c.icon, 'milestone');
      if (b.active.ends <= y) finish(ctx, b);
    },
    meso(ctx, data, optionId) {
      if (optionId !== 'claim') return ctx.log('You let it be. There were other things to do with the time left.', '🫁');
      const rng = brng(ctx.state);
      const gross = ctx.today(data.trust ? rng.int(60000, 400000) : rng.int(150000, 900000));
      ctx.earn(Math.round(gross * 0.67), 'Asbestos claim (after the lawyer\'s share)');
      ctx.log(data.trust ? 'The trusts paid your claim, at a fraction of its value; the lawyer took a third.' : 'They settled before trial. The lawyer took a third.', '⚖️', 'finance');
    },
  },
};

/** For the record: the big cases you worked on. */
export const bigCasesOf = (state) => (state.bigCases?.done ?? []).map((d) => ({ ...d, name: CASES[d.id]?.name ?? d.id }));
