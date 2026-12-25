/**
 * The great policing scandals and inquiries, lived from the street rather than the station house
 * (officers of the forces concerned get them through world/CityScandals.js; Queensland's police,
 * which have no named agency there, get Fitzgerald here).
 *
 *   New York 1971      the Knapp Commission's televised hearings, and the envelope the beat cop
 *                      expects from a shop, a bar or a building site.
 *   Los Angeles 1991–  the tape of Rodney King's beating (March 1991), the acquittals and six days
 *                      of riots (April–May 1992), the federal verdicts (1993), and Rampart (1999–2000):
 *                      more than a hundred convictions overturned.
 *   Hillsborough 1989  the FA Cup semi-final at Sheffield, 15 April 1989; the Sun's "The Truth" and
 *                      Merseyside's boycott; the Taylor Report (all-seater grounds); the inquests'
 *                      "accidental death" (1991); the Independent Panel (2012) and the new inquests'
 *                      "unlawfully killed" (2016).
 *   Stephen Lawrence   murdered at a bus stop in Eltham (April 1993); the Macpherson inquiry's public
 *                      meetings (1998) and its finding of "institutional racism" (1999); two of the
 *                      original suspects convicted in 2012.
 *   Fitzgerald         Queensland, 1987–89: "The Moonlight State" on Four Corners, the inquiry, the
 *                      Premier's fall, the Commissioner's conviction, the Criminal Justice Commission.
 *
 * Its own random stream. state.policingScandals = { seed, seen: [ids], hills }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { REGIONS } from '../life/Regions.js';
import { africanDescent } from '../people/Ancestry.js';
import { serviceOfJob } from '../publicsafety/Uniformed.js';

const cc = (state) => state.character.countryId ?? 'US';
const ps = (state) => (state.policingScandals ??= { seen: [] });
const rngOf = (state) => {
  const p = ps(state);
  p.seed = ((p.seed ?? (((state.world?.seed ?? 7) * 2654435769) ^ 0x51ca)) * 1664525 + 1013904223) >>> 0;
  return new Random(p.seed);
};
const region = (state) => state.character.regionId;
const subdivision = (state) => REGIONS[region(state)]?.state;
const police = (state) => serviceOfJob(state.career?.job) === 'police';
const free = (state) => !state.legal?.incarceration;
const ownsBusiness = (state) => Boolean(state.business?.current || state.business?.holdings?.length);
const age = (state) => state.character.age;
const fan = (state) => state.fandom?.sport === 'football';

/**
 * { id, year, when(state), log?: text | (state) => text, icon, prompt?: { title, text, options: [{ id, label, hint?, tone?, out: { text, happiness, stress, health, cash, flag } }] } }
 * Follow-ups with `after` only reach a life that saw the first event.
 */
const EVENTS = [
  // New York
  { id: 'knapp', year: 1971, when: (s) => region(s) === 'nyc' && age(s) >= 18 && free(s) && !police(s) && (ownsBusiness(s) || Boolean(s.career?.job)), icon: '📺', prompt: {
    title: 'The Envelope',
    text: 'The Knapp Commission\'s public hearings are on television: patrolmen who took a "Christmas list" of payments from every bar, bodega and building site on their post. Today the cop on your block came by, as he does every month, for the envelope.',
    options: [
      { id: 'pay', label: '💵 Pay, like everyone does', out: { text: 'You paid. It was cheaper than the summonses for a sidewalk sign, a delivery truck double-parked, a Sunday sale.', cash: -150, stress: 2 } },
      { id: 'refuse', label: '🙅 Refuse', tone: 'danger', out: { text: 'You refused. The summonses started the next week, a dozen of them; then the commission\'s hearings made him careful, and they stopped.', stress: 6, happiness: 3 } },
      { id: 'tell', label: '📞 Call the commission', out: { text: 'You told a Knapp Commission investigator about the envelope. Your name never came up at the hearings; the patrolman was transferred.', happiness: 5, stress: 4 } },
    ] } },
  // Los Angeles
  { id: 'kingTape', year: 1991, when: (s) => region(s) === 'losangeles' && age(s) >= 10, icon: '📼', log: 'A bystander\'s home video of LAPD officers clubbing and kicking Rodney King beside Foothill Boulevard in Lake View Terrace is on every channel, over and over.' },
  { id: 'la92', year: 1992, when: (s) => region(s) === 'losangeles' && age(s) >= 10 && free(s) && !police(s), icon: '🔥', prompt: {
    title: 'April 29, 1992',
    text: 'A jury in Simi Valley has acquitted the four officers in the Rodney King beating. By evening Florence and Normandie is on fire, and the smoke is drifting across the city.',
    options: [
      { id: 'home', label: '🏠 Stay home and watch it on TV', out: { text: 'Six days of curfew, the National Guard on the boulevards, helicopters all night. Sixty-three people died and more than a billion dollars of the city burned.', stress: 10 } },
      { id: 'shop', label: '🏪 Guard the shop', when: ownsBusiness, tone: 'danger', out: { text: 'You slept in the shop with the lights off. Koreatown\'s shopkeepers stood on their roofs; the block beside yours burned, yours didn\'t.', stress: 16, health: -2 } },
      { id: 'broom', label: '🧹 Go out with a broom when it\'s over', out: { text: 'When the smoke cleared thousands came with brooms and shovels to clean up South Central and Koreatown. The anger was still there under the ash.', happiness: 4, stress: 6 } },
    ] } },
  { id: 'kingVerdict', year: 1993, after: 'la92', when: (s) => region(s) === 'losangeles', icon: '⚖️', log: 'A federal jury convicted two of the officers of violating Rodney King\'s civil rights. The city held its breath, and stayed quiet.' },
  { id: 'rampart', year: 2000, when: (s) => region(s) === 'losangeles' && (s.legal?.record ?? []).some((r) => /drug|weapon|assault|gang/i.test(`${r.offenseId} ${r.name}`) && s.character.birthYear + (r.age ?? 0) >= 1995 && s.character.birthYear + (r.age ?? 0) <= 1999), icon: '⚖️', rampart: true },
  // Hillsborough
  { id: 'hillsborough', year: 1989, when: (s) => cc(s) === 'GB' && subdivision(s) === 'GB-ENG' && age(s) >= 10 && free(s) && (fan(s) || ['manchester', 'kendal'].includes(region(s))), icon: '⚽', hills: true },
  { id: 'taylor', year: 1990, after: 'hillsborough', when: () => true, icon: '🏟️', log: 'Lord Justice Taylor\'s report blamed the failure of police control at Hillsborough, not the fans. The terraces are to go: all-seater grounds in the top two divisions, and the fences down.' },
  { id: 'inquest91', year: 1991, after: 'hillsborough', when: () => true, icon: '⚖️', log: 'The Hillsborough inquests returned verdicts of accidental death. The families walked out of the court in Sheffield and started a campaign that would last twenty-five years.' },
  { id: 'panel12', year: 2012, after: 'hillsborough', when: () => true, icon: '📜', log: 'The Hillsborough Independent Panel published the hidden papers: more than a hundred police statements altered to remove criticism of the police, and a campaign to blame the fans. The Prime Minister apologised in the Commons.' },
  { id: 'verdict16', year: 2016, after: 'hillsborough', when: () => true, icon: '🕯️', log: (s) => `The new inquests at Warrington found that the 96 were unlawfully killed, and that nothing the fans did contributed.${ps(s).hills === 'there' ? ' You stood outside the court with the families and cried.' : ''}` },
  // Stephen Lawrence
  { id: 'lawrence93', year: 1993, when: (s) => region(s) === 'london' && age(s) >= 12, icon: '🕯️', log: 'Stephen Lawrence, an eighteen-year-old student, was stabbed to death by a gang of white youths at a bus stop in Eltham. Weeks later, nobody has been charged.' },
  { id: 'lawrence98', year: 1998, when: (s) => cc(s) === 'GB' && ['london', 'birmingham', 'manchester'].includes(region(s)) && age(s) >= 16 && free(s) && africanDescent(s), icon: '🎤', prompt: {
    title: 'The Inquiry Comes to Town',
    text: 'Sir William Macpherson\'s inquiry into the Stephen Lawrence case is holding public meetings, asking Black people what policing has been like for them. The hall near you is full.',
    options: [
      { id: 'speak', label: '🎤 Stand up and tell them', out: { text: 'You told them about the stops and the searches, the names you were called, the complaint nobody answered. People in the hall nodded. The report quoted voices like yours.', happiness: 5, stress: 4 } },
      { id: 'listen', label: '👂 Listen', out: { text: 'You listened to two hours of it, story after story like yours.', happiness: 2 } },
    ] } },
  { id: 'macpherson', year: 1999, when: (s) => cc(s) === 'GB' && age(s) >= 16, icon: '📜', log: 'The Macpherson Report found the Metropolitan Police "institutionally racist" and made seventy recommendations, from stop-and-search records to the law on double jeopardy.' },
  { id: 'lawrence12', year: 2012, after: 'lawrence93', when: () => true, icon: '⚖️', log: 'After new forensic evidence and the end of the double jeopardy rule, two of the original suspects were convicted of Stephen Lawrence\'s murder, nineteen years on.' },
  // Queensland
  { id: 'moonlight', year: 1987, when: (s) => subdivision(s) === 'AU-QLD' && age(s) >= 14, icon: '📺', log: 'Four Corners has aired "The Moonlight State": illegal casinos, brothels and SP bookies running in plain sight in Brisbane, and police paid to look away. The government has called an inquiry under Tony Fitzgerald QC.' },
  { id: 'theJoke', year: 1988, when: (s) => subdivision(s) === 'AU-QLD' && police(s) && free(s), icon: '🤐', prompt: {
    title: 'The Joke',
    text: 'The Fitzgerald Inquiry is offering indemnities to officers who tell what they know about "the Joke": the graft paid up the line from the Licensing Branch to the very top.',
    options: [
      { id: 'testify', label: '🗣️ Give evidence', tone: 'danger', out: { text: 'You gave evidence in a closed session. Your name was mud at the station, but the Commissioner was charged, and later jailed for fourteen years.', job: { coworkers: -25, boss: -10 }, happiness: 4, stress: 10 } },
      { id: 'silent', label: '🤐 Say nothing', out: { text: 'You kept your head down. The inquiry got to the top without you.', stress: 8, happiness: -3, job: { coworkers: 5 } } },
    ] } },
  { id: 'fitzgerald', year: 1989, when: (s) => subdivision(s) === 'AU-QLD' && age(s) >= 14, icon: '📜', log: (s) => `The Fitzgerald Report found corruption reaching the Police Commissioner and a government that had let it happen. ${police(s) ? 'A Criminal Justice Commission is to watch the force from now on, and the old Licensing Branch is gone.' : 'In December Queensland voted out the National Party, in government alone or in coalition since 1957.'}` },
];

function apply(ctx, out) {
  const { state } = ctx;
  for (const k of ['happiness', 'stress', 'health']) if (out[k]) ctx.stat(k, out[k]);
  if (out.cash) ctx.spend(ctx.today(-out.cash), 'Paid the beat cop', { allowDebt: true });
  const job = state.career?.job;
  if (job && out.job) for (const [k, v] of Object.entries(out.job)) job[k] = Math.max(0, Math.min(100, (job[k] ?? 55) + v));
}

function hillsborough(ctx) {
  const { state } = ctx;
  const rng = rngOf(state);
  const p = ps(state);
  // Those in the north-west who follow football: a friend's spare ticket for the Leppings Lane end.
  if (['manchester', 'kendal'].includes(region(state)) && fan(state) && age(state) >= 14 && age(state) <= 60 && rng.chance(0.25)) {
    return ctx.prompt({ type: 'policingScandals.hills', icon: '⚽', title: 'A Spare Ticket', text: 'A mate who follows Liverpool has a spare ticket for the FA Cup semi-final against Nottingham Forest at Hillsborough, Sheffield: Saturday 15 April, the Leppings Lane end.', data: {}, options: [{ id: 'go', label: '🚗 Go' }, { id: 'no', label: '📺 Watch it on Grandstand' }] });
  }
  p.hills = 'news';
  ctx.log('Hillsborough: at the FA Cup semi-final in Sheffield, police opened an exit gate and let thousands into the already-packed central pens of the Leppings Lane end. Ninety-four people were crushed to death that afternoon. Within days the police were blaming drunken, ticketless fans.', '🕯️', 'bad');
}

export const PolicingScandalsModule = {
  id: 'policingScandals',
  order: 62.5,
  init(state) { ps(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const p = ps(state);
    const y = yearNow(state);
    for (const e of EVENTS) {
      if (e.year !== y || p.seen.includes(e.id) || (e.after && !p.seen.includes(e.after)) || !e.when(state)) continue;
      p.seen.push(e.id);
      if (e.hills) { hillsborough(ctx); continue; }
      if (e.rampart) {
        if (!rngOf(state).chance(0.2)) continue;
        ctx.earn(ctx.today(rngOf(state).int(60000, 400000)), 'Rampart settlement');
        ctx.log('A deputy DA called: your conviction was one of the cases built by Rampart CRASH officers, and it has been thrown out. The city settled your lawsuit.', '⚖️', 'good');
        continue;
      }
      if (e.prompt) {
        const opts = e.prompt.options.filter((o) => !o.when || o.when(state));
        ctx.prompt({ type: 'policingScandals.event', icon: e.icon, title: e.prompt.title, text: e.prompt.text, data: { id: e.id }, options: opts.map(({ id, label, hint, tone }) => ({ id, label, ...(hint ? { hint } : {}), ...(tone ? { tone } : {}) })) });
        continue;
      }
      ctx.log(typeof e.log === 'function' ? e.log(state) : e.log, e.icon, 'info');
    }
  },
  resolvers: {
    event(ctx, data, optionId) {
      const o = EVENTS.find((e) => e.id === data.id)?.prompt?.options.find((x) => x.id === optionId);
      if (!o) return;
      apply(ctx, o.out);
      ctx.log(o.out.text, EVENTS.find((e) => e.id === data.id).icon, 'info');
    },
    hills(ctx, data, optionId) {
      const p = ps(ctx.state);
      if (optionId !== 'go') {
        p.hills = 'news';
        ctx.stat('stress', 4);
        return ctx.log('You watched it on Grandstand: the match stopped after six minutes, fans pulled up into the stand above, and the numbers rising all evening. Ninety-four dead.', '📺', 'bad');
      }
      p.hills = 'there';
      ctx.stat('health', -4);
      ctx.stat('happiness', -15);
      ctx.emit('health:trauma', { amount: 18, source: 'Hillsborough' });
      return ctx.log('You were in the crowd outside the Leppings Lane turnstiles when the gate opened, and inside when the crush came. You got out over the fence; others carried the dying across the pitch on advertising hoardings. Days later the Sun\'s front page called it "The Truth" and blamed people like you.', '🕯️', 'bad');
    },
  },
};
