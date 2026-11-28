/**
 * Coming home, by the laws of the country you come home to.
 *
 *   the name   what a mind broken by war is called follows what the age has learned: "nervous
 *              exhaustion" before the great wars, "shell shock" after the first, "war neurosis"
 *              once it is recognised, PTSD once medicine has the words for it. Until the law
 *              recognises it there is no pension, and the medical board may call it cowardice
 *   benefits   war pensions and a veterans' charter (education, a cheap loan for a house) are laws
 *              passed after a war (industry/IndustryPolicy.js); where they are missing, veterans
 *              organise and march for them, and you can march too
 *   the vote   veterans' associations count at elections: candidates court them
 *
 * Its own random stream.
 *
 * state.afterService = { association, marched, board }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { enact } from '../politics/Laws.js';
import { emergent, namedWars, techKnown } from '../industry/IndustryEngine.js';
import { setPtsdLabel, getCondition } from '../health/Conditions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6007) ^ (state.character.age * 541 + 0xa5e)) >>> 0);
const law = (state, id) => statuteIn(state, id, cc(state));

/** What the age calls it. */
export function ptsdName(state) {
  const y = yearNow(state);
  if (!state.industry || !emergent(state)) return y < 1915 ? 'Nervous exhaustion' : y < 1940 ? 'Shell shock' : y < 1980 ? 'Combat fatigue' : 'PTSD';
  const wars = Object.values(namedWars(state)).filter((w) => w.until != null && w.until <= y).length;
  if (law(state, 'combatStressRecognised')) return techKnown(state, 'personalComputer') ? 'PTSD' : 'War neurosis';
  return wars ? 'Shell shock' : 'Nervous exhaustion';
}
const served = (state) => (state.military?.history ?? []).length > 0 && !state.military?.service;
const combat = (state) => (state.military?.history ?? []).some((h) => (h.deployments ?? 0) > 0);

export const AfterServiceModule = {
  id: 'afterService',
  order: 28.6,
  init(state) { if (state?.character) setPtsdLabel(ptsdName(state)); },
  onAgeUp(ctx) {
    const { state } = ctx;
    setPtsdLabel(ptsdName(state));
    if (!served(state) || state.prompts.some((p) => p.type.startsWith('afterService.'))) return;
    const a = (state.afterService ??= {});
    const rng = rngOf(state);
    const y = yearNow(state);
    // A shaken veteran before the law recognises it: the medical board.
    const ptsd = getCondition(state, 'ptsd');
    if (ptsd && !ptsd.remission && !law(state, 'combatStressRecognised') && !a.board && rng.chance(0.5)) {
      a.board = y;
      return void ctx.prompt({ type: 'afterService.board', icon: '🌫️', title: 'The Medical Board', text: `You shake, you cannot sleep, a door slamming puts you on the floor. The board calls it ${ptsdName(state).toLowerCase()}, and one of them, "lack of moral fibre". There is no pension for it in law.`, options: [
        { id: 'appeal', label: '📝 Appeal, with a doctor who believes you', hint: 'Long, and it may be refused' },
        { id: 'hide', label: '🤐 Say nothing more and get on with it', hint: 'The drink helps, for a while' },
        { id: 'talk', label: '🫂 Find the other men who came back like you', hint: 'No cure, but company' },
      ], data: {} });
    }
    // Join the veterans' association.
    if (!a.association && combat(state) && rng.chance(0.2)) {
      return void ctx.prompt({ type: 'afterService.join', icon: '🎖️', title: 'The Veterans\' Association', text: 'The local branch of the veterans\' association meets in a hall behind the church: a bar, a welfare fund, a parade on remembrance day, and a voice with the politicians.', options: [
        { id: 'join', label: '🎖️ Join', hint: 'Dues, comradeship, a vote that counts' },
        { id: 'no', label: '🚪 Leave the war behind you' },
      ], data: {} });
    }
    // March for the benefits the law doesn't give.
    const missing = ['warPensions', 'veteransBenefits', 'combatStressRecognised'].filter((id) => !law(state, id));
    if (a.association && missing.length && emergent(state) && (a.marched ?? -99) < y - 6 && rng.chance(0.25)) {
      a.marched = y;
      const want = missing[0];
      return void ctx.prompt({ type: 'afterService.march', icon: '🪧', title: 'The Veterans March', text: `The association is marching on the capital for ${{ warPensions: 'pensions for the disabled and the widows', veteransBenefits: 'a charter for the men coming home: training, loans, work', combatStressRecognised: 'the men broken in the mind to be treated as wounded' }[want]}.`, options: [
        { id: 'march', label: '🪧 March with them', hint: 'In your medals' },
        { id: 'stay', label: '🏠 Stay home' },
      ], data: { want } });
    }
  },
  resolvers: {
    board(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      if (optionId === 'appeal') {
        ctx.stat('stress', 6);
        if (rng.chance(0.3)) { const c = getCondition(state, 'ptsd'); if (c) c.serviceConnected = true; return ctx.log('A doctor stood up for you before the appeal tribunal. They granted a small pension, as if for a wound.', '📝', 'good'); }
        return ctx.log('The appeal was refused: "no physical injury". The doctor apologised to you on the steps.', '📝', 'bad');
      }
      if (optionId === 'talk') { ctx.stat('happiness', 4); ctx.stat('stress', -4); return ctx.log('You found the others: in a pub back room on Thursdays, men who knew without being told.', '🫂', 'good'); }
      ctx.stat('stress', 5);
      ctx.log('You said nothing more. You got on with it, mostly.', '🤐', 'info');
    },
    join(ctx, data, optionId) {
      if (optionId !== 'join') return ctx.log('You left the war behind you, as far as it would let you.', '🚪', 'info');
      (ctx.state.afterService ??= {}).association = yearNow(ctx.state);
      ctx.stat('happiness', 3);
      ctx.log('You joined the veterans\' association. Friday nights at the hall, and a parade in your medals every year.', '🎖️', 'good');
    },
    march(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'march') return ctx.log('You stayed home and read about the march in the papers.', '🏠', 'info');
      ctx.stat('happiness', 2);
      const rng = rngOf(state);
      if (rng.chance(0.3)) {
        enact(state, { level: 'federal', where: cc(state) === 'US' ? null : cc(state), lawId: data.want, value: true, sponsor: 'the government', age: state.character.age });
        ctx.emit('news:story', { tier: 'national', headline: 'After the veterans\' march, the government gives way', weight: 7, icon: '🎖️' });
        return ctx.log('Tens of thousands of veterans in their medals filled the square. Within the year the government gave way, and the law was passed.', '🪧', 'milestone');
      }
      ctx.log('You marched in your medals with tens of thousands of others. The government thanked you for your service and changed nothing, yet.', '🪧', 'info');
    },
  },
};
