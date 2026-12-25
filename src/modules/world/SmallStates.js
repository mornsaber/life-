/**
 * The quirks of small states: what a life in Monaco, Iceland, Malta or Luxembourg had that a big
 * country's didn't. (Their packs are packs/sketches/Europe.js, packs/nations/Europe.js and More.js;
 * the Siege of Malta, the Cod Wars, Luxembourg's 1942 strike and Rainier's wedding are
 * RegionalEpisodes'; the Icelandic bank failures are Institutions'.)
 *
 *   Monaco      no income tax for residents since Charles III abolished it in 1869 (the casino
 *               pays), except the French who settled after 1957 (the 1963 convention, after de
 *               Gaulle's customs blockade of 1962); Monégasques barred from the gaming rooms.
 *   Iceland     no army, ever: no call-up; the US base at Keflavík (1951–2006) and the marches
 *               against it; beer banned from 1915 to Beer Day, 1 March 1989; no television on
 *               Thursdays (1966–87); the women's day off (24 October 1975); Heimaey (1973);
 *               the crash (October 2008), the pots and pans, Icesave (2010), the ash (2010).
 *   Malta       a Crown colony to 1964: the Dockyard; Sette Giugno (7 June 1919); Maltese made an
 *               official language in place of Italian (1934); assisted passage to Australia (from
 *               1948); the Republic (13 December 1974); Freedom Day (31 March 1979); the EU vote
 *               (2003); divorce at last (referendum 2011).
 *   Luxembourg  steel (ARBED, 1911) and the Italian, later Portuguese, workers who made it; the
 *               steel crisis and the anti-crisis division (1975); the first eurobond (1963) and the
 *               fund industry; the 1919 referendum; Schengen (1985); free public transport (2020).
 *
 * Its own random stream. state.smallStates = { seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 5281) ^ (state.character.age * 617 + 0x3c7 + salt)) >>> 0);
const ensure = (state) => (state.smallStates ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('smallStates.'));
const native = (state, c) => (state.migration?.birthCountry ?? cc(state)) === c;
const female = (state) => state.character.gender === 'female';

function monaco(ctx) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (a >= 18 && y >= 1869 && state.career?.job && once(state, 'noTax')) {
    const french = (state.migration?.birthCountry === 'FR') && y >= 1963;
    return ctx.log(french ? 'Your neighbours pay no income tax: Prince Charles III abolished it in 1869. You do: since the 1963 convention the French who settled here after 1957 pay France\'s.' : 'Your first payslip: no income tax. Prince Charles III abolished it in 1869, and the casino and the stamp duty keep the principality going.', '🎰', 'info');
  }
  if (a >= 21 && y >= 1866 && native(state, 'MC') && once(state, 'casino')) return ctx.log('You may vote, marry and buy a yacht, but by princely ordinance you, a Monégasque, may not gamble in the Casino de Monte-Carlo. The tourists lose their money for you.', '🃏', 'info');
  if (y === 1962 && a >= 16 && once(state, 'blockade')) { ctx.stat('stress', 4); return ctx.log('De Gaulle is furious that French companies and millionaires dodge tax here. French customs men have set up checkpoints at the border, searching every car. The Prince gives way: the French will pay French tax.', '🚧', 'warn'); }
  return undefined;
}

function iceland(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (a === 18 && !female(state) && once(state, 'noArmy')) return ctx.log('No call-up papers came: Iceland has never had an army. The Coast Guard and the police are all there is.', '🕊️', 'info');
  if (y >= 1966 && y <= 1987 && a >= 6 && once(state, 'thursday')) return ctx.log('There is no television on Thursdays: RÚV goes dark one day a week, and in July, so families will talk to each other. They visit instead.', '📺', 'info');
  if (y === 1973 && a >= 8 && once(state, 'heimaey')) return ctx.log('23 January: a fissure opened at the edge of the town on Heimaey in the night. The fishing fleet was in harbour because of a storm; it carried all five thousand people to the mainland before dawn.', '🌋', 'info');
  if (y === 1975 && female(state) && a >= 16 && once(state, 'kvennafri')) {
    return ctx.prompt({ type: 'smallStates.dayOff', icon: '👩', title: 'The Women\'s Day Off', text: '24 October: nine in ten Icelandic women are not going to work, cook or mind children today, to show what the country is worth without them. Twenty-five thousand are meeting in central Reykjavík.', options: [
      { id: 'off', label: '✊ Take the day off and go downtown' },
      { id: 'work', label: '🏠 Carry on as usual' },
    ], data: {} });
  }
  if (y === 1980 && a >= 18 && once(state, 'vigdis')) return ctx.log('Vigdís Finnbogadóttir has been elected President: the first woman in the world chosen as head of state by a national vote.', '🗳️', 'info');
  if (y === 1989 && a >= 20 && once(state, 'beer')) { ctx.stat('happiness', 3); return ctx.log('1 March 1989, Beer Day: for the first time since 1915, beer is legal. The queues outside the state liquor stores went round the block.', '🍺', 'good'); }
  if (y >= 1951 && y <= 2006 && a >= 18 && a <= 50 && rng.chance(0.15) && once(state, 'keflavik')) {
    return ctx.prompt({ type: 'smallStates.keflavik', icon: '✈️', title: 'The Base', text: 'The American base at Keflavík pays better than anything in town: the Defence Force needs mechanics, cooks and clerks. Every year some of your friends march the fifty kilometres from the base gate to Reykjavík: "Iceland out of NATO, the army out."', options: [
      { id: 'work', label: '✈️ Take a job on the base', hint: 'Dollars, and American television' },
      { id: 'march', label: '🚶 March against it' },
    ], data: {} });
  }
  if (y === 2008 && a >= 18 && once(state, 'crash')) {
    return ctx.prompt({ type: 'smallStates.crash', icon: '📉', title: '"God Bless Iceland"', text: 'In one week of October Glitnir, Landsbanki and Kaupthing have fallen. The króna has halved; loans in yen and Swiss francs have doubled. The Prime Minister ended his speech on television: "Guð blessi Ísland."', options: [
      { id: 'pots', label: '🥘 Bang pots outside the Althing', hint: 'The government falls in January' },
      { id: 'norway', label: '🇳🇴 Move to Norway for work' },
      { id: 'sit', label: '🏠 Sit tight' },
    ], data: {} });
  }
  if (y === 2010 && a >= 18 && once(state, 'icesave')) return ctx.log('You voted in the Icesave referendum, on paying back British and Dutch savers out of Icelandic taxes. 93 per cent said no.', '🗳️', 'info');
  return undefined;
}

function malta(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (y === 1919 && a >= 14 && once(state, 'setteGiugno')) { ctx.stat('stress', 6); return ctx.log('7 June: the price of bread has doubled. Crowds sacked the houses of the flour importers in Valletta; British soldiers fired, and four Maltese were killed. Sette Giugno.', '🍞', 'bad'); }
  if (y === 1934 && a >= 10 && once(state, 'language')) return ctx.log('Italian is out of the courts and the schools: Maltese is an official language now, alongside English. The Language Question has been settled from London.', '📖', 'info');
  if (!female(state) && a === 15 && y >= 1850 && y < 1959 && once(state, 'dockyard')) {
    return ctx.prompt({ type: 'smallStates.dockyard', icon: '⚓', title: 'The Dockyard', text: 'Half the island works for the Royal Navy. The Dockyard is taking apprentices: four years in the Dockyard School, then a trade, for life, as long as the fleet stays.', options: [
      { id: 'yes', label: '⚓ Sit for the apprenticeship' },
      { id: 'no', label: '🎣 Something else' },
    ], data: {} });
  }
  if (y >= 1948 && y <= 1975 && a >= 18 && a <= 35 && rng.chance(0.12) && once(state, 'australia')) {
    return ctx.prompt({ type: 'smallStates.emigrate', icon: '🚢', title: 'Assisted Passage', text: 'The Australian government will pay most of your fare under the assisted passage scheme. Thousands of Maltese are going: to Melbourne, Sydney, the cane fields of Queensland.', options: [
      { id: 'AU', label: '🇦🇺 Take the boat to Australia' },
      { id: 'stay', label: '🇲🇹 Stay on the island' },
    ], data: {} });
  }
  if (y === 1974 && a >= 16 && once(state, 'republic')) return ctx.log('13 December: Malta is a republic. The Queen is no longer head of state; the President is.', '🇲🇹', 'info');
  if (y === 1979 && a >= 10 && once(state, 'freedomDay')) return ctx.log('31 March, Freedom Day: the last British forces sailed out of the Grand Harbour, after 179 years.', '⚓', 'milestone');
  if (y === 2003 && a >= 18 && once(state, 'euVote')) return ctx.log('You voted in the referendum on joining the European Union. Yes, with 54 per cent; Labour said the vote didn\'t count, until the election confirmed it.', '🇪🇺', 'info');
  if (y === 2011 && a >= 18 && once(state, 'divorce')) return ctx.log('Malta has voted for divorce: the last country in the European Union to allow it, against the bishops\' sermons.', '⚖️', 'info');
  return undefined;
}

function luxembourg(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age; const job = state.career?.job;
  if (y === 1919 && a >= 21 && once(state, 'referendum')) return ctx.log('The referendum: keep Grand Duchess Charlotte, or a republic? Four in five voted for the Grand Duchess, and for the first time women voted too.', '🗳️', 'info');
  if (!female(state) && a >= 16 && a <= 40 && y >= 1890 && y < 1975 && state.character.regionId === 'eschsuralzette' && once(state, 'steel')) return ctx.log(`The blast furnaces of ${y >= 1911 ? 'ARBED' : 'the ironworks'} light up Esch all night. Half the men on your shift are Italians, come up for the work, and ${y >= 1960 ? 'now the Portuguese are coming too' : 'they have their own café and band'}.`, '🏭', 'info');
  if (y >= 1975 && y <= 1985 && job && /steel|metal|furnace|foundry|mill/i.test(`${job.title ?? ''} ${job.professionId ?? ''}`) && once(state, 'dac')) return ctx.log('The steel crisis: instead of laying you off, ARBED moved you to the anti-crisis division, painting schools and clearing woods on full pay, paid for by the government, the unions and the company together.', '🏭', 'info');
  if (y >= 1963 && a >= 22 && a <= 50 && job && /bank|financ|fund|account/i.test(`${job.title ?? ''} ${job.professionId ?? ''}`) && once(state, 'bank')) return ctx.log(y < 1980 ? 'Your bank is in on the new market: in 1963 the first eurobond, for the Autostrade, was listed on the Luxembourg exchange. Money is coming from everywhere.' : 'You work on the Kirchberg, among the funds and private banks: a country of 600,000 holding trillions for the rest of the world, and a hundred thousand frontaliers driving in every morning.', '🏦', 'info');
  if (y === 1985 && a >= 14 && once(state, 'schengen')) return ctx.log('On a riverboat moored at Schengen, on the Moselle, five countries agreed to take down their border posts.', '🇪🇺', 'info');
  if (y === 2020 && a >= 10 && once(state, 'transport')) return ctx.log('From 1 March every bus, tram and train in Luxembourg is free: the first country to do it.', '🚋', 'good');
  return undefined;
}

const SCENES = { MC: monaco, IS: iceland, MT: malta, LU: luxembourg };

export const SmallStatesModule = {
  id: 'smallStates',
  order: 14.98,
  onAgeUp(ctx) {
    const { state } = ctx;
    const scene = SCENES[cc(state)];
    if (!scene || !state.character.alive || !state.era || pending(state)) return;
    scene(ctx, rngOf(state));
  },
  resolvers: {
    dayOff(ctx, data, optionId) {
      if (optionId !== 'off') return ctx.log('You carried on as usual. The men who ran the factories and offices found out what the day cost them.', '🏠', 'info');
      ctx.stat('happiness', 6);
      return ctx.log('You took the day off and stood in Lækjartorg with twenty-five thousand women. Fathers took the children to work; the shops ran out of sausages.', '✊', 'milestone');
    },
    keflavik(ctx, data, optionId) {
      if (optionId === 'work') { ctx.earn(ctx.today(6000), 'Work at the Keflavík base'); return ctx.log('You took a job on the base: good money, the PX, and American television on the base channel.', '✈️', 'info'); }
      ctx.stat('stress', 3);
      return ctx.log('You marched the fifty kilometres to Reykjavík with the protesters. The base stayed until the Americans left of their own accord, in 2006.', '🚶', 'info');
    },
    crash(ctx, data, optionId) {
      const { state } = ctx;
      ctx.stat('stress', 8);
      if (optionId === 'norway') { try { return arrive(ctx, 'NO', { visa: 'resident', reason: 'You moved to Norway for work after the crash, with thousands of other Icelanders.' }); } catch { return ctx.log('You looked for work in Norway.', '🇳🇴', 'info'); } }
      if (optionId === 'pots') { ctx.stat('happiness', 3); return ctx.log('You banged a saucepan outside the Althing through the January nights. The government fell; bankers went to prison, a rare thing anywhere.', '🥘', 'milestone'); }
      if ((state.finances?.loans ?? 0) > 0) ctx.stat('stress', 6);
      return ctx.log('You sat tight. Capital controls came in and stayed until 2017; the tourists came, for the cheap króna and the volcanoes.', '🏠', 'info');
    },
    dockyard(ctx, data, optionId) {
      if (optionId !== 'yes') return ctx.log('You went your own way, not into the Dockyard.', '🎣', 'info');
      if (!rngOf(ctx.state, 1).chance(0.5)) return ctx.log('There were five boys for every place. You didn\'t get in.', '⚓', 'warn');
      ctx.stat('smarts', 3);
      return ctx.log('You passed into the Dockyard School: an apprentice fitter, in Royal Navy overalls, with the fleet in the Grand Harbour.', '⚓', 'milestone');
    },
    emigrate(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed on the island.', '🇲🇹', 'info');
      try { return arrive(ctx, 'AU', { visa: 'resident', reason: 'You sailed for Melbourne on an assisted passage, with a Maltese priest on board and a cousin waiting at the dock.' }); } catch { return ctx.log('You applied for the assisted passage.', '🚢', 'info'); }
    },
  },
};
