/**
 * Purges of the officer corps, where history had them, for anyone serving in that country's own
 * forces at the time:
 *
 *   RU 1937–38   the Great Purge of the Red Army: three of five marshals, most corps and division
 *                commanders, tens of thousands of officers dismissed, many shot.
 *   DE 1944      after the July Plot: officers named or suspected, the People's Court.
 *   TR 1960      the junta retired 235 generals and some five thousand officers (EMİNSU).
 *   CN 1967–71   the Cultural Revolution in the PLA; the Lin Biao affair of 1971.
 *   IR 1979–80   the Islamic Revolution: the Shah's generals tried and shot, the officer corps purged.
 *   TR 2016–17   after the failed coup: thousands of officers dismissed and arrested.
 *
 * Odds rise with rank (the purges fell hardest on the senior officers). A denunciation names you:
 * denounce others yourself, keep silent and take your chances, or (where there is a border to
 * cross) get out. The odds are a game's, not history's tallies.
 *
 * state.military.purged = [{ id, year, outcome }]
 */
import { Random, clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { discharge, rankOf } from './MilitaryEngine.js';

/** [id, nation, from, to, name, base yearly odds for an officer, enlisted too?, what it was]. */
export const PURGES = [
  { id: 'greatPurge', nation: 'RU', from: 1937, to: 1938, name: 'the purge of the Red Army', odds: 0.16, enlisted: false, what: 'The NKVD is arresting officers by the hundred: Tukhachevsky and seven other commanders were shot in June 1937.' },
  { id: 'julyPlot', nation: 'DE', from: 1944, to: 1945, name: 'the purge after the July Plot', odds: 0.05, enlisted: false, what: 'After the bomb in the Wolf\u2019s Lair, the Gestapo is going through every staff that knew the plotters.' },
  { id: 'eminsu', nation: 'TR', from: 1960, to: 1960, name: 'the junta\u2019s retirement of the officer corps', odds: 0.2, enlisted: false, what: 'The National Unity Committee is retiring generals by the hundred, and colonels after them.' },
  { id: 'culturalRevolution', nation: 'CN', from: 1967, to: 1971, name: 'the Cultural Revolution in the army', odds: 0.07, enlisted: true, what: 'Red Guards and rival factions are denouncing officers; after Lin Biao\u2019s fall, his men go too.' },
  { id: 'iranRevolution', nation: 'IR', from: 1979, to: 1980, name: 'the purge of the Shah\u2019s officers', odds: 0.22, enlisted: false, what: 'The revolutionary courts are trying the Shah\u2019s generals; the rest of the officer corps is being screened.' },
  { id: 'turkey2016', nation: 'TR', from: 2016, to: 2017, name: 'the purge after the failed coup', odds: 0.12, enlisted: true, what: 'After the night of 15 July, lists of suspected G\u00fclenists run to thousands of officers.' },
];

const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x51d + 0x2e)) >>> 0);

/** The purge under way for this service member now, or null. */
export function purgeFor(state, svc = state.military?.service) {
  if (!svc || !svc.nation || svc.component === 'reserve') return null;
  const y = yearNow(state);
  return PURGES.find((p) => p.nation === svc.nation && y >= p.from && y <= p.to && (p.enlisted || svc.track !== 'enlisted')) ?? null;
}

/** This year's odds of being named: higher for the senior officers. */
export function purgeOdds(state, p, svc = state.military.service) {
  const r = rankOf(svc);
  const seniority = r.max ? r.grade / r.max : 0.3;
  return clamp(p.odds * (0.5 + seniority * 1.5), 0.01, 0.6);
}

export const PurgesModule = {
  id: 'purges',
  order: 31.2,
  onAgeUp(ctx) {
    const { state } = ctx;
    const svc = state.military?.service;
    const p = purgeFor(state, svc);
    if (!p || yearlyCount(state, 'purges.named') || state.prompts.some((q) => q.type === 'purges.named')) return;
    const rng = sideRng(state);
    if (!rng.chance(purgeOdds(state, p, svc))) return;
    bumpYearly(state, 'purges.named');
    ctx.prompt({
      type: 'purges.named', icon: '📋', title: 'Your Name on a List',
      text: `${p.what} A fellow officer warns you quietly: your name has come up.`,
      options: [
        { id: 'denounce', label: '🗣️ Name others before they name you', hint: 'You may keep your post. They won\u2019t.' },
        { id: 'silent', label: '🤐 Keep your head down and your mouth shut', hint: 'Your record may speak for you. It may not.' },
        { id: 'flee', label: '🧳 Get out of the country', hint: 'Desertion, and exile' },
      ],
      data: { purge: p.id },
    });
  },
  resolvers: {
    named(ctx, data, optionId) {
      const { state } = ctx;
      const p = PURGES.find((x) => x.id === data.purge);
      const svc = state.military?.service;
      if (!p || !svc) return;
      const rng = sideRng(state);
      const record = (outcome) => (state.military.purged ??= []).push({ id: p.id, year: yearNow(state), outcome });
      if (optionId === 'denounce') {
        ctx.stat('happiness', -10);
        ctx.stat('stress', 6);
        record('denounced others');
        ctx.log(`You gave names. Two of them were arrested that month. You kept your post through ${p.name}.`, '🗣️', 'warn');
        return;
      }
      if (optionId === 'flee') {
        record('fled');
        ctx.log(`You got out during ${p.name}, with what you could carry. At home you were struck off as a deserter.`, '🧳', 'bad');
        discharge(ctx, 'dishonorable', `Deserted during ${p.name}.`);
        ctx.emit('legal:offense', { offenseId: 'antiState', context: `desertion during ${p.name}`, caught: false, evidence: 0.5 });
        return;
      }
      const fate = rng.next();
      if (fate < 0.45) {
        record('survived');
        ctx.log(`You said nothing and did your duty. The lists moved past you, this time.`, '🤐', 'info');
      } else if (fate < 0.8) {
        record('dismissed');
        ctx.log(`You were dismissed from the service in ${p.name}, without a pension.`, '📋', 'bad');
        discharge(ctx, 'oth', `Dismissed in ${p.name}.`);
      } else {
        record('arrested');
        ctx.log(`They came for you before dawn. You were arrested in ${p.name}.`, '⛓️', 'bad');
        discharge(ctx, 'dishonorable', `Arrested in ${p.name}.`);
        ctx.emit('legal:offense', { offenseId: 'antiState', context: p.name, caught: true, evidence: 0.8 });
      }
    },
  },
};
