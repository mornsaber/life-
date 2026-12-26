/**
 * The para-sport career: a disabled player (health/DisabilityLives.js's state.disability, or an
 * acquired spinal injury) takes up a sport the era offers, trains, is classified by the system of
 * the day, makes the national squad, goes to the real Games of that year and city, wins medals
 * (honours and fame through the usual systems), and retires into coaching or advocacy. The
 * gates (who, which sport, which Games, which class) are sport/ParaGates.js.
 *
 *   Eras     Stoke Mandeville (1948, Dr Ludwig Guttmann's spinal unit; international 1952),
 *            Rome 1960, Tokyo 1964, the name official and the Olympic venues from Seoul 1988, the
 *            IPC (1989), functional classification (1992), the Sydney 2000 scandal and the
 *            exclusion of intellectually disabled athletes (2001–2011), London 2012's full
 *            stadiums and the sponsors after, the Invictus Games (2014).
 *   Money    paying your own fare (raffles and whip-rounds) until the funding of the day:
 *            Britain's National Lottery awards (1997); the pay gap in medal bonuses (the US
 *            paid Paralympians a fraction of Olympians' bonuses until 2018).
 *
 * This takes over the one-off sport prompts health/DisabilityLives.js and sport/SportHistory.js
 * used to offer; their old prompts still resolve here (`paraSport:start`, `paraSport:adopt`).
 *
 * state.paraSport = { sport, group, since, skill, cls, squad, medals: [{ year, kind, place }],
 *                     games: n, retired, after, seen: {} }
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { PARA_SPORTS, GROUPS, paraGroup, sportsOpen, sportLabel, eventsFor, classify, idWindow } from './ParaGates.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 1103515245) ^ (state.character.age * 7919 + 0x9a4a + salt)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const pending = (state) => state.prompts.some((p) => String(p.type).startsWith('paraSport.'));
const once = (state, k) => { const p = state.paraSport; p.seen ??= {}; if (p.seen[k] != null) return false; p.seen[k] = yearNow(state); return true; };
const PLACE = ['', 'gold', 'silver', 'bronze'];
/** Home Games: the crowd is louder, and so are the papers. */
const HOST_NATION = { London: 'GB', 'Stoke Mandeville': 'GB', Rome: 'IT', Tokyo: 'JP', 'Tel Aviv': 'IL', Heidelberg: 'DE', Toronto: 'CA', Arnhem: 'NL', 'New York': 'US', Seoul: 'KR', Barcelona: 'ES', Atlanta: 'US', Sydney: 'AU', Athens: 'GR', Beijing: 'CN', 'Rio de Janeiro': 'BR', Paris: 'FR', 'Los Angeles': 'US', Brisbane: 'AU', Lillehammer: 'NO', Nagano: 'JP', 'Salt Lake City': 'US', Turin: 'IT', Vancouver: 'CA', Sochi: 'RU', Pyeongchang: 'KR' };
const MEDAL = ['', '🥇', '🥈', '🥉'];

/** Prestige and the name of a medal, by the Games it came from. */
const HONOUR = {
  para: { name: 'Paralympic', prestige: [0, 24, 16, 11] },
  winter: { name: 'Winter Paralympic', prestige: [0, 24, 16, 11] },
  deaf: { name: null, prestige: [0, 14, 10, 7] },
  so: { name: 'Special Olympics World Games', prestige: [0, 6, 4, 3] },
  invictus: { name: 'Invictus Games', prestige: [0, 10, 7, 5] },
  stoke: { name: 'Stoke Mandeville Games', prestige: [0, 8, 5, 3] },
};
/** Medal thresholds on skill plus the day's luck: [gold, silver, bronze]. */
const BAR = { para: [95, 88, 81], winter: [95, 88, 81], deaf: [92, 85, 78], stoke: [88, 80, 72], invictus: [86, 78, 70], so: [80, 70, 60] };

/** Begin: a sport, a club, a starting level from your fitness. */
export function start(ctx, id, { skill } = {}) {
  const { state } = ctx;
  const group = paraGroup(state);
  if (!group || !PARA_SPORTS[id]) return false;
  const prev = state.paraSport;
  state.paraSport = { sport: id, group, since: yearNow(state), skill: skill ?? Math.max(prev?.skill ? prev.skill - 10 : 0, 20 + Math.round((state.stats.fitness ?? 50) / 5)), cls: null, squad: null, medals: prev?.medals ?? [], games: prev?.games ?? 0, retired: null, after: null, seen: prev?.seen ?? {} };
  const y = yearNow(state);
  const label = sportLabel(state, id, group);
  ctx.stat('happiness', 5);
  ctx.log(group === 'wheelchair' && y < 1960
    ? `You took up ${label.toLowerCase()} at the spinal unit. Dr Guttmann's idea: sport as treatment, and then as competition.`
    : group === 'intellectual' && PARA_SPORTS[id].so
      ? `You joined the Special Olympics ${label.toLowerCase()} squad: Saturday training, a coach who never gave up on anyone, a medal ceremony for every heat.`
      : group === 'deaf' ? `You joined the deaf sports club's ${label.toLowerCase()} section: training in sign, a flag instead of the starting gun.`
        : `You took up ${label.toLowerCase()}. The club trains twice a week${y < 1990 ? ' in a borrowed school gym' : ''}.`, PARA_SPORTS[id].icon, 'good');
  return true;
}

/** The sports to offer, best first: team sports for the sociable, the Games sports first. */
function offerList(state) {
  return sportsOpen(state).slice(0, 3);
}

function offer(ctx, rng, y) {
  const { state } = ctx;
  const a = state.character.age;
  if (state.paraSport || pending(state) || a < 12 || a > 35 || state.legal?.incarceration) return;
  if ((state.paraOffered ?? -99) > y - 6) return;
  const list = offerList(state);
  if (!list.length || !rng.chance(0.14)) return;
  state.paraOffered = y;
  const group = paraGroup(state);
  const text = group === 'deaf' ? `The deaf club has a sports section, and the best go to the ${y < 1928 ? 'International Silent Games' : 'deaf Games'}${y >= 1988 ? ': not the Paralympics, which have never had deaf events' : ''}.`
    : group === 'intellectual' ? (y < 1968 ? 'A teacher runs a sports afternoon for the "handicapped" children.' : 'A Special Olympics programme trains at the leisure centre on Saturdays. Every athlete competes; every athlete is cheered.')
      : y < 1960 ? 'At the spinal unit they talk about the Stoke Mandeville Games: archery, netball and table tennis in wheelchairs, every July on the hospital lawn.'
        : `There's a ${group === 'blind' ? 'sports club for the blind and partially sighted' : 'disabled sports club'} near you, and the best go to the ${y >= 1988 ? 'Paralympics' : 'Games for the disabled'}.`;
  ctx.prompt({ type: 'paraSport.offer', icon: GROUPS[group].icon, title: 'Disability Sport', text, data: {}, options: [
    ...list.map((id) => ({ id, label: `${PARA_SPORTS[id].icon} ${sportLabel(state, id, group)}` })),
    { id: 'no', label: '🙅 Not for you' },
  ] });
}

/** The year's news of the movement, once each, for the athletes it reached. */
function news(ctx, y) {
  const { state } = ctx;
  const p = state.paraSport;
  const g = p.group;
  const items = [
    [1988, g !== 'deaf', 'Seoul: the Paralympics in the Olympic stadium and the Olympic pool, a fortnight after the Olympics, and under that name officially at last.', '🏟️'],
    [1989, g !== 'deaf', 'The International Paralympic Committee was founded in Düsseldorf: one body for every disability group, in place of the federations for each.', '🏛️'],
    [1992, !['deaf', 'intellectual'].includes(g), 'Barcelona brought in functional classification: classes by what your body can do in the water or on the track, not by your diagnosis. Some athletes found themselves racing people with quite different impairments.', '📏'],
    [2000, g !== 'deaf', 'Sydney: Spain\'s intellectual-disability basketball team won gold, then a journalist who had played for them revealed that ten of the twelve had no disability at all. They were stripped of the medals.', '🏀'],
    [2001, g === 'intellectual', 'After the Sydney scandal the IPC suspended every event for intellectually disabled athletes. The Paralympics are closed to you.', '🚫'],
    [2012, g === 'intellectual', 'Intellectually disabled athletes are back at the Paralympics in London, after twelve years: athletics, swimming and table tennis, with tougher eligibility checks.', '✅'],
    [2012, g !== 'deaf', `London 2012: sold-out stadiums, every event on television, the "Meet the Superhumans" advertisements. Para sport ${cc(state) === 'GB' ? 'became part of the country\'s summer' : 'had never had crowds like it'}.`, '📺'],
    [2014, g !== 'deaf' && state.disability?.cause === 'war', 'The first Invictus Games, in London: sport for wounded and sick service people and veterans, from thirteen nations.', '🎖️'],
    [2018, cc(state) === 'US' && g !== 'deaf', 'The US Olympic Committee raised Paralympic medal bonuses to match the Olympians\': $37,500 for gold, up from $7,500.', '💵'],
  ];
  for (const [yr, who, text, icon] of items) if (y === yr && who && once(state, `news.${yr}.${icon}`)) ctx.log(text, icon, 'info');
}

/** Training: the curve of a career, gentler for archers and boccia players. */
function progress(ctx, rng) {
  const { state } = ctx;
  const p = state.paraSport;
  const a = state.character.age;
  const long = PARA_SPORTS[p.sport].long;
  const peak = long ? 45 : 32;
  const d = a <= peak ? rng.int(1, 4) : a <= peak + 5 ? rng.int(-1, 1) : -rng.int(1, 4);
  p.skill = Math.max(0, Math.min(98, p.skill + d));
}

/** Classification: once you're good enough to compete, by the system of the day. */
function classification(ctx, rng, y) {
  const { state } = ctx;
  const p = state.paraSport;
  if (p.cls || p.skill < 30) return;
  p.cls = { label: classify(state, p, rng, y), year: y };
  ctx.log(p.group === 'deaf' ? `An audiogram for the deaf sports federation: ${p.cls.label}.` : p.group === 'intellectual' && p.cls.label.startsWith('a Special') ? `Divisioning heats at your first competition put you in ${p.cls.label}.` : `Classified: ${p.cls.label}.`, '📋', 'info');
}
/** A rival's protest of your class, under functional classification. */
function protest(ctx, rng, y) {
  const { state } = ctx;
  const p = state.paraSport;
  if (!p.squad || !p.cls || y < 1992 || ['deaf', 'intellectual'].includes(p.group) || !rng.chance(0.06)) return;
  if (rng.chance(0.5)) return void ctx.log('A rival team protested your classification. The panel tested you again, watched your races on video, and confirmed your class.', '📋', 'info');
  p.cls = { label: classify(state, p, rng, y), year: y };
  p.skill = Math.max(0, p.skill - 6);
  ctx.stat('happiness', -6);
  ctx.log(`Reclassified after a protest: ${p.cls.label}. You now race people less impaired than you.`, '📋', 'bad');
}

/** The national squad, and whatever money went with it in that country and year. */
function squad(ctx, rng, y) {
  const { state } = ctx;
  const p = state.paraSport;
  const a = state.character.age;
  const so = p.group === 'intellectual' && PARA_SPORTS[p.sport].so && !idWindow(y, p.sport);
  if (!p.squad && p.cls && p.skill >= (so ? 40 : 55) && a >= 14) {
    p.squad = y;
    ctx.stat('happiness', 8);
    ctx.log(so ? 'You were picked for your country\'s Special Olympics team.' : `You were picked for the national ${p.group === 'deaf' ? 'deaf ' : ''}${sportLabel(state, p.sport, p.group).toLowerCase()} squad.`, '🎽', 'milestone');
    if (!(cc(state) === 'GB' && y >= 1997) && once(state, 'fare')) ctx.log(y < 1990 ? 'There is no money: you paid your own way to the training camps, with a raffle at the club, the Rotary and a whip-round at work.' : 'The federation pays for the Games; the training camps, the kit and the travel in between are up to you and the sponsors you can find.', '🪙', 'warn');
  }
  if (!p.squad || so) return;
  // Britain: National Lottery money through the World Class Performance awards, from 1997.
  if (cc(state) === 'GB' && y >= 1997 && p.skill >= 65) {
    if (once(state, 'lottery')) ctx.log('A National Lottery award: UK Sport pays you to train full time, a coach, a physio and a sports scientist.', '🎟️', 'good');
    // Approximation: athlete awards ran from about £12,000 to £28,000 a year (in today's US dollars roughly).
    ctx.earn(ctx.today(p.skill >= 85 ? 36000 : 18000), 'UK Sport lottery award');
  }
}

/** A medal at the Games: honours, fame (much more of it after London 2012), money. */
function medal(ctx, rng, ev, place) {
  const { state } = ctx;
  const p = state.paraSport;
  const y = ev.year;
  const h = HONOUR[ev.kind];
  const name = `${h.name ?? ev.short} ${PLACE[place]} medal`;
  p.medals.push({ year: y, kind: ev.kind, place });
  addHonor(state, { id: `paraSport.${ev.kind}.${y}`, source: 'sport', name, icon: MEDAL[place], prestige: h.prestige[place], precedence: 12, citation: `${ev.label[0].toUpperCase()}${ev.label.slice(1)}.`, sport: true, year: y });
  const era = ['para', 'winter'].includes(ev.kind) ? (y >= 2012 ? 4 : y >= 1988 ? 2 : 1) : 1;
  const home = HOST_NATION[ev.city] === cc(state) ? 1.5 : 1;
  ctx.emit('fame:buzz', { amount: Math.round([0, 6, 4, 3][place] * era * home) });
  ctx.stat('happiness', [0, 14, 10, 8][place]);
  if (!['para', 'winter'].includes(ev.kind)) return;
  // Medal bonuses: the US Olympic Committee paid Paralympians far less until 2018 (Operation Gold).
  if (cc(state) === 'US' && y >= 2008) {
    const pay = y >= 2018 ? [0, 37500, 22500, 15000][place] : [0, 7500, 5250, 3750][place];
    // Approximation: bonuses from 2008 at the 2016 rates (Olympians then got $25,000/$15,000/$10,000); amounts treated as today's dollars.
    ctx.earn(ctx.today(pay), 'USOPC medal bonus');
    if (y < 2018 && once(state, 'gap')) ctx.log(`A ${PLACE[place]} medal bonus of $${pay.toLocaleString()}. An Olympian gets $${[0, 25000, 15000, 10000][place].toLocaleString()} for the same colour.`, '💵', 'warn');
  } else if (once(state, 'gap')) {
    ctx.log(y >= 2012 ? 'The sponsors call now, though the fees are a fraction of an Olympian\'s, and the prize money in the big road races is smaller for the wheelchair field.' : 'No bonus, no sponsors: the endorsements, the television money and the appearance fees all go to the Olympians.', '💵', 'warn');
  }
  if (y >= 2012 ? rng.chance(place === 1 ? 0.6 : 0.3) : rng.chance(0.06)) {
    const amt = y >= 2012 ? rng.int(15, place === 1 ? 90 : 40) * 1000 : rng.int(2, 6) * 1000;
    ctx.earn(ctx.today(amt), 'Sponsorship');
    ctx.log(y >= 2012 ? 'A sponsorship deal: a bank, a sportswear brand, your face on a billboard by the motorway.' : 'A local firm sponsored your next season: a new racing chair with their name on it.', '🤝', 'good');
  }
}

/** The Games of the year: go, place, and medal. */
function games(ctx, rng, y) {
  const { state } = ctx;
  const p = state.paraSport;
  const a = state.character.age;
  if (!p.squad || !p.cls || a > (PARA_SPORTS[p.sport].long ? 65 : 50)) return;
  for (const ev of eventsFor(state, p, y)) {
    if (ev.bar) { ctx.log(ev.bar, '🚫', 'bad'); continue; }
    if (!ev.city) continue;
    if (ev.kind === 'invictus' ? !rng.chance(0.5) : !rng.chance(ev.kind === 'stoke' ? 0.7 : 0.85)) continue;
    p.games += 1;
    const score = p.skill + rng.int(-15, 15);
    const bar = BAR[ev.kind];
    const place = score >= bar[0] ? 1 : score >= bar[1] ? 2 : score >= bar[2] ? 3 : 0;
    ctx.stat('happiness', 6);
    ctx.log(`You competed at ${ev.label}${place ? ` and won ${PLACE[place]}` : rng.chance(0.5) ? ' and made the final' : ''}.${ev.note ? ` ${ev.note}` : ''}`, place ? MEDAL[place] : PARA_SPORTS[p.sport].icon, 'milestone');
    if (place) medal(ctx, rng, ev, place);
    else ctx.emit('fame:buzz', { amount: y >= 2012 && ['para', 'winter'].includes(ev.kind) ? 3 : 1 });
  }
}

/** Time to stop: too old, or slipping. */
function retirement(ctx) {
  const { state } = ctx;
  const p = state.paraSport;
  const a = state.character.age;
  const long = PARA_SPORTS[p.sport].long;
  if (pending(state) || a - (p.seen.retireAsked ?? -99) < 3) return;
  if (!(a >= (long ? 58 : 42) || (a >= (long ? 45 : 30) && p.skill < 45))) return;
  p.seen.retireAsked = a;
  ctx.prompt({ type: 'paraSport.retire', icon: '🏁', title: 'Time to Stop?', text: `${p.medals.length ? `${p.medals.length} medal${p.medals.length > 1 ? 's' : ''}` : `${p.games || 'No'} Games`}, and your body is telling you something. What next?`, data: {}, options: [
    { id: 'coach', label: '📋 Coach the next lot', hint: 'Part-time pay' },
    { id: 'advocate', label: '📣 Campaign for access and funding' },
    { id: 'leave', label: '🚪 Walk away' },
    { id: 'stay', label: '💪 One more season' },
  ] });
}

/** After the career: coaching, campaigning. */
function after(ctx, rng, y) {
  const { state } = ctx;
  const p = state.paraSport;
  if (state.character.age > 72 || !p.after) return;
  if (p.after === 'coach') {
    ctx.earn(ctx.today(14000), 'Para sport coaching', { wage: true });
    if (rng.chance(0.2)) ctx.log(rng.pick([`One of your athletes was classified and made the national ${sportLabel(state, p.sport, p.group).toLowerCase()} squad.`, 'You ran a taster day for newly injured patients at the spinal unit. Two came back the next week.', 'You drove the minibus to the regional championships, as every coach does.']), '📋', 'good');
  } else if (p.after === 'advocate') {
    const a = state.civic?.activism;
    if (a) a.influence = Math.min(100, (a.influence ?? 0) + 2);
    ctx.emit('fame:buzz', { amount: 1 });
    if (rng.chance(0.2)) ctx.log(rng.pick([y >= 2012 ? 'You spoke on a panel about classification: the athletes it fails, and the ones who game it.' : 'You wrote to the sports council: the disabled clubs get the gym on Tuesday nights and nothing else.', 'You campaigned for a ramp at the town\'s new stadium. They added one, round the back.', 'A school assembly: you brought your medals and your chair, and the children asked the questions adults don\'t.']), '📣', 'good');
  }
}

export const ParaSportModule = {
  id: 'paraSport',
  order: 31.7,
  setup(engine) {
    // The old one-off prompts (health/DisabilityLives.js, sport/SportHistory.js) now start a career here.
    engine.bus.on('paraSport:start', ({ ctx, skill }) => { if (!ctx.state.paraSport) { const [id] = sportsOpen(ctx.state); if (id) start(ctx, id, { skill }); } });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era) return;
    const rng = rngOf(state);
    const y = yearNow(state);
    // A polio survivor's wheelchair sport from the old sport/SportHistory.js, carried on here.
    const old = state.sportHistory?.para;
    if (old && !old.adopted && !state.paraSport && paraGroup(state)) {
      old.adopted = true;
      const [id] = sportsOpen(state);
      if (id) { start(ctx, id, { skill: old.skill }); state.paraSport.medals = (old.medals ?? []).map((m) => ({ ...m, kind: 'para' })); }
    }
    const p = state.paraSport;
    if (!p) return offer(ctx, rng, y);
    if (p.retired) return after(ctx, rng, y);
    if (state.legal?.incarceration) return;
    news(ctx, y);
    progress(ctx, rng);
    classification(ctx, rng, y);
    protest(ctx, rng, y);
    squad(ctx, rng, y);
    games(ctx, rng, y);
    retirement(ctx);
  },
  actions: {
    takeUp(ctx, id) {
      const { state } = ctx;
      if (state.paraSport && !state.paraSport.retired) return ctx.toast('You already have a sport.', 'warn');
      if (!sportsOpen(state).includes(id)) return ctx.toast('There\'s no club for that near you yet.', 'warn');
      start(ctx, id);
    },
    train(ctx) {
      const { state } = ctx;
      const p = state.paraSport;
      if (!p || p.retired) return;
      if (state.yearly['paraSport.train']) return ctx.toast('You\'ve already put in the extra sessions this year.', 'warn');
      state.yearly['paraSport.train'] = 1;
      const gain = state.character.age <= 35 ? rngOf(state, 3).int(3, 6) : 2;
      p.skill = Math.min(98, p.skill + gain);
      ctx.stat('fitness', 3);
      ctx.stat('happiness', 2);
      ctx.log(rngOf(state, 4).pick(['Two sessions a day: the track at dawn, the gym at night.', 'Training camp: drills until your shoulders burned.', 'Video, drills, video. Your coach found a tenth of a second.']), PARA_SPORTS[p.sport].icon, 'good');
    },
    retire(ctx, choice) {
      const { state } = ctx;
      const p = state.paraSport;
      if (!p || p.retired) return;
      finish(ctx, ['coach', 'advocate'].includes(choice) ? choice : 'leave');
    },
  },
  resolvers: {
    offer(ctx, data, optionId) {
      if (optionId === 'no') return ctx.log('You passed. Maybe another year.', '🙂', 'muted');
      start(ctx, optionId);
    },
    retire(ctx, data, optionId) {
      if (optionId === 'stay') { ctx.stat('happiness', 2); return ctx.log('One more season. Nobody who has done this believes it will be the last.', '💪', 'info'); }
      finish(ctx, optionId);
    },
  },
};

function finish(ctx, choice) {
  const { state } = ctx;
  const p = state.paraSport;
  p.retired = yearNow(state);
  p.after = choice === 'leave' ? null : choice;
  ctx.stat('happiness', choice === 'leave' ? -2 : 4);
  ctx.log(choice === 'coach' ? 'You retired from competition and took a coaching badge. The club needs someone who knows what a nervous newcomer is going through.'
    : choice === 'advocate' ? 'You retired and threw yourself into the campaigns: access, funding, coverage, and classification that is fair.'
      : 'You retired from competition. The kit and the medals went into the cupboard; the friends stayed.', '🏁', 'milestone');
}
