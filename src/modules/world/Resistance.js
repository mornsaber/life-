/**
 * The named campaigns against colonial rule and apartheid, as the people in them lived them: the
 * risk, the prison, the exile, and what the free country did for them after (or didn't).
 *
 *   India          Non-Cooperation (1920–22), the Salt March and civil disobedience (1930–31),
 *                  Quit India (August 1942); the Freedom Fighters' Pension (1972).
 *   South Africa   the Defiance Campaign (1952), Umkhonto we Sizwe (1961–90), exile with the ANC
 *                  in Lusaka and Dar es Salaam; the Special Pensions Act (1996).
 *   Kenya          the Mau Mau oath, the forest fighters and the passive wing (1952–56), the
 *                  detention camps; British compensation in 2013.
 *   Algeria        the FLN (1954–62): the maquis, the Casbah networks, the Battle of Algiers;
 *                  the moudjahid's pension.
 *   Gold Coast     Nkrumah's Positive Action (1950).   Indonesia: the Revolusi (1945–49).
 *   Vietnam        the Viet Minh (1946–54).
 *
 * Joining sets the colony's movement record (world/History.js), so the handover at independence
 * remembers it. Its own random stream. state.resistance = { joined: { [id]: year }, armed, exile, pension }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere } from './Eras.js';
import { groupHere } from '../people/Ancestry.js';
import { arrive } from './Migration.js';
import { wageScale } from '../economy/EraEconomy.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { hire } from '../career/CareerEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 5113) ^ (state.character.age * 619 + 0x7e5 + salt)) >>> 0);
const ensure = (state) => (state.resistance ??= { joined: {} });
const sum = (state, today) => Math.round(today * wageScale(state));
const LOCAL = ['native', 'mixed', 'indian'];

/**
 * id: { where, from, to, who (groups), title, text, options: [[id, label, hint, risk]], armed?,
 * free (the year it was won), pension: [from, name, amount today] }
 */
const CAMPAIGNS = {
  nonCooperation: { where: ['IN', 'PK', 'BD'], from: 1920, to: 1922, title: 'Non-Cooperation', text: 'Gandhi has called on India to withdraw: leave the government schools and courts, return your titles, burn foreign cloth, spin khadi.', options: [['join', '🧵 Join: burn your foreign cloth, leave the government\'s service', 'Jail, perhaps; the movement, certainly', 0.2], ['support', '🤝 Spin and wear khadi at home', 'Quietly', 0.02]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  saltMarch: { where: ['IN', 'PK', 'BD'], from: 1930, to: 1931, title: 'The Salt March', text: 'Gandhi walked 240 miles to Dandi and picked up a lump of salt, breaking the salt tax law. Now the whole country is making salt, and the jails are filling.', options: [['join', '🧂 Make salt; march on the Dharasana salt works', 'Lathis, and a year in jail', 0.45], ['support', '🤝 Feed the marchers', 'A quieter part', 0.05]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  quitIndia: { where: ['IN', 'PK', 'BD'], from: 1942, to: 1942, title: 'Quit India', text: '"Do or die": the Congress has told the British to quit India. Its leaders were arrested before dawn. The country is rising without them: strikes, cut telegraph wires, burned police stations.', options: [['join', '📢 Go underground with the movement', 'Detention for the rest of the war', 0.5], ['support', '🤝 Hide a wanted organiser', 'If they search the house...', 0.15]], free: 1947, pension: [1972, 'the Swatantrata Sainik Samman pension', 2500] },
  defiance: { where: ['ZA'], from: 1952, to: 1952, who: ['native', 'mixed', 'indian'], title: 'The Defiance Campaign', text: 'The ANC and the Indian Congress are asking volunteers to break the apartheid laws openly: the "Europeans only" entrance, the curfew, the pass. 8,500 have gone to jail so far.', options: [['join', '🚪 Volunteer: walk through the "Europeans only" door', 'Arrest, gladly', 0.7], ['support', '🤝 Collect money for the volunteers\' families', 'The second line', 0.05]], free: 1994, pension: [1996, 'a special pension for those who gave their lives to the struggle', 3500] },
  mk: { where: ['ZA'], from: 1961, to: 1990, who: ['native', 'mixed', 'indian', 'white'], minAge: 18, maxAge: 40, title: 'Umkhonto we Sizwe', text: 'After Sharpeville, the ANC has turned to armed struggle: Umkhonto we Sizwe, the Spear of the Nation. Sabotage first, then training camps in Angola and Tanzania. A recruiter has asked if you are ready.', armed: true, options: [['exile', '✈️ Go into exile and train', 'The camps, then maybe home with a rifle', 0.15], ['underground', '🧨 Join an underground cell at home', 'Detention without trial, or worse', 0.4], ['no', '🙅 Not with a gun', 'There are other ways', 0]], free: 1994, pension: [1996, 'a special pension for those who gave their lives to the struggle', 3500] },
  mauMau: { where: ['KE'], from: 1952, to: 1956, who: ['native'], title: 'The Oath', text: 'Men came at night to take the oath: land and freedom, the Land and Freedom Army. Those who take it go to the forests of the Aberdares or feed and hide those who do. Those who refuse are called traitors by both sides.', armed: true, options: [['forest', '🌲 Take the oath and go to the forest', 'The war, and the hanging judges', 0.35], ['passive', '🍲 Take the oath; carry food at night', 'The "passive wing": the camps if caught', 0.3], ['refuse', '🙅 Refuse the oath', 'Some loyalists were killed for it', 0]], free: 1963, pension: [2013, 'compensation from the British government for the camps (£2,600 each to 5,228 Kenyans)', 0] },
  fln: { where: ['DZ'], from: 1954, to: 1962, who: ['native'], title: 'The FLN', text: 'The Front de Libération Nationale is fighting for independence, and it wants every Algerian with it: fighters for the maquis, couriers and bomb-carriers in the Casbah, money from the shopkeepers.', armed: true, options: [['maquis', '⛰️ Go up to the maquis', 'The mountains and the paratroopers', 0.4], ['network', '📦 Carry messages in the Casbah network', 'The Battle of Algiers: the paras torture', 0.35], ['pay', '💰 Pay the FLN\'s tax and keep quiet', 'Both sides may punish you', 0.05]], free: 1962, pension: [1962, 'the moudjahid\'s pension', 2000] },
  positiveAction: { where: ['GH'], from: 1950, to: 1950, who: ['native'], title: 'Positive Action', text: 'Nkrumah has called a general strike and boycott for "self-government now". The Governor has declared a state of emergency.', options: [['join', '✊ Strike and march', 'Nkrumah went to prison; you may too', 0.3], ['support', '🤝 Boycott British goods', 'Easier', 0.02]], free: 1957, pension: null },
  revolusi: { where: ['ID'], from: 1945, to: 1949, who: ['native'], title: 'Merdeka!', text: 'Sukarno has declared independence; the Dutch are coming back with an army. The pemuda, the young, are forming militias in every town.', armed: true, options: [['join', '🔫 Join a pemuda militia', 'The police actions: real war', 0.3], ['support', '🤝 Feed and hide the fighters', 'The village pays if they\'re found', 0.1]], free: 1949, pension: [1950, 'a veteran\'s pension from the Republic', 1500] },
  // Ireland: the Rising, then the War of Independence and its flying columns; the pensions of 1924 and 1934.
  easterRising: { where: ['IE'], from: 1916, to: 1916, who: ['white'], minAge: 16, maxAge: 50, title: 'Easter 1916', text: 'Easter Monday: the Volunteers and the Citizen Army have taken the GPO and proclaimed a Republic. Most of Dublin thinks they are mad. A friend in the Volunteers says come now.', armed: true, options: [['fight', '🔫 Go to the GPO', 'A week of shelling, then the firing squads at Kilmainham', 0.45], ['carry', '📨 Carry messages for Cumann na mBan', 'Smaller risk, still a risk', 0.15], ['no', '🏠 Stay home', 'Ireland will have its day', 0]], free: 1922, pension: [1934, 'a military service pension under the 1934 Act', 1800] },
  irishWar: { where: ['IE'], from: 1919, to: 1921, who: ['white'], minAge: 16, maxAge: 45, title: 'The War of Independence', text: 'The IRA is fighting the Black and Tans from ditches and safe houses. The local company needs men for the flying column, and houses to sleep in.', armed: true, options: [['column', '🔫 Join the flying column', 'Ambushes; reprisals burn the town', 0.35], ['safeHouse', '🏚️ Keep a safe house', 'The Tans raid at night', 0.15], ['no', '🏠 Keep out of it', 'And hope they believe you', 0]], free: 1922, pension: [1924, 'a pension under the Military Service Pensions Act', 1800] },
  // Korea: the March 1st Movement (1919), the Provisional Government in Shanghai.
  march1st: { where: ['KR', 'KP'], from: 1919, to: 1919, who: ['native'], title: 'Mansei!', text: '1 March: thirty-three men read a Declaration of Independence in Seoul, and now the whole country is in the streets shouting "Mansei!" The Japanese gendarmes are shooting.', options: [['march', '🇰🇷 March with the crowd', 'Arrest, torture at Seodaemun prison', 0.3], ['print', '📜 Copy and hand out the Declaration', 'Every press is watched', 0.2], ['no', '🏠 Stay indoors', 'Your family begs you', 0]], free: 1945, pension: [1962, 'the Order of Merit for National Foundation and a patriot\'s pension', 2500], exileTo: 'CN', exileWhy: 'exile with the Provisional Government', exileText: 'You got out to Shanghai and the Provisional Government of the Republic of Korea, in rooms above a shop in the French Concession.' },
  // The Philippines: the Katipunan (1896), the Revolution, then the war against the Americans.
  katipunan: { where: ['PH'], from: 1896, to: 1902, who: ['native', 'mixed'], minAge: 16, maxAge: 45, title: 'The Katipunan', text: 'Bonifacio\'s secret society has torn up the cedulas at Pugad Lawin: revolution against Spain. Then the Americans came and stayed. The local chapter wants you to sign in blood.', armed: true, options: [['fight', '🗡️ Take up the bolo', 'The Spanish, then the Americans and their water cure', 0.35], ['supply', '🍚 Feed and hide the fighters', 'The reconcentration camps if you\'re caught', 0.2], ['no', '🏠 Keep your family out of it', 'For now', 0]], free: 1946, pension: [1946, 'a veterans\' pension of the Republic', 1200] },
  // Poland: the November (1830) and January (1863) Uprisings against Russia; Siberia after.
  november1830: { where: ['PL'], from: 1830, to: 1831, who: ['white'], minAge: 16, maxAge: 45, title: 'The November Uprising', text: 'The cadets of the officers\' school rose in Warsaw against the Grand Duke Constantine. The Polish army has joined them. War with Russia.', armed: true, options: [['fight', '⚔️ Join the army of the uprising', 'Ostrołęka, the fall of Warsaw', 0.35], ['exile', '🧳 After the defeat, the Great Emigration to Paris', 'Chopin, Mickiewicz, and never home', 0.05], ['no', '🏠 Keep your head down', 'The Tsar\'s revenge will be general', 0]], free: 1918, exileTo: 'FR', exileWhy: 'the Great Emigration', exileText: 'You went west with the defeated army: Prussia, then Paris and the Hôtel Lambert, where the Polish émigrés argued about the future for thirty years.' },
  january1863: { where: ['PL', 'LT'], from: 1863, to: 1864, who: ['white'], minAge: 16, maxAge: 45, title: 'The January Uprising', text: 'The Russian levy is taking young men for the army, so the young men have gone to the forests. A partisan war against the Tsar, with scythes and hunting guns.', armed: true, options: [['forest', '🌲 Go to the forest bands', 'The gallows, or Siberia', 0.45], ['secret', '📨 Serve the secret National Government', 'The Citadel in Warsaw', 0.2], ['no', '🏠 Stay', 'Your estate will be confiscated if you go', 0]], free: 1918 },
  // Occupied Poland: the Home Army and the Warsaw Uprising (1944).
  homeArmy: { where: ['PL'], from: 1942, to: 1944, who: ['white'], minAge: 15, maxAge: 50, title: 'The Home Army', text: 'The Armia Krajowa: an underground state with its own courts, schools and army. A cousin says you can take the oath tonight.', armed: true, options: [['oath', '⚔️ Take the oath', 'Pawiak prison, Auschwitz, or the Uprising in August 1944', 0.35], ['courier', '📨 Courier and lookout', 'Children carried the messages', 0.15], ['no', '🏠 Not now', 'Survive the war', 0]], free: 1989, pension: [1991, 'veterans\' recognition, fifty years late (the communists jailed the Home Army)', 1500] },
  // Occupied Europe, 1941–45 (France's maquis is world/WorldEpisodes.js).
  verzet: { where: ['NL'], from: 1942, to: 1944, who: ['white'], minAge: 16, maxAge: 55, title: 'Het Verzet', text: 'The underground: ration cards stolen for people in hiding, an illegal paper (Het Parool, Trouw) on a hidden press, a knock-out squad for the registry. A neighbour asks if you\'ll help.', options: [['onderduikers', '🏚️ Find addresses for people in hiding', 'The Sicherheitsdienst, the camp at Vught', 0.2], ['press', '📰 Print and carry the illegal paper', 'Arrest and Amersfoort', 0.2], ['no', '🏠 Keep your head down', 'Survive the occupation', 0]], free: 1945 },
  milorg: { where: ['NO'], from: 1941, to: 1944, who: ['white'], minAge: 16, maxAge: 50, title: 'Hjemmefronten', text: 'Milorg, the home front: weapons dropped from Britain into the mountains, the heavy-water saboteurs, the Shetland bus. They need someone they can trust in your district.', armed: true, options: [['milorg', '🎿 Join Milorg', 'The Gestapo at Victoria Terrasse; Grini camp', 0.25], ['border', '🧭 Guide people over the border to Sweden', 'A night in the snow, again and again', 0.15], ['no', '🏠 Not now', 'Wait for the end', 0]], free: 1945 },
  partisans: { where: ['RS', 'HR', 'BA', 'SI', 'ME', 'MK'], from: 1941, to: 1944, who: ['white', 'native'], minAge: 15, maxAge: 50, title: 'The Partisans', text: 'Tito\'s Partisans hold the mountains; the Germans burn a village for every soldier killed, and the Ustaše and the Četniks are killing too. A commissar has come down to the village.', armed: true, options: [['join', '⭐ Join the Partisans', 'The Sutjeska, typhus, the winter marches', 0.35], ['village', '🍞 Feed them from the village', 'Reprisals', 0.15], ['no', '🏠 Stay out of it', 'If they let you', 0]], free: 1945, pension: [1946, 'a partisan veteran\'s pension (the 1941 badge, Spomenica)', 1500] },
  elas: { where: ['GR'], from: 1942, to: 1944, who: ['white'], minAge: 15, maxAge: 50, title: 'The Resistance', text: 'In the mountains, ELAS and EDES; in the cities, the EAM\'s soup kitchens and strikes. A cousin in the andartes says they need you.', armed: true, options: [['andartes', '⛰️ Go to the andartes', 'The mountains, then the civil war after', 0.3], ['city', '📣 The EAM in the city', 'The Security Battalions, the blocks', 0.2], ['no', '🏠 Keep out of it', 'The hunger is enough', 0]], free: 1945 },
  // The Baltic Forest Brothers (1944–53), against the Soviet return. Approximation: the recognition, which each state legislated separately in the 1990s.
  forestBrothers: { where: ['EE', 'LV', 'LT'], from: 1944, to: 1953, who: ['white'], minAge: 16, maxAge: 50, title: 'The Forest Brothers', text: 'The men who would not wait for the Soviets\' lists have gone to the forests: bunkers under the pines, rifles from the war, the hope that the West will come. A cousin says they need food, and men.', armed: true, options: [['forest', '🌲 Go to the forest', 'The NKVD\'s sweeps; the bunker that is found', 0.4], ['supply', '🍞 Feed and hide them', 'Deportation to Siberia if caught', 0.2], ['no', '🏠 Stay out of it', 'The West is not coming', 0]], free: 1991, pension: [1995, 'recognition as a freedom fighter, with a state supplement', 1200] },
  vietMinh: { where: ['VN'], from: 1946, to: 1954, who: ['native'], title: 'The Viet Minh', text: 'The Viet Minh are fighting the French from the hills. A cadre has come to the village to recruit porters and soldiers.', armed: true, options: [['join', '🎒 Go with them', 'Eight years of war, to Dien Bien Phu', 0.35], ['porter', '🚲 Carry rice for the front', 'The bicycles that beat an army', 0.15]], free: 1954, pension: null },
};

function ask(ctx, id, c) {
  const { state } = ctx;
  ensure(state).asked = { ...(ensure(state).asked ?? {}), [id]: yearNow(state) };
  ctx.prompt({ type: 'resistance.campaign', icon: c.armed ? '✊' : '📣', title: c.title, text: c.text, options: c.options.map(([oid, label, hint]) => ({ id: oid, label, hint, ...(c.options.find((o) => o[0] === oid)[3] >= 0.35 ? { tone: 'danger' } : {}) })).concat(c.options.some((o) => o[0] === 'no' || o[0] === 'refuse') ? [] : [{ id: 'no', label: '🏠 Keep out of it', hint: 'Your family first' }]), data: { id } });
}

export const ResistanceModule = {
  id: 'resistance',
  order: 14.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || state.prompts.some((p) => p.type?.startsWith('resistance.'))) return;
    const r = ensure(state);
    const y = yearNow(state);
    const a = state.character.age;
    // After the victory: what the free country did for those who fought.
    for (const [id, joined] of Object.entries(r.joined)) {
      const c = CAMPAIGNS[id];
      if (!c?.pension) continue;
      const [from, name, amount] = c.pension;
      if (y >= from && !r.pension) {
        r.pension = { id, from: y };
        if (!amount) { ctx.earn(sum(state, 4000), 'Mau Mau compensation'); return void ctx.log(`Sixty years on, ${name}. And an apology of sorts in the House of Commons.`, '✉️', 'info'); }
        return void ctx.log(`Your years in ${c.title} (${joined}) are recognised: ${name}.`, '🎖️', 'milestone');
      }
      if (r.pension?.id === id && amount) ctx.earn(sum(state, amount), 'Freedom fighter\'s pension');
    }
    // Freedom won: the new state hands out its posts, and those who were in the struggle are first in line.
    const won = Object.keys(r.joined).find((id) => CAMPAIGNS[id]?.free && y >= CAMPAIGNS[id].free && y <= CAMPAIGNS[id].free + 3);
    if (won && !r.after && (!r.exile || r.exile.back) && state.character.age >= 21 && state.character.age <= 60) {
      r.after = { year: y };
      const c = CAMPAIGNS[won];
      return void ctx.prompt({
        type: 'resistance.after', icon: '🏛️', title: 'The New Government', text: `${c.title} is over and the country is free. The new government needs people it can trust, and it remembers who was there.`,
        options: [
          { id: 'ministry', label: '🏛️ A post in a ministry', hint: 'The new civil service, where the colonial officers sat' },
          { id: 'diplomacy', label: '🌐 The new foreign service', hint: 'A flag at the UN, embassies to open' },
          { id: 'no', label: '🏠 Go back to ordinary life', hint: 'You did it for the country, not a job' },
        ],
        data: { id: won },
      });
    }
    if (r.exile && y >= (CAMPAIGNS[r.exile.id]?.free ?? 9999) && !r.exile.back) {
      r.exile.back = y;
      try { arrive(ctx, r.exile.home, { visa: 'resident', reason: 'the end of exile' }); } catch { /* */ }
      return void ctx.log('You came home from exile to a free country. At the airport, people sang.', '🛬', 'milestone');
    }
    if (a < 16 || state.legal?.incarceration) return;
    const g = groupHere(state);
    const rng = rngOf(state);
    for (const [id, c] of Object.entries(CAMPAIGNS)) {
      if (!c.where.includes(cc(state)) || y < c.from || y > c.to || r.joined[id] || r.asked?.[id]) continue;
      if (!(c.who ?? LOCAL).includes(g)) continue;
      if (a < (c.minAge ?? 16) || a > (c.maxAge ?? 70)) continue;
      if (!rng.chance(c.from === c.to ? 0.7 : 0.25)) continue;
      return void ask(ctx, id, c);
    }
  },
  resolvers: {
    after(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You went back to ordinary life. On Independence Day they still ask you to march at the front.', '🏠', 'info');
      const p = PROFESSIONS[optionId === 'diplomacy' ? 'foreignService' : 'ministry'];
      if (!p) return undefined;
      // A veteran of the struggle comes in well up the ladder: there was no one else.
      const lvl = p.levels[Math.min(p.levels.length - 2, Math.floor(p.levels.length * (state.education?.degrees?.length ? 0.45 : 0.3)))];
      if (state.career.job) ctx.emit('career:resign', { reason: 'Called to the new government' });
      try { hire(ctx, { professionId: p.id, levelId: lvl.id, employer: createEmployer(rngOf(state, 7), state, p, state.character.regionId) }); } catch { /* */ }
      return ctx.log(optionId === 'diplomacy' ? `You joined the new foreign service as ${lvl.title}. You had never been abroad except in exile or in prison.` : `You took a post as ${lvl.title} in the new ministry, at a desk a colonial officer cleared out last month.`, '🏛️', 'milestone');
    },
    campaign(ctx, data, optionId) {
      const { state } = ctx;
      const c = CAMPAIGNS[data.id];
      if (!c) return undefined;
      const opt = c.options.find((o) => o[0] === optionId);
      if (!opt || ['no', 'refuse'].includes(optionId)) return ctx.log(optionId === 'refuse' ? 'You refused the oath. Nobody forgot it, on either side.' : 'You kept out of it, and kept your family safe.', '🏠', 'info');
      const r = ensure(state);
      r.joined[data.id] = yearNow(state);
      // The colony's movement record: the handover at independence remembers who was in it.
      const col = colonialHere(state);
      if (col && state.era?.colonies) {
        const rec = (state.era.colonies[cc(state)] ??= { done: [], pressure: 0 });
        rec.joined = true;
        rec.pressure = (rec.pressure ?? 0) + (opt[3] >= 0.3 ? 3 : 1);
      }
      const rng = rngOf(state, 1);
      ctx.stat('happiness', 4);
      if (optionId === 'exile') {
        r.exile = { id: data.id, home: cc(state), since: yearNow(state) };
        try { arrive(ctx, c.exileTo ?? 'ZM', { visa: 'asylum', reason: c.exileWhy ?? 'exile with the ANC' }); } catch { /* */ }
        return ctx.log(c.exileText ?? 'You crossed into Botswana at night and went north: Lusaka, then a camp in Angola. Training, politics classes, waiting.', '✈️', 'warn');
      }
      // Armed struggle: some don't come back.
      if (c.armed && opt[3] >= 0.3 && rng.chance(0.12)) return ctx.die(`Killed in ${c.title}`);
      if (rng.chance(opt[3])) {
        ctx.stat('stress', 12);
        ctx.emit('legal:offense', { offenseId: 'antiState', context: c.title, caught: true, evidence: 0.85 });
        return ctx.log(`You were arrested for your part in ${c.title}. ${c.armed ? 'The interrogations were the worst of it.' : 'You went to jail proudly, as everyone did.'}`, '⛓️', 'bad');
      }
      return ctx.log(`You were part of ${c.title}. ${c.armed ? 'You never talk about what you saw.' : 'You still have the photograph.'}`, '✊', 'good');
    },
  },
};

export { CAMPAIGNS, ask as askCampaign };
