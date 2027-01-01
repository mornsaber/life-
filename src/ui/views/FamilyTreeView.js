/**
 * The family tree screen (People tab → Family Tree): the line of played lives, then your family by
 * generation (grandparents, parents, you and your siblings, marriages, children with their own
 * children). Each person is a tap target that opens their details (people:tree/<id>).
 *
 * Kept light for big families: the screen is only built when opened (a `when` row in MenuList),
 * each generation shows a handful and "show all" opens the full tree, and the played line shows
 * the latest generations with the earlier ones behind the same button.
 * Approximation: flags are drawn as they look in the year being played, not in each ancestor's day.
 */
import { esc, card, kv, money } from '../Components.js';
import { flagImg } from '../Flags.js';
import { subArg } from './MenuList.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { buildFamilyTree, familyTreeSize } from '../../modules/people/FamilyTree.js';
import { armsOf } from '../../modules/world/Heraldry.js';
import { armsSvg } from '../Arms.js';
import { personPortrait, civilianPortrait, figuresOn } from '../Civilian.js';
import { people } from '../../modules/people/People.js';

export const TREE_CAPS = { lineage: 5, row: 8, grandkids: 4 };
const TAB = 'people';
const ROW_ID = 'tree';

const years = (n) => (n.alive ? (n.born != null ? `b. ${n.born}` : '') : `${n.born ?? '?'}–${n.died ?? '?'}`);
const marks = (n) => [
  n.played ? '<span class="ft-mark ft-played" title="A life you played">▶</span>' : '',
  n.arms ? '<span class="ft-mark" title="Bore a coat of arms">🛡️</span>' : '',
  n.adopted ? '<span class="ft-tag">adopted</span>' : '',
  n.step ? '<span class="ft-tag">step</span>' : '',
  n.half ? '<span class="ft-tag">half</span>' : '',
  n.ended === 'divorced' ? '<span class="ft-tag">divorced</span>' : n.ended === 'widowed' ? '<span class="ft-tag">widowed</span>' : '',
].join('');

/** Their face, for someone in your life (the dead as they were at the end), or ''. */
function faceOf(state, n, cls = 'ft-face') {
  if (!state || !figuresOn()) return '';
  if (n.you) { const svg = civilianPortrait(state); return svg ? `<span class="${cls}">${svg}</span>` : ''; }
  const p = people(state).find((x) => x.id === n.id);
  if (!p) return '';
  const now = state.character.birthYear + state.character.age;
  const age = p.alive ? null : p.diedAge ?? n.age ?? null;
  const y = p.alive ? now : n.died ?? (age != null && n.born != null ? n.born + age : now);
  return personPortrait(state, p, { y, age, cls });
}

/** One person: a tap target. */
function nodeHtml(n, flags, state = null) {
  flags[n.country] ??= flagImg(n.country) || '';
  const cls = ['ft-node', n.played ? 'played' : '', n.you ? 'you' : '', n.alive ? '' : 'gone'].filter(Boolean).join(' ');
  return `<button class="${cls}" data-action="ui.sub" data-arg="${esc(subArg(TAB, ROW_ID, n.id))}" aria-label="${esc(`${n.name}, ${n.relation}`)}">
    ${faceOf(state, n)}<span class="ft-name">${flags[n.country]} ${esc(n.you ? n.name : n.plain ?? n.name)}${n.alive ? '' : ' 🕯️'}</span>
    <small class="ft-rel">${esc(n.relation)}${n.married ? ` · ⚭ ${n.married}` : ''}</small>
    <small class="ft-years">${esc(years(n))}</small>
    ${n.occupation ? `<small class="ft-job">${esc(n.occupation)}</small>` : ''}
    ${marks(n) ? `<span class="ft-marks">${marks(n)}</span>` : ''}
  </button>`;
}

const more = (hidden, what) => (hidden > 0 ? `<button class="ft-more btn tiny ghost" data-action="ui.sub" data-arg="${esc(subArg(TAB, ROW_ID, 'all'))}">+${hidden} more ${esc(what)}</button>` : '');

/** The tree itself; `all` lifts the caps. */
export function familyTreeHtml(state, { all = false } = {}) {
  const t = buildFamilyTree(state);
  const flags = {};
  const cap = (list, n) => (all ? list : list.slice(0, n));
  // The line of played lives, founder to you.
  const lin = all ? t.lineage : t.lineage.slice(-TREE_CAPS.lineage);
  const earlier = t.lineage.length - lin.length;
  const line = t.lineage.length > 1 ? `<h4 class="sub">The line of lives you played</h4>
    <div class="ft-row ft-line">${earlier ? more(earlier, earlier === 1 ? 'earlier life' : 'earlier lives') : ''}${lin.map((n) => nodeHtml(n, flags, state)).join('<span class="ft-arrow" aria-hidden="true">→</span>')}</div>` : '';
  const rows = t.rows.map((r) => {
    if (r.id === 'kids') {
      const shown = cap(r.people, TREE_CAPS.row);
      const branches = shown.map((k) => {
        const gks = cap(k.kids ?? [], TREE_CAPS.grandkids);
        const hiddenGk = (k.kids?.length ?? 0) - gks.length;
        return `<div class="ft-branch">${nodeHtml(k, flags, state)}${k.otherParent && k.halfLine ? `<small class="ft-with">with ${esc(k.otherParent.name)}</small>` : ''}${gks.length ? `<div class="ft-sub">${gks.map((g) => nodeHtml(g, flags, state)).join('')}${more(hiddenGk, 'grandchildren')}</div>` : ''}</div>`;
      }).join('');
      return `<h4 class="sub">${esc(r.label)}</h4><div class="ft-row ft-branches">${branches}${more(r.people.length - shown.length, 'children')}</div>`;
    }
    const shown = cap(r.people, TREE_CAPS.row);
    return `<h4 class="sub">${esc(r.label)}</h4><div class="ft-row">${shown.map((n) => nodeHtml(n, flags, state)).join('')}${more(r.people.length - shown.length, 'relatives')}</div>`;
  }).join('<div class="ft-link" aria-hidden="true"></div>');
  const legend = '<p class="fine">▶ a life you played · 🛡️ bore arms · 🕯️ died · tap anyone for more. Half-siblings share one parent; step-relations came by marriage.</p>';
  return `<div class="ftree">${line}${rows}</div>${legend}`;
}

/** The card the People tab's Family Tree row opens. */
export function familyTreeCard(state) {
  if (!state.people) return '';
  const gen = state.lineage?.generation ?? 1;
  return card('Family Tree', familyTreeHtml(state), { icon: '🌳', summary: gen > 1 ? `Generation ${gen}` : '' });
}

/** The menu row for the People tab: built only when opened. */
export function familyTreeRow(state) {
  return {
    id: ROW_ID, icon: '🌳', title: 'Family Tree',
    when: () => Boolean(state.people),
    sub: () => { const gen = state.lineage?.generation ?? 1; const n = familyTreeSize(state); return `${n} ${n === 1 ? 'person' : 'people'}${gen > 1 ? ` · generation ${gen} of the ${state.character.lastName} line` : ''}`; },
    html: () => familyTreeCard(state),
    child: (id) => familyTreeChild(state, id),
  };
}

/** A sub-screen of the tree: the whole tree ('all') or one person. */
export function familyTreeChild(state, id) {
  if (id === 'all') return { icon: '🌳', title: 'The Whole Family', html: familyTreeHtml(state, { all: true }) };
  const t = buildFamilyTree(state);
  const n = t.byId.get(id);
  if (!n) return null;
  return { icon: n.played ? '▶' : '👤', title: n.name, html: personDetail(state, n, t) };
}

function personDetail(state, n, t) {
  const country = COUNTRIES[n.country]?.name ?? n.country;
  const rel = (other) => `<button class="btn tiny ghost" data-action="ui.sub" data-arg="${esc(subArg(TAB, ROW_ID, other.id))}">${esc(other.plain ?? other.name)}</button>`;
  const parent = n.parentId ? t.byId.get(n.parentId) : null;
  const otherParent = n.otherParent ? t.byId.get(n.otherParent.id) : null;
  const kids = n.kids?.length ? n.kids.map(rel).join(' ') : '';
  const ancestor = n.ancestorId ? t.byId.get(n.ancestorId) : null;
  const ancKids = (n.children ?? []).map((k) => `${k.heir ? '<b>▶ ' : ''}${esc(k.name)}${k.heir ? '</b>' : ''}${k.adopted ? ' (adopted)' : ''}${k.alive ? '' : ' 🕯️'}`).join(', ');
  const spouses = (n.spouses ?? []).map((s) => `${esc(s.name)}${s.ended ? ` (${s.ended})` : ''}`).join('; ');
  let shield = '';
  if (n.you && n.arms) { try { shield = `<div class="ft-arms">${armsSvg(armsOf(state), { size: 96 })}</div>`; } catch { shield = ''; } }
  const body = kv([
    ['Relation', esc(n.relation)],
    ['Born', `${n.born ?? '—'}${n.alive && n.age != null ? ` (age ${n.age})` : ''}`],
    n.alive ? null : ['Died', `${n.died ?? '—'}${n.age != null ? ` at ${n.age}` : ''}${n.cause ? ` · ${esc(n.cause)}` : ''}`],
    ['Country', `${flagImg(n.country) || ''} ${esc(country)}`],
    n.occupation ? ['Occupation', esc(n.occupation)] : null,
    n.epithet ? ['Remembered as', `<i>${esc(n.epithet)}</i>`] : null,
    n.played ? ['Played', `Generation ${n.generation}${n.you ? ' (this life)' : ''}`] : null,
    n.married ? ['Married', `${n.married}${n.endedYear ? `–${n.endedYear}` : ''}${n.ended ? ` · ${n.ended}` : ''}`] : null,
    n.netWorth != null ? ['Left', money(n.netWorth)] : null,
    n.arms ? ['Arms', 'Bore a coat of arms'] : null,
    n.adopted ? ['Adopted', 'Yes'] : null,
    n.step ? ['Step-relation', 'By marriage'] : null,
    n.half ? ['Half-sibling', 'Shares one parent with you'] : null,
    parent ? ['Parent', rel(parent)] : null,
    otherParent ? ['Other parent', `${rel(otherParent)}${n.otherParent.ex ? ' (former spouse)' : ''}`] : n.otherParent ? ['Other parent', esc(n.otherParent.name)] : null,
    spouses ? ['Married to', spouses] : null,
    ancKids ? ['Children', ancKids] : kids ? ['Children', kids] : null,
  ]);
  const facts = n.facts?.length ? `<ul class="history">${n.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : '';
  const also = ancestor ? `<p class="fine">${rel(ancestor)} in the line of lives you played.</p>` : '';
  const face = faceOf(state, n, 'ft-portrait');
  return `${face}${shield}${body}${facts}${also}`;
}
