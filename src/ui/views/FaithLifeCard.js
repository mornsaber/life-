/**
 * Community tab: "Your Congregation" — the people of your congregation, a marriage across faiths,
 * and the church tax (community/FaithLife.js). Folded; shown only when there's something to say.
 */
import { card, esc, kv } from '../Components.js';
import { faithLifeSummary } from '../../modules/community/FaithLife.js';

const CHILDREN = { mine: 'in your faith', theirs: 'in your spouse\'s faith', both: 'in both', decline: 'to choose for themselves' };

export function faithLifeCard(state) {
  const s = faithLifeSummary(state);
  if (!s) return '';
  const L = s.cong?.leader;
  const rows = [
    L ? [esc(L.role.replace(/ \(.*$/, '').replace(/^the /, '').replace(/^./, (ch) => ch.toUpperCase())), esc(s.full(L))] : null,
    ...(s.cong?.lay ?? []).map((p) => [esc(p.role.replace(/^the /, '').replace(/^./, (ch) => ch.toUpperCase())), esc(`${p.firstName} ${p.lastName}`)]),
    s.spouse ? ['Your spouse', esc(`${s.spouse.name}, raised ${s.spouse.tradition}`)] : null,
    s.children ? ['The children', esc(`raised ${CHILDREN[s.children] ?? s.children}`)] : null,
    s.tax ? [esc(s.tax.label), esc(s.tax.on === 'tax' ? `${Math.round(s.tax.rateNow * 100)}% of your income tax, until you leave formally` : 'a share of your income, until you leave formally')] : null,
    s.leftChurch ? ['Left the church', `formally, in ${s.leftChurch}`] : null,
  ];
  return card('Your Congregation', kv(rows), { icon: '👥', open: false, summary: L ? esc(s.full(L)) : undefined });
}
