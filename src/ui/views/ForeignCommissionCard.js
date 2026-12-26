/**
 * A contract commission in another country's army (military/ForeignCommission.js): the rank and
 * its insignia, what came with it, and every such commission in the service record.
 */
import { esc, card, kv } from '../Components.js';
import { militaryInsignia } from '../Insignia.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { foreignCommission, commissionLines } from '../../modules/military/ForeignCommissionRank.js';

export function foreignCommissionCard(state) {
  const fc = foreignCommission(state);
  const lines = commissionLines(state);
  if (!fc && !lines.length) return '';
  let badge = '';
  try { badge = fc ? militaryInsignia(fc.code, fc.cc, { branch: fc.branch ?? 'army', title: fc.title }) : ''; } catch { badge = ''; }
  const consent = fc?.consent === 'approved' ? 'Approved by your service and the State Department' : fc?.consent === 'none' ? 'Not approved: retired pay withheld for the term' : null;
  const now = fc ? `<p>${badge} <b>${esc(fc.title)}</b> · ${esc(fc.service)} <small>(contract, to age ${fc.until})</small></p>
    ${kv([
      ['Residence', `Permit for the term, sponsored by the defence ministry: you live in ${esc(COUNTRIES[fc.cc]?.name ?? fc.cc)}, and can move there outright from the Move tab without a visa`],
      ['In kind', `A ${fc.gulf ? 'villa' : 'house in a guarded compound'}, a driver, a duty-free car, and a military ID card`],
      ['Tax', fc.gulf ? 'No income tax in the Gulf' : 'No local tax on the contract pay'],
      ...(consent ? [['Approval from home', consent]] : []),
    ].filter(Boolean))}
    <p class="fine">A good term ends with a decoration from ${esc(COUNTRIES[fc.cc]?.name ?? 'the state you serve')} and the rank kept as an honorary title. A coup, or a recall to your own forces, ends it early.</p>` : '';
  const past = lines.length ? `<ul class="history">${lines.map((l) => `<li>🎖️ ${esc(l)}</li>`).join('')}</ul>` : '';
  return card('Foreign Commission', now + past, { icon: '🎖️', accent: fc ? 'green' : '' });
}
