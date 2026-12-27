/**
 * Music fandom by era (life/music/MusicFandom.js): genres of their day and place, formats,
 * the real shows on that year, touts and sell-outs, bans, friends, and the record collection.
 *
 *   node tests/musicfandom.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { genresNow, formatNow, showsNow, banOn, SHOWS, streamingOpen } from '../src/modules/life/music/MusicData.js';
import { MusicFandomModule, attend, canValue } from '../src/modules/life/music/MusicFandom.js';
import { musicCard } from '../src/ui/views/MusicCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function fan({ countryId = 'US', year = 1964, age = 18, regionId = null, seed = 7 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.prompts = []; state.legal.record = [];
  if (regionId) state.character.regionId = regionId;
  state.finances.cash = 500000;
  return { engine, state, ctx: engine.context() };
}

const tests = {
  'genres of their day and place'() {
    assert.ok(!genresNow(fan({ year: 1950 }).state).includes('rocknroll'), 'no rock \'n\' roll before 1954');
    assert.ok(genresNow(fan({ year: 1956 }).state).includes('rocknroll'));
    assert.ok(genresNow(fan({ countryId: 'GB', year: 1957 }).state).includes('skiffle'));
    assert.ok(!genresNow(fan({ countryId: 'GB', year: 1965 }).state).includes('skiffle'), 'skiffle was over by 1961');
    assert.ok(!genresNow(fan({ countryId: 'GB', year: 1975 }).state).includes('punk'));
    assert.ok(genresNow(fan({ countryId: 'GB', year: 1977 }).state).includes('punk'));
    assert.ok(genresNow(fan({ countryId: 'KR', year: 1995 }).state).includes('kpop'));
    assert.ok(!genresNow(fan({ countryId: 'FR', year: 2005 }).state).includes('kpop'), 'K-pop reached the West around 2012');
    assert.ok(genresNow(fan({ year: 1900, age: 20 }).state).includes('ragtime'));
    setCurrentCountry('US');
  },
  'formats of the day: 78s, LPs, CDs, vinyl again'() {
    assert.match(formatNow(fan({ year: 1910 }).state).label, /Victrola/);
    assert.equal(formatNow(fan({ year: 1940 }).state).label, '78s');
    assert.equal(formatNow(fan({ year: 1955 }).state).label, 'LPs and 45s');
    assert.equal(formatNow(fan({ year: 1990 }).state).label, 'CDs');
    const s = fan({ countryId: 'SE', year: 2010 }).state;
    s.homeGadgets = { owned: { internet: 2005 } };
    assert.ok(streamingOpen(s), 'Spotify in Sweden from 2008');
    const us = fan({ year: 2010 }).state;
    us.homeGadgets = { owned: { internet: 2005 } };
    assert.ok(!streamingOpen(us), 'not in America until 2011');
    setCurrentCountry('US');
  },
  'the real shows on that year: local or a journey, and gone the next'() {
    const { state } = fan({ year: 1965, regionId: 'nyc' });
    const now = showsNow(state);
    assert.ok(now.find((s) => s.id === 'shea65')?.local, 'Shea Stadium in New York in 1965');
    assert.ok(!showsNow(fan({ year: 1968, regionId: 'nyc' }).state).some((s) => s.id.startsWith('beatles')), 'the Beatles stopped touring in 1966');
    const g = fan({ countryId: 'GB', year: 1970, regionId: 'london' }).state;
    assert.ok(showsNow(g).some((s) => s.id === 'glastonbury' && !s.local), 'Glastonbury is a journey from London');
    assert.ok(!showsNow(fan({ countryId: 'GB', year: 2012, regionId: 'london' }).state).some((s) => s.id === 'glastonbury'), '2012 was a fallow year');
    assert.ok(showsNow(fan({ countryId: 'DK', year: 1971, regionId: 'copenhagen' }).state).some((s) => s.id === 'roskilde'));
    assert.ok(showsNow(fan({ countryId: 'JP', year: 1997, regionId: 'tokyo' }).state).some((s) => s.id === 'fujiRock'));
    const hip = fan({ year: 1969, regionId: 'nyc' }).state;
    hip.scene = { id: 'hippie', year: 1967 };
    assert.ok(!showsNow(hip).some((s) => s.id === 'woodstock'), 'a hippie gets Woodstock as a scene moment instead');
    setCurrentCountry('US');
  },
  'going: a ticket, a happier year, a friend; touts can sell you a fake'() {
    const { engine, state, ctx } = fan({ year: 1967, regionId: 'sf' });
    const happy = state.stats.happiness = 50;
    const cash = state.finances.cash;
    engine.dispatch('music.gig', 'monterey');
    assert.ok(state.music.gigs.some((g) => g.id === 'monterey'));
    assert.ok(state.finances.cash < cash, 'tickets cost');
    assert.ok(state.stats.happiness > happy);
    // A big show: many tries at the tout, some fakes among them.
    let fakes = 0; let went = 0;
    for (let i = 0; i < 30; i++) {
      const t = fan({ countryId: 'GB', year: 1964, regionId: 'london', seed: 100 + i });
      attend(t.ctx, 'beatlesUK', true);
      if (t.state.music.gigs.length) went++; else fakes++;
    }
    assert.ok(went > 15 && fakes > 0, `touts: ${went} went, ${fakes} fakes`);
    assert.equal(ctx.state.music.gigs.length, 1);
    setCurrentCountry('US');
  },
  'a cancelled show, and Studio 54\'s door'() {
    const v = fan({ countryId: 'AT', year: 2024, regionId: 'vienna' });
    v.state.yearly = {};
    for (let i = 0; i < 6 && !v.state.music?.gigs?.length; i++) { v.state.yearly = {}; attend(v.ctx, 'erasVienna', true); }
    assert.ok(v.state.music.gigs.some((g) => g.cancelled), 'Vienna 2024 was called off');
    const s = fan({ year: 1978, regionId: 'nyc' });
    s.state.stats.looks = 0;
    attend(s.ctx, 'studio54');
    attend(s.ctx, 'studio54');
    assert.ok(s.state.yearly['music.door.studio54'], 'one try at the rope a year');
    setCurrentCountry('US');
  },
  'bans: bones in Moscow, the Taliban, jazz under the Nazis'() {
    assert.equal(banOn(fan({ countryId: 'RU', year: 1950 }).state, 'jazz')?.id, 'zhdanov');
    assert.equal(banOn(fan({ countryId: 'RU', year: 1960 }).state, 'jazz'), null, 'jazz was let back in with the Thaw');
    assert.equal(banOn(fan({ countryId: 'AF', year: 1998 }).state, 'traditional')?.id, 'taliban');
    assert.equal(banOn(fan({ countryId: 'DE', year: 1938 }).state, 'swing')?.id, 'nazi');
    assert.equal(banOn(fan({ countryId: 'DE', year: 1950 }).state, 'swing'), null);
    const { engine, state } = fan({ countryId: 'RU', year: 1952 });
    engine.dispatch('music.pick', 'jazz');
    const cash = state.finances.cash;
    engine.dispatch('music.buy');
    assert.ok(state.finances.cash < cash);
    assert.match(JSON.stringify(state.log), /bones/, 'X-ray records');
    setCurrentCountry('US');
  },
  'a year of fandom: teenagers pick their music, friends grow closer, the card folds'() {
    const { state, ctx } = fan({ countryId: 'GB', year: 1979, age: 14 });
    for (let i = 0; i < 6 && !state.music?.favs?.length; i++) { state.character.age = 13 + i; MusicFandomModule.onAgeUp(ctx); }
    assert.ok(state.music.favs.length, 'a teenager falls for something');
    state.music.favs = [{ id: 'punk', year: 1979 }];
    const html = musicCard(state);
    assert.match(html, /Your Music/);
    assert.match(html, /Punk/);
    state.prompts = [];
  },
  'the record collection becomes a lot in your collection'() {
    const { engine, state } = fan({ countryId: 'GB', year: 2015, age: 60 });
    state.music = { favs: [], records: 200, vinyl: 150, stream: false, gigs: [], seen: {}, bans: {} };
    assert.ok(canValue(state));
    engine.dispatch('music.value');
    assert.ok(state.estate.collection.some((l) => l.kind === 'records' && l.value > 0));
    assert.ok(!canValue(state), 'once a decade');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
