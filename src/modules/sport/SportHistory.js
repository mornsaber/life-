/**
 * Sport history, lived: whatever sport you play (a pursuit in life/Hobbies.js or a career in
 * career/Sport.js), the politics of your day reach you. The gates themselves (which Games, who
 * went, testing by era, apartheid) live in sport/SportGates.js.
 *
 *   The Games      when you go, what those Games were (Berlin 1936, Munich 1972, Tokyo in 2021),
 *                  and how you marched (the Olympic flag in 1980, the Unified Team, as a neutral).
 *   Doping         the offer of its era (strychnine, Benzedrine, steroids, EPO, microdoses); the
 *                  East German state programme (1974–89), whose youngest athletes were dosed
 *                  without being told, the trials and the compensation after; the Russian state
 *                  programme (2011–15) and the re-tests; the peloton's EPO years and the 1998
 *                  Festina raid. Bans and stripped medals follow from what you chose.
 *   Amateurs       "boot money" under the table in the amateur days, and being declared a
 *                  professional for it.
 *   The colour line  barnstorming in Black baseball (the Negro leagues from 1920) until Jackie
 *                  Robinson's 1947 and after; apartheid sport and the non-racial movement
 *                  (SACOS, 1973); rebel tours to South Africa (1982–90) and their bans; the
 *                  Aboriginal athlete who needed the Protector's leave to travel.
 *   Women          the marathon that wouldn't let women run (until Boston admitted them in 1972).
 *   Paralympics    for a polio survivor: the Stoke Mandeville Games (1948, international 1952),
 *                  the Paralympics from Rome 1960.
 *
 * state.sportHistory = { programme, gdrDosed, dropped, para: { skill, medals }, seen: {} }
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { africanDescent, groupHere } from '../people/Ancestry.js';
import { hasCondition } from '../health/Conditions.js';
import { PURSUITS, amateurDays } from '../life/pursuits/registry.js';
import { activeAthlete, rating } from '../career/Sport.js';
import { gamesFor, paraGamesFor, dopingEra, catchChance, banYears, inGDR, jimCrowSport } from './SportGates.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 48271) ^ (state.character.age * 911 + 0x5b7)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const sh = (state) => (state.sportHistory ??= { programme: null, seen: {} });
const once = (state, k) => { const s = sh(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => String(p.type).startsWith('sportHistory.'));
const female = (state) => state.character.gender === 'female';
/** Your sport pursuits, best first: [[id, h, def]]. */
const sportsOf = (state) => Object.entries(state.hobbies ?? {}).filter(([id]) => PURSUITS[id]?.kind === 'sport').map(([id, h]) => [id, h, PURSUITS[id]]).sort((a, b) => b[1].skill - a[1].skill);
/** Your sport at the top level: the career's discipline, or your best pursuit (and how good: 0–100). */
function elite(state) {
  if (activeAthlete(state) && state.sport?.discipline) return { pro: true, id: state.sport.discipline, skill: rating(state) };
  const [top] = sportsOf(state);
  return top ? { pro: false, id: top[0], skill: top[1].skill, h: top[1] } : null;
}
/** Start doping: a pro's flag (career/Sport.js reads it), or the pursuit's. */
function dope(state, e) {
  if (e.pro) state.sport.doped = true;
  else if (state.hobbies?.[e.id]) state.hobbies[e.id].doped = yearNow(state);
}
const isDoped = (state, e) => (e.pro ? Boolean(state.sport?.doped) : Boolean(state.hobbies?.[e.id]?.doped));

/** What those Games were, for the people who were there. */
const HOST_NOTES = {
  1900: 'Paris: spread over five months as part of the Exposition; some winners never knew they had been at the Olympics.',
  1904: 'St. Louis: a sideshow to the World\'s Fair; the marathon winner was kept going on strychnine and brandy.',
  1920: 'Antwerp: the first Olympic flag and the first athletes\' oath, in a city just out of the war.',
  1932: 'Los Angeles: the first Olympic Village, for the men; the women stayed in a hotel.',
  1936: 'Berlin: the Nazi Games, swastika banners on every lamp-post, and Jesse Owens\'s four golds.',
  1948: 'London, the Austerity Games: athletes slept in RAF camps and brought their own towels.',
  1956: 'Melbourne: the horses had competed in Stockholm (quarantine law), and Hungary met the Soviet Union in a bloody water-polo match.',
  1968: 'Mexico City: ten days after soldiers shot down students at Tlatelolco. On the podium two Black American sprinters raised gloved fists.',
  1972: 'Munich: Palestinian gunmen took the Israeli team hostage and eleven were killed. "The Games must go on."',
  1976: 'Montreal: half of Africa had gone home in protest, and the city would pay off the stadium for thirty years.',
  1984: 'Los Angeles: the first Games to make a profit, and without the Eastern bloc.',
  1988: 'Seoul: the 100 metres champion tested positive for stanozolol and was stripped of his gold: the scandal of the Games.',
  1996: 'Atlanta: a pipe bomb went off in Centennial Olympic Park.',
  2008: 'Beijing: the Bird\'s Nest, and the factories shut for a fortnight to clear the smog.',
  2021: 'Tokyo, a year late: empty stands, a test every morning, and a mask on the podium.',
};

/** The world's sporting news, if it's your sport: [year, who it reaches, text, icon]. */
const NEWS = [
  [1947, (s, ids) => cc(s) === 'US' && (ids.includes('baseball') || africanDescent(s)), 'Jackie Robinson took the field for the Brooklyn Dodgers: the major leagues\' colour line was broken, and the hate mail came by the sackful.', '⚾'],
  [1959, (s, ids) => cc(s) === 'US' && ids.includes('baseball'), 'The Boston Red Sox fielded a Black player, the last major-league club to do so, twelve years after Robinson.', '⚾'],
  [1968, (s, ids) => ['GB', 'ZA'].includes(cc(s)) && ids.includes('cricket'), 'South Africa refused an England side that included Basil D\'Oliveira, a "Cape Coloured" South African. The tour was cancelled.', '🏏'],
  [1970, (s, ids) => ids.includes('cricket') || ids.includes('rugby'), 'South Africa\'s cricket tour of England was called off after the "Stop the Seventy Tour" protests. It would be twenty-one years before they played Tests again.', '🏏'],
  [1977, (s, ids) => ['GB', 'AU', 'NZ', 'IN', 'PK', 'LK', 'JM', 'TT', 'BB', 'GY', 'KE', 'NG', 'CA'].includes(cc(s)) && ids.length > 0, 'Commonwealth leaders signed the Gleneagles Agreement: every government would discourage sporting contact with South Africa.', '🤝'],
  [1981, (s, ids) => cc(s) === 'NZ' && ids.length > 0, 'The Springboks toured New Zealand. Protesters pulled down the fence at Hamilton and the match was called off; at Auckland a light plane bombed the pitch with flour.', '🏉'],
  [1988, (s, ids) => ids.includes('running') || ids.includes('athletics'), 'Ben Johnson\'s world-record 100 metres in Seoul lasted three days: stanozolol, and the gold went back.', '💉'],
  [1998, (s, ids) => ids.includes('cycling'), 'Police found a Festina team car full of EPO on the way to the Tour de France. The "Tour of shame" limped to Paris.', '🚴'],
  [2012, (s, ids) => ids.includes('cycling'), 'USADA\'s report called the US Postal team\'s doping "the most sophisticated" ever seen; seven Tour titles were wiped from the record.', '🚴'],
  [2016, (s, ids) => cc(s) === 'RU' && ids.length > 0, 'The McLaren report: Russia ran a state doping programme, and at Sochi the FSB passed urine samples through a "mouse hole" in the laboratory wall.', '🕳️'],
];

export const SportHistoryModule = {
  id: 'sportHistory',
  order: 31.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const rng = rngOf(state);
    const y = yearNow(state);
    const sports = sportsOf(state);
    const ids = [...sports.map(([id]) => id), ...(activeAthlete(state) && state.sport?.discipline ? [state.sport.discipline] : [])];
    if (ids.length) {
      for (const [year, who, text, icon] of NEWS) if (y === year && who(state, ids) && once(state, `news.${year}`)) ctx.log(text, icon, 'info');
      gamesYear(ctx, y);
    }
    dopedYear(ctx, rng, y);
    retests(ctx, rng, y);
    gdrAfter(ctx, y);
    paraYear(ctx, rng, y);
    if (pending(state) || state.character.age < 12) return;
    const e = elite(state);
    if (e && !programmes(ctx, rng, y, e)) offers(ctx, rng, y, e);
    if (!pending(state)) colourLine(ctx, rng, y, sports);
  },
  resolvers: {
    offer(ctx, data, optionId) {
      const h = ctx.state.hobbies?.[data.id];
      if (!h) return;
      if (optionId !== 'take') return ctx.log('You said no. Your times stayed your own.', '🙅', 'good');
      h.doped = yearNow(ctx.state);
      h.skill = Math.min(100, h.skill + 6);
      return ctx.log(`You started on the ${dopingEra(yearNow(ctx.state)).drug}. You went faster, and slept worse.`, '💉', 'warn');
    },
    gdr(ctx, data, optionId) {
      const { state } = ctx;
      const s = sh(state);
      const e = elite(state);
      if (!e) return;
      const rng = rngOf(state);
      if (optionId === 'take' || (optionId === 'ask' && rng.chance(0.5))) {
        dope(state, e); s.programme = 'gdr'; s.gdrDosed = true;
        if (!e.pro) state.hobbies[e.id].skill = Math.min(100, state.hobbies[e.id].skill + 8);
        return ctx.log(optionId === 'ask' ? 'The doctor said they were vitamins and the coach said to stop asking questions. You took them.' : 'You took the blue pills, like everyone. Your shoulders broadened and your voice dropped. The results came.', '💊', 'warn');
      }
      s.dropped = yearNow(state);
      if (!e.pro) state.hobbies[e.id].skill = Math.max(0, state.hobbies[e.id].skill - (optionId === 'refuse' ? 10 : 5));
      else state.career.job.performance = Math.max(0, (state.career.job.performance ?? 60) - 15);
      return ctx.log(optionId === 'refuse' ? 'You refused the pills. The club decided you lacked "socialist fighting spirit" and sent you back to the factory team.' : 'Asking was enough. You were marked "politically unreliable" and left out of the squad.', '🚫', 'bad');
    },
    russia(ctx, data, optionId) {
      const { state } = ctx;
      const e = elite(state);
      if (!e) return;
      if (optionId === 'take') { dope(state, e); sh(state).programme = 'russia'; return ctx.log('You followed the schedule. The lab, they said, would take care of the rest.', '🧪', 'warn'); }
      sh(state).dropped = yearNow(state);
      if (e.pro) state.career.job.performance = Math.max(0, (state.career.job.performance ?? 60) - 10);
      return ctx.log('You said no. Somehow you were never selected that year.', '🚫', 'bad');
    },
    epo(ctx, data, optionId) {
      const { state } = ctx;
      const e = elite(state);
      if (!e) return;
      if (optionId === 'take') { dope(state, e); return ctx.log('You joined the programme: a fridge on the team bus, a haematocrit of 49.9, and the climbs went by.', '💉', 'warn'); }
      if (e.pro) state.career.job.performance = Math.max(0, (state.career.job.performance ?? 60) - 10);
      else state.hobbies[e.id].skill = Math.max(0, state.hobbies[e.id].skill - 3);
      return ctx.log('You rode "on bread and water". You were dropped on every climb by men you used to beat, and left out of the big tours.', '🍞', 'info');
    },
    boot(ctx, data, optionId) {
      const { state } = ctx;
      const h = state.hobbies?.[data.id];
      if (!h) return;
      if (optionId !== 'take') return ctx.log('You turned the envelope down. Amateur meant amateur.', '🙅', 'info');
      ctx.earn(ctx.today(data.pay), `${PURSUITS[data.id].label}: "expenses"`, { informal: true });
      if (rngOf(state).chance(0.25)) {
        h.declaredPro = yearNow(state);
        ctx.emit('fame:scandal', { severity: 6, headline: 'payments to an amateur' });
        return ctx.log('The governing body found out about the payments and declared you a professional: barred from amateur competition, the Games included.', '⚖️', 'bad');
      }
      return ctx.log('You took the envelope. Everyone at the top did; nobody said.', '✉️', 'warn');
    },
    barnstorm(ctx, data, optionId) {
      const { state } = ctx;
      const h = state.hobbies?.baseball;
      if (optionId !== 'sign' || !h) return ctx.log('You kept your day job and played Sundays.', '⚾', 'info');
      h.skill = Math.min(100, h.skill + 4);
      ctx.earn(ctx.today(data.pay), `${data.club}: a season's pay`, { wage: true });
      ctx.emit('fame:buzz', { amount: 2 });
      return ctx.log(`A season with ${data.club}: two games a day, buses through towns where no hotel would take you, and an exhibition where you beat a team of white major-leaguers.`, '⚾', 'milestone');
    },
    sacos(ctx, data, optionId) {
      const { state } = ctx;
      const h = state.hobbies?.[data.id];
      if (optionId === 'multi' && h) { h.skill = Math.min(100, h.skill + 3); ctx.stat('happiness', -3); return ctx.log('You played in the government\'s "multinational" event. Better grounds and a crowd; your old teammates stopped speaking to you.', '🏟️', 'warn'); }
      ctx.stat('happiness', 3);
      return ctx.log('You stayed with the non-racial clubs: bumpy pitches, borrowed kit, and no normal sport in an abnormal society.', '✊', 'good');
    },
    protector(ctx, data, optionId) {
      const { state } = ctx;
      const h = state.hobbies?.[data.id];
      const rng = rngOf(state);
      if (!h || optionId === 'stay') return ctx.log('You stayed on the mission. The carnival went on without you.', '🏠', 'info');
      if (optionId === 'ask' && !rng.chance(0.5)) return ctx.log('The Protector refused the permit.', '📋', 'bad');
      if (optionId === 'go' && rng.chance(0.35)) { ctx.stat('stress', 8); return ctx.log('A policeman found you at the ground and took you back to the settlement.', '🚓', 'bad'); }
      h.skill = Math.min(100, h.skill + 2);
      return ctx.log('You ran and you won. The prize money was paid to the Protector, to be held "in trust" for you.', '🏃', 'good');
    },
    rebel(ctx, data, optionId) {
      const { state } = ctx;
      const h = state.hobbies?.[data.id];
      if (optionId !== 'go' || !h) return ctx.log('You turned the rand down. Some of your teammates didn\'t.', '🙅', 'good');
      ctx.earn(ctx.today(data.pay), 'A rebel tour of South Africa');
      h.banUntil = state.character.age + data.ban;
      ctx.emit('fame:scandal', { severity: 8, headline: 'a rebel tour of apartheid South Africa' });
      return ctx.log(`You toured South Africa with the rebels: big money, full grounds, and a ban from playing for your country${data.ban >= 20 ? ' for life' : ` for ${data.ban} year${data.ban > 1 ? 's' : ''}`}. At home they called you a mercenary.`, '✈️', 'bad');
    },
    marathon(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You watched the men start, and went home.', '🏃‍♀️', 'muted');
      sh(state).marathon = optionId;
      ctx.emit('fame:buzz', { amount: optionId === 'entry' ? 6 : 3 });
      ctx.stat('happiness', 8);
      return ctx.log(optionId === 'entry' ? 'You entered with your initials. At the fourth mile an official tried to tear the number off your shirt; your friends shoved him away and you finished. The photographs were everywhere.' : 'You hid in the bushes by the start and slipped in behind the men. Spectators cheered you all the way. The race said you were never there.', '🏃‍♀️', 'milestone');
    },
    para(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'yes') return ctx.log('Not for you.', '🦽', 'muted');
      sh(state).para = { since: state.character.age, skill: 25 + Math.round((state.stats.fitness ?? 50) / 5), medals: [] };
      ctx.stat('happiness', 6);
      return ctx.log(yearNow(state) < 1960 ? 'You took up wheelchair archery and basketball, in the spirit of the Stoke Mandeville Games.' : 'You took up wheelchair sport: the club meets at the rehabilitation centre on Tuesdays.', '🦽', 'good');
    },
  },
};

/** At the Games: what they were, and how you marched. */
function gamesYear(ctx, y) {
  const { state } = ctx;
  const pro = state.sport?.olympics?.at(-1)?.year === y && activeAthlete(state);
  const hobby = sportsOf(state).find(([, h]) => (h.honours ?? []).some((x) => x.key === `olympics.${y}`));
  if (!pro && !hobby) return;
  const g = gamesFor(state, { sport: pro ? state.sport.discipline : hobby[0], winter: Boolean(hobby && hobby[2].honours?.find((x) => x.olympic)?.winter) });
  if (g?.note) ctx.log(g.note, '🏳️', 'info');
  if (HOST_NOTES[y] && !g?.winter) ctx.log(HOST_NOTES[y], '🏟️', 'info');
  if (female(state) && hobby?.[0] === 'running' && y >= 1932 && y <= 1956) ctx.log('The women\'s programme had nothing longer than a sprint: after the 800 metres of 1928 it was thought "too strenuous" for women until 1960.', '🏃‍♀️', 'info');
  if (female(state) && hobby?.[0] === 'running' && y === 1984) ctx.log('Los Angeles held the first women\'s Olympic marathon.', '🏃‍♀️', 'info');
  // Medals won while doping can be taken back later.
  if (hobby?.[1].doped) {
    const rec = hobby[1].honours.find((x) => x.key === `olympics.${y}`);
    if (rec) rec.doped = true;
    const hon = (state.honors ?? []).find((x) => x.id === `hobby.olympic.${hobby[0]}.${y}`);
    if (hon) hon.doped = true;
  }
}

function strip(ctx, ids) {
  const { state } = ctx;
  const before = (state.honors ?? []).length;
  state.honors = (state.honors ?? []).filter((x) => !ids(x));
  return before - state.honors.length;
}

/** A doping pursuit athlete: the health cost, and the test that catches you. */
function dopedYear(ctx, rng, y) {
  const { state } = ctx;
  const era = dopingEra(y);
  for (const [id, h] of sportsOf(state)) {
    if (!h.doped) continue;
    h.skill = Math.min(100, h.skill + 2);
    if (rng.chance(era.health)) { ctx.stat('health', -10); ctx.log(y < 1968 ? 'You collapsed after a race, heart racing, and woke up in the first-aid tent.' : 'Your doctor found your liver and your heart had paid for the extra yards.', '🫀', 'bad'); }
    if (h.skill >= 60 && rng.chance(y === 1998 && id === 'cycling' ? 0.3 : catchChance(state))) {
      h.doped = null;
      h.banUntil = state.character.age + banYears(state);
      h.skill = Math.max(0, h.skill - 10);
      const n = strip(ctx, (x) => x.doped && String(x.id).startsWith(`hobby.olympic.${id}.`));
      ctx.stat('happiness', -15);
      ctx.emit('fame:scandal', { severity: 10, headline: 'a positive doping test' });
      ctx.log(`A positive test. ${y >= 2000 ? 'The anti-doping agency' : 'Your federation'} banned you for ${banYears(state)} years${n ? ', and your Olympic medal was taken back' : ''}.`, '💉', 'bad');
    }
  }
  // A pro's body pays too, in the years before testing.
  if (state.sport?.doped && rng.chance(era.health)) { ctx.stat('health', -10); ctx.log('Your heart raced for hours after a race. The team doctor told you to rest a day.', '🫀', 'bad'); }
}

/** Stored samples, re-tested years later (from 2004), and the Russian samples after 2016. */
function retests(ctx, rng, y) {
  const { state } = ctx;
  const russia = sh(state).programme === 'russia' && y >= 2016 && y <= 2019;
  const window = (gy) => gy >= 2004 && y - gy >= 2 && y - gy <= 10;
  const medals = (state.honors ?? []).filter((x) => x.doped && String(x.id).startsWith('hobby.olympic.') && window(x.year));
  const pro = (state.sport?.olympics ?? []).filter((o) => o.doped && o.place && window(o.year));
  if ((!medals.length && !pro.length) || !rng.chance(russia ? 0.45 : 0.12)) return;
  const years = new Set([...medals.map((m) => m.year), ...pro.map((o) => o.year)]);
  strip(ctx, (x) => years.has(x.year) && (x.doped || (x.sport && /Olympic/.test(x.name ?? '') && pro.some((o) => o.year === x.year))));
  if (state.sport?.olympics) state.sport.olympics = state.sport.olympics.map((o) => (years.has(o.year) && o.doped ? { ...o, place: 0, stripped: true } : o));
  ctx.stat('happiness', -12);
  ctx.emit('fame:scandal', { severity: 10, headline: 'a re-tested sample from the Games' });
  ctx.log(`The IOC re-tested your stored sample from ${[...years].join(' and ')}. ${russia ? 'With the Moscow laboratory\'s data in hand, ' : 'With a newer test, '}they found what they were looking for, and took the medal back.`, '🧪', 'bad');
}

/** East Germany after the Wall: the trials, the compensation, the body. */
function gdrAfter(ctx, y) {
  const { state } = ctx;
  if (!sh(state).gdrDosed) return;
  if (y === 1991 && once(state, 'gdr.files')) ctx.log('The files of the GDR sports doctors are coming out: State Plan 14.25, the doses, the names of the children. Yours among them.', '📂', 'bad');
  if (y === 2000 && once(state, 'gdr.trial')) ctx.log('In Berlin, the head of the GDR sports federation and its medical chief were convicted of harming athletes, minors among them. Suspended sentences.', '⚖️', 'info');
  if (y === 2002 && once(state, 'gdr.comp')) { ctx.earn(ctx.today(14000), 'Doping Victims Assistance Act (Germany)'); ctx.stat('health', -6); ctx.log('Germany\'s Doping Victims Assistance Act paid you a one-off sum, about 10,500 euros. Your liver and your heart are what the pills left you.', '💶', 'info'); }
  if (y === 2017 && once(state, 'gdr.comp2')) { ctx.earn(ctx.today(13000), 'Second Doping Victims Assistance Act'); ctx.log('A second compensation fund paid out to the GDR\'s doping victims.', '💶', 'info'); }
}

/** State programmes and team programmes: East Germany, Russia, the peloton. */
function programmes(ctx, rng, y, e) {
  const { state } = ctx;
  const age = state.character.age;
  if (isDoped(state, e) || e.skill < 70) return false;
  if (inGDR(state) && y >= 1974 && y <= 1989 && !sh(state).gdrDosed && once(state, 'gdr')) {
    if (age < 16) {
      dope(state, e); sh(state).programme = 'gdr'; sh(state).gdrDosed = true;
      ctx.log('At the children and youth sports school the coach gave you little blue "vitamins" with your breakfast. Nobody told you what they were, or asked your parents.', '💊', 'warn');
      return true;
    }
    ctx.prompt({ type: 'sportHistory.gdr', icon: '💊', title: '"Supporting Means"', text: 'At the sports club the doctor hands out blue pills: "supporting means", vitamins for recovery. Nobody explains. The athletes who ask are told to trust the doctor.', data: {}, options: [
      { id: 'take', label: '💊 Take them, as everyone does' },
      { id: 'ask', label: '❓ Ask what they are', hint: 'Questions are noticed' },
      { id: 'refuse', label: '✋ Refuse', hint: 'The squad has no room for doubters', tone: 'danger' },
    ] });
    return true;
  }
  if (cc(state) === 'RU' && y >= 2011 && y <= 2015 && age >= 16 && age <= 35 && rng.chance(0.35) && once(state, 'russia')) {
    ctx.prompt({ type: 'sportHistory.russia', icon: '🧪', title: 'The Schedule', text: 'The federation doctor has a schedule for you: a steroid cocktail dissolved in alcohol, swilled and spat. The anti-doping laboratory, he says, will take care of the tests.', data: {}, options: [
      { id: 'take', label: '🧪 Follow the schedule', hint: 'The whole team does', tone: 'danger' },
      { id: 'refuse', label: '🙅 Refuse', hint: 'And see who gets selected' },
    ] });
    return true;
  }
  if (e.id === 'cycling' && y >= 1990 && y <= 2006 && age >= 18 && age <= 36 && rng.chance(0.25) && once(state, 'epo')) {
    ctx.prompt({ type: 'sportHistory.epo', icon: '💉', title: 'The Team Programme', text: 'The team doctor has a programme: EPO, cortisone, a fridge on the team bus. Riders who say no ride "on bread and water", and they don\'t get picked for the big tours.', data: {}, options: [
      { id: 'take', label: '💉 Join the programme', tone: 'danger', hint: 'No test can find EPO yet' },
      { id: 'refuse', label: '🍞 Ride clean' },
    ] });
    return true;
  }
  return false;
}

/** The offer of its era to an amateur at the top, and the envelope of the amateur days. */
function offers(ctx, rng, y, e) {
  const { state } = ctx;
  const age = state.character.age;
  if (e.pro || !e.h || e.h.banUntil > age) return false;
  const def = PURSUITS[e.id];
  if (!e.h.doped && e.skill >= 70 && age >= 15 && age <= 38 && rng.chance(0.035)) {
    const era = dopingEra(y);
    ctx.prompt({ type: 'sportHistory.offer', icon: '💉', title: 'An Offer', text: era.offer, data: { id: e.id }, options: [
      { id: 'refuse', label: '🙅 Refuse' },
      { id: 'take', label: `💉 Take the ${era.drug}`, tone: 'danger', hint: era.caught ? `${era.tests} A positive test is a ${Math.max(2, era.ban)}-year ban.` : `${era.tests} The risk is to your heart.` },
    ] });
    return true;
  }
  if (amateurDays(state, def) && !e.h.declaredPro && e.skill >= 70 && age >= 16 && age <= 35 && rng.chance(0.06) && once(state, `boot.${e.id}`)) {
    const pay = rng.int(3, 15) * 1000;
    ctx.prompt({ type: 'sportHistory.boot', icon: '✉️', title: 'Boot Money', text: `The sport is for amateurs: no pay, only expenses. After the meet a promoter presses an envelope into your hand, "for your travel": about $${ctx.today(pay).toLocaleString()}.`, data: { id: e.id, pay }, options: [
      { id: 'take', label: '✉️ Take it', hint: 'Found out, you\'d be declared a professional' },
      { id: 'refuse', label: '🙅 Hand it back' },
    ] });
    return true;
  }
  return false;
}

const REBELS = { cricket: { GB: [[1982, 1982, 3], [1989, 1990, 5]], LK: [[1982, 1983, 25]], JM: [[1983, 1984, 6]], TT: [[1983, 1984, 6]], BB: [[1983, 1984, 6]], GY: [[1983, 1984, 6]], AU: [[1985, 1987, 3]] }, rugby: { NZ: [[1986, 1986, 1]] } };
// The West Indian rebels' life bans were lifted in 1989; six years from 1983 is that.
const REBEL_PAY = { GB: 200000, LK: 150000, JM: 350000, TT: 350000, BB: 350000, GY: 350000, AU: 400000, NZ: 100000 };
function negroLeague(y) {
  if (y < 1920) return 'a barnstorming Black club';
  if (y < 1932) return 'a Negro National League club';
  if (y < 1937) return 'a Negro leagues club';
  return y < 1949 ? 'a Negro National League club' : 'a Negro American League club';
}

/** The colour line, apartheid, the Protector, and the marathon. */
function colourLine(ctx, rng, y, sports) {
  const { state } = ctx;
  const age = state.character.age;
  const c = cc(state);
  const has = (id) => sports.find(([x]) => x === id);
  // Black baseball, 1885–1950.
  const bb = has('baseball');
  if (bb && c === 'US' && africanDescent(state) && y >= 1885 && y <= 1950 && bb[1].skill >= 60 && age >= 16 && age <= 35 && rng.chance(0.4) && once(state, 'barnstorm')) {
    const club = negroLeague(y);
    const pay = rng.int(12, 40) * 1000;
    return void ctx.prompt({ type: 'sportHistory.barnstorm', icon: '⚾', title: 'An Offer from Black Baseball', text: `Organised white baseball won't sign a Black player. ${club[0].toUpperCase()}${club.slice(1)} has seen you play and offers a season's contract, about $${ctx.today(pay).toLocaleString()}.${y >= 1947 ? ' Major-league scouts have started coming to the games.' : ''}`, data: { club, pay }, options: [
      { id: 'sign', label: '✍️ Sign', hint: 'Buses, two games a day, Jim Crow on the road' }, { id: 'stay', label: '🏠 Keep your day job' },
    ] });
  }
  if (jimCrowSport(state) && sports.some(([, h]) => h.skill >= 40) && once(state, 'jimCrow')) ctx.log('Under Jim Crow your sport is segregated: Black schools and colleges, Black athletic associations, and a state championship you may not enter.', '🚫', 'info');
  // Apartheid: the non-racial movement.
  const [top] = sports;
  if (top && c === 'ZA' && groupHere(state) !== 'white' && y >= 1973 && y <= 1991 && top[1].skill >= 55 && age >= 16 && rng.chance(0.3) && once(state, 'sacos')) {
    return void ctx.prompt({ type: 'sportHistory.sacos', icon: '✊', title: 'No Normal Sport', text: 'The government now allows "multinational" events: Black, Coloured and Indian players on approved occasions, the races still separate everywhere else. The South African Council on Sport says: no normal sport in an abnormal society.', data: { id: top[0] }, options: [
      { id: 'sacos', label: '✊ Stay with the non-racial clubs' }, { id: 'multi', label: '🏟️ Play in the "multinational" event', hint: 'Better facilities; some will call you a collaborator' },
    ] });
  }
  // A rebel tour.
  for (const [sport, places] of Object.entries(REBELS)) {
    const h = has(sport);
    const tour = places[c]?.find(([a, b]) => y >= a && y <= b);
    if (h && tour && h[1].skill >= 75 && age >= 20 && age <= 38 && !(h[1].banUntil > age) && rng.chance(0.5) && once(state, `rebel.${sport}`)) {
      return void ctx.prompt({ type: 'sportHistory.rebel', icon: '✈️', title: 'A Rebel Tour', text: `A South African businessman is putting together a "rebel" ${sport} tour, against the Gleneagles Agreement and your own board. The money is enormous: about $${ctx.today(REBEL_PAY[c]).toLocaleString()}.`, data: { id: sport, pay: REBEL_PAY[c], ban: tour[2] }, options: [
        { id: 'go', label: '✈️ Go', tone: 'danger', hint: tour[2] >= 20 ? 'A life ban from your country\'s side' : `A ${tour[2]}-year ban from your country's side` }, { id: 'no', label: '🙅 Refuse' },
      ] });
    }
  }
  // Aboriginal athletes under the Protection Acts. Approximation: the Acts' travel controls, 1897–1969.
  if (top && c === 'AU' && groupHere(state) === 'indigenous' && y >= 1897 && y < 1970 && top[1].skill >= 45 && age >= 14 && rng.chance(0.2) && !sh(state).seen[`protector.${Math.floor(y / 5)}`]) {
    sh(state).seen[`protector.${Math.floor(y / 5)}`] = y;
    return void ctx.prompt({ type: 'sportHistory.protector', icon: '📋', title: 'The Carnival', text: 'There\'s a sports carnival in the town, with prize money. Under the Aborigines Act you may not leave the settlement without the Protector\'s permission.', data: { id: top[0] }, options: [
      { id: 'ask', label: '📋 Ask the Protector for a permit' }, { id: 'go', label: '🏃 Go without asking', tone: 'danger' }, { id: 'stay', label: '🏠 Stay' },
    ] });
  }
  // The marathon, closed to women until 1972.
  const run = has('running');
  if (run && female(state) && y >= 1960 && y <= 1971 && run[1].skill >= 45 && age >= 16 && age <= 50 && rng.chance(0.35) && once(state, 'marathon')) {
    return void ctx.prompt({ type: 'sportHistory.marathon', icon: '🏃‍♀️', title: 'The Marathon', text: 'The big city marathon has no women\'s race. Officials say a woman\'s body can\'t stand 26 miles; the rules say women may not enter.', data: {}, options: [
      { id: 'entry', label: '📝 Enter with your initials', hint: 'They won\'t know until the start' }, { id: 'bandit', label: '🌳 Jump in from the bushes, unofficially' }, { id: 'no', label: '🚪 Don\'t run' },
    ] });
  }
  if (run && female(state) && y === 1972 && once(state, 'marathon72')) ctx.log('The Boston Marathon admitted women officially for the first time.', '🏃‍♀️', 'info');
}

/** Wheelchair sport for a polio survivor: Stoke Mandeville (1948), then the Paralympics (1960). */
function paraYear(ctx, rng, y) {
  const { state } = ctx;
  const age = state.character.age;
  const s = sh(state);
  if (!s.para) {
    const open = y >= (cc(state) === 'GB' ? 1948 : 1952);
    if (open && age >= 12 && age <= 45 && hasCondition(state, 'polioParalysis') && !pending(state) && once(state, 'para')) {
      ctx.prompt({ type: 'sportHistory.para', icon: '🦽', title: 'Wheelchair Sport', text: y < 1960 ? 'At the spinal unit they talk about the Stoke Mandeville Games: archery, netball and table tennis in wheelchairs, with teams from abroad now.' : 'There\'s a wheelchair sports club at the rehabilitation centre, and the best of them go to the Paralympic Games.', data: {}, options: [
        { id: 'yes', label: '🦽 Give it a go' }, { id: 'no', label: '🚪 Not for you' },
      ] });
    }
    return;
  }
  s.para.skill = Math.max(0, Math.min(98, s.para.skill + (age <= 35 ? rng.int(2, 7) : -rng.int(1, 3))));
  if (y < 1960) { if (y >= 1952 && s.para.skill >= 50 && rng.chance(0.3)) ctx.log('You competed at the International Stoke Mandeville Games.', '🦽', 'good'); return; }
  const g = paraGamesFor(state, y);
  if (!g || s.para.skill < 60 || age > 55) return;
  if (g.bar) return void ctx.log(g.bar, '🚫', 'bad');
  if (!rng.chance(0.6)) return;
  const roll = rng.next() * (s.para.skill / 100);
  const place = roll > 0.75 ? 1 : roll > 0.65 ? 2 : roll > 0.55 ? 3 : 0;
  ctx.stat('happiness', 10);
  ctx.emit('fame:buzz', { amount: place ? 6 : 2 });
  if (place) {
    s.para.medals.push({ year: y, place });
    addHonor(state, { id: `sportHistory.para.${y}`, source: 'sport', name: `Paralympic ${['', 'gold', 'silver', 'bronze'][place]} medal`, icon: ['', '🥇', '🥈', '🥉'][place], prestige: [0, 24, 16, 11][place], precedence: 12, citation: `The Paralympic Games, ${g.city}.`, sport: true, year: y });
  }
  ctx.log(`You competed at the Paralympic Games in ${g.city}${place ? ` and won ${['', 'gold', 'silver', 'bronze'][place]}` : ''}.`, place ? ['', '🥇', '🥈', '🥉'][place] : '🦽', 'milestone');
}
