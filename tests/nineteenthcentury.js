/**
 * Everyday life in the 1800s (life/NineteenthCentury.js) and the speculative years ahead
 * (life/YearsAhead.js).
 *
 *   node tests/nineteenthcentury.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { LINES, CHOLERA } from '../src/modules/life/NineteenthCentury.js';
import { AHEAD } from '../src/modules/life/YearsAhead.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function live(countryId, startYear, years, seed = 4, regionId) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const s = engine.newLife({ countryId, startYear });
  if (regionId) s.character.regionId = regionId;
  const texts = [];
  for (let i = 0; i < years && s.character.alive; i++) {
    s.stats.health = Math.max(s.stats.health, 70);
    engine.ageUp();
    texts.push(...s.log.at(-1).entries.map((e) => e.text));
    for (const p of [...s.prompts]) { const o = p.options.find((x) => !x.disabled); try { engine.resolvePrompt(p.id, o.id); } catch { /* other modules' prompts */ } }
    s.prompts = [];
  }
  return { s, texts };
}

const tests = {
  'every line has a unique id and an icon'() {
    const ids = LINES.map((l) => l.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const l of LINES) assert.ok(l.i && l.t, l.id);
    const aids = AHEAD.map((x) => x[0]);
    assert.equal(new Set(aids).size, aids.length);
  },
  'no line of the years ahead names a year or a real event'() {
    for (const [id, , text] of AHEAD) if (typeof text === 'string') assert.doesNotMatch(text, /\b(19|20)\d\d\b/, id);
  },
  'a Hamburg childhood from 1886 sees the cholera of 1892'() {
    const { s, texts } = live('DE', 1886, 8, 4, 'hamburg');
    assert.ok(CHOLERA.hamburg[1].includes(1892));
    assert.ok(texts.some((t) => /Cholera in Hamburg/.test(t)), texts.filter((t) => /holera/.test(t)).join(' | '));
    assert.ok(s.c19.seen.cholera1892);
  },
  'an 1850 life gets nineteenth-century lines, and none after 1899'() {
    const { s } = live('GB', 1850, 30, 7, 'manchester');
    const seen = Object.values(s.c19?.seen ?? {});
    assert.ok(seen.length >= 6, JSON.stringify(s.c19));
    assert.ok(seen.every((y) => y <= 1899));
  },
  'a life that reaches the future is told the years are unwritten, then gets speculative texture'() {
    const { s, texts } = live('JP', 2012, 24, 3);
    assert.ok(texts.some((t) => /years ahead are unwritten/.test(t)));
    assert.ok(Object.keys(s.yearsAhead.seen).length >= 4, JSON.stringify(s.yearsAhead));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
