/**
 * Cards for the family in depth: brothers and sisters (twins, rivalry, their own lives) and the
 * family firm you were born into. Shown on the People tab, folded, only when there's something.
 */
import { esc, card, kv, chip } from '../Components.js';
import { ageOf } from '../../modules/people/People.js';
import { siblingsOf, word } from '../../modules/people/Siblinghood.js';
import { familyFirmOf, firmLabel, healthWord } from '../../modules/business/FamilyFirm.js';
import { underOneRoofCard } from './UnderOneRoofCard.js';
import { guardianshipCard } from './GuardianshipCard.js';
import { earlyYearsCard } from './EarlyYearsCard.js';

const rivalryWord = (r) => (r >= 65 ? 'fierce rivals' : r >= 40 ? 'competitive' : r >= 20 ? 'easy' : 'no rivalry left');

function siblingsCard(state) {
  const sibs = siblingsOf(state);
  if (!sibs.length) return '';
  const s = state.siblinghood ?? {};
  const rows = sibs.map((p) => {
    const L = p.sibLife ?? {};
    const bits = [`${ageOf(state, p)}`, rivalryWord(p.rivalry ?? 30)];
    if (L.wed) bits.push(L.divorced ? 'divorced' : `married to ${esc(L.spouseName ?? '—')}`);
    if (L.kids) bits.push(`${L.kids} child${L.kids === 1 ? '' : 'ren'}`);
    if (L.owes) bits.push('owes you money');
    return `<li>${p.twin ? chip(s.identical ? '👯 identical twin' : '👯 twin') : ''} <b>${esc(p.firstName)}</b> <small class="muted">your ${word(p)} · ${bits.join(' · ')}</small></li>`;
  }).join('');
  const past = (s.events ?? []).slice(-4).reverse().map((e) => `<li>${e.icon} <b>${e.year}</b> ${esc(e.text)}</li>`).join('');
  return card('Brothers & Sisters', `<ul class="history">${rows}</ul>${past ? `<ul class="history fine">${past}</ul>` : ''}`, { icon: '👫', summary: `${sibs.length}`, open: false });
}

function firmCard(state) {
  const f = familyFirmOf(state);
  if (!f || f.none) return '';
  const fate = { yours: 'Yours now', sold: 'Sold', sibling: 'Run by your sibling', closed: 'Closed', nationalised: 'Taken by the state' }[f.fate];
  const inside = (f.siblingsIn ?? []).map((id) => state.people.list.find((p) => p.id === id)?.firstName).filter(Boolean);
  return card(`The ${f.kind === 'farm' ? 'Family Farm' : 'Family Business'}`, kv([
    ['Name', esc(f.name)],
    ['Kind', esc(firmLabel(f))],
    ['In the family', `${f.gens} generation${f.gens === 1 ? '' : 's'}${f.fate === 'yours' ? ` (you are the ${f.gens + 1}${['st', 'nd', 'rd'][f.gens] ?? 'th'})` : ''}`],
    fate ? ['Now', `${fate}${f.endedYear ? ` (${f.endedYear})` : ''}`] : ['Doing', healthWord(f.health)],
    !fate ? ['You', f.you === 'in' ? 'You work there' : f.you === 'declined' ? 'You went your own way' : 'Not yet'] : null,
    inside.length ? ['Family working there', esc(inside.join(', '))] : null,
  ]), { icon: f.kind === 'farm' ? '🚜' : '🏪', open: false });
}

export const familyDepthCards = (state) => `${siblingsCard(state)}${firmCard(state)}${underOneRoofCard(state)}${guardianshipCard(state)}${earlyYearsCard(state)}`;
