/**
 * Your spouse's work, where you already look (people/SpouseWork.js): one line and two buttons
 * on the People tab's partner card, one line in the Money tab's last year.
 */
import { esc, money, button, perYear } from '../Components.js';
import { spouseOf } from '../../modules/people/People.js';
import { spouseEarnings, spouseBar, purseBlock, youngestAtHome, workOf } from '../../modules/people/SpouseWork.js';
import { coupleTaxMode, COUPLE_TAX_LABEL } from '../../modules/life/Taxes.js';
import { eraTaxShare } from '../../modules/world/Eras.js';

const shown = (state) => {
  const p = spouseOf(state);
  return p && !p.service && !p.royal && !p.enslaved && !state.royal ? p : null;
};
const pronoun = (p) => (p.gender === 'female' ? 'her' : p.gender === 'male' ? 'him' : 'them');

/** "Staff Nurse at the local hospital · part-time" or "at home with the children". */
export function spouseStatus(state, p) {
  const w = workOf(p);
  const kids = youngestAtHome(state) != null && youngestAtHome(state) < 12;
  if (w.status === 'retired') return p.income ? `retired · pension ${money(p.income)}/yr` : 'retired';
  if (w.status === 'home') return kids ? 'at home with the children' : 'keeps house';
  if (w.status === 'seeking') return 'looking for work';
  if (w.status === 'barred') {
    const bar = spouseBar(state, p);
    return bar ? `kept out of ${bar.what} by the marriage bar (until ${bar.until})` : 'at home';
  }
  return `${p.job ?? 'working'}${w.employer && !/, /.test(p.job ?? '') ? ` at ${w.employer}` : ''} · ${w.status === 'part' ? 'part-time' : 'full-time'}`;
}

/** How the couple is taxed, for the Love Life line. */
export const spouseTaxLabel = (state) => COUPLE_TAX_LABEL[coupleTaxMode(state)];

/** The partner card's top line: their work and pay, and the one or two choices you have. */
export function spouseWorkLine(state) {
  const p = shown(state);
  if (!p) return '';
  const w = workOf(p);
  const pay = spouseEarnings(state, p);
  const asked = Boolean(state.yearly?.['spouseWork.ask']);
  const working = ['full', 'part', 'seeking'].includes(w.status);
  const bar = spouseBar(state, p);
  const buttons = w.status === 'retired' ? '' : [
    button(working ? `🏠 Ask ${esc(p.firstName)} to stay home` : `💼 Ask ${esc(p.firstName)} to go back to work`, 'spouseWork.ask', { variant: 'small', disabled: asked, hint: asked ? 'Once a year' : working ? 'Less money, more time at home' : bar ? `Not in ${bar.what}: other work` : 'More money, less time at home' }),
    ['full', 'part'].includes(w.status) ? button(w.status === 'full' ? '⏱️ Part-time' : '⏰ Full-time', 'spouseWork.hours', { variant: 'small', disabled: asked, hint: `Ask ${pronoun(p)} to change hours` }) : '',
  ].join('');
  return `<p class="fine">💼 <b>${esc(p.firstName)}</b>: ${esc(spouseStatus(state, p))}${pay ? ` · ${perYear(pay)}` : ''}</p>${buttons ? `<div class="toggle-row">${buttons}</div>` : ''}`;
}

/** A row for the Money tab's last year: the spouse's pay into the household, and the purse. */
export function spouseMoneyRow(state) {
  const p = shown(state);
  if (!p) return null;
  const line = state.finances.lastLedger?.income?.find((i) => i.spouse);
  const amount = line?.amount ?? 0;
  const block = purseBlock(state);
  const purse = state.people.purse === 'separate' && !block ? 'separate' : 'joint';
  const toggle = button(purse === 'joint' ? '👛 Joint purse' : '👛 Separate accounts', 'spouseWork.purse', { variant: 'tiny', disabled: Boolean(block), hint: block ?? (purse === 'joint' ? 'Tap for separate accounts' : 'Tap to pool your money') });
  return [`💑 ${esc(p.firstName)}'s pay`, `${money(amount)} · ${esc(spouseStatus(state, p))}${eraTaxShare(state) ? ` · ${esc(spouseTaxLabel(state))}` : ''} ${toggle}`];
}
