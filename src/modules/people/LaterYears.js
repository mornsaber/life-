/**
 * The later years, varied: from sixty, each year brings a line or two about the texture of old
 * age in its own time and place (people/LaterYearsData.js): the grandchildren, widowhood and its
 * customs, where you live, the pension of the day, spectacles and hearing aids and the hip, memory,
 * the funerals of friends, clubs and hobbies, the will, and how the old were spoken of. Each line
 * is told at most once a life, and the topic changes from one year to the next, so the same
 * sentence never comes round again.
 *
 * Once a life, past 74, one decision: where to live now. Stay in your own home, move in with a
 * child, move near the family, or the home of the day (old people's home, nursing home, care
 * home, assisted living), or, with no children, a lodger or a relative to live in.
 *
 * Moments that are already told elsewhere are not repeated here: the workhouse, the almshouse,
 * the first German, British and American pensions and kanreki (OldAgeOfTheDay.js); co-residence
 * laws, dementia by era, care-home scandals and the hospice (AgeingEras.js); minding and
 * favouring grandchildren as decisions (LateLife.js); mourning at the death (LoveAndLoss.js).
 *
 * state.laterYears = { seen: { [lineId]: age }, last: [topic, topic], home: optionId | null, asked }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { hasCondition } from '../health/Conditions.js';
import { faithGroup } from './LoveCustoms.js';
import { wageScale } from '../economy/EraEconomy.js';
import { LINES, WESTERN } from './LaterYearsData.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 9341) ^ (state.character.age * 547 + 0x2c7)) >>> 0);
const ly = (state) => (state.laterYears ??= { seen: {}, last: [], home: null, asked: false });
const kin = (state) => (state.people?.list ?? []).filter((p) => p.alive);
const children = (state) => kin(state).filter((p) => p.relation === 'child');
const hasSpouse = (state) => kin(state).some((p) => ['spouse', 'partner'].includes(p.relation));
const scaled = (state, n) => Math.round(n * wageScale(state));

/** What the lines are gated on. */
export function laterEnv(state) {
  const kids = children(state);
  const cash = state.finances?.cash ?? 0;
  return {
    y: yearNow(state),
    c: cc(state),
    age: state.character.age,
    female: state.character.gender === 'female',
    widowed: Boolean(state.oldAge?.widowed) && !hasSpouse(state),
    kids: kids.length,
    gk: kids.reduce((n, k) => n + (k.kids?.length ?? 0), 0),
    faith: faithGroup(state),
    poor: cash < 2000 && state.people?.wealth !== 'upper',
    rich: cash > 200000 || state.people?.wealth === 'upper',
    dementia: hasCondition(state, 'dementia'),
    dentures: state.teeth?.dentures ?? null,
    veteran: Boolean(state.military?.history?.length),
    owner: Boolean(state.housing?.owned?.length),
    home: state.laterYears?.home ?? null,
  };
}

/** The lines that could be told this year (not yet told this life). */
export function eligibleLines(state, E = laterEnv(state)) {
  const seen = state.laterYears?.seen ?? {};
  return LINES.filter((l) => !seen[l.id] && l.when(E));
}

function tell(ctx, rng, E, avoid) {
  const { state } = ctx;
  const pool = eligibleLines(state, E);
  if (!pool.length) return null;
  const topics = [...new Set(pool.map((l) => l.topic))];
  const fresh = topics.filter((t) => !avoid.includes(t));
  const topic = rng.pick(fresh.length ? fresh : topics);
  const line = rng.pick(pool.filter((l) => l.topic === topic));
  ly(state).seen[line.id] = E.age;
  ctx.log(typeof line.text === 'function' ? line.text(E, rng) : line.text, line.icon, 'info');
  return topic;
}

/* ------------------------------------------------------------ where to live, once */
function homeWord(E) {
  if (E.y >= 1990 && E.c === 'US') return 'assisted living';
  if (E.y >= 1966 && E.c === 'US') return 'a nursing home';
  if (E.y >= 1980 && ['GB', 'IE', 'AU', 'NZ'].includes(E.c)) return 'a care home';
  if (E.y >= 1963 && E.c === 'JP') return 'a nursing home';
  if (E.y >= 1950 && (WESTERN.includes(E.c) || ['JP', 'KR'].includes(E.c))) return 'an old people\'s home';
  return null;
}

export function homeOptions(state, E = laterEnv(state)) {
  const kids = children(state);
  const fav = [...kids].sort((a, b) => (b.relationship ?? 50) - (a.relationship ?? 50))[0];
  const place = homeWord(E);
  const opts = [{ id: 'live', label: '🏡 Stay in your own home', hint: 'Ageing in place, with help as you need it' }];
  if (fav) {
    opts.push({ id: 'moveIn', label: `🛋️ Move in with ${fav.firstName}`, hint: E.y < 1960 || !WESTERN.includes(E.c) ? 'What the old have always done' : 'The back bedroom, and their rules' });
    opts.push({ id: 'near', label: '🚶 Move nearer the family', hint: `About $${scaled(state, 8000).toLocaleString()} to move` });
  } else {
    opts.push({ id: 'lodger', label: '🗝️ Take in a lodger', hint: 'The rent and the company' });
    opts.push({ id: 'companion', label: '👭 Ask a niece or nephew to live with you', hint: 'Board and lodging for their help' });
  }
  if (place) opts.push({ id: 'home', label: `🛏️ Go into ${place}`, hint: 'Safe, looked after, and not your own' });
  return { opts, fav, place };
}

function maybeAsk(ctx, rng, E) {
  const { state } = ctx;
  const L = ly(state);
  if (L.asked || E.age < 74 || E.dementia || state.health?.care || state.retirementLife?.community) return;
  if (state.prompts.some((p) => p.type === 'laterYears.home') || !rng.chance(0.14)) return;
  L.asked = true;
  const { opts, fav } = homeOptions(state, E);
  ctx.prompt({
    type: 'laterYears.home', icon: '🏠', title: 'Where to Live Now',
    text: fav ? `The stairs are harder every winter, and ${fav.firstName} has asked, gently, what you mean to do.` : 'The house is quiet and the stairs are harder every winter. You can\'t go on quite like this.',
    data: { favId: fav?.id ?? null },
    options: opts,
  });
}

export const LaterYearsModule = {
  id: 'laterYears',
  order: 9.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || state.character.age < 60 || state.legal?.incarceration) return;
    const rng = sideRng(state);
    const E = laterEnv(state);
    const L = ly(state);
    const avoid = L.last ?? [];
    const told = [];
    if (rng.chance(E.age >= 65 ? 0.95 : 0.6)) { const t = tell(ctx, rng, E, avoid); if (t) told.push(t); }
    if (told.length && E.age >= 65 && rng.chance(0.45)) { const t = tell(ctx, rng, E, [...avoid, ...told]); if (t) told.push(t); }
    if (told.length) L.last = told;
    maybeAsk(ctx, rng, E);
  },
  resolvers: {
    home(ctx, data, optionId) {
      const { state } = ctx;
      const L = ly(state);
      const fav = (state.people?.list ?? []).find((p) => p.id === data?.favId && p.alive);
      const kids = children(state);
      const E = laterEnv(state);
      const bump = (p, n) => { if (p) p.relationship = Math.max(0, Math.min(100, (p.relationship ?? 50) + n)); };
      switch (optionId) {
        case 'live':
          L.home = 'live';
          ctx.stat('happiness', 1);
          return ctx.log(E.y >= 1980 ? 'You stayed put: a rail by the bath, a key safe by the door, and the children on the telephone.' : 'You stayed put, and moved your bed downstairs.', '🏡', 'info');
        case 'moveIn':
          if (!fav) return undefined;
          L.home = 'moveIn';
          bump(fav, 6);
          ctx.stat('happiness', 2);
          ctx.stat('stress', 2);
          return ctx.log(`You moved in with ${fav.firstName}'s family, and gave up the house you'd kept for forty years.`, '🛋️', 'info');
        case 'near': {
          const cost = scaled(state, 8000);
          if (!ctx.spend(cost, 'Moving near the family', { allowDebt: false })) { L.home = 'live'; return ctx.log('You couldn\'t afford to move after all, and stayed where you were.', '🏡', 'warn'); }
          L.home = 'near';
          for (const k of kids) bump(k, 4);
          ctx.stat('happiness', 4);
          return ctx.log('You sold up and moved near the family: a smaller place on the same side of town as the grandchildren.', '🚶', 'good');
        }
        case 'lodger':
          L.home = 'live';
          ctx.earn(scaled(state, 3000), 'Rent from a lodger');
          ctx.stat('happiness', 2);
          return ctx.log('You took in a lodger: rent on Fridays, someone on the stairs at night, and a great deal of borrowed milk.', '🗝️', 'info');
        case 'companion':
          L.home = 'live';
          ctx.stat('happiness', 3);
          return ctx.log('A niece came to live with you: help with the shopping and the stairs, and a room of her own in return.', '👭', 'good');
        case 'home': {
          const place = homeWord(E);
          if (!place) return undefined;
          L.home = 'home';
          ctx.stat('happiness', -3);
          ctx.stat('health', 3);
          return ctx.log(`You went into ${place}: a room of your own, meals at set times, someone on hand at night, and your photographs on the windowsill.`, '🛏️', 'info');
        }
        default: return undefined;
      }
    },
  },
};
