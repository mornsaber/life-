/**
 * School life beyond the classroom (the classroom itself, the cane and the leaving exams:
 * SchoolDays.js; who went and for how long, the eleven-plus: SchoolingOfTheDay.js).
 *
 *   The paddle by state  American states banned school paddling one by one, New Jersey first
 *                  (1867), Massachusetts next (1971), most of the North and West by the early
 *                  1990s; the South kept it. SchoolDays asks usPaddleBanned before the paddle.
 *   Uniforms       the gakuran and the sailor suit in Japan, blazer and tie in Britain, the grey
 *                  smock in France until 1968, khaki in India and Nigeria; in America only the
 *                  Catholic schools, until Long Beach put public pupils in uniform (1994).
 *   Boarding       British prep school at eight and public school at thirteen: dormitories,
 *                  cold baths, and fagging for a senior boy (gone from most schools by the 1980s).
 *   Desegregation  in the South, the few Black children who first crossed into the white school
 *                  under "freedom of choice" (1957 to the late 1960s); and the private
 *                  "academies" white parents founded as the public schools integrated (1964–75).
 *   China          classes suspended "to make revolution" (June 1966 to 1968); the gaokao
 *                  restored in December 1977, sat by 5.7 million, about one in twenty admitted.
 *   Cyberbullying  from the late 2000s, the bullying followed you home on your phone.
 *
 * state.schoolLife = { seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { africanDescent } from '../people/Ancestry.js';
import { parentsOf, clampRel } from '../people/People.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 7919) ^ (state.character.age * 613 + 0x51fe)) >>> 0);
const once = (state, id) => { const s = (state.schoolLife ??= { seen: {} }); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const SOUTH = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'];

/**
 * The year each American state's ban on corporal punishment in public schools took effect.
 * Approximation: to the nearest year the statute (or the state board's rule) took effect; states
 * not listed still allowed it in 2026, though many districts there forbid it.
 */
export const US_PADDLE_BAN = {
  NJ: 1867, MA: 1971, HI: 1973, ME: 1975, RI: 1977, DC: 1977, NH: 1983, NY: 1985, VT: 1985, CA: 1986, NE: 1988, WI: 1988,
  AK: 1989, CT: 1989, IA: 1989, MI: 1989, MN: 1989, ND: 1989, OR: 1989, VA: 1989, SD: 1990, MT: 1991, UT: 1992,
  IL: 1993, MD: 1993, NV: 1993, WA: 1993, WV: 1994, DE: 2003, PA: 2005, OH: 2009, NM: 2011, CO: 2023, ID: 2023,
};
/** Has this American state banned the paddle in its schools by now? */
export function usPaddleBanned(state) {
  if (cc(state) !== 'US') return false;
  const st = REGIONS[state.character.regionId]?.state;
  return US_PADDLE_BAN[st] != null && yearNow(state) >= US_PADDLE_BAN[st];
}

/** What you wore to school, here and now (null: your own clothes). */
export function uniformHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const girl = state.character.gender === 'female';
  const catholic = ['catholic', 'tradCatholic'].includes(state.community?.upbringing) || state.k12?.type === 'religious';
  if (c === 'JP' && y >= 1925) return girl ? 'a navy sailor-suit uniform' : 'a black high-collared gakuran with brass buttons';
  if (['GB', 'IE', 'AU', 'NZ', 'ZA'].includes(c) && y >= 1920) return girl ? 'a gymslip, blouse and school tie' : 'a blazer with the school badge, a cap and a tie';
  if (c === 'FR' && y < 1968) return 'a grey cotton smock (the blouse) over your clothes';
  if (['IN', 'PK', 'BD', 'LK', 'NG', 'GH', 'KE', 'UG', 'TZ'].includes(c) && y >= 1930) return girl ? 'a pinafore in the school colour' : 'khaki shorts and a white shirt';
  if (c === 'DD' && y >= 1952) return 'the blue neckerchief of the Thälmann Pioneers on parade days';
  if (c === 'KR' && y >= 1945 && (y < 1983 || y >= 1986)) return 'a dark uniform with your name tag sewn on';
  if (c === 'US' && (catholic || (y >= 1994 && state.k12?.type !== 'private' && ((state.world?.seed ?? 0) >>> 0) % 7 === 0))) return catholic ? 'a plaid jumper or grey slacks, the parochial-school uniform' : 'khakis and a polo shirt: your district has adopted uniforms';
  return null;
}

function inSchool(state) {
  const k = state.k12;
  return k && !k.done && !k.dropout && !k.expelled && !state.schooling?.unschooled;
}

function schoolYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const region = REGIONS[state.character.regionId];
  const upper = state.people?.wealth === 'upper';

  // China: the schools close for the Cultural Revolution (whether or not you were enrolled).
  if (c === 'CN' && y >= 1966 && y <= 1968 && age >= 7 && age <= 18 && once(state, 'cr')) {
    ctx.log('Classes are suspended "to make revolution": the teachers are paraded in dunce caps, the older pupils join the Red Guards, and there is no school for two years.', '📕', 'bad');
    ctx.stat('smarts', -2);
  }
  // The gaokao returns (sat December 1977 and July 1978 by millions who had missed their chance).
  if (c === 'CN' && (y === 1977 || y === 1978) && age >= 17 && age <= 30 && !(state.education?.degrees ?? []).some((d) => !['highschool', 'ged'].includes(d.type)) && once(state, 'gaokao77')) {
    ctx.prompt({ type: 'schoolLife.gaokao', icon: '📝', title: 'The Gaokao Is Back',
      text: y === 1977 ? 'The radio announces it: university entrance exams are restored, open to anyone up to thirty, sent-down youth included. The exam is in December; 5.7 million will sit it, and about one in twenty will get a place.' : 'The second exam since the restoration, in July: six million candidates and a few hundred thousand places.',
      data: { y },
      options: [{ id: 'sit', label: '📖 Borrow books, study by lamplight, and sit it' }, { id: 'skip', label: '🌾 Stay where you are' }] });
  }
  if (!inSchool(state) || age < 5 || y >= PRESENT) return;

  // Uniform, at seven.
  const uni = age === 7 ? uniformHere(state) : null;
  if (uni && once(state, 'uniform')) ctx.log(`Your school uniform: ${uni}. Your mother bought it two sizes too big, to grow into.`, '👔', 'info');

  // Boarding: the British prep school at eight, public school at thirteen.
  const boarder = ['boarding', 'militaryPrep'].includes(state.k12?.type) || (['GB', 'IE'].includes(c) && upper && y >= 1840 && y < 1970);
  if (boarder && ['GB', 'IE'].includes(c) && age === 8 && y < 1990 && once(state, 'prep')) {
    ctx.log('You were sent away to prep school at eight: a trunk with your name painted on it, a dormitory of iron beds, cold baths, and crying quietly so the others won\'t hear.', '🧳', 'warn');
    ctx.stat('happiness', -4);
  }
  if (boarder && age === 13 && once(state, 'boarding')) {
    // Approximation: fagging faded school by school; most public schools had ended it by about 1980.
    if (['GB', 'IE'].includes(c) && y < 1980) ctx.log('At public school you are a senior boy\'s fag: you make his toast, polish his shoes and run his errands, and he may beat you if the toast is burnt.', '🍞', 'warn');
    else ctx.log('Boarding school: lights out at ten, chapel in the morning, a roommate from the other side of the country, and letters home on Sundays.', '🏰', 'info');
    ctx.stat('stress', 3);
  }

  // Desegregation in the South: the first Black children in the white school.
  if (c === 'US' && SOUTH.includes(region?.state) && africanDescent(state) && y >= 1957 && y <= 1968 && age >= 7 && age <= 16 && rng.chance(0.3) && once(state, 'integrate')) {
    ctx.prompt({ type: 'schoolLife.integrate', icon: '🏫', title: 'The White School',
      text: 'Under the "freedom of choice" plan, Black parents may apply to send their children to the white school. A handful of families are applying; the NAACP will stand with you, and so will nobody else in town.',
      data: {},
      options: [{ id: 'go', label: '🚶 Be one of the first through the door', hint: 'Better books, and a gauntlet every morning' }, { id: 'stay', label: '📚 Stay at your own school, with your friends' }] });
  }
  if (c === 'US' && SOUTH.includes(region?.state) && !africanDescent(state) && y >= 1964 && y <= 1975 && age >= 6 && age <= 16 && state.people?.wealth !== 'low' && rng.chance(0.25) && once(state, 'academy')) {
    ctx.log('As the public school integrates, your parents move you to the new private academy, founded last year in a church hall: all white, fees, and a school prayer every morning.', '🏛️', 'info');
  }

  // Cyberbullying, once phones and social media reached the playground.
  if (y >= 2007 && age >= 11 && age <= 17 && rng.chance(0.08) && once(state, 'cyber')) {
    ctx.prompt({ type: 'schoolLife.cyber', icon: '📱', title: 'It Followed You Home',
      text: 'A group chat about you, a photo passed round with a cruel caption, messages at two in the morning. At school no one says it to your face.',
      data: {},
      options: [{ id: 'tell', label: '🗣️ Show your parents and the school' }, { id: 'block', label: '🚫 Block them and say nothing' }, { id: 'back', label: '😠 Hit back the same way', tone: 'danger' }] });
  }
}

export const SchoolLifeModule = {
  id: 'schoolLife',
  order: 9.2,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || state.character.age > 30) return;
    schoolYear(ctx, rngOf(state));
  },
  resolvers: {
    gaokao(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'sit') return void ctx.log('You let the exam go by.', '🌾', 'info');
      const rng = rngOf(state);
      const odds = (data.y === 1977 ? 0.05 : 0.07) * Math.max(0.2, (state.stats.smarts - 20) / 30);
      ctx.stat('stress', 5);
      if (rng.chance(Math.min(0.6, odds))) {
        state.education.entrance = { exam: 'the gaokao', score: 92, age: state.character.age, sittings: 1 };
        ctx.log('Your name is on the list posted outside the county office: you passed the gaokao. A university will take you.', '🎓', 'milestone');
        ctx.stat('happiness', 10);
      } else ctx.log('You sat the gaokao in a freezing classroom with men twice your age. Your name was not on the list.', '📉', 'bad');
    },
    integrate(ctx, data, optionId) {
      if (optionId !== 'go') return void ctx.log('You stayed at the Black school. The court orders came later.', '📚', 'info');
      ctx.log('You walked into the white school past a crowd at the gate. Nobody sat with you at lunch for a year; you got the best education in the county.', '✊', 'milestone');
      ctx.stat('smarts', 3);
      ctx.stat('stress', 8);
      ctx.stat('happiness', -3);
      ctx.emit?.('health:trauma', { amount: 6, source: 'life' });
    },
    cyber(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'tell') {
        ctx.log('Your parents went to the school; the ringleader was suspended, and it stopped, mostly.', '🗣️', 'good');
        for (const p of parentsOf(state).filter((x) => x.alive)) p.relationship = clampRel(p.relationship + 4);
        ctx.stat('stress', -2);
      } else if (optionId === 'block') {
        ctx.log('You blocked them. You still check, at night, what they\'re saying.', '🚫', 'warn');
        ctx.stat('happiness', -4);
        ctx.stat('stress', 4);
      } else {
        ctx.log('You posted something worse about them. It went round the school, and you were suspended too.', '😠', 'bad');
        if (state.k12) state.k12.suspensions = (state.k12.suspensions ?? 0) + 1;
        ctx.stat('happiness', -2);
      }
    },
  },
};
