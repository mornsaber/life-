/**
 * The posts at the very top, and the honours that come with reaching them.
 *
 *   The top civil-service post  is appointed, never promoted into, and each country does it its own
 *                               way: Britain's Prime Minister on the Senior Leadership Committee's
 *                               advice; Germany's cabinet names a Staatssekretär (a "political civil
 *                               servant"); Japan's Administrative Vice-Minister is the one of an entry
 *                               year who makes it, and the rest of that year resign; America's Deputy
 *                               Secretary is nominated by the President and confirmed by the Senate;
 *                               France's secrétaires généraux and préfets are named in the Council of
 *                               Ministers. Only from the rung just below, after years in it.
 *   Political appointees        go with the government: America's at each new administration, Germany's
 *                               political civil servants into "temporary retirement" on a pension.
 *                               Britain's and Japan's permanent secretaries stay.
 *   Retirement honours          a chief constable or chief fire officer (and their deputies) in the
 *                               Crown's realms: the King's Police Medal (from 1909), the King's Police
 *                               and Fire Services Medal (1940–54), the Queen's Police / Fire Service
 *                               Medal (1954–2022), the King's again after; a chief usually also a CBE,
 *                               a deputy an OBE. The ministry's top post retires a knight in Britain.
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { levelById } from '../career/Ladder.js';
import { promote, leaveJob, demote } from '../career/CareerEngine.js';
import { ORDERS, award } from '../world/Honours.js';
import { serviceOfJob } from '../publicsafety/Uniformed.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 4241) ^ (state.character.age * 613 + 0x7a1)) >>> 0);
const isMinistry = (job) => /(^|_)ministry$/.test(job?.professionId ?? '');

/** How the top post is filled, by country (the default: the government appoints). */
const SELECTION = {
  US: { by: 'The President', how: 'nominates you as Deputy Secretary. FBI vetting, a confirmation hearing and a Senate vote follow', political: 'administration' },
  GB: { by: 'The Prime Minister', how: 'appoints you Permanent Secretary, on the recommendation of the Senior Leadership Committee and the Cabinet Secretary', political: null, knight: true },
  DE: { by: 'The Federal Cabinet', how: 'names you Staatssekretär: a political civil servant, who can be sent into temporary retirement whenever the government changes', political: 'government' },
  JP: { by: 'The Cabinet', how: 'approves your appointment as Administrative Vice-Minister. Your entry-year classmates who did not make it will resign, by custom', political: null },
  FR: { by: 'The Council of Ministers', how: 'names you to the top post by decree, at the President\'s pleasure', political: 'government' },
  CA: { by: 'The Prime Minister', how: 'appoints you Deputy Minister on the Clerk of the Privy Council\'s advice', political: null },
  AU: { by: 'The Prime Minister', how: 'appoints you Departmental Secretary for a five-year term', political: null },
  IE: { by: 'The Government', how: 'appoints you Secretary General after the Top Level Appointments Committee', political: null },
  IN: { by: 'The Appointments Committee of the Cabinet', how: 'appoints you Secretary to the Government of India', political: null },
};
const selection = (c) => SELECTION[c] ?? { by: 'The government', how: 'appoints you to the top post of the service', political: null };

/** The police and fire medal of the day, in the Crown's realms (null before 1909, or outside them). */
export function serviceMedal(year, service, c) {
  if (!['GB', 'AU', 'NZ', 'CA', 'IE'].includes(c) || (c === 'IE' && year >= 1922) || year < 1909) return null;
  const king = year < 1952 || year >= 2023;
  if (service === 'police') {
    if (year < 1940) return { id: 'kpm', name: "King's Police Medal (KPM)", post: 'KPM', ribbon: [['#1d2b4f', 2], ['#e8e8e8', 1], ['#1d2b4f', 2]] };
    if (year < 1954) return { id: 'kpfsm', name: "King's Police and Fire Services Medal (KPFSM)", post: 'KPFSM', ribbon: [['#1d2b4f', 2], ['#e8e8e8', 1], ['#1d2b4f', 2]] };
    return { id: 'qpm', name: `${king ? "King's" : "Queen's"} Police Medal (${king ? 'KPM' : 'QPM'})`, post: king ? 'KPM' : 'QPM', ribbon: [['#1d2b4f', 2], ['#e8e8e8', 1], ['#1d2b4f', 2]] };
  }
  if (service === 'fire') {
    if (year < 1940) return null;
    if (year < 1954) return { id: 'kpfsm', name: "King's Police and Fire Services Medal (KPFSM)", post: 'KPFSM', ribbon: [['#c0242f', 2], ['#e8c21a', 1], ['#c0242f', 2]] };
    return { id: 'qfsm', name: `${king ? "King's" : "Queen's"} Fire Service Medal (${king ? 'KFSM' : 'QFSM'})`, post: king ? 'KFSM' : 'QFSM', ribbon: [['#c0242f', 2], ['#e8c21a', 1], ['#c0242f', 2]] };
  }
  return null;
}

/** A senior uniformed rank: the head of the service, or one of its command ranks. */
const seniority = (job) => (/^chief$|^superintendent$|^director$/.test(job?.levelId ?? '') ? 'head' : /_cmd\d$|^deputyChief$/.test(job?.levelId ?? '') ? 'deputy' : null);

export const TopPostsModule = {
  id: 'topPosts',
  order: 30.9,
  setup(engine) {
    // Leaving the head of a service in the Crown's realms: the medal of the day and an order.
    engine.bus.on('career:separated', ({ ctx, job, reason }) => {
      if (!ctx || !job || /terminated|dismiss|fired|misconduct/i.test(reason ?? '')) return;
      const { state } = ctx;
      const service = serviceOfJob(job);
      const rank = seniority(job);
      if (!['police', 'fire'].includes(service) || !rank) return;
      const medal = serviceMedal(yearNow(state), service, cc(state));
      if (medal && !state.honors.some((h) => h.id === medal.id)) {
        addHonor(state, { ...medal, source: 'civil', icon: '🏅', prestige: 14, precedence: 45, citation: `For distinguished service in the ${service === 'police' ? 'police' : 'fire service'}.` });
        ctx.log(`On your retirement: the ${medal.name}.`, '🏅', 'honor');
      }
      const tiers = ORDERS[cc(state)]?.tiers ?? [];
      const t = tiers.find((x) => x.id === (rank === 'head' ? 'cbe' : 'obe')) ?? null;
      if (t && yearNow(state) >= 1917 && !state.honors.some((h) => h.tier === t.id)) award(ctx, cc(state), t);
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    if (!job || !isMinistry(job)) return;
    const c = cc(state);
    const y = yearNow(state);
    const sel = selection(c);
    const p = getProfession(job.professionId);
    // A political appointee goes with the government that appointed them.
    if (job.levelId === 'permSec' && sel.political && y % 4 === 1 && (job.sweptYear ?? 0) !== y) {
      job.sweptYear = y;
      if (rngOf(state).chance(0.55)) {
        if (sel.political === 'government' && c === 'DE') return leaveJob(ctx, 'Sent into temporary retirement (einstweiliger Ruhestand) by the new government, on a pension');
        ctx.log(`A new ${sel.political} named its own choice for your post.`, '🏛️', 'warn');
        return demote(ctx, `a new ${sel.political} named its own appointee`);
      }
      return;
    }
    // Only from the rung just below, after three years in it, with a strong record.
    if (job.levelId !== 'director' || (job.yearsInLevel ?? 0) < 3 || (job.performance ?? 0) < 80) return;
    if (state.prompts.some((x) => x.type === 'topPosts.appoint') || !rngOf(state).chance(0.12)) return;
    const top = levelById(p, 'permSec');
    if (!top) return;
    const title = job.titleMap?.permSec ?? top.title;
    ctx.prompt({ type: 'topPosts.appoint', icon: '🏛️', title: 'The Top Post', text: `${sel.by} ${sel.how}. The post: ${title}.`, options: [
      { id: 'accept', label: `🏛️ Accept: ${title}` },
      { id: 'decline', label: '🙅 Stay where you are' },
    ], data: { title } });
  },
  resolvers: {
    appoint(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'accept') return ctx.log('You turned the top post down. Someone else will run the department.', '🏛️', 'info');
      const job = state.career.job;
      const level = levelById(getProfession(job.professionId), 'permSec');
      if (!level) return;
      const was = level.appointed;
      level.appointed = false;
      try { promote(ctx, 'permSec'); } finally { level.appointed = was; }
      const c = cc(state);
      if (c === 'JP') ctx.log('As custom demands, the other members of your entry year left the ministry for posts outside.', '🎌', 'info');
      if (selection(c).knight && yearNow(state) >= 1900) {
        const t = (ORDERS.GB?.tiers ?? []).find((x) => x.id === 'knight');
        if (t && !state.honors.some((h) => h.tier === 'knight')) ctx.log('Permanent secretaries of the great departments are knighted in time: you can expect it in a future honours list.', '⚔️', 'info');
      }
    },
  },
};
