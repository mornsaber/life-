/**
 * The home front, past what LivingHistory already tells (evacuation, the Blitz, the Home Guard,
 * war work, Dig for Victory, the black market, the bombing of Germany and Japan) and what
 * Standing.js tells of Japanese American and Japanese Canadian internment.
 *
 *   Objectors     what conscientious objection actually meant, by country and war, after the
 *                 draft board (world/War.js records state.world.objected): Britain 1916–19
 *                 (the tribunals, the Non-Combatant Corps, the Home Office scheme at Dartmoor,
 *                 the absolutists in Wormwood Scrubs, five years without a vote from 1918);
 *                 America 1917–18 (non-combatant service, Fort Leavenworth); Civilian Public
 *                 Service 1941–47 (unpaid, in camps run by the peace churches); Britain 1939–45
 *                 (land work, the Friends Ambulance Unit, bomb disposal); Canada's alternative
 *                 service camps; and where there was no such right, Germany's Reich Court-
 *                 Martial and the Red Army's tribunals. The white feather in Britain, 1914–15.
 *   Enemy aliens  "Collar the lot": Britain's 1940 internment of German, Austrian (mostly
 *                 refugees) and Italian men on the Isle of Man, the Arandora Star and the Dunera;
 *                 Italians interned in Canada (Petawawa) and Australia (Loveday, Tatura);
 *                 "enemy alien" Italians and Germans in America (the curfew, Crystal City).
 *   Occupation    France (the ration categories, the STO from February 1943, the maquis, the
 *                 shaven heads of the épuration); the Netherlands (the February strike of 1941,
 *                 onderduikers, the radios handed in in 1943); Denmark's October 1943 crossing
 *                 to Sweden; Norway's teachers in 1942; the Channel Islands (radios taken in
 *                 June 1942, the deportations of September 1942, the forced labourers of the
 *                 Organisation Todt, the Vega's Red Cross parcels at Christmas 1944).
 *   Leningrad     after WorldEpisodes' siege: the blockade lifted on 27 January 1944, the medal,
 *                 and the "Resident of besieged Leningrad" badge of 1989.
 *   America       the ration book (1942), Executive Order 8802 and the Double V campaign.
 *   The USSR      the factories moved east in 1941.
 *
 * Each war's events need that war to be on for the country (state.world.wars — the timeline can
 * run differently), so a world where it never came never sees them. Its own random stream.
 * state.homeFront = { seen: {}, interned, deported }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { warIn } from './War.js';
import { isCitizen } from './Countries.js';
import { birthCountry, africanDescent, jewish } from '../people/Ancestry.js';
import { changeRegion } from '../life/Regions.js';
import { wageScale } from '../economy/EraEconomy.js';
import { discharge } from '../military/MilitaryEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6043) ^ (state.character.age * 733 + 0x4f1 + salt)) >>> 0);
const ensure = (state) => (state.homeFront ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('homeFront.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const sum = (state, today) => Math.round(today * wageScale(state));
const male = (state) => state.character.gender !== 'female';
const region = (state) => String(state.character.regionId ?? '');
/** The war `id` is on, and not in a ceasefire, for country `c`. */
export const atWar = (state, c, id) => { const w = warIn(state, c); return Boolean(w && w.id === id && w.phase !== 'ceasefire'); };
const lived = (state, id) => (state.lived ?? []).some((l) => l.id === id);

/* ------------------------------------------------------------------ */
/* Conscientious objectors                                             */
/* ------------------------------------------------------------------ */

/** What a granted objection became here and then: [log, icon, extra]. */
function grantedStory(o) {
  const { cc: c, war, year: y } = o;
  if (c === 'GB' && war === 'ww1') return ['The tribunal gave you non-combatant service. The Non-Combatant Corps: army uniform, no rifle, digging latrines and unloading ships in France. The papers called it the "No-Courage Corps".', '🕊️'];
  if (c === 'US' && war === 'ww1') return ['The Selective Service Act of 1917 excused members of the peace churches from bearing arms, not from the army: you were sent to camp to serve as a non-combatant, in the Medical Corps or the Quartermaster Corps, among men who called you yellow.', '🕊️'];
  if (c === 'US' && war === 'ww2' && y >= 1941) return ['Classified IV-E: Civilian Public Service. A camp run by the Mennonites, the Brethren or the Friends: fighting forest fires, building dams, working the wards of state mental hospitals. No pay, ever; your family paid the camp $35 a month for your keep.', '🌲', 'cps'];
  if (c === 'GB' && war === 'ww2') return ['The tribunal registered you as a conscientious objector, on condition you do work of national importance.', '🕊️', 'gbChoice'];
  if (c === 'CA' && war === 'ww2') return ['Alternative service: a work camp in a national park or a logging camp in British Columbia, among Mennonites and Doukhobors, for fifty cents a day. Later, farm work, with your wages above a soldier\'s pay sent to the Red Cross.', '🌲'];
  return null;
}

function objector(ctx, rng) {
  const { state } = ctx;
  const o = state.world?.objected;
  if (!o || o.told) return false;
  o.told = true;
  if (o.outcome === 'granted') {
    const s = grantedStory(o);
    if (!s) return false;
    if (s[2] === 'gbChoice') {
      ctx.prompt({
        type: 'homeFront.objector', icon: '🕊️', title: 'Work of National Importance', text: s[0],
        options: [
          { id: 'land', label: '🌾 Land work', hint: 'A farm, a forestry gang' },
          { id: 'fau', label: '🚑 The Friends Ambulance Unit', hint: 'The Blitz, then China, Ethiopia, the Western Desert' },
          { id: 'bombs', label: '💣 Bomb disposal in the Non-Combatant Corps', hint: 'Some volunteered for it', tone: 'danger' },
        ],
        data: { mode: 'gb2' },
      });
      return true;
    }
    ctx.log(s[0], s[1], 'warn');
    if (s[2] === 'cps') {
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Civilian Public Service' });
      ctx.spend(sum(state, 9000), 'Your keep in Civilian Public Service', { allowDebt: true });
      ctx.stat('stress', 4);
    }
    if (o.cc === 'GB' && o.war === 'ww1') ensure(state).coGB = true;
    return true;
  }
  // Rejected, or no such right: inducted anyway. Now in uniform, or found unfit.
  if (!state.military?.service) return false;
  if (o.cc === 'GB' && o.war === 'ww1') ensure(state).coGB = true;
  ctx.prompt({
    type: 'homeFront.objector', icon: '⚖️', title: 'In Uniform Against Your Conscience',
    text: o.outcome === 'noRight' ? 'There is no right to refuse here. You have been put in uniform. You can serve, or you can refuse the order to take up a rifle, and take what follows.' : 'Your claim was rejected and you have been handed over to the army. You can serve, or refuse every order, and take what follows.',
    options: [
      { id: 'serve', label: '🪖 Serve', hint: 'Do as you are told' },
      { id: 'refuse', label: '✋ Refuse to put on the uniform', hint: o.outcome === 'noRight' && ['DE', 'RU', 'JP'].includes(o.cc) && ['ww2', 'ww1'].includes(o.war) ? 'It can cost you your life' : 'Court-martial and prison', tone: 'danger' },
    ],
    data: { mode: 'refuse', cc: o.cc, war: o.war, outcome: o.outcome },
  });
  return true;
}

function refuseOrders(ctx, data, rng) {
  const { state } = ctx;
  const { cc: c, war } = data;
  if (state.military?.service) discharge(ctx, 'oth', 'Court-martialled for refusing orders as a conscientious objector.');
  ctx.stat('stress', 12);
  ctx.stat('happiness', -6);
  // Approximation: the odds. Several hundred objectors were executed in Germany, most of them Jehovah's Witnesses.
  if (c === 'DE' && war === 'ww2') {
    if (rng.chance(0.5)) return ctx.die('Executed for refusing military service ("undermining the armed forces")');
    ctx.stat('health', -20);
    return ctx.log('The Reich Court-Martial tried you for "undermining the armed forces", the charge that sent Jehovah\'s Witnesses and Catholic objectors to the guillotine. Your sentence was commuted to a concentration camp, and you lived to see it liberated.', '⚖️', 'bad');
  }
  if (c === 'RU' && war === 'ww2') {
    if (rng.chance(0.3)) return ctx.die('Shot on the sentence of a military tribunal');
    ctx.stat('health', -15);
    return ctx.log('A military tribunal sentenced you to a penal company. You cleared minefields on foot ahead of the assault, and survived.', '⚖️', 'bad');
  }
  if (c === 'GB' && war === 'ww1') return ctx.log('An absolutist. Court-martial, 112 days\' hard labour in Wormwood Scrubs, released, ordered to put on the uniform again, court-martialled again: the "cat and mouse" until 1919. Seventy-odd objectors died of what prison did to them.', '⛓️', 'bad');
  if (c === 'US' && war === 'ww1') return ctx.log('Court-martial, and twenty-five years at Fort Leavenworth: solitary, chained by the wrists to the bars of the cell for nine hours a day. The sentences were cut and the last objectors released in 1920.', '⛓️', 'bad');
  if (c === 'US') return ctx.log('A federal court gave you three years for violating the Selective Service Act. Half the men in your cellblock were Jehovah\'s Witnesses.', '⛓️', 'bad');
  if (c === 'GB') return ctx.log('A court-martial, then prison: Wormwood Scrubs, sewing mailbags.', '⛓️', 'bad');
  return ctx.log('A court-martial, and a military prison until the war was over.', '⛓️', 'bad');
}

/** Britain 1914–15, before conscription: the white feather; and 1918, the vote taken away. */
function objectorAfter(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) === 'GB' && atWar(state, 'GB', 'ww1') && y >= 1914 && y <= 1915 && male(state) && a >= 18 && a <= 41 && !state.military?.service && rng.chance(0.25) && once(state, 'whiteFeather')) {
    ctx.log('On the tram a young woman pressed a white feather into your hand, the coward\'s badge of the Order of the White Feather, and walked off without a word.', '🪶', 'bad');
    ctx.stat('happiness', -5);
    return true;
  }
  if (ensure(state).coGB && y >= 1918 && y <= 1919 && once(state, 'coVote')) {
    ctx.log('The Representation of the People Act gave the vote to every man over 21 and many women over 30, and took it away from conscientious objectors for five years.', '🗳️', 'warn');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Enemy aliens                                                        */
/* ------------------------------------------------------------------ */

/** Born in a country fighting yours in the Second World War, and not a citizen here. */
function enemyBorn(state) {
  const b = birthCountry(state);
  const c = cc(state);
  if (b === c || isCitizen(state, c)) return null;
  const theirs = warIn(state, b);
  if (!theirs || theirs.id !== 'ww2' || !['DE', 'AT', 'IT', 'JP'].includes(b)) return null;
  return b;
}

function aliens(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  if (s.interned && !s.interned.released && y >= s.interned.since + 1) {
    s.interned.released = y;
    ctx.log(c === 'GB' ? 'A tribunal reviewed your case and you were released from the Isle of Man. Many released men went straight into the Pioneer Corps.' : 'You were released from the camp on parole, with a card to carry and a policeman to report to.', '🔓', 'good');
    return true;
  }
  const b = enemyBorn(state);
  if (!b || b === 'JP' || !male(state) || state.character.age < 16 || state.character.age > 70 || !atWar(state, c, 'ww2') || s.interned) return false;
  const it = b === 'IT';
  if (c === 'GB' && y === 1940 && once(state, 'collar')) {
    s.interned = { since: y, where: 'the Isle of Man' };
    if (state.career?.job) ctx.emit('career:resign', { reason: 'Interned as an enemy alien' });
    ctx.stat('stress', 10);
    const refugee = jewish(state) && !it;
    // About 800 of the 1,500 internees and guards aboard died when the Arandora Star was torpedoed, 2 July 1940.
    if (rng.chance(0.12)) {
      if (rng.chance(0.5)) { ctx.die('Drowned when the Arandora Star was torpedoed, July 1940'); return true; }
      ctx.log('"Collar the lot": you were put on the Arandora Star for Canada. A U-boat torpedoed her off Ireland on 2 July; you were pulled out of the oil and sent back to the camps.', '🚢', 'bad');
      return true;
    }
    ctx.log(it ? 'Italy declared war on 10 June. That night the police came for every Italian man in the street: the café owners, the ice-cream men, the waiters. Off to a requisitioned boarding house in Douglas, Isle of Man, behind barbed wire.' : `${refugee ? 'You had fled the Nazis. Now Britain locked you up as one: ' : ''}"Collar the lot." A racecourse, then a boarding house on the promenade at Douglas, Isle of Man, behind barbed wire, with professors, rabbis and real Nazis in the next house.`, '🏚️', 'bad');
    return true;
  }
  if (c === 'CA' && it && y === 1940 && rng.chance(0.08) && once(state, 'petawawa')) {
    s.interned = { since: y, where: 'Petawawa' };
    if (state.career?.job) ctx.emit('career:resign', { reason: 'Interned as an enemy alien' });
    ctx.log('The RCMP had a list from the Fascio. You were on it, whether you had joined or not: interned at Camp Petawawa, cutting wood in the Ontario bush.', '🏚️', 'bad');
    return true;
  }
  if (c === 'AU' && it && y >= 1940 && y <= 1942 && rng.chance(0.2) && once(state, 'loveday')) {
    s.interned = { since: y, where: 'Loveday' };
    if (state.career?.job) ctx.emit('career:resign', { reason: 'Interned as an enemy alien' });
    ctx.log('Interned as an enemy alien: the camps at Loveday on the Murray, growing vegetables for the army, with the cane cutters from Queensland.', '🏚️', 'bad');
    return true;
  }
  if (c === 'US' && y === 1942 && once(state, 'enemyAlien')) {
    if (!it && rng.chance(0.06)) {
      s.interned = { since: y, where: 'Crystal City' };
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Interned as an enemy alien' });
      ctx.log('The FBI picked you up as a "dangerous enemy alien". The family internment camp at Crystal City, Texas, among German and Japanese families, some of them shipped up from Latin America to be traded for Americans held abroad.', '🏚️', 'bad');
      return true;
    }
    ctx.log(it ? 'An "enemy alien": you registered at the post office, handed in your radio and camera, and on the West Coast kept an 8 p.m. curfew. On Columbus Day the Attorney General lifted it for Italians.' : 'An "enemy alien": registration, fingerprints, a photo identity booklet, your shortwave radio handed in to the police.', '🪪', 'warn');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Occupation                                                          */
/* ------------------------------------------------------------------ */

function occupation(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const s = ensure(state);
  // The Channel Islands: occupied 30 June 1940 to 9 May 1945, while Britain's war was on.
  if (['JE', 'GG'].includes(c) && atWar(state, 'GB', 'ww2')) {
    if (y === 1942 && a >= 16 && once(state, 'ciRadio')) {
      ctx.prompt({ type: 'homeFront.radio', icon: '📻', title: 'Hand In Your Wireless', text: 'June 1942: the Feldkommandantur orders every wireless set on the island handed in. The BBC is the only true news there is.', options: [{ id: 'hand', label: '📻 Hand it in', hint: 'Obey the order' }, { id: 'hide', label: '🔧 Hand in the set, keep a crystal set under the floorboards', hint: 'Prison, if they find it', tone: 'danger' }], data: { c } });
      return true;
    }
    if (y === 1942 && birthCountry(state) === 'GB' && a >= 16 && once(state, 'ciDeport')) {
      s.deported = { since: y, camp: rng.pick(['Biberach', 'Laufen', 'Wurzach']) };
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Deported to an internment camp in Germany' });
      ctx.log(`September 1942: everyone born in Britain rather than the islands was ordered to the harbour, a reprisal Hitler demanded for Germans interned in Iran. You were shipped to the internment camp at ${s.deported.camp} in Germany.`, '🚢', 'bad');
      ctx.stat('stress', 12);
      return true;
    }
    if (s.deported && !s.deported.back && y >= 1945) {
      s.deported.back = y;
      ctx.log(`Home from ${s.deported.camp}, liberated, thinner and older, to an island that had changed without you.`, '🏡', 'good');
      return true;
    }
    if (y >= 1942 && y <= 1944 && a >= 12 && rng.chance(0.3) && once(state, 'ciTodt')) {
      ctx.log('Columns of forced labourers of the Organisation Todt, Russians, Ukrainians, Spanish Republicans, in rags, marched past to pour the concrete of the bunkers. On Alderney there were camps; on your island, some people left bread where they would find it.', '🧱', 'bad');
      return true;
    }
    if (y === 1944 && once(state, 'ciVega')) {
      ctx.log('Cut off since D-Day, the island had run out of almost everything. At the end of December the Red Cross ship Vega came into harbour with food parcels: chocolate, tinned salmon, real tea.', '📦', 'good');
      ctx.stat('happiness', 6);
      return true;
    }
    return false;
  }
  if (c === 'FR' && atWar(state, 'FR', 'ww2') && y >= 1940 && y <= 1944) {
    if (y <= 1941 && a >= 8 && once(state, 'frCartes')) {
      ctx.log(`The carte d'alimentation: everyone sorted by category, E, J1, J2, J3, A, T, C, V. You were ${a < 13 ? 'a J2' : a < 21 ? 'a J3' : a >= 70 ? 'a V' : 'an A'}. Queues at dawn, rutabagas and Jerusalem artichokes, ersatz coffee of roasted barley, and the "système D".`, '🎫', 'warn');
      ctx.stat('health', -2);
      return true;
    }
    // The STO law of 16 February 1943 took the men born in 1920, 1921 and 1922.
    const born = y - a;
    if (y >= 1943 && male(state) && born >= 1920 && born <= 1922 && once(state, 'sto')) {
      ctx.prompt({
        type: 'homeFront.sto', icon: '🚂', title: 'The Service du Travail Obligatoire', text: 'The men of your class are ordered to Germany to work in the Reich\'s factories, under the law of February 1943. A train for the Reich, and your name on the list.',
        options: [
          { id: 'go', label: '🚂 Go to Germany', hint: 'Two years in a factory under the bombs' },
          { id: 'hide', label: '🏡 Become a réfractaire on a farm', hint: 'False papers, a farmer who asks no questions' },
          { id: 'maquis', label: '🌲 Go up to the maquis', hint: 'The Resistance in the hills', tone: 'danger' },
        ],
        data: {},
      });
      return true;
    }
    if (y === 1944 && a >= 10 && once(state, 'tondues')) {
      ctx.log(`The Liberation came${state.character.regionId === 'paris' ? ' with Leclerc\'s tanks in August' : ''}. In the square a crowd shaved the heads of women accused of sleeping with Germans, about twenty thousand of them across France, and paraded them. The men who had sold to the Germans mostly went home.`, '✂️', 'warn');
      return true;
    }
    return false;
  }
  if (c === 'NL' && atWar(state, 'NL', 'ww2') && y >= 1941 && y <= 1945) {
    if (y === 1941 && a >= 16 && ['amsterdam', 'utrecht'].includes(region(state)) && once(state, 'februaryStrike')) {
      ctx.prompt({ type: 'homeFront.strike', icon: '✊', title: 'The February Strike', text: '25 February 1941: after the first round-up of Jewish men in Amsterdam, the Communists call a strike. The trams stop; the shipyards empty.', options: [{ id: 'strike', label: '✊ Strike', hint: 'Against the deportations', tone: 'danger' }, { id: 'work', label: '🏭 Go to work', hint: 'Keep your head down' }], data: {} });
      return true;
    }
    if (y >= 1942 && y <= 1944 && a >= 21 && !jewish(state) && rng.chance(0.25) && once(state, 'onderduiker')) {
      ctx.prompt({ type: 'homeFront.hide', icon: '🚪', title: 'Onderduikers', text: 'A minister asks quietly: a Jewish family, and a young man dodging the labour round-ups, need somewhere to hide. Your attic, behind a false wall?', options: [{ id: 'hide', label: '🚪 Take them in', hint: 'Betrayal means a camp', tone: 'danger' }, { id: 'no', label: '🙅 You can\'t', hint: 'The risk to your own family' }], data: {} });
      return true;
    }
    if (y === 1943 && a >= 16 && once(state, 'nlRadio')) {
      ctx.log('May 1943: every radio in the country to be handed in. Yours went to the town hall; the neighbours kept theirs under the floor, and Radio Oranje from London came in at night.', '📻', 'warn');
      return true;
    }
    return false;
  }
  if (c === 'DK' && atWar(state, 'DK', 'ww2') && y === 1943 && a >= 16 && once(state, 'dkOctober')) {
    ctx.prompt({ type: 'homeFront.crossing', icon: '⛵', title: 'October 1943', text: 'Word has leaked from a German attaché: the round-up of Denmark\'s Jews is set for the night of 1 October. Fishermen on the Øresund coast will take them across to neutral Sweden, if someone hides them till dark.', options: [{ id: 'help', label: '⛵ Hide a family and get them to the boats', hint: 'The Gestapo is watching the coast', tone: 'danger' }, { id: 'no', label: '🙈 Stay out of it', hint: '' }], data: {} });
    return true;
  }
  if (c === 'NO' && atWar(state, 'NO', 'ww2') && y === 1942 && /teach/i.test(state.career?.job?.professionId ?? '') && once(state, 'noTeachers')) {
    ctx.prompt({ type: 'homeFront.teachers', icon: '🍎', title: 'Quisling\'s Teachers\' Union', text: 'Quisling has ordered every teacher into his new union, to raise the children in the National Socialist spirit. Thousands of teachers are writing the same letter of refusal.', options: [{ id: 'refuse', label: '✉️ Sign the letter of refusal', hint: 'Arrest, a camp, perhaps Kirkenes', tone: 'danger' }, { id: 'join', label: '📝 Join', hint: 'Keep your post' }], data: {} });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Leningrad, America, the factories going east                        */
/* ------------------------------------------------------------------ */

function elsewhere(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (c === 'RU' && region(state) === 'stpetersburg') {
    const siege = lived(state, 'leningrad');
    if (siege && y === 1944 && once(state, 'siegeLifted')) {
      ctx.log('27 January 1944: the blockade was lifted. Three hundred and twenty-four guns fired salutes over the Neva, and people who had not cried in two years cried in the street. At least six hundred and thirty thousand of the city\'s people had died, and perhaps more than a million.', '🎆', 'milestone');
      ctx.stat('happiness', 10);
      return true;
    }
    if (siege && y >= 1989 && once(state, 'blokadnik')) {
      ctx.log('The badge "Resident of besieged Leningrad": a blokadnik, with a war veteran\'s privileges, a better pension, free transport, and schoolchildren to visit you each January.', '🎖️', 'good');
      ctx.earn(sum(state, 1500), 'Blokadnik supplement');
      return true;
    }
  }
  if (c === 'US' && atWar(state, 'US', 'ww2') && y >= 1942) {
    if (a >= 8 && once(state, 'rationBook')) {
      ctx.log('War Ration Book One: sugar first, then coffee, then red points for meat and butter and blue points for cans. An "A" sticker on the windshield for a few gallons of gas a week, and a national speed limit of 35.', '🎫', 'warn');
      return true;
    }
    if (africanDescent(state) && a >= 16 && once(state, 'doubleV')) {
      ctx.log('The Double V campaign in the Pittsburgh Courier: victory over fascism abroad, and over racism at home. A. Philip Randolph\'s threatened march had won Executive Order 8802 in 1941, barring discrimination in defense plants; the yards and the aircraft plants still put Black workers on the dirtiest jobs, when they hired them.', '✌️', 'info');
      return true;
    }
  }
  if (c === 'RU' && atWar(state, 'RU', 'ww2') && y === 1941 && a >= 16 && state.career?.job && !['novosibirsk', 'yekaterinburg', 'krasnoyarsk', 'vladivostok', 'kazan', 'samara'].includes(region(state)) && once(state, 'evacuateEast')) {
    ctx.prompt({ type: 'homeFront.east', icon: '🏭', title: 'The Factory Goes East', text: 'The front is coming. Your works is being taken apart, machine by machine, and loaded onto trains for the Urals; the workers go with it. In the Urals they will start the lathes again in a field, before there are walls.', options: [{ id: 'go', label: '🚂 Go east with the factory', hint: 'Sverdlovsk, twelve-hour shifts' }, { id: 'stay', label: '🏠 Stay behind', hint: 'The front is coming' }], data: {} });
    return true;
  }
  return false;
}

export const HomeFrontModule = {
  id: 'homeFront',
  order: 14.96,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || pending(state)) return;
    const rng = rngOf(state);
    if (objector(ctx, rng) || objectorAfter(ctx, rng) || aliens(ctx, rng) || occupation(ctx, rng)) return;
    elsewhere(ctx, rng);
  },
  resolvers: {
    objector(ctx, data, optionId) {
      const rng = rngOf(ctx.state, 1);
      if (data.mode === 'gb2') {
        if (optionId === 'fau') return ctx.log('The Friends Ambulance Unit: first-aid posts in the Blitz, then the convoys on the Burma Road and the hospitals of the Western Desert.', '🚑', 'good');
        if (optionId === 'bombs') {
          if (rng.chance(0.05)) return ctx.die('Killed defusing a bomb with the Non-Combatant Corps');
          return ctx.log('You volunteered for bomb disposal: the unexploded bombs in the London clay, the fuze, the silence. No one called you a coward twice.', '💣', 'good');
        }
        ctx.stat('fitness', 3);
        return ctx.log('A farm in the fens for the duration, at a labourer\'s wage. Some of the farmers wouldn\'t have a "conchie" in the house.', '🌾', 'info');
      }
      if (optionId === 'serve') return ctx.log('You served. You never fired at anyone, if you could help it.', '🪖', 'info');
      return refuseOrders(ctx, data, rng);
    },
    radio(ctx, data, optionId) {
      if (optionId === 'hand') return ctx.log(`You handed in the set. The island ran on rumour after that${data.c === 'GG' ? ', and the GUNS news sheet when you could get it' : ''}.`, '📻', 'info');
      if (rngOf(ctx.state, 2).chance(0.15)) {
        ctx.stat('stress', 10);
        return ctx.log('A neighbour informed on you. Six months in prison, and you were lucky: others were sent to prisons in France and Germany and didn\'t come back.', '⛓️', 'bad');
      }
      ctx.stat('happiness', 3);
      return ctx.log('Every night, headphones on, the BBC under the floorboards. You knew about Alamein and Stalingrad before the Germans did.', '📻', 'good');
    },
    sto(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 3);
      if (state.career?.job && optionId !== 'hide') ctx.emit('career:resign', { reason: optionId === 'go' ? 'The STO, in Germany' : 'Gone to the maquis' });
      if (optionId === 'go') {
        if (rng.chance(0.06)) return ctx.die('Killed in an Allied air raid while on forced labour in Germany');
        ctx.stat('health', -6);
        return ctx.log('Two years at a works near Stuttgart: a barracks, the night raids, a half-ration of soup. You came home in 1945 to people who asked why you had gone.', '🏭', 'bad');
      }
      if (optionId === 'maquis') {
        if (rng.chance(0.12)) return ctx.die('Killed fighting with the maquis');
        ctx.stat('happiness', 6);
        return ctx.log('You went up to the maquis: a camp in the woods, parachute drops of Sten guns by moonlight, sabotaged railway lines, and in 1944 the fighting in the open.', '🌲', 'good');
      }
      return ctx.log('You were a réfractaire: false papers from the town hall clerk, a farm in the hills, and a cellar when the gendarmes came by.', '🏡', 'warn');
    },
    strike(ctx, data, optionId) {
      if (optionId === 'work') return ctx.log('You went to work. The strike was broken in two days.', '🏭', 'info');
      if (rngOf(ctx.state, 4).chance(0.1)) { ctx.stat('stress', 10); return ctx.log('You were picked up after the strike and held for weeks. Some of the organisers were shot.', '⛓️', 'bad'); }
      ctx.stat('happiness', 4);
      return ctx.log('You walked out with three hundred thousand others: the only mass strike in occupied Europe against the persecution of the Jews.', '✊', 'good');
    },
    hide(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You said no. You told yourself it was for the children.', '🙅', 'info');
      ensure(state).hid = yearNow(state);
      const rng = rngOf(state, 5);
      if (rng.chance(0.15)) {
        if (rng.chance(0.3)) return ctx.die('Died in a concentration camp after being arrested for hiding Jews');
        ctx.stat('health', -20);
        return ctx.log('Someone betrayed you for the bounty. The family in the attic were taken to Westerbork; you were sent to Vught, and came back.', '⛓️', 'bad');
      }
      ctx.stat('happiness', 8);
      ctx.stat('stress', 10);
      return ctx.log('They lived in your attic until the Liberation, quiet as mice when the doorbell rang.', '🚪', 'milestone');
    },
    crossing(ctx, data, optionId) {
      if (optionId === 'no') return ctx.log('You stayed out of it. Most of Denmark\'s Jews got across anyway, more than seven thousand of them.', '🙈', 'info');
      ctx.stat('happiness', 8);
      ensure(ctx.state).hid = yearNow(ctx.state);
      return ctx.log('A family slept in your summer house, and at dusk you drove them to a fishing boat at Gilleleje. Of almost eight thousand Danish Jews, more than seven thousand reached Sweden.', '⛵', 'milestone');
    },
    teachers(ctx, data, optionId) {
      if (optionId === 'join') return ctx.log('You joined. Your pupils\' parents noticed.', '📝', 'warn');
      if (ctx.state.character.gender !== 'female' && rngOf(ctx.state, 6).chance(0.1)) {
        ctx.stat('health', -10);
        return ctx.log('You were one of the eleven hundred teachers arrested, and one of the five hundred shipped in a cattle boat to Kirkenes in the Arctic. The union was never set up.', '⛓️', 'bad');
      }
      ctx.stat('happiness', 5);
      return ctx.log('You signed. The schools closed "for lack of fuel"; the union was never set up.', '✉️', 'good');
    },
    east(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed behind as the front came on.', '🏠', 'warn');
      try { changeRegion(ctx, 'yekaterinburg', 'You went east on a flatcar with the lathes.', { voluntary: true }); } catch { /* */ }
      ctx.stat('stress', 8);
      return ctx.log('Sverdlovsk: the machines restarted in a field under the snow, the walls built round them later. Twelve-hour shifts, everything for the front.', '🏭', 'warn');
    },
  },
};

