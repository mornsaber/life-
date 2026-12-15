/**
 * Uniform patterns for every service and every country (ui/UniformPatterns.js), and random lives
 * weighted by how much of the game is written for each country (core/State.js randomCountryId).
 */
import assert from 'node:assert/strict';
import { patternOf, patternsFor, uniformKindOf, familyOf } from '../src/ui/UniformPatterns.js';
import { randomCountryId, BIRTH_SHARES } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import '../src/modules/registry.js';

const KINDS = ['army', 'navy', 'airforce', 'marines', 'coastguard', 'police', 'fire', 'ems', 'prison', 'border', 'parks', 'transit', 'postal', 'nursing', 'security', 'crew', 'civil'];
const COUNTRIES = ['US', 'GB', 'DE', 'FR', 'RU', 'JP', 'IN', 'BR', 'NG', 'TR', 'PL', 'CA', 'CN', 'MX', 'EG', 'KE'];

const tests = {
  'every service everywhere has patterns from before 1850 to 2100, changing every 10-40 years after 1900'() {
    for (const cc of COUNTRIES) {
      for (const k of KINDS) {
        const rows = patternsFor(cc, k);
        assert.ok(rows.length >= 6, `${cc} ${k}: ${rows.length}`);
        const years = rows.map(([y]) => y);
        if (!['airforce'].includes(k)) assert.ok(years[0] < 1850 || k === 'transit', `${cc} ${k} starts ${years[0]}`);
        assert.ok(years.at(-1) >= 2060 && years.at(-1) <= 2100, `${cc} ${k} ends ${years.at(-1)}`);
        for (let i = 1; i < years.length; i++) if (years[i - 1] >= 1900) assert.ok(years[i] - years[i - 1] <= 40, `${cc} ${k}: ${years[i - 1]}→${years[i]}`);
      }
    }
  },
  'the national tables keep their real patterns; the pattern after 2100 is the 2100 one'() {
    assert.equal(patternOf('GB', 'army', 1940), 'battledress (1937 pattern)');
    assert.equal(patternOf('US', 'police', 1960), 'shirt and tie (1950s)');
    assert.equal(patternOf('JP', 'police', 1860), 'the magistrate\'s runners\' dress', 'no western police in Japan before 1874');
    assert.equal(patternOf('US', 'army', 2300), patternOf('US', 'army', 2100));
    assert.equal(familyOf('PL', 1960), 'soviet', 'the bloc in its years');
    assert.equal(familyOf('PL', 2000), 'central');
  },
  'professions find their uniforms'() {
    assert.equal(uniformKindOf('corrections'), 'prison');
    assert.equal(uniformKindOf('borderPatrol'), 'border');
    assert.equal(uniformKindOf('ems'), 'ems');
    assert.equal(uniformKindOf('guard'), 'army');
    assert.equal(uniformKindOf('plumbing'), 'civil');
    assert.match(patternOf('GB', 'nursing', 1955), /cap/);
  },
  'random lives favour the countries with the most content'() {
    const r = new Random(4);
    const n = {};
    for (let i = 0; i < 8000; i++) { const id = randomCountryId(r, 1990); n[id] = (n[id] ?? 0) + 1; }
    const share = (id) => (n[id] ?? 0) / 8000;
    assert.ok(share('US') > 0.17 && share('GB') > 0.17, `${share('US')} ${share('GB')}`);
    for (const id of ['DE', 'FR', 'CA', 'AU', 'JP', 'IN']) assert.ok(share(id) > 0.025 && share(id) < share('US'), `${id} ${share(id)}`);
    assert.ok(share('KR') < share('DE'), 'the third tier below the second');
    assert.ok(Object.keys(n).length > 100, 'the rest of the world still turns up');
    assert.ok(BIRTH_SHARES.US === BIRTH_SHARES.GB && BIRTH_SHARES.US > BIRTH_SHARES.DE);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} uniform-pattern test(s) failed`); process.exit(1); }
