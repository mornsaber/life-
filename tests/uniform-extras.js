/**
 * Uniform depth (ui/Uniform.js, ui/Workwear.js, ui/Badges.js, career/BadgeNumbers.js): service stripes
 * and the duty belt, outfits for postings (plain clothes, tactical, traffic, rescue, hazmat, air), the
 * acting rank on the badge, the department's shoulder patch, colleagues' ranks, and being addressed by
 * rank and number.
 *
 *   node tests/uniform-extras.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, promote } from '../src/modules/career/CareerEngine.js';
import { uniformSvg, uniformCard } from '../src/ui/Uniform.js';
import { departmentPatch } from '../src/ui/Badges.js';
import { addressOf } from '../src/modules/career/BadgeNumbers.js';
import { serviceBadge } from '../src/ui/Insignia.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
function worker(pid, lvl, extra = {}, cc = 'US', startYear = 1960, gender = undefined) {
  const e = new Engine({ store: new Store(mem()), rng: new Random(3), modules: MODULES });
  const st = e.newLife({ countryId: cc, startYear, ...(gender ? { gender } : {}) });
  st.character.age = 30;
  const p = PROFESSIONS[pid];
  hire(e.context(), { professionId: pid, levelId: lvl, employer: createEmployer(new Random(3), st, p, st.character.regionId) });
  Object.assign(st.career.job, extra);
  st.prompts = [];
  return { e, st };
}
const stripeCount = (svg) => (svg.match(/stroke-width="1.3"/g) ?? []).length;

const tests = {
  'service stripes: one per five years, and the duty belt on patrol'() {
    const a = uniformSvg(worker('police', 'officer', { yearsAtEmployer: 3 }).st);
    const b = uniformSvg(worker('police', 'officer', { yearsAtEmployer: 16 }).st);
    assert.equal(stripeCount(a), 0);
    assert.equal(stripeCount(b), 3);
    assert.match(b, /width="5.5" height="10"/, 'the holster on the duty belt');
    assert.doesNotMatch(uniformSvg(worker('police', 'officer', { yearsAtEmployer: 16 }).st, { dress: true }), /width="5.5" height="10"/, 'no duty belt on parade');
  },
  'postings bring their own kit'() {
    const det = uniformCard(worker('police', 'officer', { assignment: { id: 'cid' } }).st);
    clean(det);
    assert.match(det, /Plain clothes/);
    const swat = uniformSvg(worker('police', 'officer', { assignment: { id: 'armed' } }).st);
    assert.match(swat, /#6b6248/, 'the plate carrier');
    assert.match(uniformCard(worker('fire', 'firefighter', { assignment: { id: 'hazmat' } }).st), /encapsulating suit/);
    assert.match(uniformCard(worker('ems', 'paramedic', { assignment: { id: 'air' } }).st), /flight suit/);
  },
  'chevrons on the sleeves to sergeant; collar brass from lieutenant (the shirt), shoulder insignia on the tunic'() {
    const sgt = uniformSvg(worker('police', 'sergeant').st);
    const lt = uniformSvg(worker('police', 'lieutenant').st);
    assert.match(sgt, /data-rank-at="sleeve"/, 'a sergeant\'s chevrons on the sleeves');
    assert.doesNotMatch(sgt, /data-rank-at="collar"/);
    assert.match(lt, /data-rank-at="collar"/, 'a lieutenant\'s bar on both collar points of the shirt');
    assert.match(uniformSvg(worker('police', 'lieutenant', {}, 'US', 1890).st), /data-straps="1"[\s\S]*data-rank-at="shoulder"/, 'on the tunic, on the shoulder straps');
  },
  'no peaked cap on duty for American and Canadian police from 1995; it comes out for parades'() {
    const bare = (svg) => /translate\(0 -9\)">\s*<\/g>/.test(svg);
    for (const [lvl, g] of [['officer', 'male'], ['officer', 'female'], ['sergeant', 'male'], ['lieutenant', 'female'], ['captain', 'male']]) {
      const { st } = worker('police', lvl, {}, 'US', 1975, g);
      assert.ok(bare(uniformSvg(st)), `${lvl} (${g}) bareheaded in 2005`);
      assert.ok(!bare(uniformSvg(st, { dress: true })), `${lvl} (${g}) capped on parade`);
    }
    assert.ok(bare(uniformSvg(worker('police', 'officer', {}, 'CA', 1975).st)), 'Canada too');
    assert.ok(!bare(uniformSvg(worker('police', 'officer', {}, 'US', 1950).st)), 'a 1980 officer wears the cap');
    assert.ok(!bare(uniformSvg(worker('police', 'officer', {}, 'GB', 1975).st)), 'a British constable keeps the helmet');
    assert.ok(bare(uniformSvg(worker('police', 'officer', { assignment: { id: 'traffic' } }, 'US', 1975).st)), 'traffic too');
  },
  'acting rank on the badge'() {
    const { st } = worker('police', 'officer', { acting: { levelId: 'sergeant', title: 'Acting Sergeant', until: 99 } });
    const b = serviceBadge(st.career.job, PROFESSIONS.police, 'US');
    assert.match(b.svg, /A\/SERGEANT/);
    assert.match(b.label, /acting/);
    assert.match(addressOf(st), /^Acting Sergeant /);
  },
  'each department its own patch; a rename brings a new one'() {
    const a = departmentPatch('Phoenix Police Department');
    const b = departmentPatch('Tucson Police Department');
    assert.notEqual(a, b);
    assert.match(a, /PHOENIX/);
    assert.match(uniformCard(worker('police', 'officer').st), /Shoulder patch/);
    assert.doesNotMatch(uniformCard(worker('police', 'officer', {}, 'GB').st), /Shoulder patch/, 'not on a 1990 British uniform');
  },
  'addressed by rank and number; promotion says so'() {
    const { e, st } = worker('police', 'officer', { yearsAtEmployer: 8 });
    assert.match(addressOf(st), new RegExp(`^(Officer|Policewoman|Patrolman) ${st.character.lastName}, shield \\d+$`));
    promote(e.context(), 'sergeant');
    assert.match(addressOf(st), /^Sergeant .+, shield \d+$/);
    assert.ok(st.log.flatMap((y) => y.entries ?? [y]).some((l) => /At roll call from today: “Sergeant/.test(l.text ?? "")), 'the promotion log names you by rank');
    promote(e.context(), 'lieutenant');
    assert.match(addressOf(st), /^Lieutenant [^,]+$/, 'no number from lieutenant up');
    assert.equal(addressOf(worker('fire', 'firefighter').st).split(' ')[0], 'Firefighter');
    assert.equal(addressOf(worker('policeStaff', 'clerk').st), null, 'civilians have no rank');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
