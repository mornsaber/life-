/**
 * Working for the state's companies when history came for them (their names, and who bought them,
 * are in world/Ownership.js):
 *
 *   Britain   the miners' strike (March 1984 to March 1985): out with the NUM for a year without pay, or
 *             through the picket lines; then the pit closures, a few each year to 1994 (31 pits named
 *             in October 1992).
 *   Japan     the breakup of Japanese National Railways (April 1987) into the JR companies: most staff
 *             went to JR, but members of the militant Kokurō union were sent to "people's activity
 *             centres" and dismissed in 1990.
 *   Germany   the Treuhandanstalt (1990–94) sold or closed the East's state enterprises: some four
 *             million jobs went.
 *   Share offers  the privatisations sold to the public: British Telecom (1984), "Tell Sid" British Gas
 *             (1986), Japan's NTT (1987), France's Saint-Gobain and Paribas (1986–87).
 */
import { clamp } from '../../core/Random.js';
import { yearNow, getEraState } from './Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { leaveJob } from '../career/CareerEngine.js';
import { sideRng } from '../org/Organizations.js';
import { stateIdHook } from '../life/StateIdHook.js';

const EAST = ['DE-SN', 'DE-TH', 'DE-BB', 'DE-ST', 'DE-MV'];
const isStateJob = (job) => job?.employer?.ownership === 'state';
const tplOf = (job) => { const p = getProfession(job.professionId); return p?.template ?? p?.id; };

/** Privatisation share offers: [cc, year, name, how many years until it is worth what, multiple]. */
export const SHARE_OFFERS = [
  ['GB', 1984, 'British Telecom', 3, 1.9], ['GB', 1986, 'British Gas ("Tell Sid")', 3, 1.4], ['GB', 1987, 'British Airways', 3, 1.3],
  ['JP', 1987, 'NTT', 2, 0.7], ['FR', 1986, 'Saint-Gobain', 2, 1.3], ['FR', 1987, 'Paribas', 2, 1.1], ['DE', 1996, 'Deutsche Telekom', 4, 0.6],
];

function minersStrike(ctx, job, y) {
  const { state } = ctx;
  if (y === 1984 && !state.prompts.some((p) => p.type === 'stateEnterprises.strike')) {
    ctx.prompt({ type: 'stateEnterprises.strike', icon: '⛏️', title: 'The Miners\' Strike', text: 'The Coal Board has announced twenty pit closures and twenty thousand jobs. The NUM has called the men out, without a national ballot. Flying pickets are at the gates.', options: [
      { id: 'out', label: '✊ Come out with the union', hint: 'A year without pay; soup kitchens and the hardship fund' },
      { id: 'work', label: '🚶 Go through the picket line', hint: 'Called a scab for the rest of your life' },
    ] });
  }
  // The closures after the strike: a few pits a year, the 31 of October 1992, privatisation in 1994.
  if (y > 1985 && y <= 1994 && sideRng(state).chance(y === 1992 ? 0.5 : 0.12)) {
    ctx.log(y === 1992 ? 'Your pit was one of the 31 that British Coal named for closure in October.' : 'The Board closed your pit. The cage came up for the last time.', '⛏️', 'bad');
    ctx.earn(Math.round((job.salary ?? 0) * 0.6), 'Redundancy pay (British Coal)');
    leaveJob(ctx, 'Made redundant when the pit closed');
  }
}

function jnrBreakup(ctx) {
  const { state } = ctx;
  if (state.prompts.some((p) => p.type === 'stateEnterprises.jnr')) return;
  const kokuro = Boolean(state.unions?.mine);
  ctx.prompt({ type: 'stateEnterprises.jnr', icon: '🚄', title: 'The End of JNR', text: `On 1 April Japanese National Railways becomes six regional passenger companies and a freight company. Not everyone will be taken on: the new companies are choosing their staff, and members of Kokurō are not being chosen.${kokuro ? ' You are a union member.' : ''}`, options: [
    { id: 'jr', label: '🚄 Join JR', hint: kokuro ? 'Leave Kokurō for a company union first' : 'Most staff go across' },
    { id: 'kokuro', label: '✊ Stand with Kokurō', hint: 'The people\'s activity centres, then dismissal in 1990' },
  ] });
}

function treuhand(ctx, job, y) {
  const { state } = ctx;
  if (!sideRng(state).chance(y === 1991 ? 0.35 : 0.2)) return;
  const sold = sideRng(state).chance(0.35);
  if (sold) { ctx.log(`The Treuhandanstalt sold ${job.employer.name} to a western buyer. Two thirds of the staff were let go; you kept your job, on western terms.`, '🏭', 'warn'); job.treuhand = 'sold'; return; }
  ctx.log(`The Treuhandanstalt closed ${job.employer.name}. You joined the queue at the Arbeitsamt with half the town.`, '🏭', 'bad');
  ctx.earn(Math.round((job.salary ?? 0) * 0.3), 'Severance (Sozialplan)');
  leaveJob(ctx, 'Closed by the Treuhandanstalt');
}

function shareOffers(ctx, y) {
  const { state } = ctx;
  const cc = state.character.countryId ?? 'US';
  state.publicService ??= {};
  // Shares you bought, when they're worth selling.
  for (const h of state.publicService.shares ?? []) if (!h.sold && y >= h.sellYear) { h.sold = true; ctx.earn(Math.round(h.cost * h.mult), `Sold your ${h.name} shares`); ctx.log(h.mult >= 1 ? `You sold your ${h.name} shares for ${Math.round((h.mult - 1) * 100)}% more than you paid.` : `You sold your ${h.name} shares at a loss: ${Math.round((1 - h.mult) * 100)}% down.`, '📈', h.mult >= 1 ? 'good' : 'warn'); }
  const offer = SHARE_OFFERS.find(([c, yr]) => c === cc && yr === y);
  if (!offer || state.character.age < 18 || state.prompts.some((p) => p.type === 'stateEnterprises.shares') || (state.publicService.offers ?? []).includes(offer[2])) return;
  state.publicService.offers = [...(state.publicService.offers ?? []), offer[2]];
  const cost = Math.round(clamp((state.finances.cash ?? 0) * 0.1, 0, (state.career?.job?.salary ?? 20000) * 0.1) / 10) * 10;
  if (cost < 50) return;
  ctx.prompt({ type: 'stateEnterprises.shares', icon: '📈', title: `${offer[2]} Shares`, text: `The government is selling ${offer[2]} to the public, with adverts everywhere and a discount for small investors. Millions who have never owned a share are applying.`, options: [
    { id: 'buy', label: `📈 Apply for $${cost.toLocaleString()} of shares` },
    { id: 'no', label: '🙅 Not for you' },
  ], data: { name: offer[2], cost, years: offer[3], mult: offer[4] } });
}

export const StateEnterprisesModule = {
  id: 'stateEnterprises',
  order: 30.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    const cc = state.character.countryId ?? 'US';
    shareOffers(ctx, y);
    const job = state.career?.job;
    if (!isStateJob(job)) return;
    const t = tplOf(job);
    if (cc === 'GB' && t === 'coalMining' && y >= 1984 && y <= 1994) minersStrike(ctx, job, y);
    else if (cc === 'JP' && ['railroad', 'steamRailway'].includes(t) && y === 1987) jnrBreakup(ctx);
    else if (cc === 'DE' && y >= 1990 && y <= 1994 && !job.treuhand && EAST.includes(stateIdHook.of(getEraState() ?? state))) treuhand(ctx, job, y);
  },
  resolvers: {
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (optionId === 'out') {
        ctx.spend(Math.round((job?.salary ?? 0) * 0.85), 'A year on strike without pay', { allowDebt: true });
        ctx.stat('happiness', -8); ctx.stat('stress', 15);
        if (state.unions?.mine) state.unions.mine.standing = Math.min(100, state.unions.mine.standing + 15);
        return ctx.log('You stayed out until the march back to work in March 1985, behind the colliery band. The union lost; the village held together.', '✊', 'milestone');
      }
      if (job) job.coworkers = Math.max(0, (job.coworkers ?? 50) - 40);
      ctx.stat('happiness', -6);
      return ctx.log('You went in on the bus through the pickets, with the police lines either side. In your village some never spoke to you again.', '🚶', 'warn');
    },
    jnr(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'jr') {
        // Leaving Kokurō for a company union (the yearly union sync drops the old membership).
        if (state.career.job?.unionMember) { state.career.job.unionMember = false; state.career.job.unionUnit = null; }
        if (state.career.job) state.career.job.employer.name = state.career.job.employer.name.replace(/Japanese National Railways/, sideRng(state).pick(['JR East', 'JR Central', 'JR West', 'JR Kyushu']));
        return ctx.log('You went across to JR. The uniform changed, and the trains began to run on time and at a profit.', '🚄', 'info');
      }
      ctx.log('You stood with Kokurō. They sent you to a "people\'s activity centre" to sit in a room for three years; in 1990 the JNR Settlement Corporation dismissed you.', '✊', 'bad');
      return leaveJob(ctx, 'Dismissed with the Kokurō members after the JNR breakup');
    },
    shares(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'buy') return undefined;
      if (!ctx.spend(data.cost, `${data.name} share application`)) return ctx.log('You couldn\'t find the money in time.', '📈', 'muted');
      state.publicService.shares = [...(state.publicService.shares ?? []), { name: data.name, cost: data.cost, mult: data.mult, sellYear: yearNow(state) + data.years }];
      return ctx.log(`You applied for ${data.name} shares and were allotted your stake.`, '📈', 'info');
    },
  },
};
