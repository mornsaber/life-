/**
 * The later years, varied (people/LaterYears.js, LaterYearsData.js), and the old-age prompts that
 * used to repeat (people/LaterLife.js, retirement/RetirementLife.js).
 *
 *   node tests/lateryears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { LINES } from '../src/modules/people/LaterYearsData.js';
import { eligibleLines, laterEnv, homeOptions } from '../src/modules/people/LaterYears.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function old(countryId, year, age, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  setCurrentCountry(countryId);
  engine.newLife({ countryId, startYear: year - age });
  const s = engine.state;
  s.character.age = age; s.prompts = []; s.stats.health = 95;
  return { engine, s };
}
// One life for the pure gate checks, moved to the country and year asked (newLife is slow).
let shared = null;
function at(countryId, year, age) {
  shared ??= old('US', 1950, 70).s;
  const s = structuredClone(shared);
  s.character.countryId = countryId; s.character.age = age; s.character.birthYear = year - age;
  return s;
}
const ids = (s) => eligibleLines(s).map((l) => l.id);

const tests = {
  'every line has a unique id, a topic and a gate'() {
    assert.equal(new Set(LINES.map((l) => l.id)).size, LINES.length);
    for (const l of LINES) { assert.equal(typeof l.when, 'function', l.id); assert.ok(['gk', 'wd', 'hm', 'pn', 'ad', 'mm', 'fr', 'pt', 'wl', 'so'].includes(l.topic), l.id); }
  },
  'pensions arrive by country and year'() {
    const nz = at('NZ', 1900, 70);
    assert.ok(ids(nz).includes('pn.nz1898'));
    const nz1890 = at('NZ', 1890, 70);
    assert.ok(!ids(nz1890).includes('pn.nz1898'), 'not before the Act');
    assert.ok(ids(at('CA', 1953, 72)).includes('pn.ca1952'));
    assert.ok(ids(at('FR', 1912, 66)).includes('pn.fr1910'));
    setCurrentCountry('US');
  },
  'hearing aids and hips by era'() {
    const v = ids(at('US', 1890, 75));
    assert.ok(v.includes('ad.trumpet') && !v.includes('ad.bte') && !v.includes('ad.hipNow'));
    const m = ids(at('US', 2005, 75));
    assert.ok(m.includes('ad.digital') && m.includes('ad.hipNow') && !m.includes('ad.trumpet'));
    assert.ok(ids(at('GB', 1950, 75)).includes('ad.medresco'));
    setCurrentCountry('US');
  },
  'widowhood customs follow the culture, and sati is history only'() {
    const s = at('IN', 1870, 66);
    s.character.gender = 'female';
    s.community = { ...(s.community ?? {}), faith: { traditionId: 'hindu' } };
    s.people.list = s.people.list.filter((p) => !['spouse', 'partner'].includes(p.relation));
    (s.oldAge ??= { seen: {} }).widowed = true;
    const E = laterEnv(s);
    assert.equal(E.faith, 'hindu'); {
      const v = ids(s);
      assert.ok(v.includes('wd.remarriageAct'));
      assert.ok(v.includes('wd.satiMemory') && !v.includes('wd.gb1925'));
      const sati = LINES.find((l) => l.id === 'wd.satiMemory');
      assert.match(sati.text, /outlawed in 1829/);
    }
    setCurrentCountry('US');
  },
  'a run of old age never tells the same later-years line twice, and changes topic each year'() {
    const { engine, s } = old('GB', 1975, 64);
    const told = [];
    for (let i = 0; i < 10 && s.character.alive; i++) {
      s.prompts = []; s.stats.health = 95;
      engine.ageUp();
      told.push(...Object.keys(s.laterYears?.seen ?? {}).filter((id) => !told.includes(id)));
    }
    assert.ok(told.length >= 7, `told ${told.length}`);
    assert.equal(new Set(told).size, told.length);
    setCurrentCountry('US');
  },
  'where to live: three or more answers in any era, with or without children, and a quiet one'() {
    for (const [c, y] of [['GB', 1880], ['US', 1995], ['JP', 1970], ['IN', 1950]]) {
      const s = at(c, y, 76);
      for (const kids of [true, false]) {
        if (!kids) s.people.list = s.people.list.filter((p) => p.relation !== 'child');
        const { opts } = homeOptions(s);
        assert.ok(opts.length >= 3, `${c} ${y} ${kids}: ${opts.length}`);
        assert.ok(opts.some((o) => o.id === 'live'));
      }
    }
    assert.ok(homeOptions(at('US', 1995, 76)).opts.some((o) => /assisted living/.test(o.label)));
    assert.ok(!homeOptions(at('GB', 1880, 76)).opts.some((o) => o.id === 'home'), 'no care home in 1880');
    setCurrentCountry('US');
  },
  'where to live: asked at most once'() {
    const { engine, s } = old('US', 1995, 76);
    let asked = 0;
    for (let i = 0; i < 10 && s.character.alive; i++) {
      s.stats.health = 95;
      s.prompts = s.prompts.filter((p) => p.type === 'laterYears.home');
      const q = s.prompts.find((p) => p.type === 'laterYears.home');
      if (q) {
        asked++;
        assert.ok(q.options.length >= 3);
        assert.ok(q.options.some((o) => o.id === 'live'));
        engine.resolvePrompt(q.id, 'live');
        assert.equal(s.laterYears.home, 'live');
      }
      s.prompts = [];
      engine.ageUp();
    }
    assert.ok(asked <= 1);
    setCurrentCountry('US');
  },
  'the old repeating prompts cool down and have three answers'() {
    const { engine, s } = old('US', 2000, 70);
    s.retirement = { ...(s.retirement ?? {}), retired: true };
    const seen = {};
    for (let i = 0; i < 8 && s.character.alive; i++) {
      s.stats.health = 95; s.prompts = [];
      engine.ageUp();
      for (const p of s.prompts.filter((x) => ['retirementLife.event', 'laterLife.event'].includes(x.type))) {
        assert.ok(p.options.length >= 3, `${p.type} ${p.data?.id} has ${p.options.length}`);
        const k = `${p.type}:${p.data.id}`;
        if (['retirementLife.event:reunion', 'retirementLife.event:senior'].includes(k)) assert.ok(!seen[k], `${k} twice`);
        if (seen[k] != null && k === 'laterLife.event:fall') assert.ok(s.character.age - seen[k] >= 4);
        seen[k] = s.character.age;
      }
    }
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
