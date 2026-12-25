/**
 * Fixes to the drawn uniform and its badges: flag images survive a second flag pass (no '))"> on
 * the page), parade dress wears medals instead of the ribbon bar, and an agency's own titles reach
 * the breast badge (NYC Correction's Captain reads CAPTAIN, not SERGEANT).
 */
import assert from 'node:assert/strict';
import { dutyJob, uniformSvg } from '../src/ui/Uniform.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';
import { setEraYear, setEraState, periodText } from '../src/modules/world/Eras.js';
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
import '../src/modules/registry.js';
import { flagEmojiToImg, flagEmojiInPage } from '../src/ui/Components.js';
import { serviceBadge, jobInsignia } from '../src/ui/Insignia.js';
import { departmentPatch } from '../src/ui/Badges.js';
import { ORG_TYPES } from '../src/modules/org/OrgTypes.js';
import { levelMatchesPost, refreshExecutiveSearch } from '../src/modules/org/Executives.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const tests = {
  'a Commissioner of Revenue is hired as the Commissioner, not the deputy'() {
    const def = ORG_TYPES.stateRevenue.head;
    const top = getProfession('revenue').levels.find((l) => l.id === def.levelId);
    assert.equal(top?.title, 'Commissioner of Revenue', 'the career\'s top rung is the post');
    assert.ok(levelMatchesPost(def, { professionId: 'revenue', levelId: 'commissioner' }), 'holding the top rung is holding the post');
    assert.ok(!levelMatchesPost(def, { professionId: 'revenue', levelId: 'deputy' }), 'the deputy is not the head');
  },
  'every executive opening hires you into the post offered, under the title offered'() {
    const life = (seed, regionId) => {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
      const state = engine.newLife({ countryId: 'US', startYear: 1960 });
      state.character.age = 49; state.prompts = []; if (regionId) state.character.regionId = regionId;
      Object.assign(state.stats, { smarts: 90, health: 95 });
      engine.ageUp(); state.prompts = [];
      return { engine, state };
    };
    let checked = 0;
    for (const regionId of [null, 'nyc', 'chicago', 'houston']) for (let seed = 1; seed <= 3; seed++) {
      const { state } = life(seed, regionId);
      refreshExecutiveSearch(state);
      for (const l of state.career.execSearch?.listings ?? []) {
        const { engine, state: s } = life(seed, regionId);
        refreshExecutiveSearch(s);
        s.prompts.push({ id: 'pX', type: 'orgs.execOffer', title: 'x', options: [{ id: 'accept', label: 'a' }], data: { listing: l } });
        engine.resolvePrompt('pX', 'accept');
        const job = s.career.job;
        assert.ok(job?.headOf, `${l.title}: holds the post`);
        assert.equal(job.headOf.deptId ?? null, l.deptId ?? null, `${l.title}: the post offered, not another`);
        assert.equal(job.title, l.title, `${l.title} at ${l.orgName}: the title offered`);
        assert.equal(job.headOf.title, job.title, `${l.title}: one name for the post`);
        engine.ageUp();
        const after = s.career.job;
        if (after?.headOf) assert.equal(after.title, after.headOf.title, `${l.title}: still the post's name a year on`);
        checked += 1;
      }
    }
    assert.ok(checked >= 10, `checked ${checked} openings`);
  },
  'agency patches name the place and fit it: no text cut off'() {
    const words = (n, svc) => [...departmentPatch(n, svc).matchAll(/>([^<]+)<\/text>/g)].map((m) => m[1]);
    assert.deepEqual(words('Fire Department of the City of New York', 'fire').slice(0, -1), ['NEW YORK']);
    assert.deepEqual(words('Los Angeles Police Department').slice(0, -1), ['LOS ANGELES']);
    assert.deepEqual(words('Heroico Cuerpo de Bomberos de Guadalajara', 'fire').slice(0, -1), ['GUADALAJARA']);
    assert.deepEqual(words('Royal Botanic Gardens Kew Constabulary').slice(0, -1), ['KEW']);
    // Every line fits its width: a font size small enough, or squeezed to the width given.
    for (const n of ['San Bernardino County Sheriff\'s Department', 'Corpo de Bombeiros Militar de Rio de Janeiro', 'Department of Correction']) {
      for (const [, size, rest, t] of departmentPatch(n, 'corrections').matchAll(/font-size="([\d.]+)"([^>]*)>([^<]+)</g)) {
        const fits = t.length * 0.72 * Number(size) <= 30.5 || /textLength/.test(rest);
        assert.ok(fits, `${n}: "${t}" fits`);
      }
    }
  },
  'rank goes where it is worn: chevrons on the sleeve, bars and slides on the shoulder, cap badges on the cap'() {
    const dress = (pid, levelId, cc = 'US') => {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
      const state = engine.newLife({ countryId: cc, startYear: 1965, gender: 'male' });
      state.character.age = 40; state.prompts = []; setEraYear(2005); setEraState(state);
      const prof = professionsFor(state).find((p) => (p.template ?? p.id) === pid);
      hire(engine.context(), { professionId: prof.id, levelId, employer: createEmployer(new Random(4), state, prof, state.character.regionId) });
      return uniformSvg(state);
    };
    // A sleeve placement sits low on the upper arm (x under 40, y 55–70).
    const onSleeve = (svg) => [...svg.matchAll(/translate\(([\d.]+) ([\d.]+)\)/g)].some(([, x, y]) => Number(x) < 40 && Number(y) >= 55 && Number(y) < 70);
    assert.ok(!onSleeve(dress('gameWarden', 'captain')), 'a warden captain\'s bars are not on the sleeve');
    assert.ok(!onSleeve(dress('privateEms', 'fto')), 'slide-on epaulettes sit on the shoulder');
    assert.ok(onSleeve(dress('jail', 'sergeant')), 'a sergeant\'s chevrons stay on the sleeve');
  },
  'the elected Sheriff wears the uniform, five stars and the star that says SHERIFF'() {
    const state = { character: { countryId: 'US', age: 50, gender: 'male' }, career: { job: null, history: [] }, politics: { office: { id: 'sheriff', startAge: 48 } } };
    const j = dutyJob(state);
    assert.ok(j?.elected, 'the office stands in for the job');
    const b = serviceBadge(j, getProfession('sheriff'), 'US');
    assert.match(b.label, /^Gold sheriff's star/);
    assert.equal((b.svg.match(/SHERIFF/g) ?? []).length, 1, 'SHERIFF once');
    assert.equal((jobInsignia(j, getProfession('sheriff'), 'US').match(/<path|<polygon/g) ?? []).length >= 5, true, 'five stars');
  },
  'a flag image is not rewritten a second time'() {
    const once = flagEmojiToImg('🇺🇸 American');
    assert.equal(flagEmojiToImg(once), once);
    assert.equal(flagEmojiInPage(`<span>${once}</span>`), `<span>${once}</span>`);
    assert.doesNotMatch(flagEmojiToImg(once).replace(/<[^>]*>/g, ''), /\)\)"/);
  },
  'a badge names its own service and the title\'s rank'() {
    const nz = serviceBadge({ professionId: 'gameWarden', levelId: 'warden', title: 'Fishery Officer' }, getProfession('gameWarden'), 'NZ');
    assert.match(nz.svg, /FISHERY OFFICER/);
    assert.doesNotMatch(nz.svg, />POLICE</);
    assert.doesNotMatch(nz.label, /gold/, 'a line officer\'s badge is silver');
    const batt = serviceBadge({ professionId: 'fire', levelId: 'battalion', title: 'Battalion Chief' }, getProfession('fire'), 'US');
    assert.match(batt.svg, /BATT\. CHIEF/);
  },
  'NYC Correction\'s Captain wears a captain\'s gold shield'() {
    const job = { professionId: 'jail', levelId: 'sergeant', title: 'Captain', titleMap: { sergeant: 'Captain' }, employer: { agencyId: 'nycDoc', name: 'New York City Department of Correction', titleMap: { sergeant: 'Captain' } } };
    const b = serviceBadge(job, getProfession('jail'), 'US');
    assert.ok(b);
    assert.match(b.svg, /CAPTAIN/);
    assert.doesNotMatch(b.svg, /SERGEANT/);
    assert.match(b.label, /^Gold/);
  },
  'Polish, Ukrainian and Vietnamese police wear the rank their title names, in the words of the day'() {
    const stars = (svg) => (svg.match(/★/g) ?? []).length;
    const asPL = (y) => { setEraState({ era: { start: 1900, events: {} }, character: { countryId: 'PL', birthYear: y - 30, age: 30 } }); setEraYear(y); };
    try {
      const pol = getProfession('statePolice');
      // A podkomisarz (a militia podporucznik in 1975) wears one star, a nadkomisarz (kapitan MO) three.
      for (const y of [1975, 2020]) {
        asPL(y);
        assert.equal(stars(jobInsignia({ professionId: 'statePolice', levelId: 'lieutenant' }, pol, 'PL')), 1, `podkomisarz ${y}`);
        assert.equal(stars(jobInsignia({ professionId: 'statePolice', levelId: 'major' }, pol, 'PL')), 3, `nadkomisarz ${y}`);
      }
      asPL(1975);
      assert.equal(periodText('Aspirant (dochodzeniowiec)'), 'Sierżant MO (dochodzeniowiec)');
      assert.equal(periodText('Posterunkowy (szkolenie podstawowe)'), 'Szeregowy MO (szkolenie podstawowe)');
      assert.equal(periodText('Młodszy brygadier (dowódca JRG)'), 'Kapitan pożarnictwa (dowódca jednostki)');
      assert.equal(periodText('Straż Graniczna'), 'Wojska Ochrony Pogranicza (WOP)');
      assert.doesNotMatch(jobInsignia({ professionId: 'statePolice', levelId: 'investigator' }, pol, 'PL'), /★/, 'a militia sergeant wears bars, not an aspirant\'s stars');
      asPL(1930);
      assert.equal(periodText('Aspirant (dochodzeniowiec)'), 'Przodownik (Policja Śledcza)');
      assert.equal(periodText('Młodszy inspektor (komendant miejski)'), 'Podinspektor (komendant miejski)');
    } finally { setEraState(null); setEraYear(null); }
    const titled = (cc, title) => stars(jobInsignia({ professionId: 'police', levelId: 'lieutenant', titleMap: { lieutenant: title } }, getProfession('police'), cc));
    assert.equal(titled('UA', 'Starshyi leitenant politsii (criminal police)'), 3);
    assert.equal(titled('VN', 'Thiếu úy'), 1);
    assert.equal(titled('VN', 'Đại tá (Deputy Director, C07)'), 4);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} badge test(s) failed`); process.exit(1); }
