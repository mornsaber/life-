/**
 * The Holocaust and the Porajmos as people lived through them, country by country: Kristallnacht,
 * the Kindertransport, the ghettos, the order to report, hiding, flight, the partisans, the camps
 * and the selection, the death marches, liberation, the displaced-persons camps, and the long life
 * after (restitution, testimony, the names). Also the Roma and Sinti, and the neighbours who hid
 * people or did not.
 *
 * Before 1941 the visa scramble is community/FaithOfTheDay.js. From each country's deportation
 * year this module takes over. Odds are rough shares of each country's Jews who survived:
 * the Netherlands about a quarter, France three-quarters, Poland one in ten, Denmark nearly all.
 *
 * state.shoah = { ghetto, hidden, camp, number, survived, liberated, dp, seen: {}, helped }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';
import { persecutedAsJew, NAZI_RULE } from '../community/FaithOfTheDay.js';
import { nationalityOf } from '../people/Ancestry.js';
import { personDies } from '../people/PeopleEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6151) ^ (state.character.age * 911 + 0x5ea + salt)) >>> 0);
const ensure = (state) => (state.shoah ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('shoah.'));

/**
 * deport: the year the trains began. via: the transit camp. to: where the trains went. ghetto: a
 * ghetto first (and its name). hide: odds of surviving in hiding. flee: [country, label, odds].
 * shot: the Holocaust by bullets (the occupied Soviet lands): the Einsatzgruppen, no trains.
 */
export const PLACES = {
  DE: { deport: 1941, via: 'the assembly point at the synagogue', to: ['Łódź', 'Riga', 'Minsk', 'Theresienstadt', 'Auschwitz'], hide: 0.3, uboot: true },
  AT: { deport: 1941, via: 'the Aspangbahnhof', to: ['Łódź', 'Minsk', 'Theresienstadt', 'Auschwitz'], hide: 0.3 },
  CZ: { deport: 1941, via: 'the trade-fair hall in Prague', to: ['Theresienstadt'], hide: 0.3 },
  PL: { deport: 1942, ghetto: [1940, 'the ghetto'], to: ['Treblinka', 'Bełżec', 'Sobibór', 'Auschwitz'], hide: 0.15, partisans: true },
  NL: { deport: 1942, via: 'Westerbork', to: ['Auschwitz', 'Sobibór'], hide: 0.45 },
  BE: { deport: 1942, via: 'the Dossin barracks at Mechelen', to: ['Auschwitz'], hide: 0.6 },
  FR: { deport: 1942, via: 'Drancy', to: ['Auschwitz'], hide: 0.7, flee: ['CH', 'Over the Alps to Switzerland', 0.5] },
  LU: { deport: 1941, via: 'the abbey at Fünfbrunnen', to: ['Łódź', 'Theresienstadt', 'Auschwitz'], hide: 0.5 },
  NO: { deport: 1942, via: 'the quay in Oslo, the ship Donau', to: ['Auschwitz'], hide: 0.5, flee: ['SE', 'Across the border to Sweden', 0.85] },
  DK: { deport: 1943, via: 'the roundup of 1 October', to: ['Theresienstadt'], hide: 0.8, flee: ['SE', 'The fishing boats across the Øresund', 0.95] },
  GR: { deport: 1943, ghetto: [1943, 'the Baron Hirsch quarter in Salonika'], to: ['Auschwitz'], hide: 0.35, partisans: true },
  RS: { deport: 1941, to: ['the Sajmište camp'], hide: 0.2, partisans: true },
  HR: { deport: 1941, to: ['Jasenovac'], hide: 0.2, partisans: true },
  MK: { deport: 1943, to: ['Treblinka'], hide: 0.1 },
  HU: { deport: 1944, ghetto: [1944, 'the ghetto'], to: ['Auschwitz'], hide: 0.4, schutzpass: true },
  IT: { deport: 1943, via: 'Fossoli', to: ['Auschwitz'], hide: 0.8, flee: ['CH', 'Over the mountains to Switzerland', 0.6] },
  SK: { deport: 1942, via: 'the camp at Sereď', to: ['Auschwitz', 'Majdanek'], hide: 0.3, partisans: true },
  RO: { deport: 1941, to: ['Transnistria'], hide: 0.3, transnistria: true },
  LT: { deport: 1941, ghetto: [1941, 'the Kovno ghetto'], shot: 'Ponary', hide: 0.1, partisans: true },
  LV: { deport: 1941, ghetto: [1941, 'the Riga ghetto'], shot: 'the Rumbula forest', hide: 0.1 },
  EE: { deport: 1941, shot: 'the camps at Kalevi-Liiva', hide: 0.1, evacuate: 0.6 },
  BY: { deport: 1941, ghetto: [1941, 'the Minsk ghetto'], shot: 'Maly Trostenets', hide: 0.15, partisans: true, evacuate: 0.25 },
  UA: { deport: 1941, shot: 'Babi Yar', hide: 0.15, partisans: true, evacuate: 0.35 },
};
const LIBERATION = {
  Auschwitz: ['27 January 1945', 'Soviet soldiers'], Theresienstadt: ['8 May 1945', 'the Red Army'], 'Bergen-Belsen': ['15 April 1945', 'British soldiers'],
  Dachau: ['29 April 1945', 'American soldiers'], Mauthausen: ['5 May 1945', 'an American tank crew'], Buchenwald: ['11 April 1945', 'the camp\'s own prisoners and then the Americans'],
};
// Where the survivors of the death camps ended the war (the death marches went west).
const LAST_CAMP = ['Bergen-Belsen', 'Dachau', 'Mauthausen', 'Buchenwald'];

/** Jews and Roma under the regime: who this module is for. */
export function hunted(state) {
  if (persecutedAsJew(state)) return 'jew';
  const r = NAZI_RULE[cc(state)];
  const y = yearNow(state);
  if (nationalityOf(state) === 'roma' && r && y >= Math.max(r[0], 1939) && y < r[1]) return 'roma';
  return null;
}

function relativesMurdered(ctx, rng, camp) {
  const { state } = ctx;
  const kin = (state.people?.list ?? []).filter((p) => p.alive !== false && ['mother', 'father', 'sibling', 'grandparent', 'spouse', 'child'].includes(p.relation) && !p.away);
  for (const p of kin) if (rng.chance(p.relation === 'grandparent' ? 0.95 : 0.7)) personDies(ctx, p, `murdered at ${camp}`);
}

/** The train: the selection on the ramp, the camp, the death march, liberation. */
function deported(ctx, rng, where, { roma = false } = {}) {
  const { state } = ctx;
  const s = ensure(state);
  const age = state.character.age;
  const camp = roma ? (cc(state) === 'HR' ? 'Jasenovac' : 'the "Gypsy family camp" at Auschwitz-Birkenau') : rng.pick(where.to ?? ['Auschwitz']);
  s.camp = { name: camp, year: yearNow(state) };
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Deported' });
  ctx.log(`${where.via ? `Taken first to ${where.via}, then` : 'You were'} put on a train east. Three days in a cattle car with no water. The train stopped at ${camp}.`, '🚂', 'bad');
  relativesMurdered(ctx, rng, camp);
  // The death camps of Operation Reinhard: almost no one came out.
  const reinhard = ['Treblinka', 'Bełżec', 'Sobibór'].includes(camp);
  const fit = age >= 15 && age <= 45 && state.stats.health >= 40;
  let live = reinhard ? 0.005 : camp === 'Theresienstadt' ? 0.15 : camp === 'Transnistria' ? 0.4 : camp === 'Jasenovac' ? 0.05 : fit ? 0.22 : 0.01;
  if (roma && camp.includes('Auschwitz')) live = 0.05;
  if (!rng.chance(live)) return ctx.die(roma ? `Murdered in the Porajmos at ${camp}` : `Murdered at ${camp}`);
  if (camp.includes('Auschwitz')) {
    s.number = `${roma ? 'Z' : rng.chance(0.3) ? 'A-' : ''}${rng.int(roma ? 1000 : 10000, roma ? 10000 : 190000)}`;
    ctx.log(`On the ramp an SS doctor pointed you to the right: work. They tattooed ${s.number} on your forearm.`, '🔢', 'bad');
  } else if (camp === 'Transnistria') ctx.log('Marched across the Dniester into Transnistria: typhus, the winter, the Bug river camps. Some kept alive by selling their clothes for bread.', '❄️', 'bad');
  else ctx.log(`You were put to work. Most of the people on your train were dead within the week.`, '⛓️', 'bad');
  ctx.stat('health', -35);
  ctx.stat('happiness', -40);
  ctx.emit('health:trauma', { amount: 60, source: 'war' });
}

function liberated(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  if (!s.camp || s.liberated || !state.character.alive) return false;
  const y = yearNow(state);
  if (y < 1945) {
    // Each year inside: hunger, typhus, the selections.
    if (y > s.camp.year && !rng.chance(state.stats.health > 30 ? 0.65 : 0.35)) { ctx.die(`Died in ${s.camp.name}`); return true; }
    if (y > s.camp.year) { ctx.stat('health', -10); ctx.log('Another year in the camp. You traded your bread ration for a better job inside, then got the job.', '⛓️', 'bad'); }
    return true;
  }
  let last = s.camp.name;
  if (['Auschwitz', 'Majdanek'].some((c) => last.includes(c))) {
    // January 1945: the death march west.
    if (!rng.chance(0.65)) { ctx.die('Died on the death march west, January 1945'); return true; }
    last = rng.pick(LAST_CAMP);
    ctx.log(`In January they marched you west through the snow. Anyone who stopped was shot. You ended in ${last}.`, '🚶', 'bad');
  }
  const [when, by] = LIBERATION[last] ?? ['May 1945', 'Allied soldiers'];
  s.liberated = { year: 1945, camp: last };
  ctx.log(`${when}: ${by} came through the gate. You weighed what a child weighs. Some who survived died that week from the food the soldiers gave them.`, '🕊️', 'milestone');
  ctx.stat('happiness', 15);
  return true;
}

/** After liberation: the displaced-persons camps, and where to go. */
function displaced(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const out = s.liberated || s.hidden?.survived || s.partisan?.survived || s.evacuated;
  if (!out || s.dp?.left || y < 1945 || pending(state)) return false;
  if (!s.dp) {
    s.dp = { since: y };
    ctx.log(s.liberated ? 'You were taken to a displaced-persons camp in the American zone: Feldafing, Föhrenwald, Landsberg. Lists of names on every wall: who is alive?' : 'You came out of hiding to a town without its Jews. Your house had a new family in it.', '🗒️', 'warn');
    return true;
  }
  const options = [
    ...(y >= 1948 ? [{ id: 'IL', label: '🇮🇱 To Israel', hint: 'The new state' }] : [{ id: 'PS', label: '🚢 Aliyah Bet to Palestine', hint: 'The British may stop the ship', tone: 'danger' }]),
    ...(y >= 1948 ? [{ id: 'US', label: '🇺🇸 America (the DP Act)', hint: 'A sponsor and a quota' }] : []),
    { id: 'AU', label: '🇦🇺 Australia or Canada', hint: 'They wanted workers' },
    { id: 'home', label: '🏚️ Go back home', hint: 'If anyone is left' },
  ];
  ctx.prompt({ type: 'shoah.after', icon: '🧳', title: 'Where Now?', text: 'Nobody is waiting for you in the town you came from. The camp is fed and safe, and it is not a life.', options, data: {} });
  return true;
}

/** The years after: restitution, the number on your arm, testimony. */
function afterwards(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const survivor = s.liberated || s.hidden?.survived || s.partisan?.survived || s.kinder || s.evacuated;
  if (!survivor || y < 1950) return;
  if (y >= 1953 && !s.seen.restitution && (s.liberated || s.hidden?.survived)) {
    s.seen.restitution = y;
    s.pension = true;
    ctx.log('Under the West German restitution laws (1953, 1956) you applied for compensation: years of forms, a doctor appointed by the consulate, and at last a monthly pension.', '📄', 'info');
  }
  if (s.pension) ctx.earn(ctx.today(4800), 'Restitution pension (Wiedergutmachung)');
  if (y >= 1961 && y <= 1962 && !s.seen.eichmann && rng.chance(0.6)) { s.seen.eichmann = y; ctx.log('The Eichmann trial in Jerusalem, on the radio every day. For the first time people asked survivors what had happened, and listened.', '📻', 'info'); }
  if (y >= 1994 && !s.seen.testimony && state.character.age < 90 && rng.chance(0.3)) {
    s.seen.testimony = y;
    ctx.log('A young woman with a video camera came from the Shoah Foundation. You talked for four hours, things you had never told your children.', '🎥', 'milestone');
    ctx.stat('happiness', 4);
  }
  if (y >= 1980 && state.character.age < 85 && !s.seen.schools && rng.chance(0.08)) { s.seen.schools = y; ctx.log('You started speaking in schools. A boy asked if you hate the Germans. You told him the truth, which took a while.', '🏫', 'good'); }
}

/** The neighbours: someone who is not hunted is asked to hide someone who is. */
function righteous(ctx, rng) {
  const { state } = ctx;
  const c = cc(state);
  const y = yearNow(state);
  const place = PLACES[c];
  const s = ensure(state);
  if (!place || hunted(state) || s.seen.asked || state.character.age < 18 || y < place.deport || y > place.deport + 2 || !NAZI_RULE[c] || y >= NAZI_RULE[c][1]) return false;
  if (!rng.chance(0.08)) return false;
  s.seen.asked = y;
  ctx.prompt({
    type: 'shoah.righteous', icon: '🚪', title: 'A Knock at Night',
    text: `A woman you know from ${rng.pick(['the market', 'your street', 'before the war', 'church'])} is at the door with a child. The roundups are tomorrow. ${c === 'PL' || c === 'UA' || c === 'BY' ? 'Here, the penalty for hiding a Jew is death for your whole household.' : 'If they are found, you will be arrested too.'}`,
    options: [
      { id: 'hide', label: '🏠 Hide them', hint: 'For as long as it takes', tone: 'danger' },
      { id: 'papers', label: '📇 Help with papers and a place elsewhere', hint: 'A smaller risk' },
      { id: 'no', label: '🚪 Close the door', hint: 'You have your own family' },
    ],
    data: { deadly: ['PL', 'UA', 'BY'].includes(c) },
  });
  return true;
}

function orderToReport(ctx, rng, place, who) {
  const { state } = ctx;
  const s = ensure(state);
  const c = cc(state);
  const options = [
    { id: 'hide', label: c === 'NL' ? '🏚️ Go into hiding (onderduiken)' : '🏚️ Go into hiding', hint: 'An attic, a farm, a convent; people who might betray you', tone: 'danger' },
    ...(place.uboot ? [{ id: 'papers', label: '🪪 Live "underground" on false papers', hint: 'A U-boat in Berlin', tone: 'danger' }] : []),
    ...(place.flee ? [{ id: 'flee', label: `🧭 ${place.flee[1]}`, hint: 'Smugglers, a night crossing', tone: 'danger' }] : []),
    ...(place.partisans && state.character.age >= 14 ? [{ id: 'partisans', label: '🌲 To the forests and the partisans', hint: 'Fight, or hide in a family camp', tone: 'danger' }] : []),
    ...(place.schutzpass ? [{ id: 'schutzpass', label: '📜 A protective pass from Wallenberg\'s legation', hint: 'Swedish papers, a "protected house"' }] : []),
    ...(place.evacuate ? [{ id: 'evacuate', label: '🚂 East with the Soviet evacuation', hint: 'If there is room on a train' }] : []),
    { id: 'report', label: '🧳 Report as ordered', hint: '"Resettlement in the east"', tone: 'danger' },
  ];
  const text = place.shot
    ? `The Germans arrived in the summer. Now notices on every wall: all Jews are to assemble${place.shot === 'Babi Yar' ? ' at the corner of Melnikova Street, with documents and warm clothing' : ''}. Nobody who went has come back.`
    : who === 'roma' ? 'The police have registered every "Zigeuner" family. Now the order: assemble with one suitcase.'
      : `The postcard came: report to ${place.via ?? 'the station'} for "labour service in the east" with one suitcase.`;
  s.seen.order = yearNow(state);
  ctx.prompt({ type: 'shoah.order', icon: '📮', title: who === 'roma' ? 'The Order to Assemble' : 'The Order to Report', text, options, data: { cc: c, who } });
}

export const ShoahModule = {
  id: 'shoah',
  order: 14.65,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    const s = ensure(state);
    const y = yearNow(state);
    const c = cc(state);
    if (liberated(ctx, rng)) return;
    // Hidden, or in the forest: each year someone might talk.
    for (const k of ['hidden', 'partisan']) {
      const h = s[k];
      if (!h || h.survived || h.caught) continue;
      const end = NAZI_RULE[h.cc]?.[1] ?? 1945;
      if (y >= end) {
        h.survived = y;
        ctx.log(k === 'hidden' ? 'The liberation. You came out into daylight after years, and could not walk properly for a week.' : 'The Red Army came through. The partisans came out of the forest, those who were left.', '🕊️', 'milestone');
        ctx.stat('happiness', 15);
        return;
      }
      if (!rng.chance(h.odds)) {
        h.caught = y;
        if (k === 'partisan' && rng.chance(0.5)) return void ctx.die('Killed fighting with the partisans');
        ctx.log(k === 'hidden' ? 'Someone talked. The police came at dawn and found the hiding place behind the bookcase.' : 'The forest camp was found in a sweep.', '🚨', 'bad');
        return void deported(ctx, rng, PLACES[h.cc] ?? PLACES.PL);
      }
      ctx.stat('stress', 6);
      if (rng.chance(0.4)) ctx.log(k === 'hidden' ? rng.pick(['A year in the hiding place. You learned to sneeze without a sound.', 'The family hiding you nearly lost their nerve after a search two doors down.', 'You read every book in the house twice. Nobody could know you were alive.']) : rng.pick(['A winter in a dugout in the forest. A raid on a German supply train.', 'You blew up a rail line. The reprisals fell on a village nearby.']), k === 'hidden' ? '🏚️' : '🌲', 'warn');
      return;
    }
    if (displaced(ctx)) return;
    afterwards(ctx, rng);
    const who = hunted(state);
    const place = PLACES[c];
    if (!who) { righteous(ctx, rng); return; }
    const age = state.character.age;
    // Kristallnacht, 9–10 November 1938.
    if (['DE', 'AT'].includes(c) && y === 1938 && who === 'jew' && !s.seen.kristallnacht) {
      s.seen.kristallnacht = y;
      ctx.log('9 November: the synagogues burned, shop windows smashed all along the street. The men were taken: thirty thousand, to Dachau, Buchenwald, Sachsenhausen.', '🔥', 'bad');
      if (state.character.gender === 'male' && age >= 16) ctx.log('They held you in Dachau for five weeks and let you go when you signed that you would leave Germany.', '⛓️', 'bad');
      ctx.stat('happiness', -10);
      return;
    }
    // The Kindertransport: December 1938 to the war.
    if (['DE', 'AT', 'CZ', 'PL'].includes(c) && y >= 1938 && y <= 1939 && age < 17 && who === 'jew' && !s.seen.kinder) {
      s.seen.kinder = y;
      ctx.prompt({ type: 'shoah.kinder', icon: '🚂', title: 'The Kindertransport', text: 'Your parents have a place for you on a children\'s train to Britain. Ten thousand children are going; the parents are not allowed to come. Your mother has sewn your name into your coat.', options: [{ id: 'go', label: '🇬🇧 Go', hint: 'A foster family, a hostel, a new language' }, { id: 'stay', label: '🏠 Stay with your family', tone: 'danger' }], data: {} });
      return;
    }
    if (!place) return;
    // The ghetto.
    if (place.ghetto && y >= place.ghetto[0] && !s.ghetto && who === 'jew') {
      s.ghetto = { year: y, name: place.ghetto[1] };
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Forced into the ghetto' });
      ctx.log(`Moved into ${place.ghetto[1]}: a wall, three families to a room, 180 calories a day. ${rng.pick(['You found work in a ghetto workshop sewing uniforms: a work card might save you.', 'Children smuggled food through the sewers. You were one of them.', 'Typhus went through the building. The Jewish council asked for lists.'])}`, '🧱', 'bad');
      ctx.stat('health', -10);
      ctx.stat('happiness', -15);
      return;
    }
    if (y >= place.deport && !s.seen.order && y < (NAZI_RULE[c]?.[1] ?? 1945)) return void orderToReport(ctx, rng, place, who);
  },
  resolvers: {
    order(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const place = PLACES[data.cc] ?? PLACES.PL;
      const rng = rngOf(state, 2);
      // Shot at the pits: the occupied Soviet lands.
      if (optionId === 'report') {
        if (place.shot) return ctx.die(`Murdered at ${place.shot}`);
        return deported(ctx, rng, place, { roma: data.who === 'roma' });
      }
      if (optionId === 'hide' || optionId === 'papers') {
        // Odds per year so that, over the years left, about `hide` of people survive.
        const years = Math.max(1, (NAZI_RULE[data.cc]?.[1] ?? 1945) - yearNow(state));
        s.hidden = { cc: data.cc, since: yearNow(state), odds: place.hide ** (1 / years) };
        if (state.career?.job) ctx.emit('career:resign', { reason: 'Went into hiding' });
        return ctx.log(optionId === 'papers' ? 'A forged Kennkarte, a new name, a room rented from a woman who asked no questions. You never went home again.' : rng.pick(['A Christian family took you in, in a space behind a cupboard.', 'A farmer hid you in a pit under his barn.', 'The nuns took you in as an orphan with a new name and a catechism to learn.']), '🏚️', 'warn');
      }
      if (optionId === 'flee') {
        if (!rng.chance(place.flee[2])) { ctx.log('The smuggler sold you to the border police.', '🚨', 'bad'); return deported(ctx, rng, place); }
        s.fled = { to: place.flee[0], year: yearNow(state) };
        try { arrive(ctx, place.flee[0], { visa: 'asylum', reason: 'escape from deportation' }); } catch { /* */ }
        return ctx.log(data.cc === 'DK' ? 'On a dark October night a fisherman took you across the Øresund to Sweden under a load of nets. Almost all of Denmark\'s Jews were saved that way.' : `You made it across to ${COUNTRIES[place.flee[0]]?.name ?? 'safety'}. They put you in a camp for refugees, and you were alive.`, '🧭', 'good');
      }
      if (optionId === 'partisans') {
        s.partisan = { cc: data.cc, since: yearNow(state), odds: 0.7 };
        return ctx.log(rng.pick(['You got out through the ghetto wall at night and reached the Bielski brothers\' camp in the Naliboki forest.', 'You joined a Jewish partisan unit in the forests: a rifle shared by three, and the winter.']), '🌲', 'warn');
      }
      if (optionId === 'schutzpass') {
        if (rng.chance(0.6)) { s.hidden = { cc: data.cc, since: yearNow(state), odds: 0.9 }; return ctx.log('A Swedish Schutzpass and a bed in a "protected house" on Pozsonyi út. The Arrow Cross raided the houses anyway, some nights.', '📜', 'warn'); }
        ctx.log('The Arrow Cross men ignored your pass.', '🚨', 'bad');
        if (rng.chance(0.5)) return ctx.die('Shot on the bank of the Danube by the Arrow Cross');
        return deported(ctx, rng, place);
      }
      if (optionId === 'evacuate') {
        if (rng.chance(place.evacuate)) {
          s.evacuated = yearNow(state);
          try { arrive(ctx, 'UZ', { visa: 'resident', reason: 'wartime evacuation' }); } catch { /* */ }
          return ctx.log('A goods train east, weeks of it, to Tashkent. Hunger and typhus, and you were alive.', '🚂', 'warn');
        }
        ctx.log('There was no room on the trains.', '🚉', 'bad');
        return ctx.die(`Murdered at ${place.shot ?? 'the pits outside town'}`);
      }
      return undefined;
    },
    kinder(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId !== 'go') return ctx.log('You stayed with your family.', '🏠', 'warn');
      s.kinder = yearNow(state);
      try { arrive(ctx, 'GB', { visa: 'refugee', reason: 'the Kindertransport' }); } catch { /* */ }
      ctx.log('Liverpool Street station, a label round your neck. A family in the north took you in. Your parents\' letters came through the Red Cross, twenty-five words at a time, until 1942, and then stopped.', '🚂', 'warn');
      for (const p of (state.people?.list ?? []).filter((x) => ['mother', 'father'].includes(x.relation) && x.alive !== false)) p.away = true;
      return undefined;
    },
    after(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      s.dp.left = yearNow(state);
      if (optionId === 'home') return ctx.log('You went home. A neighbour was wearing your mother\'s coat. You left again within the year.', '🏚️', 'bad');
      const rng = rngOf(state, 3);
      if (optionId === 'PS' && rng.chance(0.5)) { ctx.log('The Royal Navy stopped the ship. A detention camp on Cyprus, and in 1948, Israel all the same.', '🚢', 'warn'); }
      const to = optionId === 'PS' ? 'IL' : optionId === 'AU' ? rng.pick(['AU', 'CA']) : optionId;
      try { arrive(ctx, COUNTRIES[to] ? to : 'US', { visa: 'refugee', reason: 'resettlement of displaced persons' }); } catch { /* */ }
      return ctx.log(to === 'IL' ? 'You reached the new state. Within weeks you were handed a rifle: the war of 1948.' : 'A ship, a sponsor, a job in a garment factory. You never spoke of it at the dinner table.', '🚢', 'good');
    },
    righteous(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const rng = rngOf(state, 4);
      if (optionId === 'no') { ctx.stat('happiness', -6); return ctx.log('You closed the door. You did not sleep that night, or for a long time after.', '🚪', 'bad'); }
      s.helped = { year: yearNow(state), how: optionId };
      if (rng.chance(optionId === 'hide' ? 0.15 : 0.06)) {
        ctx.log('Someone denounced you. The Gestapo found them, and took you as well.', '🚨', 'bad');
        if (data.deadly && rng.chance(0.7)) return ctx.die('Shot for hiding Jews');
        ctx.emit('legal:offense', { offenseId: 'antiState', context: 'hiding Jews', caught: true, evidence: 0.9 });
        return undefined;
      }
      ctx.stat('stress', 15);
      return ctx.log(optionId === 'hide' ? 'They lived in your attic until the liberation. The child called you "aunt".' : 'You found them papers and a farm in the country. After the war a letter came: they had lived.', '🕯️', 'good');
    },
  },
};

/** For the epilogue: Yad Vashem, the Stolpersteine. */
export function shoahMemory(state) {
  const s = state.shoah;
  if (!s) return null;
  if (s.helped) return 'Yad Vashem named you Righteous Among the Nations. A tree was planted for you on the hill in Jerusalem.';
  if (s.number) return `Your grandchildren still have the photograph of your forearm: ${s.number}.`;
  if (s.kinder) return 'At the Kindertransport memorial at Liverpool Street, your grandchildren found the name of the train you came on.';
  if (s.hidden?.survived || s.liberated) return 'Brass Stolpersteine were set into the pavement outside your parents\' house, with their names on them.';
  return null;
}
