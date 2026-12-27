/**
 * The World in 19xx: for lives started in the past — how your country is governed, who
 * rules it, the history this world has had so far (and what went differently), and what
 * hasn't been invented yet.
 */
import { esc, card, kv, button } from '../Components.js';
import { mandateKind } from '../../modules/world/Mandates.js';
import { SECESSIONS, TRANSFERS, UNIONS, REINTEGRATIONS, WAR_MAP, RECOGNITIONS } from '../../modules/world/StateChanges.js';

/** How this world's map has moved from history's (world/StateChanges.js). */
function mapChanges(state) {
  const list = (state.world?.stateChanges ?? []).map((c) => {
    const key = c.id.split(':')[1];
    const what = c.kind === 'secession' ? `🏳️ ${SECESSIONS[key].name} independent` : c.kind === 'transfer' ? `🤝 ${TRANSFERS[key].name} joined ${COUNTRIES[TRANSFERS[key].to].name}` : c.kind === 'union' ? `🗺️ ${COUNTRIES[key].baseName} merged into ${COUNTRIES[UNIONS[key].into].baseName}` : c.kind === 'recognition' ? `🏳️ ${RECOGNITIONS[key].label}` : c.kind === 'separation' ? `🏳️ ${COUNTRIES[key]?.name ?? key} leaves its union` : c.kind === 'conquest' ? `🏴 ${Object.values(WAR_MAP).flatMap((m) => Object.values(m)).find((x) => x.id === c.key)?.name ?? 'Conquest'}` : `🕊️ ${REINTEGRATIONS[key].name}`;
    return `<li>${esc(what)} <small class="fine">${c.year > yearNow(state) ? `from ${c.year}` : c.year}</small></li>`;
  });
  return list.length ? `<h4 class="sub">This world's map</h4><ul class="plain">${list.join('')}</ul>` : '';
}
import { regimeHere } from '../../modules/world/Regimes.js';
import { warHere } from '../../modules/world/War.js';
import { PRESENT, yearNow, colonyHere, rulerName, TECH, hasTech, periodCountryName } from '../../modules/world/Eras.js';
import { flagHtml } from '../Flags.js';

export const GOVERNMENT_WORD = { democracy: 'A democracy', monarchy: 'A monarchy', absoluteMonarchy: 'An absolute monarchy', oneParty: 'A one-party state', junta: 'A military junta', militarist: 'Ruled by the generals', theocracy: 'A theocracy', colony: 'A colony', authoritarian: 'An authoritarian state', totalitarian: 'A totalitarian dictatorship', dictatorship: 'A dictatorship', hybrid: 'Half free: elections, but not fair ones', fragile: 'A fragile state', transitional: 'A country in transition', apartheid: 'Apartheid: a vote for some' };
import { EVENTS, jimCrowHere } from '../../modules/world/History.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { demographyAt } from '../../modules/world/HistoricalData.js';
import { moneyOfTheDay } from '../../modules/world/Eras.js';
import { leisureNow } from '../../modules/life/LeisureOfTheDay.js';
import { causesNow } from '../../modules/civic/Activism.js';

/** America's own milestones: shown in an American life, not as world history. */
const US_HOME_EVENTS = ['brownVBoard', 'civilRights'];
export const EVENT_LABELS = {
  napoleonicWars: 'the Napoleonic Wars', napoleonFalls: 'Napoleon falls', latinIndependence: 'the Americas rise against Spain', war1812: 'the War of 1812', cholera: 'the cholera',
  abolitionUK: 'slavery abolished in the British Empire', opiumWar: 'the Opium War', irishFamine: 'the Irish Famine', mexicanAmericanWar: 'the Mexican–American War',
  revolutions1848: 'the revolutions of 1848', secondEmpire: 'the Second Empire', taiping: 'the Taiping Rebellion', crimeanWar: 'the Crimean War', indianRebellion: 'the Rebellion of 1857',
  italianUnification: 'Italy unified', serfdomEnds: 'the serfs freed', usCivilWar: 'the American Civil War', meiji: 'the Meiji Restoration', francoPrussianWar: 'the Franco-Prussian War',
  germanUnification: 'Germany unified', longDepression: 'the Long Depression', scrambleForAfrica: 'the scramble for Africa', brazilRepublic: 'Brazil a republic',
  spanishAmericanWar: 'the Spanish–American War', boerWar: 'the Boer War', russoJapaneseWar: 'the Russo-Japanese War', ottomanEnd: 'the end of the Ottoman Empire',
  xinhai: 'China\'s last emperor falls', ww1: 'the Great War', spanishFlu: 'the influenza pandemic', russianRevolution: 'the Russian Revolution',
  fascismIT: 'Mussolini takes power', depression: 'the Great Depression', fascismDE: 'the Nazis take power in Germany', militarismJP: 'Japan\'s generals take over', sinoJapaneseWar: 'the Second Sino-Japanese War',
  spanishCivilWar: 'the Spanish Civil War', ww2: 'the Second World War', prc: 'the People\'s Republic of China', coldWar: 'the Cold War begins',
  apartheid: 'apartheid in South Africa', koreanWar: 'the Korean War', vietnamWar: 'the Vietnam War', oilShock: 'the oil shock',
  carnationRevolution: 'Portugal\'s Carnation Revolution', francoDies: 'Franco dies; Spain turns democratic', reformOpening: 'China opens up',
  iranRevolution: 'the Iranian Revolution', koreaDemocracy: 'democracy in South Korea', taiwanDemocracy: 'martial law ends in Taiwan',
  sovietCollapse: 'the Soviet Union falls', apartheidEnds: 'apartheid ends', dotcom: 'the dot-com crash', afghanistan: 'the war in Afghanistan',
  gfc: 'the financial crash', covid: 'the coronavirus pandemic', aiWave: 'the AI wave', selfDriving: 'robotaxis and driverless trucks', humanoidRobots: 'humanoid robots',
  ubi: 'universal basic income', carbonTax: 'the carbon tax', longevity: 'drugs that slow ageing', agingTherapy: 'therapies that reverse ageing', climateTipping: 'a climate tipping point',
  spaceIndustry: 'the commercial space industry', marsLanding: 'humans on Mars', pandemic2: 'a second pandemic', blocTension: 'the new Cold War', greatPowerWar: 'the Pacific War',
  detente: 'the grand bargain', fusionPower: 'fusion power', brownVBoard: 'Brown v. Board: school segregation struck down', civilRights: 'the Civil Rights Act',
};
const TECH_LABELS = { railway: 'railways', photography: 'photography', telegraph: 'the telegraph', telephone: 'the telephone', electricLight: 'electric light', automobile: 'motor cars', radio: 'radio', tv: 'television', creditCards: 'credit cards', personalComputer: 'personal computers', mobilePhone: 'mobile phones', internet: 'the internet', onlineDating: 'online dating', socialMedia: 'social media', streaming: 'streaming', smartphone: 'smartphones', crypto: 'crypto', gigApps: 'gig apps' };

/** Population, wealth and life expectancy in the year (Maddison Project; OWID life expectancy). */
function demographyRows(cc, y) {
  const d = demographyAt(cc, y);
  if (!d) return [];
  const pop = d.pop == null ? null : d.pop >= 1000 ? `${(d.pop / 1000).toFixed(d.pop >= 10000 ? 0 : 1)} million` : `${Math.round(d.pop).toLocaleString('en-US')},000`;
  return [
    ...(pop ? [['Population', pop]] : []),
    ...(d.gdp ? [['Income per head', `<span data-raw>$${Math.round(d.gdp).toLocaleString('en-US')}</span> a year (in 2011 dollars; about ${Math.round((d.gdp / (demographyAt(cc, 2018)?.gdp ?? d.gdp)) * 100)}% of today's)`]] : []),
    ...(d.life ? [['Life expectancy', `${Math.round(d.life)} years at birth`]] : []),
  ];
}

export function eraCard(state) {
  const era = state.era;
  if (!era) return '';
  const future = Object.entries(era.events ?? {}).filter(([id, e]) => EVENTS[id]?.future && !e.past);
  if (yearNow(state) > PRESENT + 1 || era.start >= PRESENT) return (future.length ? futureCard(state, future) : '') + (mapChanges(state) ? card('This World\'s Map', mapChanges(state).replace(/<h4[^>]*>.*?<\/h4>/, ''), { icon: '🗺️' }) : '');
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const r = regimeHere(state);
  const col = colonyHere(state);
  const war = warHere(state);
  const rows = [
    ['Your country', `${flagHtml(state, cc)} ${esc(periodCountryName(state, cc, COUNTRIES[cc]?.name ?? cc))}`],
    ['Government', esc(r.name ?? GOVERNMENT_WORD[r.kind] ?? r.kind)],
    ...(col ? [['Ruled by', `${esc(rulerName(col.ruler))} — through ${esc(col.leader ?? 'the Governor')}${col.noMovement ? '' : '. A movement for independence is growing'}`]] : []),
    ...(war ? [['At war', esc(war.name)]] : []),
    ...demographyRows(cc, y),
    ...(jimCrowHere(state) ? [['Jim Crow', 'Segregated schools, buses and lunch counters; poll taxes and literacy tests keep Black voters off the rolls; many jobs and the state universities are closed to you']] : []),
  ];
  const seen = Object.entries(era.events ?? {}).filter(([id]) => EVENT_LABELS[id] && (cc === 'US' || !US_HOME_EVENTS.includes(id))).sort((a, b) => a[1].year - b[1].year);
  const line = ([id, e]) => `<li>${e.year}${e.ended && e.ended !== e.year ? `–${e.ended}` : e.lasts && !e.ended ? '–' : ''} · ${esc(EVENT_LABELS[id])}${e.axisWon ? ' (the Axis won)' : ''}${e.outcome === 'central' ? ' (the Central Powers won)' : ''}${e.past ? '' : ' 🕰️'}</li>`;
  const recent = seen.filter(([, e]) => !e.past).slice(-8);
  const skipped = (era.skipped ?? []).filter((id) => EVENT_LABELS[id] && EVENTS[id].window[1] < y);
  const coming = Object.entries(TECH).filter(([id]) => !hasTech(state, id)).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const mandate = mandateKind(state);
  return card(`The World in ${y}`, `${kv(rows)}
    ${mandate && state.character.age >= 16 ? `<p class="fine">${mandate === 'trust' ? '🇺🇳 A UN trust territory: answerable to the Trusteeship Council.' : mandate === 'league' ? '🕊️ A League of Nations mandate: answerable to Geneva.' : '⚖️ The UN has revoked the mandate.'}</p>${button('📜 Petition for self-government', 'mandate.petition', { hint: mandate === 'trust' ? 'The Trusteeship Council hears petitions' : 'Adds to the pressure for independence', disabled: Boolean(state.yearly?.['mandate.petition']) })}` : ''}
    ${mapChanges(state)}
    ${recent.length ? `<p class="fine">In your lifetime:</p><ul class="job-board">${recent.map(line).join('')}</ul>` : `<p class="fine">History is on its way: ${esc(Object.entries(EVENTS).filter(([id, ev]) => !era.events[id] && ev.window[0] > y - 1).slice(0, 3).map(([id]) => EVENT_LABELS[id]).join(', ') || 'the present')}.</p>`}
    ${skipped.length ? `<p class="fine">🔀 This world went differently: ${esc(skipped.map((id) => EVENT_LABELS[id]).join(', '))} never happened.</p>` : ''}
    ${coming.length ? `<p class="fine">Not invented yet: ${esc(coming.map(([id, yr]) => `${TECH_LABELS[id] ?? id.replace(/([A-Z])/g, ' $1').toLowerCase()} (about ${yr})`).join(', '))}.</p>` : ''}
    <p class="fine">${moneyOfTheDay(state) ? '💰 Money is shown as it was then: prices of the day, in the local currency.' : (state.character.countryId ?? 'US') === 'US' ? '💰 Money is in today\'s dollars.' : '💰 Money is today\'s value, in the local currency of the day.'}</p>`, { icon: '🕰️' });
}

/** After today: what this world's future has brought so far. */
function futureCard(state, happened) {
  const y = yearNow(state);
  const rows = happened.sort((a, b) => a[1].year - b[1].year).slice(-10).map(([id, e]) => `<li>${e.year}${e.ended && e.ended !== e.year ? `–${e.ended}` : ''} · ${esc(EVENT_LABELS[id] ?? id)}</li>`).join('');
  const skipped = (state.era.skipped ?? []).filter((id) => EVENTS[id]?.future && EVENTS[id].window[1] < y).map((id) => EVENT_LABELS[id] ?? id);
  return card(`The World in ${y}`, `<p class="fine">What the future has brought so far:</p><ul class="job-board">${rows}</ul>${skipped.length ? `<p class="fine">🔀 It never came to pass: ${esc(skipped.join(', '))}.</p>` : ''}`, { icon: '🔭' });
}


/**
 * Your Times: for any life, past, present or future — what people did with an evening, what
 * they were marching for, and your whole life set against the history of your world, decade
 * by decade.
 */
export function timesCard(state) {
  const y = yearNow(state);
  const born = state.character.birthYear ?? y - state.character.age;
  const cc = state.character.countryId ?? 'US';
  const decade = `the ${Math.floor(y / 10) * 10}s`;
  const fun = leisureNow(state).sort((a, b) => b.from - a.from).slice(0, 6);
  const causes = causesNow(state, y, warHere(state)).slice(0, 6);
  const world = Object.entries(state.era?.events ?? {})
    .filter(([id, e]) => EVENT_LABELS[id] && e.year >= born && e.year <= y && (cc === 'US' || !US_HOME_EVENTS.includes(id)))
    .map(([id, e]) => ({ year: e.year, icon: '🌍', text: EVENT_LABELS[id].replace(/^./, (c) => c.toUpperCase()), world: true }));
  const mine = (state.lived ?? []).filter((l) => l.year != null).map((l) => ({ year: l.year, icon: l.icon ?? '•', text: l.text }));
  const byDecade = new Map();
  for (const e of [...world, ...mine].sort((a, b) => a.year - b.year)) {
    const d = Math.floor(e.year / 10) * 10;
    if (!byDecade.has(d)) byDecade.set(d, []);
    byDecade.get(d).push(e);
  }
  const timeline = [...byDecade.entries()].map(([d, list]) => `<h4 class="sub">The ${d}s${d <= born && born < d + 10 ? ' · you were born' : ''}</h4><ul class="history">${list.map((e) => `<li>${e.icon} <b>${e.year}</b> ${e.world ? `<i>${esc(e.text)}</i>` : esc(e.text)}</li>`).join('')}</ul>`).join('');
  const rows = [
    ['Born', `${born}, ${state.character.age} years ago`],
    ...(fun.length ? [['People go to', esc(fun.map((l) => `${l.icon} ${l.label.replace(/^(An?|The) /, '').replace(/^./, (c) => c.toLowerCase())}`).join(', '))]] : []),
    ...(causes.length ? [['Causes of the day', esc(causes.map(([, c]) => `${c.icon} ${c.name}`).join(', '))]] : []),
  ];
  return card('Your Times', `${kv(rows)}${timeline || '<p class="fine">Your story is only beginning.</p>'}`, { icon: '⏳', summary: `Living in ${decade}` });
}
