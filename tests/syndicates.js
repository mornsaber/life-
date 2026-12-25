/**
 * Organised crime through history (crime/Syndicates.js): outfits by country and era, who can be
 * made, the consigliere, the law of the day (RICO, witness protection), and the news.
 *
 *   node tests/syndicates.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, currentYear } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { outfitsHere, meOf } from '../src/modules/legal/Underworld.js';
import { outfitTypesIn, italianDescent, booksClosed, enterpriseLawHere, witnessProtectionHere } from '../src/modules/crime/Syndicates.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1900, age = 25, seed = 5 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age;
  state.character.birthYear = startYear;
  state.legal.record = [];
  state.prompts = [];
  state.legal.crime = { heat: 10, skill: { pettyTheft: 3 }, earned: 2000, layingLow: false };
  return { engine, state, ctx: engine.context() };
}
const always = (engine, fn) => { const c = engine.rng.chance; engine.rng.chance = () => true; try { return fn(); } finally { engine.rng.chance = c; } };
const logged = (state, re) => state.log.flatMap((b) => b.entries ?? []).some((e) => re.test(e.text));
const mod = (id) => MODULES.find((m) => m.id === id);
const join = (engine, state, type) => { const o = outfitsHere(state, engine.rng).find((x) => !type || x.type === type); always(engine, () => engine.dispatch('underworld.approach', o.id)); return o; };

const tests = {
  'each country\'s underworld in its own years'() {
    assert.deepEqual(outfitTypesIn('US', 1880), ['gang']);
    assert.ok(outfitTypesIn('US', 1925).includes('family') && !outfitTypesIn('US', 1925).includes('cartel') && !outfitTypesIn('US', 1925).includes('mc'));
    assert.ok(outfitTypesIn('US', 1990).includes('cartel'));
    assert.deepEqual(outfitTypesIn('RU', 1960), ['vory']);
    assert.ok(outfitTypesIn('RU', 1995).includes('bratva') && !outfitTypesIn('RU', 1995).includes('vory'));
    assert.ok(!outfitTypesIn('CN', 1965).includes('triad') && outfitTypesIn('CN', 1940).includes('triad'));
    assert.ok(outfitTypesIn('IT', 1990).includes('cosa'));
    const { state, engine } = life({ startYear: 1860, age: 20 });
    assert.ok(outfitsHere(state, engine.rng).every((o) => o.type === 'gang'), 'no Mafia families or cartels in 1880');
    assert.ok(outfitsHere(state).every((o) => !/Bloods|Disciples/.test(o.name)), 'gang names of their day');
  },
  'a new kind of outfit moves into your city in its year'() {
    const { state, engine, ctx } = life({ startYear: 1865, age: 24 });
    outfitsHere(state, engine.rng);
    assert.equal(currentYear(state), 1889);
    state.character.age = 25; // 1890: the families arrive
    mod('syndicates').onAgeUp(ctx);
    const fam = outfitsHere(state).find((o) => o.type === 'family');
    assert.ok(fam, 'a family has moved in');
    assert.match(fam.name, /family$/);
    assert.equal(outfitsHere(state).filter((o) => !o.dissolved).reduce((s, o) => s + o.territory, 0), 100);
  },
  'Soviet thieves-in-law become the bratva of the 1990s'() {
    setCurrentCountry('RU');
    try {
      const { state, engine, ctx } = life({ countryId: 'RU', startYear: 1950, age: 40 });
      const o = join(engine, state);
      assert.equal(o.type, 'vory');
      state.character.age = 42; // 1992
      mod('syndicates').onAgeUp(ctx);
      assert.equal(o.type, 'bratva');
      assert.equal(meOf(state).outfitId, o.id);
    } finally { setCurrentCountry('US'); }
  },
  'only men of Italian descent are made in an American family; the books close'() {
    const { state, engine } = life({ startYear: 1900, age: 25 });
    state.character.gender = 'male';
    state.character.lastName = 'Kowalski';
    state.migration = { birthCountry: 'US' };
    assert.equal(italianDescent(state), false);
    state.character.lastName = 'Esposito';
    assert.equal(italianDescent(state), true);
    assert.ok(booksClosed(1940) && !booksClosed(1955) && booksClosed(1960) && !booksClosed(1980));
    state.character.lastName = 'Kowalski';
    join(engine, state, 'family');
    const me = meOf(state);
    me.respect = 90; me.trust = 90;
    for (let i = 0; i < 6; i++) always(engine, () => mod('underworld').onAgeUp(engine.context()));
    assert.equal(me.rank, 0, 'never made');
    assert.ok(me.barred);
    assert.ok(logged(state, /Italian blood/));
  },
  'RICO and witness protection come in their years'() {
    const { state } = life({ startYear: 1940, age: 25 });
    assert.equal(enterpriseLawHere(state), null);
    assert.equal(witnessProtectionHere(state), null);
    state.character.age = 35; // 1975
    assert.match(enterpriseLawHere(state).name, /RICO/);
    assert.match(witnessProtectionHere(state).name, /Witness Security/);
  },
  'testifying before witness protection: no new name, and marked'() {
    const { state, engine, ctx } = life({ startYear: 1930, age: 30 });
    const o = join(engine, state);
    const name = state.character.lastName;
    state.prompts = [];
    ctx.prompt({ type: 'underworld.indicted', icon: '⚖️', title: 'Indicted', text: 'x', options: [{ id: 'cooperate', label: 'c' }, { id: 'fight', label: 'f' }] });
    const q = state.prompts.find((p) => p.type === 'underworld.indicted');
    engine.resolvePrompt(q.id, 'cooperate');
    const me = meOf(state);
    assert.equal(state.character.lastName, name, 'kept your own name');
    assert.ok(me.marked && me.testified && !me.witsec);
    assert.ok(logged(state, /no witness protection/), o.name);
  },
  'an older capo may become consigliere; the news of the day'() {
    const { state, engine, ctx } = life({ startYear: 1930, age: 55 });
    join(engine, state, 'family');
    const me = meOf(state);
    Object.assign(me, { rank: 2, respect: 70, trust: 90 });
    for (let i = 0; i < 30 && !state.prompts.some((p) => p.type === 'syndicates.consigliere'); i++) { mod('syndicates').onAgeUp(ctx); state.character.age += 1; }
    const q = state.prompts.find((p) => p.type === 'syndicates.consigliere');
    assert.ok(q, 'asked');
    engine.resolvePrompt(q.id, 'yes');
    assert.ok(me.consigliere && me.rank === 3);
    assert.match(VIEWS.underworld(state, {}), /Consigliere/);
    // 1957: Apalachin.
    const n = life({ startYear: 1900, age: 57 });
    mod('syndicates').onAgeUp(n.ctx);
    assert.ok(logged(n.state, /Apalachin/));
  },
  'a few years in Sicily and Tokyo run cleanly'() {
    for (const [cc, start] of [['IT', 1960], ['JP', 1975], ['HK', 1950]]) {
      setCurrentCountry(cc);
      try {
        const { state, engine } = life({ countryId: cc, startYear: start, age: 24, seed: 9 });
        join(engine, state);
        for (let i = 0; i < 6 && state.character.alive; i++) {
          for (let k = 0; k < 12 && state.prompts.length; k++) { const q = state.prompts[0]; engine.resolvePrompt(q.id, q.options.find((o) => !o.disabled)?.id); }
          state.prompts = [];
          state.stats.health = 90;
          engine.ageUp();
          VIEWS.underworld(state, {});
        }
      } finally { setCurrentCountry('US'); }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} syndicates test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} syndicates tests passed`);
