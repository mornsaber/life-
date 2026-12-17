/**
 * Fixes to the drawn uniform and its badges: flag images survive a second flag pass (no '))"> on
 * the page), parade dress wears medals instead of the ribbon bar, and an agency's own titles reach
 * the breast badge (NYC Correction's Captain reads CAPTAIN, not SERGEANT).
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { flagEmojiToImg, flagEmojiInPage } from '../src/ui/Components.js';
import { serviceBadge } from '../src/ui/Insignia.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const tests = {
  'a flag image is not rewritten a second time'() {
    const once = flagEmojiToImg('🇺🇸 American');
    assert.equal(flagEmojiToImg(once), once);
    assert.equal(flagEmojiInPage(`<span>${once}</span>`), `<span>${once}</span>`);
    assert.doesNotMatch(flagEmojiToImg(once).replace(/<[^>]*>/g, ''), /\)\)"/);
  },
  'a badge names its own service and the title\'s rank'() {
    const nz = serviceBadge({ professionId: 'gameWarden', levelId: 'warden', title: 'Fishery Officer' }, getProfession('gameWarden'), 'NZ');
    assert.match(nz.svg, /FISHERY OFFICER/);
    assert.doesNotMatch(nz.svg, />POLICE</);
    assert.doesNotMatch(nz.label, /gold/, 'a line officer\'s badge is silver');
    const batt = serviceBadge({ professionId: 'fire', levelId: 'battalion', title: 'Battalion Chief' }, getProfession('fire'), 'US');
    assert.match(batt.svg, /BATT\. CHIEF/);
  },
  'NYC Correction\'s Captain wears a captain\'s gold shield'() {
    const job = { professionId: 'jail', levelId: 'sergeant', title: 'Captain', titleMap: { sergeant: 'Captain' }, employer: { agencyId: 'nycDoc', name: 'New York City Department of Correction', titleMap: { sergeant: 'Captain' } } };
    const b = serviceBadge(job, getProfession('jail'), 'US');
    assert.ok(b);
    assert.match(b.svg, /CAPTAIN/);
    assert.doesNotMatch(b.svg, /SERGEANT/);
    assert.match(b.label, /^Gold/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} badge test(s) failed`); process.exit(1); }
