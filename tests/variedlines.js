/**
 * Varied lines: the activities and nights out have a good, an ordinary and a poor outcome, each
 * with at least four wordings that fit the year, country and person, none of them out of its era;
 * core/Variants.js never gives the same wording twice running and draws no random numbers.
 *
 *   node tests/variedlines.js
 */
import assert from 'node:assert/strict';
import { vary, fitting } from '../src/core/Variants.js';
import { GYM, LIBRARY, MEDITATE, DOCTOR, SALON, VACATION } from '../src/modules/life/ActivityOutcomes.js';
import { LEISURE, leisureNow } from '../src/modules/life/LeisureOfTheDay.js';
import { LEISURE_OUTCOMES } from '../src/modules/life/LeisureOutcomes.js';
import { fitsEra } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const person = (year, countryId = 'US', gender = 'male', age = 30, faith = null) => ({ character: { birthYear: year - age, age, countryId, gender, firstName: 'Ann', alive: true }, flags: {}, community: faith ? { faith: { traditionId: faith } } : {}, era: { events: {} }, yearly: {} });
const GAPS = new Set();
const YEARS = [1801, 1845, 1860, 1875, 1890, 1905, 1925, 1940, 1955, 1970, 1985, 2000, 2015, 2025];
const LANDS = ['US', 'GB', 'FR', 'DE', 'RU', 'IN', 'JP', 'CN', 'NG', 'BR', 'TR', 'KR', 'AU'];
const VARS = { place: 'Brighton', pr: 'she', his: 'her', base: 'The line of its day.' };
const render = (e, s) => { const t = typeof e === 'object' ? e.t : e; return typeof t === 'function' ? t(VARS, s) : t; };

function check(label, pools, s) {
  for (const tier of ['good', 'neutral', 'bad']) {
    const ok = fitting(s, pools[tier], VARS);
    if (ok.length < 4) GAPS.add(`${label} ${tier} ${s.character.countryId} ${s.character.birthYear + s.character.age} ${s.character.gender} ${s.character.age} ${s.community?.faith?.traditionId}: ${ok.length}`);
    if (process.env.GAPS) continue;
    assert.ok(ok.length >= 4, `${label} ${tier} in ${s.character.countryId} ${s.character.birthYear + s.character.age} (${s.character.gender}, ${s.character.age}): only ${ok.length}`);
    for (const e of ok) assert.ok(fitsEra(s, render(e, s)), `${label} ${tier}: out of its era in ${s.character.birthYear + s.character.age}: ${render(e, s)}`);
  }
}

const tests = {
  'every activity has four or more wordings for each outcome, in every era and land'() {
    const ACTS = { gym: [GYM, 12], library: [LIBRARY, 6], meditate: [MEDITATE, 10], doctor: [DOCTOR, 0], salon: [SALON, 14] };
    try {
      for (const y of YEARS) for (const c of LANDS) for (const g of ['male', 'female']) for (const a of [8, 15, 35, 70]) for (const f of [null, 'catholic', 'sunni', 'hindu', 'buddhist']) {
        setCurrentCountry(c);
        for (const [id, [pools, min]] of Object.entries(ACTS)) if (a >= min) check(id, pools, person(y, c, g, a, f));
        check('vacation', VACATION, person(y, c, g, a, f));
      }
    } finally { setCurrentCountry('US'); }
  },
  'every night out has four or more wordings for each outcome wherever it is on offer'() {
    try {
      for (const y of YEARS) for (const c of LANDS) {
        setCurrentCountry(c);
        const s = person(y, c);
        let here = [];
        try { here = leisureNow(s); } catch { here = Object.entries(LEISURE).filter(([, l]) => y >= l.from && y < l.until && !l.where).map(([id]) => ({ id })); }
        for (const l of here) { assert.ok(LEISURE_OUTCOMES[l.id], `${l.id} has outcomes`); check(l.id, LEISURE_OUTCOMES[l.id], s); }
      }
      for (const id of Object.keys(LEISURE)) assert.ok(LEISURE_OUTCOMES[id], `${id} has outcomes`);
    } finally { setCurrentCountry('US'); }
  },
  'a wording never comes twice running, and a gated pool keeps to its gates'() {
    const s = person(1990);
    const pool = ['a', 'b', 'c', { t: 'old', until: 1900 }, { t: (v) => `in ${v.place}` }];
    let last = null;
    for (let i = 0; i < 40; i++) { const t = vary(s, 'k', pool, VARS); assert.notEqual(t, last); assert.notEqual(t, 'old'); last = t; }
    const seen = new Set(); for (let i = 0; i < 4; i++) seen.add(vary(s, 'k2', pool, VARS));
    assert.equal(seen.size, 4, 'walks the whole pool before coming back');
    assert.equal(vary(s, 'k3', [{ t: 'gated', from: 2100 }, 'x']), 'x');
    assert.equal(vary(s, 'k4', [{ t: 'only', from: 2100 }]), 'only', 'falls back to the first wording');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
if (process.env.GAPS) console.log([...GAPS].join("\n"));
