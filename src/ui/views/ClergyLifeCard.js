/**
 * Clergy life on the Career tab (community/ClergyLife.js): the council you answer to, the living
 * and its glebe and tithe, your contract or the ministry that appoints you, your broadcasts, and
 * where your church stands on ordaining women. Folded; shown only to serving clergy.
 */
import { esc, button, card, kv } from '../Components.js';
import { clergyLifeSummary } from '../../modules/community/ClergyLife.js';
import { MEDIUM_LABEL } from '../../modules/community/ClergyCalling.js';

export function clergyLifeCard(state) {
  const s = clergyLifeSummary(state);
  if (!s) return '';
  const female = state.character.gender === 'female';
  const rows = [
    s.council ? ['Answer to', esc(s.council.short ?? s.council.name)] : null,
    ['Standing in the parish', `${s.standing}/100`],
    s.patron ? ['Your living', `In the gift of ${esc(s.patron)}`] : null,
    s.living ? ['Income', esc(s.living.tithe ? `${s.living.tithe}${s.living.glebe ? '; and the glebe' : ''}` : s.living.glebe ? 'The stipend and the glebe rents' : 'A stipend from the diocese (the glebe is the diocese\'s)')] : null,
    s.stateImam ? ['Appointed by', esc(s.stateImam.body)] : null,
    s.contractDue && !s.stateImam ? ['Contract', `Up for renewal at ${s.contractDue}`] : null,
    s.broadcast ? ['On the air', `${esc(MEDIUM_LABEL[s.broadcast.medium])} · about ${s.broadcast.audience.toLocaleString()} listening or watching`] : null,
    female && s.womenBishopsFrom ? ['Women bishops', s.womenBishopsFrom >= 9999 ? 'Not in this church' : s.year >= s.womenBishopsFrom ? `Since ${s.womenBishopsFrom}` : `Not yet (from ${s.womenBishopsFrom})`] : null,
  ];
  const air = s.broadcast ? button('📡 End your broadcasts', 'clergyLife.offAir', { variant: 'small ghost' })
    : s.canBroadcast.ok ? button(`${MEDIUM_LABEL[s.canBroadcast.medium]}`, 'clergyLife.broadcast', { variant: 'small', hint: 'Buy airtime and go on the air' }) : '';
  return card('Parish & Ministry', `${kv(rows)}${air ? `<div class="toggle-row">${air}</div>` : ''}`, { icon: '⛪', open: false, summary: s.broadcast ? 'On the air' : s.council ? esc(s.council.short ?? s.council.name) : '' });
}
