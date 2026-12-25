/**
 * Event pop-ups and the bar at the top: the coloured category strip, two sentences then "More",
 * "Surprise me" (only safe choices, only with two or more), the outcome toast after a decision,
 * the Boost link on a very low stat, and a reservist airline pilot styled by the airline, not the RAF.
 *
 *   node tests/eventcards.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { promptModal } from '../src/ui/Components.js';
import { promptCategory, shortText, surpriseOptions, storyMark, outcomeLine } from '../src/ui/PromptCards.js';
import { Renderer, boostFor } from '../src/ui/Renderer.js';
import { styledName } from '../src/modules/world/Honours.js';
import { professionalTitle } from '../src/modules/world/Titles.js';
import { enlist } from '../src/modules/military/MilitaryEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (opts = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', gender: 'male', firstName: 'Frank', lastName: 'Carter', ...opts });
  state.prompts = [];
  return { engine, state };
};
const LONG = 'The letter came on a Tuesday. Your old sergeant wants you back for one more tour, and he says the money is good. Your wife read it twice and put it on the mantelpiece without a word. The children ask what it means. The neighbours have opinions, as neighbours do, and the vicar has dropped by twice this week to ask after your health.';
const prompt = (over = {}) => ({ id: 'p1', type: 'career.workEvent', icon: '💼', title: 'A Letter', text: 'Short and sweet.', options: [{ id: 'a', label: 'Yes' }, { id: 'b', label: 'No' }], ...over });

const tests = {
  'a pop-up carries a coloured strip naming what it is about'() {
    assert.equal(promptCategory({ type: 'career.workEvent' }).id, 'career');
    assert.equal(promptCategory({ type: 'military.deploy' }).id, 'war');
    assert.equal(promptCategory({ type: 'crime.arrest' }).id, 'crime');
    assert.equal(promptCategory({ type: 'health.diagnosis' }).id, 'health');
    assert.equal(promptCategory({ type: 'k12.club' }).id, 'education');
    assert.equal(promptCategory({ type: 'people.date' }).id, 'people');
    assert.equal(promptCategory({ type: 'investing.crash' }).id, 'money');
    assert.equal(promptCategory({ type: 'politics.vote' }).id, 'world');
    // "careerStory" is a career module, not a match for "career" by accident; an unknown module is plain Life.
    assert.equal(promptCategory({ type: 'careerStory.x' }).id, 'career');
    assert.equal(promptCategory({ type: 'nosuchmodule.x' }).id, 'life');
    const html = promptModal(prompt(), 1);
    assert.match(html, /class="modal event-modal cat-career"/);
    assert.match(html, /<div class="modal-cat"><span[^>]*>[^<]*<\/span> Career<\/div>/);
    assert.ok(html.indexOf('modal-cat') < html.indexOf('id="prompt-title"'), 'the strip sits above the title');
    // Every registered prompt type gets a category.
    const { engine } = life();
    for (const type of engine.resolvers.keys()) assert.ok(promptCategory({ type }).label, type);
  },
  'a long text shows two sentences, then More; More shows the rest'() {
    const { short, cut } = shortText(LONG);
    assert.ok(cut);
    assert.equal(short, 'The letter came on a Tuesday. Your old sergeant wants you back for one more tour, and he says the money is good.');
    assert.equal(shortText('One. Two. Three.').cut, false, 'short texts are shown whole');
    const folded = promptModal(prompt({ text: LONG }), 1);
    assert.match(folded, /data-action="ui.promptMore"/);
    assert.doesNotMatch(folded, /vicar/);
    const open = promptModal(prompt({ text: LONG }), 1, { expanded: true });
    assert.match(open, /vicar/);
    assert.match(open, />Less</);
    assert.doesNotMatch(open, /<details/, 'a button, not a rewritten <details>');
    // The renderer passes the flag for the prompt on screen only.
    const { engine, state } = life();
    state.prompts = [prompt({ text: LONG })];
    const r = new Renderer({ root: null, toastRoot: null, engine });
    assert.doesNotMatch(r.html(state), /vicar/);
    r.ui.promptMore = 'p1';
    assert.match(r.html(state), /vicar/);
  },
  'Surprise me picks only safe, open, lawful choices, and needs two of them'() {
    const p = prompt({ options: [{ id: 'a', label: 'Fine' }, { id: 'b', label: 'Risky', tone: 'danger' }, { id: 'c', label: 'Shut', disabled: true }, { id: 'd', label: 'Crime', illegal: true }, { id: 'e', label: 'Also fine', tone: 'safe' }] });
    assert.deepEqual(surpriseOptions(p).map((o) => o.id), ['a', 'e']);
    assert.match(promptModal(p, 1), /data-action="ui.surprise"/);
    const one = prompt({ options: [{ id: 'a', label: 'Fine' }, { id: 'b', label: 'Risky', tone: 'danger' }] });
    assert.deepEqual(surpriseOptions(one), []);
    assert.doesNotMatch(promptModal(one, 1), /Surprise me/);
    // A result card has no strip and no dice.
    assert.doesNotMatch(promptModal({ id: 'r', type: 'results.card', icon: '🏁', title: 'Elected', data: { card: { icon: '🏁', title: 'Elected', big: 'Won', tone: 'good' } }, options: [{ id: 'ok', label: 'Continue' }] }, 1), /Surprise me|modal-cat/);
  },
  'after a decision, the line it added to the story is the outcome'() {
    const { state } = life();
    state.character.age = 30;
    const mark = storyMark(state);
    const year = state.log[state.log.length - 1];
    year.entries.push({ text: 'You took the job in Denver.', icon: '💼', kind: 'good' }, { text: 'Paperwork.', icon: '•', kind: 'muted' });
    assert.deepEqual(outcomeLine(state, mark), { text: '💼 You took the job in Denver.', kind: 'good' });
    assert.equal(outcomeLine(state, storyMark(state)), null, 'nothing new, nothing to say');
  },
  'a very low stat offers the activity that raises it, once a year'() {
    const { engine, state } = life();
    state.character.age = 30;
    state.finances.cash = 10000;
    state.stats.fitness = 10;
    state.stats.stress = 95;
    assert.equal(boostFor(state, 'fitness').id, 'gym');
    assert.equal(boostFor(state, 'stress').id, 'meditate');
    const r = new Renderer({ root: null, toastRoot: null, engine });
    const bars = r.statBars(state);
    assert.match(bars, /data-action="activities.do" data-arg="gym"/);
    assert.doesNotMatch(bars, /data-arg="library"/, 'smarts is fine: no boost');
    state.yearly['activity.gym'] = 1;
    assert.equal(boostFor(state, 'fitness'), null, 'already been this year');
  },
  'an airline pilot in the RAF reserve is styled by the airline, not by the reserve rank'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1930 });
    state.character.age = 28;
    const ctx = engine.context();
    enlist(ctx, { branch: 'airforce', track: 'officer', component: 'reserve', specialty: 'aviation', cleared: true });
    state.prompts = [];
    const svc = state.military.service;
    assert.ok(svc, 'commissioned in the reserve');
    assert.equal(svc.component, 'reserve');
    // No civilian job: the reserve is your life, and you go by your rank.
    assert.ok(professionalTitle(state)?.why?.includes('rank'), JSON.stringify(professionalTitle(state)));
    const p = getProfession('aviation');
    const employer = createEmployer(new Random(2), state, p, state.character.regionId);
    const level = p.levels.find((l) => /Captain/.test(l.title)) ?? p.levels.at(-1);
    hire(ctx, { professionId: 'aviation', levelId: level.id, employer });
    state.career.job.title = 'Captain';
    const name = styledName(state);
    assert.doesNotMatch(name, /Pilot Officer|Flying Officer|Flight Lieutenant/, name);
    assert.match(name, /^Captain Frank Carter/, name);
    // Called up (deployed this year), the rank comes back.
    svc.deployedThisYear = true;
    assert.doesNotMatch(styledName(state), /^Captain Frank/);
    svc.deployedThisYear = false;
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✓ ${name}`); } catch (e) { failed += 1; console.log(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
