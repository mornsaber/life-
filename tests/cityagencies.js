/**
 * New York and Washington's many agencies (world/CityAgencies.js): who hires in which year, applying
 * to one by name, its own ranks, mergers that carry you along, and the careers a city doesn't have.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, applicationEligibility } from '../src/modules/career/CareerEngine.js';
import { lateralOptions, CityAgencyModule, syncAgencySize, remapLevel } from '../src/modules/world/CityAgencyYear.js';
import { CITY_AGENCIES, cityAgencies, agencyById, successorOf } from '../src/modules/world/CityAgencies.js';
import { jobInsignia } from '../src/ui/Insignia.js';
import { ladderFor } from '../src/modules/career/Ladder.js';
import { setEraYear, setEraState, eraWorkBlock } from '../src/modules/world/Eras.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (region, y, gender = 'male') => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: y - 25, gender });
  state.character.birthYear = y - 25; state.character.age = 25; state.character.regionId = region; state.prompts = [];
  return { engine, state };
};
const abbrs = (region, pid, y) => cityAgencies(region, pid, y).map((a) => a.abbr);

const tests = {
  'PCSOs: their own grades, insignia and uniform, from 2002'() {
    const pcso = (y, levelId = 'officer') => {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
      const state = engine.newLife({ countryId: 'GB', startYear: y - 30 });
      state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = 'london'; state.prompts = [];
      setEraYear(y); setEraState(state); setEraState(state);
      const prof = professionsFor(state).find((p) => (p.template ?? p.id) === 'communityOfficer');
      return { state, engine, prof };
    };
    const old = pcso(1995);
    assert.ok(eraWorkBlock(old.state, old.prof), 'no PCSOs before the 2002 act');
    const { state, engine, prof } = pcso(2010);
    assert.equal(eraWorkBlock(state, prof), null, 'PCSOs from 2002');
    const e = createEmployer(new Random(4), state, prof, 'london');
    const titles = ladderFor(prof, e.size).map((l) => l.title);
    assert.deepEqual(titles, ['Trainee PCSO', 'Police Community Support Officer', 'Senior PCSO', 'PCSO Supervisor', 'PCSO Manager'], titles.join(' > '));
    hire(engine.context(), { professionId: prof.id, levelId: 'officer', employer: e });
    assert.match(jobInsignia(state.career.job, prof, 'GB') ?? '', /PCSO/, 'the PCSO epaulette');
    assert.match(uniformSvg(state), /PCSO/, 'the PCSO uniform');
    setCurrentCountry('US');
  },
  'London\'s forces: the right size and the right ranks, from Kew\'s handful to the Met'() {
    const titlesAt = (agencyId, pid, y) => {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
      const state = engine.newLife({ countryId: 'GB', startYear: y - 30 });
      state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = agencyId ? 'london' : 'glasgow'; state.prompts = [];
      setEraYear(y); setEraState(state);
      const prof = getProfession(pid);
      const e = createEmployer(new Random(4), state, prof, agencyId ? 'london' : 'glasgow', agencyId ? { agencyId } : {});
      hire(engine.context(), { professionId: pid, levelId: ladderFor(prof, e.size)[0].id, employer: e });
      return { size: e.size, name: e.name, titles: ladderFor(prof, e.size).map((l) => e.titleMap?.[l.id] ?? state.career.job.titleMap?.[l.id] ?? l.title) };
    };
    const kew = titlesAt('kew', 'police', 2010);
    assert.equal(kew.size, 'micro', 'Kew Constabulary is a handful of constables');
    assert.ok(kew.titles.length <= 5 && !kew.titles.includes('Chief Constable'), kew.titles.join(' > '));
    const met = titlesAt('met', 'police', 2010);
    assert.ok(!met.titles.includes('Deputy Inspector'), `no American inspectors at the Met: ${met.titles.join(' > ')}`);
    assert.equal(met.titles.at(-1), 'Commissioner');
    assert.ok(met.titles.includes('Commander') && met.titles.includes('Assistant Commissioner') && !met.titles.includes('Chief Constable'), met.titles.join(' > '));
    const mod = titlesAt('modp', 'police', 2010);
    for (const t of ['Chief Superintendent', 'Assistant Chief Constable', 'Deputy Chief Constable']) assert.ok(mod.titles.includes(t), `${t} at the MoD Police: ${mod.titles.join(' > ')}`);
    assert.ok(!mod.titles.includes('Commander'), 'Commander is a London rank');
    const btp = titlesAt('btp', 'transitPolice', 2010);
    assert.equal(btp.size, 'large');
    for (const t of ['Chief Inspector', 'Superintendent', 'Chief Superintendent', 'Assistant Chief Constable']) assert.ok(btp.titles.includes(t), `${t} at BTP: ${btp.titles.join(' > ')}`);
    assert.equal(titlesAt('btp', 'transitPolice', 1955).name, 'British Transport Commission Police');
    // A save from before the fix (BTP sized medium) takes the agency's size when it loads.
    // Britain's own ladder: the chief officer ranks in every big force, the Met's extra ranks at the Met only.
    const scot = titlesAt(null, 'police', 2010);
    assert.ok(!scot.titles.includes('Deputy Assistant Commissioner') || scot.name === 'Metropolitan Police Service', `only the Met: ${scot.name}`);
    assert.ok(met.titles.includes('Deputy Assistant Commissioner') && met.titles.includes('Deputy Commissioner'), met.titles.join(' > '));
    assert.ok(btp.titles.includes('Deputy Chief Constable'), btp.titles.join(' > '));
    // A save on a rung the ladder no longer has moves to the rung of the same title.
    const moved = { character: { countryId: 'GB' }, career: { job: { professionId: 'police', levelId: 'chief_cmd1', title: 'Chief Superintendent', grade: 9, employer: { size: 'large' }, abilities: [] } } };
    assert.ok(remapLevel(moved) && moved.career.job.levelId === 'chiefSupt', moved.career.job.levelId);
    setCurrentCountry('US');
    const old = { career: { job: { employer: { agencyId: 'btp', size: 'medium' } } } };
    assert.ok(syncAgencySize(old) && old.career.job.employer.size === 'large', 'old BTP saves regain the command ranks');
  },
  'New York correction ranks wear their own insignia: no chevrons, captain\'s bars, leaves, an eagle'() {
    const p = getProfession('jail');
    const ins = (levelId) => jobInsignia({ levelId, employer: { agencyId: 'nycDoc' } }, p, 'US') ?? '';
    for (const id of ['officer', 'senior']) assert.equal(ins(id), '', `${id} wears no rank`);
    assert.equal((ins('sergeant').match(/<rect x="[\d.]+" y="7.5" width="7" height="19"/g) ?? []).length, 2, 'Captain: two bars');
    assert.match(ins('lieutenant'), /<path/, 'Assistant Deputy Warden: a leaf');
    assert.notEqual(ins('lieutenant'), ins('commander'), 'gold leaf and silver leaf differ');
    assert.match(ins('administrator_cmd1'), /🦅/, 'Warden: the eagle');
    const lafd = jobInsignia({ levelId: 'lieutenant', employer: { agencyId: 'lafd' } }, getProfession('fire'), 'US');
    assert.equal(lafd, jobInsignia({ levelId: 'captain', employer: { agencyId: 'lafd' } }, getProfession('fire'), 'US'), 'LAFD Captain I and II wear the same bugles');
  },
  'the roster is sound: names in order, careers real, mergers lead somewhere'() {
    for (const list of Object.values(CITY_AGENCIES)) {
      for (const a of list) {
        assert.ok(getProfession(a.prof), `${a.id}: ${a.prof}`);
        for (const [from, until] of a.names) assert.ok(from < until, a.id);
        if (a.into) assert.ok(agencyById(a.into), `${a.id} → ${a.into}`);
        // (A shared rank list, like the NYPD's for its Transit Bureau, may name a rung that career lacks.)
        const keys = Object.keys(a.titles ?? {});
        // Against the career as its own country runs it (London's ranks are on Britain's ladder).
        const hit = Math.max(...['US', 'GB', 'FR', 'JP', 'CA', 'AU', 'DE', 'IN'].map((cc) => { setCurrentCountry(cc); const n = keys.filter((id) => getProfession(a.prof).levels.some((l) => l.id === id)).length; setCurrentCountry('US'); return n; }));
        assert.ok(!keys.length || hit / keys.length >= 0.7, `${a.id}: ranks don't fit ${a.prof}`);
      }
    }
  },
  'who hires in which year'() {
    assert.deepEqual(abbrs('nyc', 'police', 1980), ['NYPD', 'Housing Police', 'DEP Police', 'Sanitation Police', 'Hospital Police', 'Court Officers']);
    assert.deepEqual(abbrs('nyc', 'police', 2020), ['NYPD', 'DEP Police', 'Parks Enforcement', 'Sanitation Police', 'Hospital Police', 'DHS Police', 'Court Officers']);
    assert.ok(abbrs('nyc', 'transitPolice', 1990).includes('Transit Police'));
    assert.ok(abbrs('nyc', 'transitPolice', 2020).includes('NYPD Transit') && abbrs('nyc', 'transitPolice', 2020).includes('MTA Police'));
    assert.deepEqual(abbrs('nyc', 'ems', 1990), ['NYC EMS']);
    assert.deepEqual(abbrs('nyc', 'ems', 2000), ['FDNY EMS']);
    assert.ok(abbrs('dc', 'federalPolice', 2020).includes('Capitol Police'));
    assert.ok(abbrs('dc', 'federalPolice', 2000).includes('Library of Congress Police'));
    assert.ok(!abbrs('dc', 'federalPolice', 2015).includes('Library of Congress Police'));
    assert.equal(successorOf(agencyById('locpd'), 2015).id, 'uscp');
    assert.equal(successorOf(agencyById('lirr'), 2000).id, 'mta');
  },
  'Chicago, Los Angeles, Boston and Philadelphia'() {
    assert.deepEqual(abbrs('chicago', 'police', 1950), ['CPD', 'Park District Police', 'Forest Preserve Police']);
    assert.deepEqual(abbrs('chicago', 'police', 2020), ['CPD', 'Forest Preserve Police']);
    assert.deepEqual(abbrs('losangeles', 'fire', 2020), ['LAFD', 'County Fire']);
    assert.ok(abbrs('losangeles', 'transitPolice', 1990).includes('Transit Police'));
    assert.ok(abbrs('losangeles', 'transitPolice', 2020).includes('LASD Transit'));
    assert.equal(successorOf(agencyById('rtdPolice'), 2000).id, 'lasdTransit');
    assert.equal(successorOf(agencyById('fairmount'), 1980).id, 'ppd');
    assert.equal(successorOf(agencyById('mdc'), 2000).id, 'mspMdc');
    assert.ok(!abbrs('boston', 'police', 2000).includes('State Police (MDC)'), 'reached only by the merger');
    assert.deepEqual(abbrs('philadelphia', 'federalPolice', 1900), ['Mint Police']);
  },
  'applying to one agency by name, with its ranks'() {
    const { engine, state } = life('dc', 2020);
    const p = getProfession('federalPolice');
    const job = hire(engine.context(), { professionId: 'federalPolice', levelId: 'senior', employer: createEmployer(new Random(1), state, p, 'dc', { agencyId: 'uscp' }) });
    assert.equal(job.employer.name, 'United States Capitol Police');
    assert.equal(job.title, 'Private First Class');
    const nypd = life('nyc', 2020);
    const j2 = hire(nypd.engine.context(), { professionId: 'police', levelId: 'deputyChief', employer: createEmployer(new Random(1), nypd.state, getProfession('police'), 'nyc', { agencyId: 'nypd' }) });
    assert.equal(j2.employer.name, 'New York City Police Department');
    assert.equal(j2.title, 'Deputy Inspector');
  },
  'a merger carries you into the new department'() {
    const { engine, state } = life('nyc', 1993);
    hire(engine.context(), { professionId: 'police', levelId: 'officer', employer: createEmployer(new Random(1), state, getProfession('police'), 'nyc', { agencyId: 'nychapd' }) });
    for (let i = 0; i < 3; i++) { state.prompts = []; engine.ageUp(); }
    assert.equal(state.career.job.employer.name, 'New York City Police Department');
    assert.equal(state.career.job.employer.agencyId, 'nypd');
  },
  'the District has no sheriff and no state police'() {
    const { state } = life('dc', 2020);
    state.credentials = { ...(state.credentials ?? {}) };
    assert.match(applicationEligibility(state, 'sheriff').reason ?? '', /no sheriff/);
    assert.match(applicationEligibility(state, 'statePolice').reason ?? '', /no state police/);
  },
  'foreign capitals and more US cities have their own rosters'() {
    const met = abbrs('london', 'police', 2020);
    assert.ok(met.includes('The Met') && met.includes('City Police'), met.join());
    assert.deepEqual(abbrs('berlin', 'statePolice', 1970), ['West-Berlin'], 'the game\'s Berlin is the West');
    assert.ok(!abbrs('berlin', 'statePolice', 2000).includes('VP'), 'the Volkspolizei went in 1990');
    const bspp = cityAgencies('paris', 'fire', 2000)[0];
    assert.ok(bspp?.titles, 'the Paris fire brigade has army ranks');
    for (const r of ['miami', 'sf', 'neworleans', 'seattle', 'houston', 'detroit', 'atlanta', 'tokyo', 'toronto', 'sydney', 'mumbai', 'marseille']) assert.ok(CITY_AGENCIES[r]?.length, r);
  },
  'a lateral move to another agency, judged on your record'() {
    const { engine, state } = life('nyc', 2020);
    const job = hire(engine.context(), { professionId: 'police', levelId: 'officer', employer: createEmployer(new Random(1), state, getProfession('police'), 'nyc', { agencyId: 'nypd' }) });
    job.performance = 100; job.warnings = 0;
    const opts = lateralOptions(state).map((a) => a.id);
    assert.ok(opts.length && !opts.includes('nypd'), opts.join());
    let moved = false;
    for (let i = 0; i < 12 && !moved; i++) {
      state.yearly = {};
      engine.dispatch('cityAgency.transfer', opts[0]);
      moved = state.career.job?.employer?.agencyId === opts[0];
    }
    assert.ok(moved, 'a perfect record gets through in a few tries');
    assert.equal(state.career.job.lateralFrom, 'New York City Police Department');
  },
  'a city scandal comes to the agency, and the answer counts'() {
    const { engine, state } = life('boston', 1918);
    hire(engine.context(), { professionId: 'police', levelId: 'officer', employer: createEmployer(new Random(1), state, getProfession('police'), 'boston', { agencyId: 'bpd' }) });
    state.prompts = [];
    engine.ageUp();
    const pr = state.prompts.find((p) => p.type === 'cityAgency.scandal');
    assert.ok(pr, 'the strike vote comes');
    engine.resolvePrompt(pr.id, 'strike');
    assert.ok(!state.career.job, 'strikers were dismissed');
  },
  'a loan to a federal task force pays overtime and ends'() {
    const { engine, state } = life('nyc', 2010);
    const job = hire(engine.context(), { professionId: 'police', levelId: 'officer', employer: createEmployer(new Random(1), state, getProfession('police'), 'nyc', { agencyId: 'nypd' }) });
    state.prompts = [];
    CityAgencyModule.resolvers.taskForce(engine.context(), { name: 'Joint Terrorism Task Force' }, 'go');
    assert.equal(job.taskForce.until, state.character.age + 2);
    for (let i = 0; i < 3; i++) { state.prompts = []; engine.ageUp(); }
    assert.ok(!state.career.job?.taskForce, 'back with the squad');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} city-agency test(s) failed`); process.exit(1); }
