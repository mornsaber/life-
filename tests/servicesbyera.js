/**
 * Police, fire and prison services of their day: colleagues' sex by the year women were admitted,
 * force names and ranks by period, roll call in the force's own words, the uniform pattern in force.
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { womenShare } from '../src/modules/career/WomenAdmitted.js';
import { setEraYear, setEraState, periodText, periodTitle } from '../src/modules/world/Eras.js';
import { patternOf } from '../src/ui/UniformPatterns.js';
import { addressOf } from '../src/modules/career/BadgeNumbers.js';

// periodText reads the life's country from the era state: a minimal one for each check.
const as = (cc, y) => { setEraState({ era: { start: y - 30 }, character: { countryId: cc, birthYear: y - 30, age: 30 } }); setEraYear(y); };

const tests = {
  'colleagues: no policewomen before admission, few women firefighters before the 1990s'() {
    assert.equal(womenShare('police', 'US', 1890), 0);
    assert.ok(womenShare('police', 'US', 1950) < 0.05);
    assert.equal(womenShare('fire', 'GB', 1960), 0);
    assert.ok(womenShare('fire', 'US', 2020) <= 0.08);
    assert.equal(womenShare('catholicClergy', 'IT', 2020), 0);
    assert.equal(womenShare('accountant', 'US', 1900), 0.5, 'no history kept: as before');
  },
  'British services by the names of their day'() {
    as('GB', 1944);
    assert.match(periodText('South Wales Fire and Rescue Service'), /National Fire Service/);
    as('GB', 1950);
    assert.equal(periodText('South Wales Fire and Rescue Service'), 'Cardiff City Fire Brigade');
    as('GB', 1890);
    assert.equal(periodText('South Wales Police'), 'Cardiff City Police');
    as('GB', 1960);
    assert.match(periodText('Leading Firefighter'), /Leading Fireman/);
  },
  'German police ranks and forces before 1949; the Volkspolizei in the East'() {
    as('DE', 1938);
    assert.equal(periodTitle('Polizeimeister'), 'Wachtmeister der Schutzpolizei');
    assert.equal(periodText('Polizei Sachsen'), 'Ordnungspolizei (Sachsen)');
    as('DE', 1910);
    assert.equal(periodTitle('Polizeimeister'), 'Schutzmann');
    as('DE', 1970);
    assert.equal(periodText('Polizei Sachsen'), 'Deutsche Volkspolizei (Sachsen)');
    // The ranks follow where you live: Volkspolizei ranks in Leipzig, the Federal Republic's in Frankfurt.
    setEraState({ era: { start: 1940 }, character: { countryId: 'DE', regionId: 'leipzig', birthYear: 1940, age: 30 } });
    assert.equal(periodTitle('Polizeimeister'), 'Wachtmeister der VP');
    assert.equal(periodTitle('Polizeihauptkommissar'), 'Hauptmann der VP');
    setEraState({ era: { start: 1940 }, character: { countryId: 'DE', regionId: 'frankfurt', birthYear: 1940, age: 30 } });
    assert.equal(periodTitle('Polizeimeister'), 'Polizeimeister');
    setEraState({ era: { start: 1970 }, character: { countryId: 'DE', regionId: 'leipzig', birthYear: 1970, age: 25 } });
    setEraYear(1995);
    assert.equal(periodTitle('Polizeimeister'), 'Polizeimeister', 'reunified: the Federal Republic\'s ranks');
    assert.equal(periodText('Polizei Hessen'), 'Polizei Hessen');
  },
  'roll call in the force\'s own words abroad'() {
    as('JP', 1990);
    const st = (cc, title, levelId, professionId) => ({ character: { countryId: cc, lastName: 'Kato' }, career: { job: { title, levelId, professionId } } });
    assert.equal(addressOf(st('JP', 'Junsa (Police Officer)', 'trooper', 'statePolice')), 'Junsa Kato');
    assert.equal(addressOf(st('IE', 'Garda', 'trooper', 'statePolice')), 'Garda Kato');
    assert.equal(addressOf(st('AU', 'Qualified Fireman', 'firefighter', 'fire')), 'Fireman Kato');
  },
  'roll call for the Sheriff and the command ranks goes by the title, not the rung'() {
    const st = (title, levelId, professionId = 'sheriff') => ({ character: { countryId: 'US', lastName: 'Chea' }, career: { job: { title, levelId, professionId, startAge: 25 } } });
    assert.equal(addressOf(st('Sheriff', 'undersheriff')), 'Sheriff Chea', 'the elected Sheriff sits on the top rung');
    assert.equal(addressOf(st('Undersheriff', 'undersheriff')), 'Undersheriff Chea');
    assert.equal(addressOf(st('Chief of Patrol', 'undersheriff_cmd3')), 'Chief Chea');
    assert.equal(addressOf(st('Deputy Commissioner', 'chief_cmd2', 'police')), 'Commissioner Chea');
  },
  'the uniform pattern is the one in force, not this year'() {
    assert.equal(patternOf('GB', 'army', 1944), 'battledress (1937 pattern)');
    assert.equal(patternOf('GB', 'army', 1944), patternOf('GB', 'army', 1945));
    assert.equal(patternOf('ZZ', 'army', 1957), patternOf('ZZ', 'army', 1960), 'a family pattern, not this year');
    assert.ok(!/1957/.test(patternOf('ZZ', 'army', 1957)));
    assert.equal(patternOf('ZZ', 'army', 1957), patternOf('ZZ', 'army', 1962));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} services-by-era test(s) failed`); process.exit(1); }
