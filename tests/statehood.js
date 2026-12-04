/**
 * America's states before statehood (politics/PoliticsOfTheDay.js statehoodCheck): territories with
 * appointed governors, non-voting delegates and no senators; places not yet American; offices a state
 * never had (Alaska's counties, sheriffs and elected district attorneys).
 *
 *   node tests/statehood.js
 */
import assert from 'node:assert/strict';
import { statehoodCheck, admittedYear, inTerritory } from '../src/modules/politics/PoliticsOfTheDay.js';
import { womenVoteHere, suffrageYearHere } from '../src/modules/politics/StatuteBook.js';
import '../src/modules/life/Regions.js';
import { regionStateAt } from '../src/modules/world/HistoricalData.js';

const at = (regionId, year) => ({ character: { countryId: 'US', regionId, birthYear: year - 40, age: 40 } });

const tests = {
  'Alaska under Russia, then the army, the district and the territory; Hilo under the Hawaiian crown'() {
    assert.match(regionStateAt('kodiak', 1850).name, /Russian America/);
    assert.equal(regionStateAt('kodiak', 1850).flag, 'ru');
    assert.match(regionStateAt('kodiak', 1870).name, /Department of Alaska/);
    assert.match(regionStateAt('fairbanks', 1905).name, /District of Alaska/);
    assert.match(regionStateAt('anchorage', 1930).name, /Territory of Alaska/);
    assert.equal(regionStateAt('anchorage', 1965), null, 'a state like any other');
    assert.match(regionStateAt('hilo', 1880).name, /Kingdom of Hawaii/);
    assert.match(statehoodCheck(at('hilo', 1896), 'mayor'), /Republic of Hawaii/);
  },
  'a territory sends a delegate; a state does not; a push can bring admission forward'() {
    assert.equal(statehoodCheck(at('anchorage', 1930), 'territorialDelegate'), null, 'Alaska Territory');
    assert.match(statehoodCheck(at('anchorage', 1970), 'territorialDelegate'), /a state since 1959/);
    assert.match(statehoodCheck(at('chicago', 1930), 'territorialDelegate'), /Only a territory/);
    assert.match(statehoodCheck(at('anchorage', 1930), 'usRep'), /stand for Delegate instead/);
    const s = at('anchorage', 1952);
    assert.equal(inTerritory(s), true);
    s.world = { statehoodEarly: { AK: 1953 } };
    assert.equal(admittedYear(s, 'AK'), 1953);
    assert.equal(statehoodCheck({ ...s, character: { ...s.character, age: 41 } }, 'usSenator'), null, 'admitted a year after the push');
  },
  'votes for women state by state before 1920'() {
    const w = (r, y) => womenVoteHere(at(r, y));
    assert.equal(w('saltlake', 1880), true, 'Utah 1870');
    assert.equal(w('saltlake', 1890), false, 'taken away by Congress in 1887');
    assert.equal(w('saltlake', 1900), true, 'back with statehood');
    assert.equal(w('seattle', 1905), false); assert.equal(w('seattle', 1911), true, 'Washington 1910');
    assert.equal(w('sf', 1912), true, 'California 1911');
    assert.equal(w('anchorage', 1914), true, 'Alaska 1913');
    assert.equal(w('houston', 1915), false); assert.equal(suffrageYearHere(at('houston', 1915)), 1920);
    assert.equal(w('houston', 1921), true, 'the Nineteenth Amendment');
    assert.equal(suffrageYearHere(at('nyc', 1910)), 1917);
  },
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
