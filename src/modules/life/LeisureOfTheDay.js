/**
 * Leisure of its day: what people did with an evening or a week off, from the coffee house to
 * the discotheque.
 *
 *   Evenings     the theatre (always); the music hall and vaudeville (1850–1960); the picture
 *                house (from 1910, talkies 1927); the dance hall (1920–70); the saloon, the
 *                speakeasy under Prohibition (America 1920–33, raids and all), the pub; the
 *                drive-in (America 1933–85); bingo (Britain from 1961); the discotheque
 *                (1965–90); the video arcade (1975–95; Japan's game centres to this day); ten-pin
 *                bowling (from 1952); karaoke (Japan from 1972, elsewhere from 1991); the internet
 *                café (1995–2012; Korea's PC bang); a night in front of the television
 *                (from 1950).
 *   Days out     the football terraces (from 1880); a railway excursion to the seaside (from
 *                1845); the fairground.
 *   Holidays     the holiday camp (Britain, Butlin's 1936–1985); a package holiday in the sun
 *                (from 1955, for northern Europeans); a road trip (America, from 1925).
 *                The Grand Tour (a young gentleman's year in Paris, Rome and Florence, to 1845);
 *                taking the waters at a spa (to 1914); the hill station in the hot weather (India
 *                under the Raj); a cruise (from 1900, for most people from 1975); skiing in the Alps
 *                (from 1905).
 *   Music        a concert of its day (a symphony, a big band, a rock concert, a festival) and
 *                the record shop (from 1950).
 *
 * Once a year each. Each has a cost and an effect; a few have a risk.
 */
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { prohibitionHere } from '../legal/LawOfTheDay.js';
import { HOLIDAY_ERA } from './Activities.js';
import { vary } from '../../core/Variants.js';
import { LEISURE_OUTCOMES, leisureTier } from './LeisureOutcomes.js';

const cc = (state) => state.character.countryId ?? 'US';
const NORTH_EUROPE = ['GB', 'IE', 'DE', 'NL', 'BE', 'DK', 'SE', 'NO', 'FI'];

/** id: { label, icon, from, until, where?, minAge, cost, stats, text, risk? } */
export const LEISURE = {
  coffeeHouse: { label: 'An evening at the coffee house', icon: '☕', from: 1800, until: 1860, minAge: 16, cost: 5, stats: { smarts: 2, happiness: 2 }, text: 'Newspapers on poles, pipe smoke, and arguments about Reform.' },
  theatre: { label: 'A night at the theatre', icon: '🎭', from: 1800, until: 9999, minAge: 8, cost: 60, stats: { happiness: 4, smarts: 1 }, text: (y) => (y < 1900 ? 'Melodrama in the gods: villains hissed, heroines cheered.' : 'A play in a red-velvet theatre.') },
  musicHall: { label: 'The music hall', icon: '🎩', from: 1850, until: 1960, minAge: 10, cost: 10, stats: { happiness: 5 }, text: (y, s) => (cc(s) === 'US' ? 'A vaudeville bill: jugglers, a comic, a singer, a dog act.' : 'A night at the music hall: a comic, a lion comique, and everyone singing the chorus.') },
  // Cinema-going peaked in 1946 (1.6 billion admissions in Britain; 90 million Americans a week).
  pictures: { label: 'The pictures', icon: '🎞️', from: 1910, until: 9999, minAge: 6, cost: 12, stats: { happiness: 4 }, text: (y) => (y < 1927 ? 'A silent picture, the pianist racing the chase scene.' : y >= 1939 && y < 1950 ? 'The pictures, the second time this week like everyone else: the queue round the block, the newsreel, and the usherette\'s torch.' : y < 1960 ? 'The picture palace: the newsreel, the B-picture and the main feature, all for a shilling.' : 'A film at the cinema.') },
  danceHall: { label: 'The dance hall', icon: '💃', from: 1920, until: 1970, minAge: 15, cost: 8, stats: { happiness: 6, fitness: 1 }, text: (y) => (y < 1940 ? 'The foxtrot and the Charleston at the Palais.' : 'A big band, a glitterball, and someone who asked you to dance.') },
  speakeasy: { label: 'A speakeasy', icon: '🥃', from: 1920, until: 1933, where: (s) => prohibitionHere(s), minAge: 18, cost: 30, stats: { happiness: 7 }, text: 'A password at an unmarked door, bathtub gin, and jazz.', risk: [0.15, 'The police raided the speakeasy. You went out the back way, minus your hat.', { stress: 4 }] },
  driveIn: { label: 'The drive-in', icon: '🚗', from: 1933, until: 1985, where: (s) => cc(s) === 'US', minAge: 14, cost: 10, stats: { happiness: 5 }, text: 'A double feature through the windscreen, the speaker hooked on the window.' },
  television: { label: 'A night in front of the television', icon: '📺', from: 1950, until: 9999, where: (state) => yearNow(state) >= (TV_FROM[state.character.countryId ?? 'US'] ?? 1965), minAge: 4, cost: 0, stats: { happiness: 2, stress: -3 }, text: (y) => (y < 1970 ? 'The whole family round a small grey screen.' : 'A night in with the television.') },
  bingo: { label: 'Bingo', icon: '🎱', from: 1961, until: 9999, where: (s) => ['GB', 'IE'].includes(cc(s)), minAge: 18, cost: 15, stats: { happiness: 4 }, text: '"Two fat ladies, eighty-eight!" A full house, nearly.' },
  disco: { label: 'The discotheque', icon: '🪩', from: 1965, until: 1990, minAge: 16, cost: 25, stats: { happiness: 7, fitness: 1 }, text: 'A dancefloor lit from beneath, and a song you will hear for the rest of your life.' },
  // Japan's game centres outlived the Western arcade (Space Invaders, 1978).
  arcade: { label: 'The video arcade', icon: '🕹️', from: 1975, until: 9999, where: (s) => yearNow(s) < 1995 || cc(s) === 'JP', minAge: 8, cost: 10, stats: { happiness: 4 }, text: 'A pocketful of coins and your initials on the high-score table.' },
  bowling: { label: 'Ten-pin bowling', icon: '🎳', from: 1952, until: 9999, where: (s) => ['US', 'CA', 'AU'].includes(cc(s)) || (['GB', 'JP'].includes(cc(s)) && yearNow(s) >= 1960), minAge: 6, cost: 20, stats: { happiness: 4 }, text: (y) => (y < 1975 ? 'The bowling alley, with the new automatic pinsetters clattering: rented shoes and a milkshake.' : 'Bowling: rented shoes, a lane of your own, and a gutter ball.') },
  karaoke: { label: 'Karaoke', icon: '🎤', from: 1972, until: 9999, where: (s) => cc(s) === 'JP' || (['KR', 'PH', 'TW', 'HK', 'CN', 'GB', 'US', 'AU', 'TH', 'VN'].includes(cc(s)) && yearNow(s) >= 1991), minAge: 12, cost: 25, stats: { happiness: 5, stress: -3 }, text: (y, s) => (cc(s) === 'KR' ? 'A noraebang room with friends, a tambourine and a song nobody could sing.' : y < 1985 ? 'A karaoke machine in a snack bar, and a salaryman singing enka.' : 'A karaoke room, a microphone, and a song you swore you would never sing.') },
  internetCafe: { label: 'An internet café', icon: '💻', from: 1995, until: 2013, minAge: 10, cost: 5, stats: { happiness: 3, smarts: 1 }, text: (y, s) => (cc(s) === 'KR' && y >= 1998 ? 'A PC bang: StarCraft with friends till the early hours, and cup noodles at the keyboard.' : y < 2000 ? 'An internet café: an hour on the World Wide Web, and an email address of your own.' : 'An internet café: email home, a game, and the clock ticking.') },
  terraces: { label: 'The match, from the terraces', icon: '⚽', from: 1880, until: 9999, minAge: 8, cost: 20, stats: { happiness: 5 }, text: (y) => (y < 1990 ? 'Standing on the terraces in the crush, swaying with ten thousand others.' : 'The match: all-seater now, the singing still there.') },
  seaside: { label: 'A day at the seaside', icon: '🏖️', from: 1845, until: 9999, minAge: 4, cost: 40, stats: { happiness: 6, stress: -4 }, text: (y) => (y < 1950 ? 'A railway excursion to the sea: donkeys, a pier, fish and chips in paper.' : 'A day at the beach.') },
  holidayCamp: { label: 'A week at a holiday camp', icon: '🎡', from: 1936, until: 1985, where: (s) => cc(s) === 'GB', minAge: 4, cost: 300, stats: { happiness: 8, stress: -6 }, text: 'A chalet, the Redcoats, knobbly-knees contests and a talent show.' },
  package: { label: 'A package holiday in the sun', icon: '✈️', from: 1955, until: 9999, where: (s) => NORTH_EUROPE.includes(cc(s)), minAge: 2, cost: 900, stats: { happiness: 9, stress: -8 }, text: (y) => (y < 1975 ? 'A fortnight on the Costa Brava: sunburn, sangria, and a plane trip like a film star.' : 'A week of sun, a pool and a paperback.') },
  grandTour: { label: 'The Grand Tour', icon: '🏛️', from: 1800, until: 1845, minAge: 18, maxAge: 28, cost: 40000, stats: { smarts: 6, happiness: 8 }, text: 'A year abroad with a tutor and a trunk: the salons of Paris, the ruins of Rome, a Florentine painting you could not afford and bought anyway.' },
  spa: { label: 'Taking the waters at a spa', icon: '♨️', from: 1800, until: 1914, minAge: 30, cost: 2500, stats: { health: 3, stress: -6 }, text: (y, s) => `${['DE', 'AT', 'CZ'].includes(cc(s)) ? 'Baden-Baden' : cc(s) === 'FR' ? 'Vichy' : cc(s) === 'US' ? 'Saratoga Springs' : 'Bath'}: a glass of the foul-tasting water at the pump room, a promenade, and the gossip of the season.` },
  hillStation: { label: 'The hot weather in the hills', icon: '⛰️', from: 1850, until: 1947, where: (s) => cc(s) === 'IN', minAge: 4, cost: 1500, stats: { health: 3, happiness: 5 }, text: 'Up to Simla for the hot weather: cool air, amateur theatricals, and the Viceroy\'s ball.' },
  cruise: { label: 'A cruise', icon: '🛳️', from: 1900, until: 9999, minAge: 6, cost: 4000, stats: { happiness: 8, stress: -7 }, text: (y) => (y < 1940 ? 'A first-class passage on a liner: dressing for dinner, deck quoits, and a band every night.' : y < 1975 ? 'A Mediterranean cruise: a cabin with a porthole, and a different port each morning.' : 'A cruise ship the size of a town: a buffet, a show, and a port a day.') },
  ski: { label: 'Skiing in the mountains', icon: '⛷️', from: 1905, until: 9999, minAge: 8, cost: 2000, stats: { happiness: 8, fitness: 2 }, text: (y) => (y < 1950 ? 'The Alps by sleeper train: wooden skis, a mountain hut, and climbing up before every run down.' : 'A week on the slopes, and après-ski.') , risk: [0.04, 'You came down a slope faster than intended. The leg was in plaster for six weeks.', { health: -8 }] },
  concert: { label: 'A concert', icon: '🎶', from: 1800, until: 9999, minAge: 10, cost: 60, stats: { happiness: 6 }, text: (y) => (y < 1900 ? 'A symphony concert: the new piece was thought very modern.' : y < 1955 ? 'A big band at the town hall, everyone in their best.' : y < 1990 ? 'A rock concert: you couldn\'t hear for two days afterwards.' : 'A festival field, a wristband, and the band you came for.') },
  records: { label: 'The record shop', icon: '💿', from: 1950, until: 9999, minAge: 10, cost: 25, stats: { happiness: 4 }, text: (y) => (y < 1985 ? 'An hour in the listening booth, and a single you played until it wore out.' : y < 2005 ? 'A CD in its cracked case, and the sleeve notes read on the bus home.' : 'Vinyl again: a record shop, and a sleeve worth framing.') },
  roadTrip: { label: 'A road trip', icon: '🛣️', from: 1925, until: 9999, where: (s) => ['US', 'CA', 'AU'].includes(cc(s)), minAge: 4, cost: 600, stats: { happiness: 8, stress: -6 }, text: (y) => (y < 1960 ? 'Route 66 in the family car: motor courts and diners.' : 'A road trip: motels, diners and a lot of sky.') },
};

/** When most homes had a set: America by the early 1950s, Japan after 1955, India only in the 1980s. */
const TV_FROM = { US: 1950, GB: 1953, CA: 1953, AU: 1958, NZ: 1962, JP: 1957, DE: 1958, FR: 1960, IT: 1958, NL: 1958, SE: 1958, ES: 1965, MX: 1965, BR: 1968, AR: 1962, KR: 1972, IN: 1982, CN: 1985, NG: 1980, PK: 1980, ID: 1980, EG: 1970, TR: 1975, RU: 1960 };
export function leisureNow(state) {
  const y = yearNow(state);
  return Object.entries(LEISURE).filter(([, l]) => y >= l.from && y < l.until && (!l.where || l.where(state)) && !(l.maxAge < state.character.age)).map(([id, l]) => ({ id, ...l }));
}
export const leisureCost = (state, l) => Math.round(l.cost * priceLevel(state));

function go(ctx, id) {
  const { state, rng } = ctx;
  const l = leisureNow(state).find((x) => x.id === id);
  if (!l) return ctx.toast('Not in this day', 'warn');
  if (state.character.age < l.minAge) return ctx.toast(`Age ${l.minAge}+`, 'warn');
  if (state.yearly[`leisure.${id}`]) return ctx.toast('Once a year', 'warn');
  state.yearly[`leisure.${id}`] = 1;
  if (l.cost && !ctx.spend(leisureCost(state, l), l.label, { allowDebt: l.cost <= 100 })) { delete state.yearly[`leisure.${id}`]; return ctx.toast(`It costs ${leisureCost(state, l).toLocaleString()}`, 'warn'); }
  for (const [k, v] of Object.entries(l.stats)) ctx.stat(k, v);
  // How it went (life/LeisureOutcomes.js): the line of its day is the ordinary evening.
  const said = typeof l.text === 'function' ? l.text(yearNow(state), state) : l.text;
  const tier = leisureTier(state, id, yearNow(state));
  ctx.log(LEISURE_OUTCOMES[id] ? vary(state, `leisure.${id}.${tier}`, LEISURE_OUTCOMES[id][tier], { base: said }) : said, l.icon, tier === 'bad' ? 'info' : 'good');
  if (l.risk && rng.chance(l.risk[0])) { for (const [k, v] of Object.entries(l.risk[2] ?? {})) ctx.stat(k, v); ctx.log(l.risk[1], '🚓', 'warn'); }
}

/** The six everyday activities, in the words of the day. */
export function activityLabel(state, a) {
  const y = yearNow(state);
  if (a.id === 'gym' && y < 1980) return y < 1880 ? 'Take a constitutional walk' : y < 1950 ? 'Physical culture at the gymnasium' : 'Work out at the gym';
  if (a.id === 'meditate' && y < 1965) return 'Quiet prayer and reflection';
  if (a.id === 'salon' && y < 1985) return y < 1900 ? 'The barber and the bathhouse' : y < 1960 ? 'The hairdresser' : 'The hair salon';
  if (a.id === 'library' && y < 1850) return 'The circulating library';
  if (a.id === 'vacation' && HOLIDAY_ERA.plan?.(state)) return HOLIDAY_ERA.plan(state).label;
  return a.label;
}

export const LeisureModule = { id: 'leisure', order: 13.5, actions: { go } };
