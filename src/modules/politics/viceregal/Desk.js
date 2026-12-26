/**
 * Royal Assent's desk: in a realm where you are the Crown's representative, a bill both houses
 * passed waits for your assent instead of becoming law at once (politics/Legislature.js asks here;
 * viceregal/Duties.js gives, reserves or refuses it). No imports, so the legislature can ask
 * without a cycle.
 */
/** Who assents to a parliament's bills: the Governor-General federally, the Crown's man or woman in a province or state. */
export const ASSENT_DESK = { federal: { CA: 'ca_gg', AU: 'au_gg', NZ: 'nz_gg' }, state: { CA: 'ca_lg', AU: 'au_governor' } };

/** Is a bill at this level, in this country, yours to assent to? */
export const assentIsYours = (state, level, cc) => Boolean(cc && state.politics?.office?.id && ASSENT_DESK[level]?.[cc] === state.politics.office.id);

/** Put a passed bill on the desk; returns the outcome text the legislature records. */
export function awaitAssent(state, bill) {
  bill.stage = 'assent';
  bill.assentAge = state.character.age;
  bill.outcome = 'awaiting Royal Assent';
  return bill.outcome;
}
