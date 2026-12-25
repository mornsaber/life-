/**
 * Collecting: the craze of your childhood, and what became of it; and having a grown-up collection
 * looked at by an expert before it goes under the hammer.
 *
 *   The craze      cigarette cards from your father's packets (Britain and the Empire, 1895–1940),
 *                  gum cards and Topps baseball cards (America, 1933 on), a stamp album (anywhere
 *                  with a post office), comic books (1938 on), Matchbox cars (1953 on), Panini
 *                  football stickers (Italy 1961, the world from the 1970 World Cup), Pogs (1993–96),
 *                  Beanie Babies (1995–99), Pokémon cards (Japan 1996, the world from 1999).
 *   What became of it  your mother throws it out when you leave home, or it waits in the attic.
 *                  Decades on, it may be worth something: a pre-1975 baseball card or a Golden Age
 *                  comic can be worth a fortune; the "junk wax" cards of 1986–93 and Beanie Babies
 *                  after the 1999 crash are worth less than the box; first-edition Pokémon cards
 *                  boomed in 2020–21.
 *   The expert     an appraiser looks over your auction lots for a fee and finds the fakes before a
 *                  buyer does (Antiques Roadshow: the BBC from 1979, PBS from 1997).
 *
 * state.collecting = { fad, at, year, kept, found }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { estateOf, COLLECTABLES } from './Estate.js';

const cc = (state) => state.character?.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 61909 + state.character.age * 821 + 0xc01 + salt) >>> 0);
const EMPIRE = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA', 'IN'];
const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
const EUROPE = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'AT', 'CH', 'SE', 'DK', 'NO', 'FI', 'GR', 'PL', 'HU', 'CZ', 'HR', 'RS'];
const LATIN = ['MX', 'AR', 'BR', 'CL', 'UY', 'CO', 'PE'];

/**
 * where: countries ('*' anywhere); from/until (exclusive): the years a child could catch the craze.
 * later(y, rng): what it's worth (today's dollars) if found in year y, and a line about it.
 */
export const FADS = {
  cigaretteCards: { label: 'cigarette cards', icon: '🃏', where: EMPIRE, from: 1895, until: 1941, text: 'You begged the cards from every smoker you knew: footballers, kings and queens, ships of the line.',
    later: (y, rng) => [rng.int(200, 3000), 'Collectors pay for complete sets, and yours is nearly complete.'] },
  gumCards: { label: 'baseball cards', icon: '⚾', where: ['US', 'CA'], from: 1933, until: 1952, text: 'A penny bought a slab of gum and a baseball card. You traded, flipped and clothes-pinned them to your bicycle spokes.',
    later: (y, rng) => (y >= 1980 ? [rng.chance(0.03) ? 150000 : rng.int(3000, 40000), 'Pre-war cards in any condition are what collectors want.'] : [rng.int(50, 400), 'Nobody much collects them yet.']) },
  topps: { label: 'Topps baseball cards', icon: '⚾', where: ['US', 'CA'], from: 1952, until: 1986, text: 'Every nickel went on wax packs of Topps cards; the gum was the price of the cards.',
    later: (y, rng) => (y >= 1980 ? [rng.chance(0.03) ? 120000 : rng.int(1500, 25000), 'A shoebox of 1950s and \'60s cards is a small fortune now.'] : [rng.int(50, 500), 'Worth a little, to the right collector.']) },
  junkWax: { label: 'baseball cards', icon: '⚾', where: ['US', 'CA'], from: 1986, until: 1994, text: 'You bought packs by the box, sure they\'d pay for college: everyone said cards only went up.',
    later: (y, rng) => [rng.int(10, 80), 'They printed millions of every card in the "junk wax" years. The box is worth more than the cards.'] },
  stamps: { label: 'a stamp album', icon: '📮', where: '*', from: 1860, until: 9999, text: 'You soaked stamps off envelopes and hinged them into an album: kings and queens, faraway colonies, triangles from places you couldn\'t find on the map.',
    later: (y, rng) => [rng.chance(0.02) ? rng.int(20000, 60000) : rng.int(100, 2500), 'Most of it is worth pennies; a page or two is not.'] },
  comics: { label: 'comic books', icon: '💥', where: ANGLO, from: 1938, until: 1966, text: 'Superman, Batman, Captain Marvel: you read them to pieces and swapped them in the schoolyard.',
    later: (y, rng) => (y >= 1975 ? [rng.chance(0.03) ? 250000 : rng.int(2000, 50000), 'Golden and Silver Age comics are sold at auction now, in plastic slabs.'] : [rng.int(20, 200), 'Old comics, and nobody wants them yet.']) },
  matchbox: { label: 'Matchbox cars', icon: '🚗', where: [...EUROPE, ...ANGLO, 'JP'], from: 1953, until: 9999, text: 'A tin of little die-cast cars, each in its own matchbox-sized box. You kept the boxes, mostly.',
    later: (y, rng) => [rng.int(100, 3000), 'Boxed early models sell well to collectors.'] },
  stickers: { label: 'Panini football stickers', icon: '⚽', where: [...EUROPE, ...LATIN], from: 1970, until: 9999, text: '"Got, got, need": you swapped stickers in the playground to fill the album, and the last shiny one never came.',
    later: (y, rng) => [rng.int(100, 2500), 'A completed album from a World Cup of your childhood has collectors bidding.'] },
  stickersIT: { label: 'Panini football stickers', icon: '⚽', where: ['IT'], from: 1961, until: 1970, text: 'Panini\'s stickers of the Serie A footballers, swapped in the playground to fill the album.',
    later: (y, rng) => [rng.int(200, 3000), 'A complete early Panini album is a collector\'s piece.'] },
  pogs: { label: 'Pogs', icon: '⭕', where: ['US', 'CA', 'GB', 'AU', 'NZ'], from: 1993, until: 1997, text: 'Milk caps and a heavy slammer: every playground played Pogs, until the schools banned them.',
    later: () => [0, 'Nobody wants them. Nobody ever really did.'] },
  beanies: { label: 'Beanie Babies', icon: '🧸', where: ANGLO, from: 1995, until: 2000, text: 'Beanie Babies, the tags kept on in plastic protectors, because the price guides said they\'d be worth thousands.',
    later: () => [0, 'After the bubble burst in 1999, they were worth a few dollars each at a yard sale, if that.'] },
  pokemon: { label: 'Pokémon cards', icon: '⚡', where: '*', from: 1999, until: 9999, text: 'Pokémon cards: you traded for a holographic Charizard and kept it in a sleeve.',
    later: (y, rng) => (y >= 2020 && y <= 2022 ? [rng.chance(0.05) ? 100000 : rng.int(1000, 15000), 'In the boom of 2020–21, early cards sold for absurd sums.'] : [rng.int(50, 1500), 'A few early cards are worth something.']) },
  pokemonJP: { label: 'Pokémon cards', icon: '⚡', where: ['JP'], from: 1996, until: 1999, text: 'Pokémon cards, the first set, traded on the way home from school.',
    later: (y, rng) => [rng.int(200, 5000), 'First-print Japanese cards have collectors abroad.'] },
};

const placeOk = (f, c) => f.where === '*' || f.where.includes(c);
/** Crazes a child could catch here and now. */
export const fadsNow = (state, y = yearNow(state)) => Object.entries(FADS).filter(([, f]) => y >= f.from && y < f.until && placeOk(f, cc(state))).map(([id, f]) => ({ id, ...f }));

/** Fee for an expert to look over your auction lots: 2% of their value, at least a few hundred. */
export const appraisalFee = (state) => Math.max(300, Math.round(estateOf(state).collection.reduce((s, x) => s + x.value, 0) * 0.02));
const appraisalName = (state) => {
  const y = yearNow(state);
  const c = cc(state);
  return (c === 'GB' && y >= 1979) || (c === 'US' && y >= 1997) ? 'an expert from Antiques Roadshow' : y >= 1900 ? 'an appraiser from the auction house' : 'a dealer of good reputation';
};

export const CollectingModule = {
  id: 'collecting',
  order: 89.7,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const age = state.character.age;
    const y = yearNow(state);
    const rng = sideRng(state);
    // The craze, caught once in childhood.
    if (age >= 8 && age <= 12 && !state.collecting && rng.chance(0.35)) {
      const fads = fadsNow(state);
      if (!fads.length) return;
      // A stamp album is the fallback; a craze of the day wins when there is one.
      const crazes = fads.filter((f) => f.id !== 'stamps');
      const f = crazes.length && rng.chance(0.8) ? rng.pick(crazes) : fads.find((x) => x.id === 'stamps') ?? rng.pick(fads);
      state.collecting = { fad: f.id, at: age, year: y, kept: true };
      ctx.stat('happiness', 2);
      return ctx.log(f.text, f.icon, 'good');
    }
    const col = state.collecting;
    if (!col?.fad || !FADS[col.fad]) return;
    const f = FADS[col.fad];
    // Leaving home: the box goes in the attic, or out with the rubbish.
    if (age === 19 && col.kept && col.cleared == null) {
      col.cleared = rng.chance(0.35);
      if (col.cleared) {
        col.kept = false;
        ctx.log(`You came home to find your mother had thrown out your ${f.label}. "You never looked at them," she said.`, f.icon, 'warn');
      }
      return;
    }
    // Decades later: the attic.
    if (col.kept && !col.found && age >= 35 && age <= 75 && y - col.year >= 25 && rng.chance(0.07) && !state.prompts.some((p) => p.type === 'collecting.attic')) {
      col.found = y;
      const [worth, line] = f.later(y, rng);
      const value = worth > 0 ? ctx.today(worth) : 0;
      ctx.prompt({
        type: 'collecting.attic', icon: f.icon, title: 'In the Attic',
        text: `Clearing out the attic, you found your old ${f.label}. ${line}`,
        options: [
          ...(value > 0 ? [{ id: 'sell', label: '💰 Sell them', hint: `About $${value.toLocaleString('en-US')}` }] : []),
          { id: 'keep', label: '📦 Keep them', hint: 'For the memories' },
          ...(value <= 0 ? [{ id: 'bin', label: '🗑️ Throw them out' }] : []),
        ],
        data: { value, fad: col.fad },
      });
    }
  },

  actions: {
    /** Have an expert look over your auction lots: fakes come to light now, not in front of a buyer. */
    appraise(ctx) {
      const { state } = ctx;
      const lots = estateOf(state).collection;
      if (!lots.length) return ctx.toast('Nothing to appraise', 'info');
      if (state.yearly['collecting.appraise']) return ctx.toast('Once a year', 'warn');
      const fee = appraisalFee(state);
      if (!ctx.spend(fee, 'Appraisal of your collection')) return ctx.toast(`The appraisal costs about ${fee.toLocaleString()}`, 'warn');
      state.yearly['collecting.appraise'] = 1;
      const fakes = lots.filter((l) => l.fake && !l.exposed);
      for (const l of fakes) { l.exposed = true; l.value = Math.round(l.paid * 0.05); }
      const kinds = [...new Set(fakes.map((l) => COLLECTABLES[l.kind]?.label.toLowerCase()).filter(Boolean))];
      ctx.log(fakes.length ? `${appraisalName(state)[0].toUpperCase()}${appraisalName(state).slice(1)} went through your collection with a loupe and found ${fakes.length === 1 ? 'a fake' : `${fakes.length} fakes`} among your ${kinds.join(' and ')}. Better now than in front of a buyer.` : `${appraisalName(state)[0].toUpperCase()}${appraisalName(state).slice(1)} went through your collection with a loupe: all genuine.`, '🔍', fakes.length ? 'warn' : 'good');
    },
  },

  resolvers: {
    attic(ctx, data, optionId) {
      const f = FADS[data.fad];
      const col = ctx.state.collecting;
      if (optionId === 'sell' && data.value > 0) {
        if (col) col.kept = false;
        ctx.earn(data.value, `Sold your old ${f?.label ?? 'collection'}`);
        ctx.stat('happiness', 4);
        return ctx.log(`You sold your old ${f?.label ?? 'collection'} to a dealer. Your ten-year-old self would not believe it.`, f?.icon ?? '💰', 'good');
      }
      if (optionId === 'bin') {
        if (col) col.kept = false;
        return ctx.log(`Out they went: your old ${f?.label ?? 'collection'}, worth nothing but the memories.`, '🗑️', 'muted');
      }
      ctx.stat('happiness', 2);
      ctx.log(`You kept your old ${f?.label ?? 'collection'} and spent an evening looking through them.`, f?.icon ?? '📦', 'info');
    },
  },
};
