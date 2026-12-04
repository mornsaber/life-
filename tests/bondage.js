/**
 * Slavery and freedom (world/Bondage.js): who is born into bondage, by place and year; what an
 * enslaved life can and can't do; freedom by abolition, purchase or escape; free Black life in the
 * North before 1865.
 *
 *   node tests/bondage.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { bornEnslaved, freedomYear, slaveSociety, isEnslaved } from '../src/modules/world/Bondage.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const fake = (cc, regionId, birthYear, extra = {}) => ({ character: { countryId: cc === 'US' ? undefined : cc, regionId, birthYear, age: 0, skinTone: '5', firstName: 'A', lastName: 'B' }, world: { seed: 1 }, flags: {}, ...extra });
/** A life the engine starts, until one comes out enslaved (the share is probabilistic). */
function enslavedLife(cc, year, region = null) {
  for (let s = 1; s < 60; s++) {
    const e = new Engine({ store: new Store(mem()), rng: new Random(s), modules: MODULES });
    const st = e.newLife({ countryId: cc, startYear: year, gender: s % 2 ? 'female' : 'male', skinTone: '5', ...(region ? { regionId: region } : {}) });
    if (isEnslaved(st)) return e;
  }
  return null;
}

const tests = {
  'born into bondage only where and when slavery was the law'() {
    assert.equal(slaveSociety(fake('US', 'neworleans', 1840), 1840), true);
    assert.equal(slaveSociety(fake('US', 'boston', 1840), 1840), false, 'a free state');
    assert.equal(slaveSociety(fake('US', 'neworleans', 1870), 1870), false);
    assert.equal(freedomYear(fake('JM', 'kingston', 1820)), 1838);
    assert.equal(freedomYear(fake('BR', null, 1850)), 1888);
    assert.equal(bornEnslaved(fake('JM', null, 1830)), false, 'under six in 1834: freed at once');
    assert.equal(bornEnslaved(fake('BR', null, 1872)), false, 'after the Free Womb law of 1871');
    assert.equal(bornEnslaved(fake('US', 'neworleans', 1840, { flags: { bornFree: true } })), false, 'the player chose to be born free');
    assert.equal(bornEnslaved({ ...fake('US', 'neworleans', 1840), character: { ...fake('US', 'neworleans', 1840).character, skinTone: '1' } }), false);
  },
  'an enslaved life: no school, no wages, no free life\'s choices; family bound too'() {
    const e = enslavedLife('US', 1830, 'neworleans');
    assert.ok(e, 'some life in 1830 Charleston comes out enslaved');
    const st = e.state;
    for (let i = 0; i < 20; i++) { st.prompts = []; st.stats.health = 90; e.ageUp(); }
    assert.equal(isEnslaved(st), true);
    assert.equal(st.career.job ?? null, null, 'no job');
    assert.ok(!st.k12?.enrolled, 'no school');
    assert.equal(st.finances.cash, 0);
    assert.ok(st.people.list.filter((p) => ['mother', 'father'].includes(p.relation)).every((p) => p.enslaved), 'parents enslaved');
    assert.equal(e.dispatch('career.apply', 'x'), false, 'a free life\'s action is refused');
  },
  'freedom comes with abolition, and with it work for wages and a free life'() {
    const e = enslavedLife('US', 1840, 'neworleans');
    const st = e.state;
    for (let i = 0; i < 30 && st.character.alive; i++) {
      // Answer every choice with the first option (endure), so freedom comes with the law.
      for (const p of [...st.prompts]) e.resolvePrompt(p.id, p.options.find((o) => ['endure', 'wait', 'no', 'stay'].includes(o.id))?.id ?? p.options[0].id);
      st.prompts = []; st.stats.health = 90; e.ageUp();
    }
    assert.equal(isEnslaved(st), false);
    assert.ok(st.bondage.freedYear <= 1866, `free by 1866 (${st.bondage.freedYear}, ${st.bondage.how})`);
  },
  'a free Black American in the North before the war meets the Fugitive Slave Act'() {
    const e = new Engine({ store: new Store(mem()), rng: new Random(4), modules: MODULES });
    const st = e.newLife({ countryId: 'US', startYear: 1830, gender: 'male', skinTone: '5', regionId: 'philadelphia' });
    st.character.regionId = 'philadelphia';
    let saw = false;
    for (let i = 0; i < 25; i++) { if (st.prompts.some((p) => p.type === 'bondage.fsa')) saw = true; st.prompts = []; st.stats.health = 90; e.ageUp(); }
    assert.ok(saw || st.bondage?.seen?.fsa, 'the 1850 Act comes up');
  },
  'saves from before keep their life'() {
    const e = new Engine({ store: new Store(mem()), rng: new Random(4), modules: MODULES });
    const st = e.newLife({ countryId: 'JM', startYear: 1815, gender: 'male', skinTone: '5' });
    delete st.bondage; st.character.age = 20;
    MODULES.find((m) => m.id === 'bondage').init(st);
    assert.equal(st.bondage, null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
