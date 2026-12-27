/**
 * Reading by era: the books of the day by language and decade (penny dreadfuls, dime novels,
 * comics, manga), bans and the Index, literacy, libraries (Mudie's, the free library, the Jim Crow
 * colour bar, apartheid, the Nazi bar on Jews), the one-tap read, the moments and samizdat.
 *
 *   node tests/reading.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { booksNow, banOf, onIndex, picks, bestsellers, ReadingModule } from '../src/modules/life/reading/Reading.js';
import { BOOK_BY_ID, BANS, INDEX } from '../src/modules/life/reading/Books.js';
import { literacyRate, libraryHere } from '../src/modules/life/reading/Libraries.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId = 'US', year = 1950, age = 30, seed = 7) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.character.birthYear = year - age;
  state.legal.record = [];
  state.prompts = [];
  state.schooling = { ...(state.schooling ?? {}), literate: true };
  return { engine, state, ctx: engine.context() };
}
const at = (state, year) => { state.character.birthYear = year - state.character.age; };
const has = (state, id) => booksNow(state).some((b) => b.id === id);
const entries = (state) => (state.log ?? []).flatMap((y) => y.entries ?? []);
const logged = (state, re) => entries(state).some((l) => re.test(l.text));

const tests = {
  'every ban and Index entry names a real book in the list'() {
    for (const id of [...Object.keys(BANS), ...Object.keys(INDEX)]) assert.ok(BOOK_BY_ID[id], id);
  },
  'books of their day: dreadfuls in London 1850, dime novels in America 1890, manga in Japan, translations reach Paris'() {
    const gb = life('GB', 1850).state;
    assert.ok(has(gb, 'varney-the-vampire') && !has(gb, 'malaeska-the-indian-wife-of-the-white-hu'));
    assert.ok(!has(gb, 'great-expectations'), 'not yet written');
    const us = life('US', 1890).state;
    assert.ok(has(us, 'malaeska-the-indian-wife-of-the-white-hu') && !has(us, 'varney-the-vampire'));
    const kid = life('US', 1939, 10).state;
    assert.ok(has(kid, 'action-comics-1-superman') && !has(kid, 'the-grapes-of-wrath'), 'children read children\'s books and comics');
    const jp = life('JP', 1960).state;
    assert.ok(has(jp, 'tetsuwan-atomu-astro-boy') && has(jp, 'snow-country'));
    assert.ok(!has(jp, 'main-street'), 'an English novel that was never a world book');
    const fr = life('FR', 2000).state;
    assert.ok(has(fr, 'harry-potter-and-the-philosopher-s-stone') && has(fr, 'les-miserables'));
    assert.ok(bestsellers(fr).length, 'translations fill a thin decade');
    at(fr, 1957);
    assert.ok(bestsellers(fr).length && bestsellers(fr).every((b) => b.lang === 'French'));
    at(fr, 2000);
    assert.ok(picks(fr).length >= 2 && picks(fr).length <= 4);
    setCurrentCountry('US');
  },
  'bans by country and year: Ulysses, Lady Chatterley, Zhivago, the Satanic Verses, the Cultural Revolution, the Index'() {
    const us = life('US', 1930).state;
    assert.match(banOf(us, BOOK_BY_ID.ulysses), /obscene/);
    at(us, 1934);
    assert.equal(banOf(us, BOOK_BY_ID.ulysses), null);
    const gb = life('GB', 1959).state;
    assert.ok(banOf(gb, BOOK_BY_ID['lady-chatterley-s-lover']));
    at(gb, 1961);
    assert.equal(banOf(gb, BOOK_BY_ID['lady-chatterley-s-lover']), null);
    const ru = life('RU', 1965).state;
    assert.ok(banOf(ru, BOOK_BY_ID['doctor-zhivago']) && has(ru, 'doctor-zhivago'));
    at(ru, 1990);
    assert.equal(banOf(ru, BOOK_BY_ID['doctor-zhivago']), null);
    const ind = life('IN', 1995).state;
    assert.ok(banOf(ind, BOOK_BY_ID['the-satanic-verses']));
    const cn = life('CN', 1970).state;
    assert.ok(banOf(cn, BOOK_BY_ID['rickshaw-boy']));
    assert.equal(banOf(cn, BOOK_BY_ID['quotations-from-chairman-mao-the-little']), null);
    const fr = life('FR', 1950).state;
    fr.community.faith = { traditionId: 'catholic' };
    assert.ok(onIndex(fr, BOOK_BY_ID['madame-bovary']));
    at(fr, 1970);
    assert.ok(!onIndex(fr, BOOK_BY_ID['madame-bovary']));
    setCurrentCountry('US');
  },
  'literacy: Russia at the 1897 census, India in 1901, Britain by 1900'() {
    assert.ok(Math.abs(literacyRate(life('RU', 1897).state) - 21) <= 1);
    assert.ok(literacyRate(life('IN', 1901).state) <= 6);
    assert.ok(literacyRate(life('GB', 1900).state) >= 90);
    assert.ok(literacyRate(life('IN', 2011).state) >= 70);
    setCurrentCountry('US');
  },
  'libraries: Mudie\'s by subscription, the free library, the colour bar, apartheid and the Nazi bar'() {
    const gb = life('GB', 1845).state;
    const m = libraryHere(gb);
    assert.equal(m.kind, 'subscription');
    assert.match(m.name, /Mudie/);
    assert.ok(m.fee > 0);
    at(gb, 1900);
    assert.equal(libraryHere(gb).kind, 'public');
    const { state: ms, engine } = life('US', 1930);
    ms.character.regionId = 'atlanta';
    ms.character.ancestry = 'black';
    const lib = libraryHere(ms);
    assert.ok(lib.barred || lib.name === 'the colored branch', JSON.stringify(lib));
    engine.dispatch('reading.join');
    if (lib.barred) assert.equal(ms.reading?.library ?? null, null);
    ms.character.ancestry = 'white';
    assert.equal(libraryHere(ms).barred, null);
    assert.ok(libraryHere(ms).name !== 'the colored branch');
    const za = life('ZA', 1970).state;
    za.character.ancestry = 'black';
    const zl = libraryHere(za);
    assert.ok(zl.barred || zl.lesser);
    const de = life('DE', 1939).state;
    de.community.faith = { traditionId: 'orthodoxJewish' };
    de.community.upbringing = 'orthodoxJewish';
    assert.match(libraryHere(de).barred ?? '', /Jews/);
    at(de, 1950);
    assert.equal(libraryHere(de).barred, null);
    setCurrentCountry('US');
  },
  'read: one tap, a real book, smarts and happiness; three a year; not if you cannot read'() {
    const { state, engine } = life('US', 1965);
    engine.dispatch('reading.join');
    assert.ok(state.reading.library, 'joined the public library');
    const before = state.stats.smarts;
    engine.dispatch('reading.read', 'to-kill-a-mockingbird');
    assert.equal(state.reading.log.at(-1).id, 'to-kill-a-mockingbird');
    assert.ok(state.stats.smarts > before);
    engine.dispatch('reading.read');
    engine.dispatch('reading.read');
    engine.dispatch('reading.read');
    assert.equal(state.reading.log.length, 3, 'three a year');
    assert.match(VIEWS.activities(state, {}), /Reading/);
    const il = life('US', 1880);
    il.state.schooling.literate = false;
    il.engine.dispatch('reading.read');
    assert.equal(il.state.reading?.log?.length ?? 0, 0);
    assert.match(VIEWS.activities(il.state, {}), /can't read/);
  },
  'moments once: the Lady Chatterley verdict in 1960, the Alexandria sit-in in Virginia 1939'() {
    const { state, ctx } = life('GB', 1960);
    ReadingModule.onAgeUp(ctx);
    ReadingModule.onAgeUp(ctx);
    assert.equal(entries(state).filter((l) => /Lady Chatterley trial/.test(l.text)).length, 1);
    setCurrentCountry('US');
    const va = life('US', 1939);
    va.state.character.regionId = 'norfolk';
    ReadingModule.onAgeUp(va.ctx);
    assert.ok(logged(va.state, /Alexandria library/));
  },
  'samizdat: a typescript for one night in Brezhnev\'s Moscow'() {
    let found = null;
    for (let seed = 1; seed < 80 && !found; seed += 1) {
      const l = life('RU', 1975, 30, seed);
      ReadingModule.onAgeUp(l.ctx);
      if (l.state.prompts.some((p) => p.type === 'reading.samizdat')) found = l;
    }
    assert.ok(found, 'offered in some life');
    const p = found.state.prompts.find((x) => x.type === 'reading.samizdat');
    found.engine.resolvePrompt(p.id, 'read');
    assert.ok(found.state.reading.log.length >= 1);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) { console.log(`\n✘ ${failed} reading test(s) failed`); process.exit(1); }
