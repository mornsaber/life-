/**
 * Challenge lives on screen: today's and this week's challenge on the new-life screen (one tap to
 * play), and the result when the life ends: won or failed, the score, your best, the streak.
 */
import { esc, card, chip, button, kv } from '../Components.js';
import { datedSpec, DATED_CHALLENGES } from '../../modules/life/achievements/DatedChallenges.js';
import { bestFor, dailyStreak } from '../../modules/life/achievements/ChallengeLives.js';
import { challengeLog } from '../../modules/life/achievements/Ledger.js';
import { COUNTRIES } from '../../modules/world/Countries.js';

const flag = (cc) => COUNTRIES[cc]?.flag ?? '';

/** The new-life screen's challenge panel (inside the new-life form). */
export function datedChallengesPanel() {
  const rows = ['daily', 'weekly'].map((kind) => {
    const spec = datedSpec(kind);
    const best = bestFor(spec.key, kind);
    return `<div class="dated-challenge"><p><b>${DATED_CHALLENGES[kind].icon} ${DATED_CHALLENGES[kind].name}</b> ${flag(spec.scenario.countryId)} ${esc(spec.text)}${best ? ` ${chip(best.won ? `🏆 Best ${best.score}` : `Best ${best.score}`, best.won ? 'green' : '')}` : ''}</p>
      ${button(kind === 'daily' ? '▶ Play today\'s challenge' : '▶ Play this week\'s challenge', 'engine.newLife', { arg: kind, variant: 'small' })}</div>`;
  }).join('');
  const streak = dailyStreak();
  return `<div class="dated-challenges"><h3 class="form-step">🎯 Or play a challenge life${streak ? ` · 🔥 ${streak}-day streak` : ''}</h3>${rows}
    <p class="fine">The same start and goal for everyone: a new one every day at midnight UTC, and a harder one every Monday. Worked out on this device from the date; nothing is sent anywhere.</p></div>`;
}

/** At death: how the challenge went. */
export function challengeResultCard(state) {
  const ch = state.challenge;
  if (!ch?.spec || !['daily', 'weekly'].includes(ch.id)) return '';
  const won = ch.status === 'won';
  const score = ch.result?.score ?? 0;
  const best = bestFor(ch.spec.key, ch.spec.kind);
  const past = challengeLog().history.filter((e) => e.kind === ch.spec.kind).slice(-5).reverse();
  const streak = ch.spec.kind === 'daily' ? dailyStreak() : 0;
  return `<div class="layout single">${card(won ? 'Challenge won' : 'Challenge failed', `<p>${esc(ch.spec.text)}</p>
    <p>${won ? chip(`🏆 Won at ${ch.at}`, 'green') : chip(`💔 ${esc(ch.reason ?? 'Not this time')}`, 'bad')} ${chip(`⭐ Score ${score}`)}</p>
    ${kv([best ? ['Your best', `${best.score}${best.won ? ' (won)' : ''}`] : null, streak ? ['Daily streak', `🔥 ${streak} day${streak === 1 ? '' : 's'}`] : null])}
    ${past.length > 1 ? `<ul class="history">${past.map((e) => `<li>${e.won ? '🏆' : '·'} <small>${esc(e.key)}: ${esc(e.text)}</small> ${chip(String(e.score))}</li>`).join('')}</ul>` : ''}`, { icon: ch.spec.kind === 'weekly' ? '🗓️' : '📅', accent: won ? 'green' : 'yellow', fold: false })}</div>`;
}
