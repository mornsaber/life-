/**
 * The great revolutions, lived from inside: not one choice but a run of them, in the months and
 * years the revolution took, and then the reckoning that came for each side (the revolutions ate
 * their own allies as often as their enemies).
 *
 *   1848   France (the February days, the June Days), the German states (the March days, the
 *          Frankfurt Parliament, the last stand in Baden; the Forty-Eighters' flight to America),
 *          the Austrian Empire (Vienna, March and October), Hungary (15 March, the war of
 *          independence, Világos), Italy (the Five Days of Milan, the Roman Republic).
 *   1917   Russia: February, October, and what became of Mensheviks, SRs and Bolsheviks.
 *   1949   China: the last years of the civil war, the flight to Taiwan, land reform.
 *   1959   Cuba: the 26th of July Movement in the Sierra and the cities, the fall of Batista,
 *          the departures to Miami.
 *   1979   Iran: Black Friday, the strikes, the Shah's flight, and the purge of the revolution's
 *          other factions (the Mojahedin from 1981, the Tudeh in 1983).
 *   1989   in civic/ProtestMovements.js (East Germany, Czechoslovakia, Romania, Solidarity).
 *   and in RevolutionArcsMore.js: the Commune (1871), Russia 1905, Mexico (1910–15), the Xinhai
 *          revolution (1911–12), Germany and Hungary 1918–19, Bolivia 1952, Hungary 1956, the
 *          Prague Spring, August 1991, the Arab Spring (Tunisia, Egypt, Libya, Syria), the Maidan;
 *          and Russia's civil war and requisitioning after 1917.
 *
 * In each beat the choice is yours: join a side, help a neighbour (the neighbourhood remembers,
 * and may speak for you when the reckoning comes), stay home, inform (paid now, perhaps exposed
 * later), or flee (world/Exile.js). Options may carry an arrest, a cost, a dismissal or fame.
 *
 * Each waits for this world's timeline (state.era.events: the year can move) except Cuba, held to
 * its own dates. While one is under way, the generic unrest of world/Revolution.js stands aside.
 * Its own random stream. state.revolutionArcs = { [arc]: { side, done: { [phase]: year }, reckoned } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { flee } from './Exile.js';
import { netWorth } from '../../core/State.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { rep } from '../life/Reputation.js';
import { priceLevel } from './Countries.js';
import { MORE_ARCS, RU_CIVIL_WAR, EXTRA_1848 } from './RevolutionArcsMore.js';

const cc = (s) => s.character.countryId ?? 'US';
const rngOf = (s, salt = 0) => new Random((((s.world?.seed ?? 11) * 3571) ^ (s.character.age * 271 + 0x1f48 + salt)) >>> 0);
/** [id, label, hint, side, danger (chance of being hurt or worse), log, flee?] */
const O = (id, label, hint, side, danger, log, fleeTo) => ({ id, label, hint, side, danger, log, fleeTo });
const HOME = (log) => O('home', '🏠 Keep the family safe indoors', 'Wait to see who wins', 'none', 0.02, log);

/**
 * arc: { where, event (timeline id) | year, minAge, phases: [{ at (years from the event), title, text,
 *   options }], reckon: { [side]: { at, title, text, log?, options? , persecuted? } } }
 */
export const ARCS = {
  fr1848: {
    where: ['FR'], event: 'revolutions1848', minAge: 15,
    phases: [
      { at: 0, title: 'February', text: 'The government banned a reform banquet, and Paris has built fifteen hundred barricades overnight. Louis-Philippe has abdicated; a Republic is proclaimed from the Hôtel de Ville, with votes for every man.', options: [O('barricade', '🧱 Man a barricade', 'The Municipal Guard\'s muskets', 'republic', 0.12, 'You tore up paving stones and held a barricade in the faubourg. Three days, and the King was gone.'), O('guard', '🎖️ Turn out with the National Guard', 'And refuse to fire on the people', 'republic', 0.04, 'Your National Guard company shouted "Vive la Réforme!" and would not defend the King.'), HOME('You barred the shutters and listened to the tocsin.')] },
      { at: 0, title: 'The June Days', text: 'The new Assembly has closed the National Workshops that fed a hundred thousand unemployed. The east of Paris is up in arms again — and this time General Cavaignac has orders to crush it.', options: [O('workers', '🔴 Fight with the workers', 'Cannon, then deportation to Algeria', 'workers', 0.3, 'You fought for four days in the Faubourg Saint-Antoine. Thousands died; thousands more were rounded up.'), O('order', '🎖️ March with the Guard for order', 'Against your neighbours', 'order', 0.1, 'You marched with the National Guard against the barricades of the east. You did not talk about it afterwards.'), HOME('You kept indoors while the cannon fired.')] },
    ],
    reckon: { workers: { at: 0, persecuted: true, log: 'After June, the courts sentenced thousands of insurgents to transportation. You were watched; friends were sent to Algeria.' } },
  },
  de1848: {
    where: ['DE'], event: 'revolutions1848', minAge: 15,
    phases: [
      { at: 0, title: 'The March Days', text: 'From Baden to Berlin, crowds are demanding freedom of the press, a constitution and one Germany. In Berlin the King\'s troops fired on the barricades; now he has pulled them out and promised reform. A national parliament will sit in Frankfurt.', options: [O('barricade', '🧱 Fight on the barricades', 'Grapeshot', 'democrat', 0.12, 'You fought on the barricades. The King bared his head to the dead you carried into the palace courtyard.'), O('vote', '🗳️ Vote for the Frankfurt Parliament', 'The professors\' parliament', 'liberal', 0, 'You voted for a deputy to the Frankfurt Parliament at St Paul\'s Church. One Germany, under a constitution!'), HOME('You stayed out of it.')] },
      { at: 1, title: 'The Last Stand', text: 'The King of Prussia has refused the crown Frankfurt offered him "from the gutter". The democrats are making a last stand in Baden and Saxony, and the Prussian army is coming.', options: [O('baden', '⚔️ Join the revolutionary army in Baden', 'Rastatt, and the firing squads', 'democrat', 0.25, 'You marched with the volunteers in Baden. In July the fortress of Rastatt surrendered to the Prussians.'), O('accept', '🏠 Accept it is over', 'Back to work', 'none', 0, 'You went back to work. The dream of 1848 was over.')] },
    ],
    reckon: { democrat: { at: 1, title: 'The Forty-Eighters', text: 'The Prussians are shooting Rastatt\'s defenders and hunting the rest. Thousands of democrats are getting out to Switzerland, and on to America.', options: [O('us', '🇺🇸 Go to America', 'Wisconsin, Texas, Cincinnati: the Forty-Eighters', 'democrat', 0, 'You took ship for America, one of the Forty-Eighters.', 'US'), O('ch', '🇨🇭 Over the border to Switzerland', '', 'democrat', 0, 'You crossed into Switzerland.', 'CH'), O('stay', '🧱 Stay and face the courts', 'Prison', 'democrat', 0.05, 'You stayed. The court sentenced you to years in a fortress.')] } },
  },
  at1848: {
    where: ['AT'], event: 'revolutions1848', minAge: 15,
    phases: [
      { at: 0, title: 'Vienna', text: 'Students and workers have driven out Metternich, the man who ran Europe for thirty years. In October Vienna is rising again, and Windischgrätz is bombarding the city.', options: [O('legion', '🎓 Join the Academic Legion', 'The bombardment of October', 'democrat', 0.2, 'You fought with the Academic Legion. In October the imperial army stormed the city and shot the leaders.'), HOME('You kept to the cellar while the guns fired.')] },
    ],
    reckon: { democrat: { at: 0, persecuted: true, log: 'After Vienna fell, the courts-martial began. Your name was known; you kept moving.' } },
  },
  hu1848: {
    where: ['HU'], event: 'revolutions1848', minAge: 15,
    phases: [
      { at: 0, title: 'The Fifteenth of March', text: 'Young men in Pest have printed the Twelve Points without the censor\'s leave, and Petőfi has read his National Song on the steps of the Museum. By autumn Hungary is at war with the Habsburgs.', options: [O('honved', '⚔️ Join the Honvéd army', 'A real war', 'honved', 0.25, 'You took up arms with the Honvéd. Hungary would be free!'), HOME('You kept your head down on the farm.')] },
      { at: 1, title: 'Világos', text: 'The Tsar has sent two hundred thousand men to help the Emperor. In August the Hungarian army surrenders to the Russians at Világos; in October thirteen generals are executed at Arad.', options: [O('kossuth', '🧳 Escape to Turkey with Kossuth', 'And on to England and America', 'honved', 0, 'You crossed into Ottoman lands with Kossuth\'s followers.', 'TR'), O('lay', '🏳️ Lay down your arms', 'Conscription into the Austrian army', 'honved', 0.05, 'You laid down your arms. They put you in a white Austrian uniform.')] },
    ],
  },
  it1848: {
    where: ['IT'], event: 'revolutions1848', minAge: 15,
    phases: [
      { at: 0, title: 'The Five Days', text: 'Milan has risen against the Austrians: in five days of street fighting the people have driven Radetzky\'s garrison out of the city. Venice has proclaimed a republic.', options: [O('fight', '🇮🇹 Fight in the streets', 'Radetzky\'s cannon', 'patriot', 0.15, 'You fought for five days, and the white-coats marched out of Milan.'), HOME('You hid the family in the cellar.')] },
      { at: 1, title: 'The Roman Republic', text: 'The Pope has fled Rome, and Mazzini and Garibaldi are defending a Roman Republic against a French army.', options: [O('rome', '⚔️ Go to Rome and fight with Garibaldi', 'The Janiculum', 'patriot', 0.25, 'You fought on the Janiculum. In July the French took Rome, and Garibaldi led the survivors out into the hills.'), O('home', '🏠 Stay home', '', 'none', 0, 'Italy would wait for another day; it came in 1860.')] },
    ],
  },
  ru1917: {
    where: ['RU', 'UA'], event: 'russianRevolution', minAge: 15,
    phases: [
      { at: 0, title: 'February', text: 'Bread queues turned into strikes, the strikes into marches, and now the Petrograd garrison has joined the crowds. The Tsar has abdicated. There is a Provisional Government — and a Soviet of workers\' and soldiers\' deputies.', options: [O('soviet', '🔴 Elect a deputy to the soviet at your factory or barracks', 'Power to the soviets', 'socialist', 0.05, 'You stood in the meeting and voted for your deputy. Everyone talked, all day, about everything.'), O('kadet', '🎩 Back the Provisional Government and the Kadets', 'Order, a Constituent Assembly', 'liberal', 0.02, 'You backed the Provisional Government: a Constituent Assembly, then the war to a finish.'), HOME('You queued for bread and waited.')] },
      { at: 0, title: 'October', text: 'The Bolsheviks\' Red Guards have taken the Winter Palace and arrested the ministers. Lenin promises peace, land and bread. The other socialists have walked out of the Congress of Soviets.', options: [O('bolshevik', '⭐ Join the Bolsheviks', 'The winning side, for now', 'bolshevik', 0.08, 'You joined the Bolsheviks. All power to the soviets!'), O('sr', '🌾 Stand with the Socialist Revolutionaries and Mensheviks', 'The Constituent Assembly', 'sr', 0.05, 'You stood by the Constituent Assembly. In January the Bolsheviks dispersed it after one day.'), HOME('You kept your head down.')] },
    ],
    reckon: {
      sr: { at: 5, title: 'The Trial', text: 'The Cheka is rounding up SRs and Mensheviks; there is a show trial of the SR leaders in Moscow.', options: [O('leave', '🧳 Get out: Berlin, Paris, Prague', 'The emigration', 'sr', 0, 'You got out to Berlin with the emigration.', 'DE'), O('recant', '📝 Sign a letter renouncing your old party', 'And hope', 'sr', 0.05, 'You renounced your party in print. In 1937 they remembered anyway — or perhaps they didn\'t.'), O('stay', '🧱 Stay and keep faith', 'The Solovki camp', 'sr', 0.2, 'You kept faith with your party, and spent years in the northern camps for it.')] },
      bolshevik: { at: 20, title: 'Old Bolsheviks', text: 'The NKVD is arresting old Bolsheviks — the men of 1917 — as spies and wreckers. Your membership card is from before the revolution.', options: [O('quiet', '🤐 Keep very quiet', 'And hope they forget you', 'bolshevik', 0.25, 'You burned your old letters and waited for the car at night.'), O('denounce', '🗣️ Denounce someone first', 'It is what everyone is doing', 'bolshevik', 0.08, 'You spoke against an old comrade at a meeting. He was taken; you were not. You lived with it.')] },
    },
  },
  cn1949: {
    where: ['CN'], event: 'prc', minAge: 15,
    phases: [
      { at: -2, title: 'The Civil War', text: 'The war against Japan is over and the war between the Nationalists and the Communists has begun again. Inflation has made the Nationalist money worthless; the PLA is winning in Manchuria.', options: [O('pla', '⭐ Go over to the Communists', 'The PLA, or the underground in the cities', 'communist', 0.15, 'You went over to the Communists.'), O('kmt', '☀️ Stay with the Nationalists', 'The losing side', 'nationalist', 0.12, 'You stayed loyal to the Nationalist government.'), HOME('You kept the family fed, and kept out of it.')] },
      { at: 0, title: 'The Retreat', text: 'Chiang Kai-shek is moving his government to Taiwan. The last ships and planes are leaving Shanghai and Canton; Hong Kong is filling with refugees.', options: [O('tw', '🚢 Go to Taiwan with the government', 'Two million are going', 'nationalist', 0.03, 'You crossed the strait with the Nationalist retreat.', 'TW'), O('hk', '🛶 Get out to Hong Kong', 'The colony, for now', 'none', 0.03, 'You got out to Hong Kong with one suitcase.', 'HK'), O('stay', '🏠 Stay and see', 'The new China', 'none', 0, 'You stayed. On 1 October the People\'s Republic was proclaimed.')] },
    ],
    reckon: {
      nationalist: { at: 1, persecuted: true, log: 'The Campaign to Suppress Counter-revolutionaries is hunting people who served the Nationalists. Neighbours are being made to denounce each other.' },
      communist: { at: 1, log: 'The cadres you fought beside are running the county now. You have a good class label, and a post in the new order.' },
    },
  },
  cu1959: {
    where: ['CU'], year: 1959, minAge: 15,
    phases: [
      { at: -2, title: 'The Twenty-Sixth of July', text: 'Fidel Castro and a few survivors of the Granma landing are in the Sierra Maestra. In Havana and Santiago the 26th of July Movement\'s underground is setting bombs and selling bonds; Batista\'s police are leaving bodies in the streets.', options: [O('sierra', '⛰️ Go up to the Sierra', 'A guerrilla', 'fidelista', 0.2, 'You went up into the mountains with a rifle and a beard.'), O('llano', '💣 Join the underground in the city', 'Batista\'s SIM tortures', 'fidelista', 0.25, 'You carried messages and money for the movement in the city.'), O('batista', '🎖️ Serve Batista\'s government', 'A job, a uniform', 'batistiano', 0.08, 'You kept your post under Batista.'), HOME('You kept out of it.')] },
      { at: 0, title: 'Año Nuevo', text: 'New Year\'s Day: Batista has fled to the Dominican Republic. The barbudos are coming down from the mountains, and Havana is cheering.', options: [O('cheer', '🎉 Cheer the barbudos into Havana', '', 'none', 0, 'You cheered the rebels into Havana. Everything would be different now.'), O('miami', '✈️ Get on a plane to Miami', 'Before the trials start', 'batistiano', 0, 'You got on a plane to Miami.', 'US')] },
    ],
    reckon: {
      batistiano: { at: 0, persecuted: true, log: 'The revolutionary tribunals are trying Batista\'s men in a stadium; the firing squads at La Cabaña are busy.' },
      fidelista: { at: 0, log: 'You came down from the Sierra a hero of the revolution. There are posts for people like you.' },
    },
  },
  ir1979: {
    where: ['IR'], event: 'iranRevolution', minAge: 15,
    phases: [
      { at: -1, title: 'Black Friday', text: 'Martial law, and in Jaleh Square the troops have fired into the crowd. The oil workers are on strike; every night people shout "Allahu akbar" from the rooftops.', options: [O('islamist', '🕌 March with the ayatollah\'s followers', 'The mosques organise everything', 'islamist', 0.1, 'You marched behind the pictures of Khomeini.'), O('left', '🚩 March with the left: the Fedaian, the Tudeh, the Mojahedin', 'The students\' revolution', 'left', 0.1, 'You marched with the students of the left, sure the revolution would be yours.'), O('liberal', '📜 Back the National Front', 'Mosaddegh\'s heirs', 'liberal', 0.05, 'You signed the National Front\'s letters: a constitution, free elections.'), O('shah', '👑 Stay loyal to the Shah', 'The army, SAVAK, the court', 'monarchist', 0.05, 'You stayed loyal to the Shah.')] },
      { at: 0, title: 'The Twenty-Second of Bahman', text: 'The Shah has left; Khomeini has come home to millions. Now the army has declared itself neutral and the revolution has won. The first executions of the Shah\'s generals are on the roof of the ayatollah\'s school.', options: [O('stay', '🏠 Stay and see what comes', '', 'none', 0, 'You stayed to see what the revolution would make.'), O('leave', '✈️ Leave for Los Angeles or Paris while the airport is open', '', 'none', 0, 'You left while the airport was still open.', 'US')] },
    ],
    reckon: {
      monarchist: { at: 0, persecuted: true, log: 'The revolutionary courts are trying the Shah\'s people. Your name is on a list.' },
      left: { at: 2, title: 'The Purge', text: 'The Islamic Republic has turned on its allies: the Mojahedin are being shot in the streets, the universities are closed for the Cultural Revolution, and soon the Tudeh will be banned.', options: [O('flee', '🧳 Get out over the mountains to Turkey', 'Smugglers, and the Kurdish passes', 'left', 0.08, 'You crossed the mountains into Turkey by night.', 'TR'), O('hide', '🤐 Burn your pamphlets and lie low', 'Evin prison if they find you', 'left', 0.25, 'You burned everything and kept your head down for ten years.')] },
    },
  },
};

Object.assign(ARCS, MORE_ARCS);
ARCS.ru1917.phases.push(...RU_CIVIL_WAR.phases);
Object.assign(ARCS.ru1917.reckon, RU_CIVIL_WAR.reckon);
for (const [id, [i, opts]] of Object.entries(EXTRA_1848)) ARCS[id].phases[i].options.splice(-1, 0, ...opts);

const P = (state, n) => Math.round(n * priceLevel(state));
const eventYear = (state, arc) => (arc.year ?? state.era?.events?.[arc.event]?.year ?? null);
const arcsHere = (state) => Object.entries(ARCS).filter(([, a]) => a.where.includes(cc(state)) && eventYear(state, a) != null && (!a.needs || a.needs(state)));
/** The next phase of this year still to live, from index `from`: a phase for elsewhere (Munich, Odessa) is passed over. */
function nextPhase(state, arc, r, rel, from = 0) {
  for (let i = from; i < arc.phases.length; i++) {
    const ph = arc.phases[i];
    if (r.done[i] || ph.at !== rel) continue;
    if (ph.if && !ph.if(state, r)) { r.done[i] = -1; continue; }
    return i;
  }
  return -1;
}
/** A named revolution under way here (two years either side): world/Revolution.js stands aside. */
export function historicRevolutionHere(state) {
  if (!state.era) return false;
  const y = yearNow(state);
  return arcsHere(state).some(([, a]) => Math.abs(y - eventYear(state, a)) <= 2);
}
const ensure = (state) => (state.revolutionArcs ??= {});

function askPhase(ctx, arcId, idx, ph) {
  const s = ctx.state;
  const r = s.revolutionArcs?.[arcId];
  const text = typeof ph.text === 'function' ? ph.text(s) : ph.text;
  ctx.prompt({ type: 'revolutionArcs.phase', icon: ph.icon ?? ARCS[arcId].icon ?? '🔥', title: ph.title, text, data: { arc: arcId, idx }, options: ph.options.filter((o) => !o.if || o.if(s, r)).map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}), ...(o.danger >= 0.15 ? { tone: 'danger' } : {}) })) });
}

function choose(ctx, o, r) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  if (o.danger && rng.chance(o.danger)) {
    ctx.stat('health', -rng.int(10, 30));
    ctx.emit('health:trauma', { amount: 6, source: 'revolution' });
    ctx.log('You were wounded, and carried the scar for life.', '🩸', 'bad');
  }
  if (o.log) ctx.log(o.log, o.icon ?? '🔥', o.side === 'none' && !o.kind ? 'info' : o.kind === 'inform' ? 'warn' : 'milestone');
  if (o.kind === 'help') { r.helped = y; rep(ctx, 'neighbourhood', 8, 'helping a neighbour in the revolution'); ctx.stat('happiness', 3); }
  if (o.kind === 'inform') { r.informed = y; ctx.stat('stress', 6); ctx.earn(P(state, o.pay ?? 150), 'Paid by the police'); }
  if (o.cost) ctx.spend(P(state, o.cost), o.costLabel ?? 'Taken in the revolution', { allowDebt: false });
  if (o.earn) ctx.earn(P(state, o.earn), o.earnLabel ?? 'The revolution');
  for (const [k, v] of Object.entries(o.stats ?? {})) ctx.stat(k, v);
  if (o.fame) ctx.emit('fame:buzz', { amount: o.fame });
  if (o.fired && state.career?.job) ctx.emit('career:resign', { reason: o.fired, fired: true });
  if (o.persecuted) { state.legal.flags ??= {}; state.legal.flags.persecuted = cc(state); }
  if (o.arrest && state.character.alive && rng.chance(o.arrest)) {
    if (o.arrestLog) ctx.log(o.arrestLog, '🚨', 'bad');
    commitOffense(ctx, { offenseId: 'antiState', caught: true, evidence: 0.8, context: o.arrestContext ?? 'the revolution' });
    return;
  }
  if (o.fleeTo && state.character.alive) flee(ctx, o.fleeTo, { why: 'revolution', reason: o.log });
}

export const RevolutionArcsResolvers = {
  phase(ctx, data, optionId) {
    const { state } = ctx;
    const arc = ARCS[data.arc];
    const r = ensure(state)[data.arc] ??= { side: 'none', done: {} };
    const ph = data.idx === 'reckon' ? arc.reckon[r.side] : arc.phases[data.idx];
    const o = ph?.options?.find((x) => x.id === optionId);
    if (!o) return;
    if (data.idx !== 'reckon' && o.side && o.side !== 'none') r.side = o.side;
    const here = cc(state);
    choose(ctx, o, r);
    // Another moment of the same year (February, then October).
    if (data.idx === 'reckon' || !state.character.alive || state.legal?.incarceration || cc(state) !== here) return;
    const next = nextPhase(state, arc, r, ph.at, data.idx + 1);
    if (next >= 0) {
      r.done[next] = yearNow(state);
      askPhase(ctx, data.arc, next, arc.phases[next]);
    }
  },
};

export const RevolutionArcsModule = {
  id: 'revolutionArcs',
  order: 34.1,
  resolvers: RevolutionArcsResolvers,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || state.legal?.incarceration) return;
    if (state.prompts.some((p) => p.type === 'revolutionArcs.phase')) return;
    const y = yearNow(state);
    for (const [id, arc] of arcsHere(state)) {
      if (state.character.age < arc.minAge) continue;
      const rel = y - eventYear(state, arc);
      const r = ensure(state)[id] ??= { side: 'none', done: {} };
      // The first phase of this year not yet lived (the year's later ones follow in turn).
      const pick = nextPhase(state, arc, r, rel);
      if (pick >= 0) {
        r.done[pick] = y;
        return askPhase(ctx, id, pick, arc.phases[pick]);
      }
      const rk = arc.reckon?.[r.side];
      if (rk && !r.reckoned && rel >= rk.at && rel <= rk.at + 3) {
        r.reckoned = y;
        // A neighbour you once helped may speak for you.
        if (rk.persecuted && r.helped && rngOf(state, 0x51).chance(0.5)) {
          ctx.log('When they came asking about you, the neighbour you had helped swore you were never there. Your name was crossed off.', '🤲', 'good');
          return;
        }
        if (rk.persecuted) { state.legal.flags ??= {}; state.legal.flags.persecuted = cc(state); }
        if (rk.options) return askPhase(ctx, id, 'reckon', rk);
        if (rk.log) {
          ctx.log(rk.log, rk.persecuted ? '🚨' : '⭐', rk.persecuted ? 'bad' : 'good');
          if (!rk.persecuted && state.politics) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + 10);
        }
        return;
      }
      // The informer's day: paid in the revolution, remembered after it.
      const inf = arc.informers;
      if (inf && r.informed && !r.informerReckoned && rel >= inf.at && rel <= inf.at + 3) {
        r.informerReckoned = y;
        ctx.log(inf.log, inf.persecuted ? '👁️' : '🤐', inf.persecuted ? 'bad' : 'warn');
        ctx.stat('stress', 8);
        if (inf.persecuted) rep(ctx, 'neighbourhood', -15, 'exposed as an informer');
        return;
      }
      // Land reform: the landlord's reckoning, whatever side you took.
      if (id === 'cn1949' && rel === 2 && !r.landReform && netWorth(state) > 200000) {
        r.landReform = y;
        ctx.stat('stress', 15);
        ctx.log('Land reform: the work team classified your family as landlords. Your land was shared out, and you stood at a struggle meeting while tenants listed your crimes.', '🌾', 'bad');
        return;
      }
    }
  },
};
