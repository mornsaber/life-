/**
 * America's states before statehood (politics/PoliticsOfTheDay.js statehoodCheck): territories with
 * appointed governors, non-voting delegates and no senators; places not yet American; offices a state
 * never had (Alaska's counties, sheriffs and elected district attorneys).
 *
 *   node tests/statehood.js
 */
import assert from 'node:assert/strict';
import { statehoodCheck } from '../src/modules/politics/PoliticsOfTheDay.js';

const at = (regionId, year) => ({ character: { countryId: 'US', regionId, birthYear: year - 40, age: 40 } });

const tests = {
  'Alaska: Russian, then a territory, then a state'() {
    assert.match(statehoodCheck(at('anchorage', 1850), 'mayor'), /Russian America/);
    assert.match(statehoodCheck(at('anchorage', 1900), 'stateRep'), /no elected government of its own until 1913/);
    assert.equal(statehoodCheck(at('anchorage', 1930), 'stateRep'), null, 'the territorial legislature from 1913');
    assert.match(statehoodCheck(at('anchorage', 1930), 'governor'), /appointed by the President/);
    assert.match(statehoodCheck(at('anchorage', 1930), 'usSenator'), /no senators/);
    assert.match(statehoodCheck(at('anchorage', 1930), 'usRep'), /non-voting delegate/);
    for (const id of ['governor', 'usSenator', 'usRep', 'stateRep', 'mayor']) assert.equal(statehoodCheck(at('anchorage', 1970), id), null, id);
    assert.equal(statehoodCheck(at('anchorage', 1930), 'president'), null, 'any citizen may run for president');
  },
  'offices Alaska never had'() {
    assert.match(statehoodCheck(at('fairbanks', 2000), 'sheriff'), /State Troopers/);
    assert.match(statehoodCheck(at('fairbanks', 2000), 'countyCommissioner'), /boroughs/);
    assert.match(statehoodCheck(at('fairbanks', 2000), 'districtAttorney'), /appointed/);
  },
  'Hawaii and the western territories; old states untouched'() {
    assert.match(statehoodCheck(at('honolulu', 1880), 'mayor'), /Kingdom of Hawaii/);
    assert.match(statehoodCheck(at('honolulu', 1940), 'usSenator'), /until statehood \(1959\)/);
    assert.equal(statehoodCheck(at('honolulu', 1960), 'usSenator'), null);
    assert.equal(statehoodCheck(at('chicago', 1850), 'governor'), null, 'Illinois a state since 1818');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
