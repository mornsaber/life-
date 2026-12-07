/**
 * The named campaigns against colonial rule and apartheid, as the people in them lived them: the
 * risk, the prison, the exile, and what the free country did for them after (or didn't).
 *
 *   India          Non-Cooperation (1920–22), the Salt March and civil disobedience (1930–31),
 *                  Quit India (August 1942); the Freedom Fighters' Pension (1972).
 *   South Africa   the Defiance Campaign (1952), Umkhonto we Sizwe (1961–90), exile with the ANC
 *                  in Lusaka and Dar es Salaam; the Special Pensions Act (1996).
 *   Kenya          the Mau Mau oath, the forest fighters and the passive wing (1952–56), the
 *                  detention camps; British compensation in 2013.
 *   Algeria        the FLN (1954–62): the maquis, the Casbah networks, the Battle of Algiers;
 *                  the moudjahid's pension.
 *   Gold Coast     Nkrumah's Positive Action (1950).   Indonesia: the Revolusi (1945–49).
 *   Vietnam        the Viet Minh (1946–54).
 *
 * Joining sets the colony's movement record (world/History.js), so the handover at independence
 * remembers it. Its own random stream. state.resistance = { joined: { [id]: year }, armed, exile, pension }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere } from './Eras.js';
import { groupHere } from '../people/Ancestry.js';
import { arrive } from './Migration.js';
import { wageScale } from '../economy/EraEconomy.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { hire } from '../career/CareerEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 5113) ^ (state.character.age * 619 + 0x7e5 + salt)) >>> 0);
const ensure = (state) => (state.resistance ??= { joined: {} });
const sum = (state, today) => Math.round(today * wageScale(state));
const LOCAL = ['native', 'mixed', 'indian'];

/**
 * id: { where, from, to, who (groups), title, text, options: [[id, label, hint, risk]], armed?,
 * free (the year it was won), pension: [from, name, amount today] }
 */
const CAMPAIGNS = {
  nonCooperation: { where: ['IN', 'PK', 'BD'], from: 1920, to: 1922, title: 'Non-Cooperation', text: 'Gandhi has called on India to withdraw: leave the government schools and courts, return your titles, burn foreign cloth, spin khadi.', options: [['join', '🧵 Join: burn your foreign cloth, leave the government\'s service', 'Jail, perhaps; the movement, certainly', 0.2], ['support', '🤝 Spin and wear khadi at home', 'Quietly', 0.02]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  saltMarch: { where: ['IN', 'PK', 'BD'], from: 1930, to: 1931, title: 'The Salt March', text: 'Gandhi walked 240 miles to Dandi and picked up a lump of salt, breaking the salt tax law. Now the whole country is making salt, and the jails are filling.', options: [['join', '🧂 Make salt; march on the Dharasana salt works', 'Lathis, and a year in jail', 0.45], ['support', '🤝 Feed the marchers', 'A quieter part', 0.05]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  quitIndia: { where: ['IN', 'PK', 'BD'], from: 1942, to: 1942, title: 'Quit India', text: '"Do or die": the Congress has told the British to quit India. Its leaders were arrested before dawn. The country is rising without them: strikes, cut telegraph wires, burned police stations.', options: [['join', '📢 Go underground with the movement', 'Detention for the rest of the war', 0.5], ['support', '🤝 Hide a wanted organiser', 'If they search the house...', 0.15]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  defiance: { where: ['ZA'], from: 1952, to: 1952, who: ['native', 'mixed', 'indian'], title: 'The Defiance Campaign', text: 'The ANC and the Indian Congress are asking volunteers to break the apartheid laws openly: the "Europeans only" entrance, the curfew, the pass. 8,500 have gone to jail so far.', options: [['join', '🚪 Volunteer: walk through the "Europeans only" door', 'Arrest, gladly', 0.7], ['support', '🤝 Collect money for the volunteers\' families', 'The second line', 0.05]], free: 1994, pension: [1996, 'a special pension for those who gave their lives to the struggle', 3500] },
  mk: { where: ['ZA'], from: 1961, to: 1990, who: ['native', 'mixed', 'indian', 'white'], minAge: 18, maxAge: 40, title: 'Umkhonto we Sizwe', text: 'After Sharpeville, the ANC has turned to armed struggle: Umkhonto we Sizwe, the Spear of the Nation. Sabotage first, then training camps in Angola and Tanzania. A recruiter has asked if you are ready.', armed: true, options: [['exile', '✈️ Go into exile and train', 'The camps, then maybe home with a rifle', 0.15], ['underground', '🧨 Join an underground cell at home', 'Detention without trial, or worse', 0.4], ['no', '🙅 Not with a gun', 'There are other ways', 0]], free: 1994, pension: [1996, 'a special pension for those who gave their lives to the struggle', 3500] },
  mauMau: { where: ['KE'], from: 1952, to: 1956, who: ['native'], title: 'The Oath', text: 'Men came at night to take the oath: land and freedom, the Land and Freedom Army. Those who take it go to the forests of the Aberdares or feed and hide those who do. Those who refuse are called traitors by both sides.', armed: true, options: [['forest', '🌲 Take the oath and go to the forest', 'The war, and the hanging judges', 0.35], ['passive', '🍲 Take the oath; carry food at night', 'The "passive wing": the camps if caught', 0.3], ['refuse', '🙅 Refuse the oath', 'Some loyalists were killed for it', 0]], free: 1963, pension: [2013, 'compensation from the British government for the camps (£2,600 each to 5,228 Kenyans)', 0] },
  fln: { where: ['DZ'], from: 1954, to: 1962, who: ['native'], title: 'The FLN', text: 'The Front de Libération Nationale is fighting for independence, and it wants every Algerian with it: fighters for the maquis, couriers and bomb-carriers in the Casbah, money from the shopkeepers.', armed: true, options: [['maquis', '⛰️ Go up to the maquis', 'The mountains and the paratroopers', 0.4], ['network', '📦 Carry messages in the Casbah network', 'The Battle of Algiers: the paras torture', 0.35], ['pay', '💰 Pay the FLN\'s tax and keep quiet', 'Both sides may punish you', 0.05]], free: 1962, pension: [1962, 'the moudjahid\'s pension', 2000] },
  positiveAction: { where: ['GH'], from: 1950, to: 1950, who: ['native'], title: 'Positive Action', text: 'Nkrumah has called a general strike and boycott for "self-government now". The Governor has declared a state of emergency.', options: [['join', '✊ Strike and march', 'Nkrumah went to prison; you may too', 0.3], ['support', '🤝 Boycott British goods', 'Easier', 0.02]], free: 1957, pension: null },
  revolusi: { where: ['ID'], from: 1945, to: 1949, who: ['native'], title: 'Merdeka!', text: 'Sukarno has declared independence; the Dutch are coming back with an army. The pemuda, the young, are forming militias in every town.', armed: true, options: [['join', '🔫 Join a pemuda militia', 'The police actions: real war', 0.3], ['support', '🤝 Feed and hide the fighters', 'The village pays if they\'re found', 0.1]], free: 1949, pension: [1950, 'a veteran\'s pension from the Republic', 1500] },
  vietMinh: { where: ['VN'], from: 1946, to: 1954, who: ['native'], title: 'The Viet Minh', text: 'The Viet Minh are fighting the French from the hills. A cadre has come to the village to recruit porters and soldiers.', armed: true, options: [['join', '🎒 Go with them', 'Eight years of war, to Dien Bien Phu', 0.35], ['porter', '🚲 Carry rice for the front', 'The bicycles that beat an army', 0.15]], free: 1954, pension: null },
};

function ask(ctx, id, c) {
  const { state } = ctx;
  ensure(state).asked = { ...(ensure(state).asked ?? {}), [id]: yearNow(state) };
  ctx.prompt({ type: 'resistance.campaign', icon: c.armed ? '✊' : '📣', title: c.title, text: c.text, options: c.options.map(([oid, label, hint]) => ({ id: oid, label, hint, ...(c.options.find((o) => o[0] === oid)[3] >= 0.35 ? { tone: 'danger' } : {}) })).concat(c.options.some((o) => o[0] === 'no' || o[0] === 'refuse') ? [] : [{ id: 'no', label: '🏠 Keep out of it', hint: 'Your family first' }]), data: { id } });
}

export const ResistanceModule = {
  id: 'resistance',
  order: 14.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || state.prompts.some((p) => p.type?.startsWith('resistance.'))) return;
    const r = ensure(state);
    const y = yearNow(state);
    const a = state.character.age;
    // After the victory: what the free country did for those who fought.
    for (const [id, joined] of Object.entries(r.joined)) {
      const c = CAMPAIGNS[id];
      if (!c?.pension) continue;
      const [from, name, amount] = c.pension;
      if (y >= from && !r.pension) {
        r.pension = { id, from: y };
        if (!amount) { ctx.earn(sum(state, 4000), 'Mau Mau compensation'); return void ctx.log(`Sixty years on, ${name}. And an apology of sorts in the House of Commons.`, '✉️', 'info'); }
        return void ctx.log(`Your years in ${c.title} (${joined}) are recognised: ${name}.`, '🎖️', 'milestone');
      }
      if (r.pension?.id === id && amount) ctx.earn(sum(state, amount), 'Freedom fighter\'s pension');
    }
    // Freedom won: the new state hands out its posts, and those who were in the struggle are first in line.
    const won = Object.keys(r.joined).find((id) => CAMPAIGNS[id]?.free && y >= CAMPAIGNS[id].free && y <= CAMPAIGNS[id].free + 3);
    if (won && !r.after && (!r.exile || r.exile.back) && state.character.age >= 21 && state.character.age <= 60) {
      r.after = { year: y };
      const c = CAMPAIGNS[won];
      return void ctx.prompt({
        type: 'resistance.after', icon: '🏛️', title: 'The New Government', text: `${c.title} is over and the country is free. The new government needs people it can trust, and it remembers who was there.`,
        options: [
          { id: 'ministry', label: '🏛️ A post in a ministry', hint: 'The new civil service, where the colonial officers sat' },
          { id: 'diplomacy', label: '🌐 The new foreign service', hint: 'A flag at the UN, embassies to open' },
          { id: 'no', label: '🏠 Go back to ordinary life', hint: 'You did it for the country, not a job' },
        ],
        data: { id: won },
      });
    }
    if (r.exile && y >= (CAMPAIGNS[r.exile.id]?.free ?? 9999) && !r.exile.back) {
      r.exile.back = y;
      try { arrive(ctx, r.exile.home, { visa: 'resident', reason: 'the end of exile' }); } catch { /* */ }
      return void ctx.log('You came home from exile to a free country. At the airport, people sang.', '🛬', 'milestone');
    }
    if (a < 16 || state.legal?.incarceration) return;
    const g = groupHere(state);
    const rng = rngOf(state);
    for (const [id, c] of Object.entries(CAMPAIGNS)) {
      if (!c.where.includes(cc(state)) || y < c.from || y > c.to || r.joined[id] || r.asked?.[id]) continue;
      if (!(c.who ?? LOCAL).includes(g)) continue;
      if (a < (c.minAge ?? 16) || a > (c.maxAge ?? 70)) continue;
      if (!rng.chance(c.from === c.to ? 0.7 : 0.25)) continue;
      return void ask(ctx, id, c);
    }
  },
  resolvers: {
    after(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You went back to ordinary life. On Independence Day they still ask you to march at the front.', '🏠', 'info');
      const p = PROFESSIONS[optionId === 'diplomacy' ? 'foreignService' : 'ministry'];
      if (!p) return undefined;
      // A veteran of the struggle comes in well up the ladder: there was no one else.
      const lvl = p.levels[Math.min(p.levels.length - 2, Math.floor(p.levels.length * (state.education?.degrees?.length ? 0.45 : 0.3)))];
      if (state.career.job) ctx.emit('career:resign', { reason: 'Called to the new government' });
      try { hire(ctx, { professionId: p.id, levelId: lvl.id, employer: createEmployer(rngOf(state, 7), state, p, state.character.regionId) }); } catch { /* */ }
      return ctx.log(optionId === 'diplomacy' ? `You joined the new foreign service as ${lvl.title}. You had never been abroad except in exile or in prison.` : `You took a post as ${lvl.title} in the new ministry, at a desk a colonial officer cleared out last month.`, '🏛️', 'milestone');
    },
    campaign(ctx, data, optionId) {
      const { state } = ctx;
      const c = CAMPAIGNS[data.id];
      if (!c) return undefined;
      const opt = c.options.find((o) => o[0] === optionId);
      if (!opt || ['no', 'refuse'].includes(optionId)) return ctx.log(optionId === 'refuse' ? 'You refused the oath. Nobody forgot it, on either side.' : 'You kept out of it, and kept your family safe.', '🏠', 'info');
      const r = ensure(state);
      r.joined[data.id] = yearNow(state);
      // The colony's movement record: the handover at independence remembers who was in it.
      const col = colonialHere(state);
      if (col && state.era?.colonies) {
        const rec = (state.era.colonies[cc(state)] ??= { done: [], pressure: 0 });
        rec.joined = true;
        rec.pressure = (rec.pressure ?? 0) + (opt[3] >= 0.3 ? 3 : 1);
      }
      const rng = rngOf(state, 1);
      ctx.stat('happiness', 4);
      if (optionId === 'exile') {
        r.exile = { id: data.id, home: cc(state), since: yearNow(state) };
        try { arrive(ctx, 'ZM', { visa: 'asylum', reason: 'exile with the ANC' }); } catch { /* */ }
        return ctx.log('You crossed into Botswana at night and went north: Lusaka, then a camp in Angola. Training, politics classes, waiting.', '✈️', 'warn');
      }
      // Armed struggle: some don't come back.
      if (c.armed && opt[3] >= 0.3 && rng.chance(0.12)) return ctx.die(`Killed in ${c.title}`);
      if (rng.chance(opt[3])) {
        ctx.stat('stress', 12);
        ctx.emit('legal:offense', { offenseId: 'antiState', context: c.title, caught: true, evidence: 0.85 });
        return ctx.log(`You were arrested for your part in ${c.title}. ${c.armed ? 'The interrogations were the worst of it.' : 'You went to jail proudly, as everyone did.'}`, '⛓️', 'bad');
      }
      return ctx.log(`You were part of ${c.title}. ${c.armed ? 'You never talk about what you saw.' : 'You still have the photograph.'}`, '✊', 'good');
    },
  },
};

export { CAMPAIGNS };
