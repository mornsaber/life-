/**
 * Move tab: away from home within your own country (life/migration/InternalMigration.js): where
 * home is, how long you've been gone, your papers (hukou, propiska, the reference book) and the
 * money sent home. Folded; shown only when there's something to show.
 */
import { esc, money, card, kv } from '../Components.js';
import { internalMigrationSummary } from '../../modules/life/migration/InternalMigration.js';

export function internalMigrationCard(state) {
  const s = internalMigrationSummary(state);
  if (!s) return '';
  const rows = kv([
    s.away && s.home ? ['Home', `${esc(s.home)} <small class="muted">${s.years ? `${s.years} yr away` : 'just left'}</small>`] : null,
    s.papers ? ['Papers', esc(s.papers)] : null,
    s.sent ? ['Sent home', money(s.sent)] : null,
  ].filter(Boolean));
  return card('Away from Home', rows, { icon: '🧳', open: false, summary: s.away ? `${s.years} yr` : '' });
}
