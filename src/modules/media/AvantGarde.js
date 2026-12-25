/**
 * The painter's year, as art worked in its day. Builds on the Painting & Sculpture ladder
 * (content/packs/careers-crafts.js) and Works (life/Works.js holds the canvases and the prizes);
 * this is where the work was shown, who bought it, and who could ban it.
 *
 *   The Salon      the academy's annual exhibition: the Paris Salon (state-run to 1880, then the
 *                  Société des Artistes Français), the Royal Academy Summer Exhibition (1769), the
 *                  National Academy of Design (1826), the Imperial Academy in St Petersburg (to
 *                  1917). Rejected in Paris in 1863: the Salon des Refusés.
 *   The movements  the real avant-gardes, by city and years: Barbizon, the Pre-Raphaelites, the
 *                  Impressionists' eight shows (Paris 1874–86), the Secessions, Fauvism, Die Brücke,
 *                  Cubism, Futurism, Der Blaue Reiter, Dada, De Stijl, the Bauhaus (Weimar 1919,
 *                  Dessau 1925, Berlin 1932–33), Constructivism, Surrealism, the Mexican muralists,
 *                  Abstract Expressionism (New York, 1940s–50s), Gutai, Pop, Minimalism, the YBAs.
 *                  No movement where you live: a season in Paris (to 1939) or New York (from 1946).
 *   Dealers        a patron's portrait commission; from the 1870s the dealers' galleries; from the
 *                  1990s the art fairs.
 *   The purges     the Nazi "degenerate art" exhibition (Munich, July 1937) and painting bans;
 *                  socialist realism, required in the USSR from 1934 and the Eastern bloc from 1949
 *                  (media/Censors.js).
 *
 * state.atelier = { movements: [id], shown, medals, refused, sold, line, banned, degenerate }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { addBuzz } from '../life/Fame.js';
import { registerFameSource } from '../life/FameHooks.js';
import { africanDescent } from '../people/Ancestry.js';
import { censorHere, partyLineHere } from './Censors.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 5381) ^ (state.character.age * 947 + 0xa7e + salt)) >>> 0);
const ensure = (state) => (state.atelier ??= { movements: [], shown: 0, medals: 0, sold: 0, line: 0, banned: 0 });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('atelier.'));
export const isPainter = (state) => state.career?.job?.professionId === 'fineArt';

/** The academy's annual exhibition, by country and year. */
export function salonHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'FR') return y < 1881 ? 'the Paris Salon' : 'the Salon of the Société des Artistes Français';
  if (c === 'GB') return 'the Royal Academy Summer Exhibition';
  if (c === 'US' && y >= 1826) return 'the National Academy of Design\'s annual exhibition';
  if (c === 'RU' && y < 1918) return 'the Imperial Academy of Arts\' exhibition';
  // Approximation: the Große Berliner Kunstausstellung ran 1893–1969, with gaps.
  if (c === 'DE') return y >= 1893 && y < 1970 ? 'the Great Berlin Art Exhibition' : 'the Academy\'s annual exhibition';
  return 'the national academy\'s annual exhibition';
}

/** id: [name, city (or year → city), countries, from, until (exclusive), modern, note]. */
export const MOVEMENTS = {
  barbizon: ['the Barbizon painters', 'the forest of Fontainebleau', ['FR'], 1830, 1870, false, 'Painting out of doors, peasants and oaks, to the Salon\'s disdain.'],
  preRaphaelite: ['the Pre-Raphaelites', 'London', ['GB'], 1848, 1870, false, 'Brilliant colour and medieval subjects; the critics savaged you, then the collectors came.'],
  impressionists: ['the Impressionists', 'Paris', ['FR'], 1874, 1887, true, 'An independent show; a critic named you after a sunrise and meant it as an insult.'],
  heidelberg: ['the Heidelberg School', 'Melbourne', ['AU'], 1886, 1901, false, 'Bush light and plein air: the 9 by 5 Impression Exhibition, painted on cigar-box lids.'],
  independants: ['the Neo-Impressionists at the Salon des Indépendants', 'Paris', ['FR'], 1884, 1905, true, 'No jury, no prizes: dots of pure colour.'],
  secessionVienna: ['the Vienna Secession', 'Vienna', ['AT'], 1897, 1914, true, '"To every age its art, to art its freedom": gold leaf and scandal.'],
  secessionBerlin: ['the Berlin Secession', 'Berlin', ['DE'], 1898, 1914, true, 'A break with the Academy; the Kaiser called it gutter art.'],
  fauves: ['the Fauves', 'Paris', ['FR'], 1905, 1909, true, 'The Salon d\'Automne of 1905: "wild beasts", said a critic, of your colours.'],
  bruecke: ['Die Brücke', 'Dresden', ['DE'], 1905, 1913, true, 'Woodcuts and raw colour in a butcher\'s shop studio.'],
  cubists: ['the Cubists', 'Paris', ['FR'], 1907, 1915, true, 'Room 41 at the Indépendants, 1911: the public laughed at the cubes.'],
  futurists: ['the Futurists', 'Milan', ['IT'], 1909, 1917, true, 'Speed, machines, manifestos, and fistfights at your evenings.'],
  blaueReiter: ['Der Blaue Reiter', 'Munich', ['DE'], 1911, 1915, true, 'Colour as spirit: the first abstract canvases.'],
  russianAvant: ['the Russian avant-garde (Suprematism, Constructivism)', 'Moscow', ['RU'], 1915, 1932, true, 'A black square, then art for the factory and the Revolution.'],
  dada: ['Dada', 'Zürich', ['CH'], 1916, 1921, true, 'The Cabaret Voltaire: nonsense poems against a world at war.'],
  dadaBerlin: ['Berlin Dada', 'Berlin', ['DE'], 1918, 1923, true, 'Photomontage and the First International Dada Fair.'],
  deStijl: ['De Stijl', 'Leiden', ['NL'], 1917, 1932, true, 'Primary colours and right angles.'],
  bauhaus: ['the Bauhaus', (y) => (y < 1925 ? 'Weimar' : y < 1932 ? 'Dessau' : 'Berlin'), ['DE'], 1919, 1933, true, 'Art and craft and industry under one roof.'],
  groupOfSeven: ['the Group of Seven', 'Toronto', ['CA'], 1920, 1934, false, 'The North, the pines, the lakes: a national landscape.'],
  harlem: ['the Harlem Renaissance', 'New York', ['US'], 1920, 1936, true, 'Black artists making a new Negro art: the 135th Street library, the Harmon Foundation shows.'],
  muralists: ['the muralists', 'Mexico City', ['MX'], 1921, 1956, true, 'Walls of the Ministry of Education: the Revolution painted for people who could not read.'],
  surrealists: ['the Surrealists', 'Paris', ['FR'], 1924, 1940, true, 'Dreams, chance and the manifesto of 1924.'],
  surrealistsBe: ['the Belgian Surrealists', 'Brussels', ['BE'], 1926, 1950, true, 'Bowler hats and pipes that are not pipes.'],
  progressives: ['the Progressive Artists\' Group', 'Bombay', ['IN'], 1947, 1957, true, 'A modern art for a free India.'],
  abex: ['the Abstract Expressionists (the New York School)', 'New York', ['US'], 1943, 1961, true, 'Drips and fields of colour; the Cedar Tavern; the capital of art moved to New York.'],
  gutai: ['Gutai', 'Ashiya', ['JP'], 1954, 1973, true, '"Do what has never been done": painting with feet, mud and paper walls.'],
  popGb: ['the Independent Group (Pop)', 'London', ['GB'], 1956, 1966, true, '"This is Tomorrow": collages of fridges and bodybuilders.'],
  neoconcrete: ['the Neo-Concretists', 'Rio de Janeiro', ['BR'], 1959, 1964, true, 'Art you can hold, fold and wear.'],
  popUs: ['Pop Art', 'New York', ['US'], 1961, 1971, true, 'Soup cans, comic strips and silkscreens.'],
  minimal: ['the Minimalists and Conceptualists', 'New York', ['US'], 1965, 1979, true, 'Bricks on a floor; an idea is the art.'],
  arte_povera: ['Arte Povera', 'Turin', ['IT'], 1967, 1973, true, 'Rags, coal and lettuce in the gallery.'],
  graffiti: ['the downtown scene (graffiti and the East Village galleries)', 'New York', ['US'], 1978, 1990, true, 'Subway cars, then storefront galleries.'],
  yba: ['the Young British Artists', 'London', ['GB'], 1988, 2000, true, '"Freeze" in a Docklands warehouse, then the tabloids and the collectors.'],
};

export function movementsNow(state, c = cc(state)) {
  const y = yearNow(state);
  return Object.entries(MOVEMENTS).filter(([id, m]) => m[2].includes(c) && y >= m[3] && y < m[4] && (id !== 'harlem' || africanDescent(state)))
    .map(([id, m]) => ({ id, name: m[0], city: typeof m[1] === 'function' ? m[1](y) : m[1], modern: m[5], note: m[6] }));
}
/** The capital of the art world, if not here: Paris to 1939, New York from 1946. */
export function artCapital(state) {
  const y = yearNow(state);
  if (y < 1940 && cc(state) !== 'FR') return { city: 'Paris', cc: 'FR' };
  if (y >= 1946 && cc(state) !== 'US') return { city: 'New York', cc: 'US' };
  return null;
}
const dealerLabel = (y) => (y < 1870 ? '🖼️ Paint portraits for a patron' : y < 1990 ? '🖼️ Take your work to a dealer\'s gallery' : '🖼️ Show at the art fairs through your gallery');

registerFameSource((state, add) => {
  const a = state.atelier;
  if (a) add('atelier', 'Your shows and movements', (a.movements?.length ?? 0) * 6 + (a.medals ?? 0) * 5 + (a.degenerate ? 8 : 0));
});

/** One-off moments: the Refusés, the Bauhaus closing, the 1937 purge, socialist realism. */
function moments(ctx) {
  const { state } = ctx;
  const a = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const modern = a.movements.some((id) => MOVEMENTS[id]?.[5]);
  if (a.movements.includes('bauhaus') && y >= 1933 && !a.bauhausClosed) {
    a.bauhausClosed = true;
    return ctx.log('The police sealed the Bauhaus building in Berlin in April 1933; in July the masters voted to close it rather than serve the new regime.', '🏚️', 'warn');
  }
  if (((c === 'DE' && y >= 1937) || (c === 'AT' && y >= 1938)) && y < 1945 && !a.purge) {
    a.purge = true;
    if (!modern) return ctx.log('The Great German Art Exhibition opened in Munich\'s new House of German Art; across the park, the regime mocked modern art in its "Degenerate Art" show. Your academic canvases are safe.', '🏛️', 'info');
    a.degenerate = true;
    ctx.stat('happiness', -15);
    if (rngOf(state, 2).chance(0.4)) {
      a.banned += 1;
      ctx.emit('career:adjust', { performance: -25 });
      return ctx.log('Your canvases were pulled from the museums and hung crooked in the "Degenerate Art" exhibition, beside Kirchner and Klee. Then came a painting ban (Malverbot): you may not paint, even at home.', '🚫', 'bad');
    }
    return ctx.log('Your canvases were seized from the museums with 16,000 others and mocked in the "Degenerate Art" exhibition in Munich. Some were sold abroad for foreign currency; some were burned.', '🔥', 'bad');
  }
  if (partyLineHere(state, 'art') && !a.lineNoticed) {
    a.lineNoticed = y;
    return ctx.log(`Socialist realism is now required: art "national in form, socialist in content", optimistic and legible. ${modern ? 'Your past work is now "formalism".' : ''} Membership of the artists' union means commissions, a studio and paint.`, '🚩', 'warn');
  }
  return undefined;
}

export const AtelierModule = {
  id: 'atelier',
  order: 96.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !isPainter(state) || pending(state)) return;
    moments(ctx);
    const y = yearNow(state);
    const a = ensure(state);
    const line = partyLineHere(state, 'art');
    const censor = censorHere(state, 'art');
    const here = line || censor ? [] : movementsNow(state).filter((m) => !a.movements.includes(m.id));
    const capital = !line && !censor && !here.length ? artCapital(state) : null;
    const abroad = capital ? movementsNow(state, capital.cc).filter((m) => !a.movements.includes(m.id)) : [];
    const options = [
      ...(line ? [{ id: 'line', label: '🚩 Paint to the line: a collective farm, a hero of labour', hint: 'Commissions and the union' }] : [{ id: 'salon', label: `🏛️ Send to ${salonHere(state)}`, hint: 'The jury, the hang, a medal if you are lucky' }]),
      ...here.slice(0, 2).map((m) => ({ id: `join:${m.id}`, label: `🎨 Throw in with ${m.name} (${m.city})`, hint: m.note })),
      ...(abroad.length ? [{ id: `abroad:${abroad[0].id}`, label: `✈️ A season in ${capital.city}`, hint: `${abroad[0].name}; costs a year's savings` }] : []),
      ...(line || censor ? [{ id: 'drawer', label: '🗄️ Paint what you want, for the drawer', hint: `Unseen; dangerous if found (${censor?.name ?? 'the censor'})`, tone: 'danger' }] : [{ id: 'dealer', label: dealerLabel(y), hint: 'Money first' }]),
    ];
    ctx.prompt({ type: 'atelier.year', icon: '🎨', title: 'The Painting Year', text: line ? 'The union\'s commission list is posted. Your studio is cold and the paint is rationed.' : 'The canvases are stacked against the wall. Where do they go this year?', options, data: {} });
  },
  resolvers: {
    year(ctx, data, optionId) {
      const { state } = ctx;
      if (!isPainter(state)) return undefined;
      const a = ensure(state);
      const rng = rngOf(state, 1);
      const y = yearNow(state);
      const skill = (state.stats.smarts + (state.career.job.performance ?? 60)) / 200;
      const [kind, id] = String(optionId).split(':');
      if (kind === 'salon') {
        if (rng.chance(0.35 + skill * 0.4)) {
          a.shown += 1;
          ctx.emit('career:adjust', { performance: 4 });
          if (rng.chance(0.15 + skill * 0.15)) { a.medals += 1; addBuzz(state, 5); return ctx.log(`Your canvas was hung on the line at ${salonHere(state)} and won a medal. The critics wrote you up; a buyer came.`, '🏅', 'good'); }
          return ctx.log(`${salonHere(state)} accepted your canvas. It hung near the ceiling, but it hung.`, '🏛️', 'good');
        }
        a.refused = (a.refused ?? 0) + 1;
        if (cc(state) === 'FR' && y === 1863) return ctx.log('The Salon jury refused you, with three thousand others. The Emperor ordered a Salon des Refusés; the crowds came to laugh, and a few to look.', '🚪', 'warn');
        return ctx.log(`The jury of ${salonHere(state)} refused your canvas.`, '🚪', 'warn');
      }
      if (kind === 'join' || kind === 'abroad') {
        const m = MOVEMENTS[id];
        if (!m) return undefined;
        if (kind === 'abroad' && !ctx.spend(ctx.today(6000), `A season in ${artCapital(state)?.city ?? 'the capital'}`, { allowDebt: false })) return ctx.toast('You can\'t afford the season abroad.', 'warn');
        a.movements.push(id);
        ctx.stat('happiness', 6);
        addBuzz(state, 4);
        ctx.emit('career:adjust', { performance: 5 });
        return ctx.log(`You fell in with ${m[0]}. ${m[6]}`, '🎨', 'milestone');
      }
      if (kind === 'line') {
        a.line += 1;
        ctx.earn(ctx.today(9000 + rng.int(0, 6000)), 'A state commission', { wage: true, selfEmployed: true });
        ctx.emit('career:adjust', { performance: 6 });
        return ctx.log(a.line >= 3 ? 'Another heroic canvas for a regional museum. The union gave you a bigger studio.' : 'A canvas of steelworkers at the blast furnace, for a palace of culture. The commission paid well.', '🚩', 'info');
      }
      if (kind === 'drawer') {
        const censor = censorHere(state, 'art');
        ctx.stat('happiness', 5);
        if (censor && rng.chance(censor.risk * 0.5)) {
          a.banned += 1;
          ctx.emit('career:adjust', { performance: -20 });
          if (censor.deadlyNow && rng.chance(0.2)) {
            ctx.emit('career:resign', { reason: 'Arrested for "anti-state" art' });
            ctx.stat('health', -15);
            return ctx.log(`${censor.fate} Then an informer, a search, and a sentence. You came home years later and could not hold a brush steadily.`, '⛓️', 'bad');
          }
          return ctx.log(censor.fate, '🚫', 'bad');
        }
        return ctx.log('A year of the work you believe in, stacked face to the wall. A few friends have seen it.', '🗄️', 'good');
      }
      // The dealer or the patron.
      const sold = rng.int(1, 3 + Math.round(skill * 4));
      a.sold += sold;
      ctx.earn(ctx.today(sold * (2500 + rng.int(0, 4000))), y < 1870 ? 'Portrait commissions' : 'Sales through your dealer', { wage: true, selfEmployed: true });
      return ctx.log(y < 1870 ? `${sold} portrait${sold > 1 ? 's' : ''} for the gentry, flattering and well paid.` : `Your dealer sold ${sold} canvas${sold > 1 ? 'es' : ''} and took ${y < 1990 ? 'a third' : 'half'}.`, '🖼️', 'good');
    },
  },
};
