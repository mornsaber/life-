/**
 * Honours as worn now, shared by the Honours tab and the uniform figure (ui/WornHonours.js): a VC
 * won by a sailor in 1917 is crimson on his 1960 ribbon rack and parade medals, an OBE of 1925 is
 * rose-pink with grey edges; and the phone's back gesture (ui/NavHistory.js) closes the screen on
 * top instead of leaving the app.
 *
 *   node tests/wornhonours.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, addHonor } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { wornHonours } from '../src/ui/WornHonours.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { installNavHistory, navSnapshot } from '../src/ui/NavHistory.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const fills = (svg, kind, name) => {
  const m = new RegExp(`data-${kind}="\\d+"><title>${name}[^<]*</title>(.*?)</g>`).exec(svg);
  return m ? [...m[1].matchAll(/fill="(#[0-9a-f]{3,6})"/gi)].map((x) => x[1].toLowerCase()) : null;
};

function oldSailor() {
  setCurrentCountry('GB');
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const s = engine.newLife({ countryId: 'GB', startYear: 1890, gender: 'male' });
  s.prompts = []; sync(s);
  s.military.history = [{ nation: 'GB', branch: 'navy', component: 'active', track: 'officer', grade: 5, eval: 70, yearsOfService: 30, startAge: 18, endAge: 55, discharge: 'retired' }];
  s.military.service = null;
  // addHonor dates an honour to the year it is given: give each in its year.
  s.character.age = 27;
  addHonor(s, { id: 'vc', source: 'military', name: 'Victoria Cross', post: 'VC', country: 'GB', year: 1917, age: 27, branch: 'navy', precedence: 1, prestige: 40, ribbon: [['#8b0a1d', 1]] });
  s.character.age = 35;
  addHonor(s, { id: 'obe', source: 'civil', name: 'Officer of the Order of the British Empire (OBE)', post: 'OBE', order: 'Order of the British Empire', grade: 1, country: 'GB', year: 1925, age: 35, prestige: 10, ribbon: [['#e0559a', 1]] });
  s.character.age = 70;
  assert.deepEqual(s.honors.map((h) => h.year), [1917, 1925]);
  return s;
}

const tests = {
  'the uniform wears the period patterns: a crimson VC and a rose-pink OBE with grey edges in 1960'() {
    try {
      const s = oldSailor();
      const worn = wornHonours(s, 'GB');
      assert.deepEqual(worn.map((h) => h.post), ['VC', 'OBE']);
      assert.deepEqual(worn[0].ribbon, [['#8b0a1d', 1]], 'crimson, not the naval blue it was awarded in');
      assert.ok(worn[1].ribbon.length === 3 && worn[1].ribbon[1][0] === '#e0559a', 'rose-pink between grey edges');
      const duty = uniformSvg(s, { mode: 'military' });
      const dress = uniformSvg(s, { dress: true, mode: 'military' });
      const vc = fills(duty, 'ribbon', 'Victoria Cross');
      assert.ok(vc, 'the VC ribbon is on the rack');
      assert.deepEqual(vc, ['#8b0a1d']);
      const obe = fills(duty, 'ribbon', 'Officer of the Order');
      assert.equal(obe.length, 3, 'the OBE ribbon: grey, rose, grey');
      assert.ok(!obe.includes('#5b2a86'), 'not the pre-1937 purple');
      const medal = fills(dress, 'medal', 'Victoria Cross');
      assert.ok(medal?.includes('#8b0a1d') && !medal.includes('#1d2f6f'), 'the parade medal hangs from crimson');
      assert.match(dress, /data-pattern="/, 'the medal drawn in its own pattern');
      // Before 1920 the naval VC is still blue on the rack.
      s.character.age = 28;
      sync(s);
      assert.deepEqual(wornHonours(s, 'GB')[0].ribbon.map(([c]) => c), ['#1d2f6f']);
    } finally {
      setCurrentCountry('US');
    }
  },
  'the back gesture closes the top screen, and the in-app back steps history back instead of piling up'() {
    const listeners = {};
    const entries = [null];
    let at = 0;
    const win = {
      addEventListener: (t, f) => { listeners[t] = f; },
      history: {
        get state() { return entries[at]; },
        replaceState: (st) => { entries[at] = st; },
        pushState: (st) => { entries.length = at + 1; entries.push(st); at += 1; },
        go: (n) => { at += n; listeners.popstate?.({ state: entries[at] }); },
      },
    };
    const back = () => { at -= 1; listeners.popstate({ state: entries[at] }); };
    let renders = 0;
    const r = { tab: 'life', panel: null, ui: {}, engine: { state: { character: { alive: true }, prompts: [] } }, render() { renders += 1; nav.sync(); } };
    const nav = installNavHistory(r, win);
    assert.equal(nav.depth(), 0);
    // Home → a dock menu → a screen → a section on its own screen.
    r.ui.menu = 'occupation'; r.render();
    r.ui.menu = null; r.tab = 'career'; r.render();
    r.ui.sub = 'career:job'; r.render();
    assert.equal(nav.depth(), 3);
    back();
    assert.equal(r.ui.sub, null, 'the section closes');
    assert.equal(r.tab, 'career', 'still on the career screen');
    back();
    assert.equal(r.ui.menu, 'occupation', 'back on the menu');
    // The in-app ✕ goes home: history steps back to the root, no new entry.
    r.ui.menu = null; r.tab = 'life'; r.render();
    assert.equal(nav.depth(), 0);
    assert.deepEqual(navSnapshot(r), entries[0].lifeNav);
    // A decision waiting can't be backed out of: the entry comes straight back.
    r.engine.state.prompts = [{ id: 'p' }]; r.render();
    assert.equal(nav.depth(), 1);
    back();
    assert.equal(nav.depth(), 1, 'the decision is still on top');
    assert.ok(renders < 20, 'no render loop');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 8).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} worn-honours test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} worn-honours tests passed`);
