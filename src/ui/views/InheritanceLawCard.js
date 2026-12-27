/**
 * Inside the Title & Inheritance card: the death duties of the day, what a spouse and children are
 * owed whatever the will says, and who takes a title (people/InheritanceLaw.js). Folded.
 */
import { esc } from '../Components.js';
import { inheritanceLawLines } from '../../modules/people/InheritanceLaw.js';

export function inheritanceLawNote(state) {
  const lines = inheritanceLawLines(state);
  if (!lines.length) return '';
  return `<details class="fine" data-key="inheritLaw.note"><summary>Death duties and heirs' rights</summary><ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></details>`;
}
