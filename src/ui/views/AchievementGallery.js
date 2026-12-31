/**
 * The achievements gallery: every achievement on a shelf by category, folded (a shelf is drawn
 * only when opened), with what this life has unlocked, what any life has ever unlocked (the
 * trophy cabinet kept across lives), and how far along the locked ones are. Rare ones stay "???"
 * until someone earns them.
 */
import { esc, card, kv, disclosure, meter } from '../Components.js';
import { ACHIEVEMENTS, trophies, achievementPoints, lifeScore } from '../../modules/life/Achievements.js';

const TIER = { bronze: '🥉', silver: '🥈', gold: '🥇' };
export const SHELVES = [
  ['survival', '🕯️', 'Survival'],
  ['history', '📜', 'Living through history'],
  ['places', '🧭', 'Places'],
  ['careers', '🧰', 'Work and service'],
  ['fortune', '💰', 'Fortune'],
  ['public', '🏛️', 'Public life and the law'],
  ['family', '👪', 'Family and long life'],
  ['rare', '💎', 'Rare'],
  ['legacy', '♾️', 'Across your lives'],
];
/** The older achievements (life/Achievements.js, EraAchievements.js) have no category of their own. */
const OLD = {
  survival: 'survivor hungerYears',
  history: 'righteous freedomFighter goingNorth contractYears comingOut tvFirst firstVote moonLanding bothWars threeCenturies halley kittyHawk wallFell decimalDay euroDay coronation',
  places: 'expat citizenOfTheWorld',
  careers: 'graduate doctor licensed firstJob manager executive agencyHead lifer diagnostician clinicalLifesaver verdict silk enlisted combatVet general lifesaver moh decorated knighted peer',
  fortune: 'homeowner landlord millionaire decamillionaire billionaire founder bestInTown goalGetter tycoon debtFree',
  public: 'elected lawmaker leader judge rapSheet pardoned',
  family: 'married bigFamily grandparent ninety centenarian',
};
const OLD_CAT = Object.fromEntries(Object.entries(OLD).flatMap(([cat, ids]) => ids.split(' ').map((id) => [id, cat])));
export const categoryOf = (id) => ACHIEVEMENTS[id]?.cat ?? OLD_CAT[id] ?? 'history';

function row(state, id, a, all) {
  const mine = state.achievements?.[id];
  const ever = all[id];
  if (mine == null && !ever && a.hidden) return '<li class="muted">🔒 <b>???</b> <small>A rare achievement. Nobody has found it yet.</small></li>';
  let bar = '';
  if (mine == null && a.progress) {
    let p = null;
    try { p = a.progress(state); } catch { p = null; }
    if (p && p[0] > 0 && p[0] < p[1]) bar = meter(p[0], { max: p[1], tone: 'mid', label: `${p[0]} of ${p[1]}`, suffix: '' });
  }
  const note = mine != null ? ` · this life, age ${mine}` : ever ? ` · earned in ${ever.count} li${ever.count === 1 ? 'fe' : 'ves'}` : '';
  return `<li class="${mine != null ? '' : ever ? '' : 'muted'}">${mine != null || ever ? a.icon : '🔒'} <b>${esc(a.name)}</b> ${TIER[a.tier] ?? ''} <small>${esc(a.desc)}${note}</small>${bar}</li>`;
}

function shelf(state, cat, ids, all) {
  // This life's first, then the ones earned before, then the rest.
  const rank = (id) => (state.achievements?.[id] != null ? 0 : all[id] ? 1 : 2);
  return `<ul class="history">${ids.sort((x, y) => rank(x) - rank(y)).map((id) => row(state, id, ACHIEVEMENTS[id], all)).join('')}</ul>`;
}

export function galleryCard(state) {
  const all = trophies();
  const mine = state.achievements ?? {};
  const total = Object.keys(ACHIEVEMENTS).length;
  const by = {};
  for (const id of Object.keys(ACHIEVEMENTS)) (by[categoryOf(id)] ??= []).push(id);
  const shelves = SHELVES.filter(([cat]) => by[cat]?.length).map(([cat, icon, label]) => {
    const ids = by[cat];
    const ever = ids.filter((id) => all[id]).length;
    const now = ids.filter((id) => mine[id] != null).length;
    return disclosure(`ach-${cat}`, `${icon} ${label}${now ? ` · ${now} this life` : ''}`, () => shelf(state, cat, ids, all), { count: `${ever}/${ids.length}` });
  }).join('');
  const count = Object.keys(mine).length;
  return card(`Achievements · ${count}/${total}`, `${kv([['This life', `${count} unlocked · ${achievementPoints(state)} points`], ['All-time', `${Object.keys(all).filter((id) => ACHIEVEMENTS[id]).length} of ${total} ever unlocked`], ['Life score so far', String(lifeScore(state))]])}
    <p class="fine">Kept on this device across all your lives. Open a shelf to see what's left.</p>${shelves}`, { icon: '🏆', accent: 'yellow' });
}
