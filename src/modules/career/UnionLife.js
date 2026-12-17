/**
 * Union life beyond the bargaining table.
 *
 *   Names and mergers  today's unions under their old names, and the year they merged: NALGO, NUPE and
 *                      COHSE into Unison (1993); the T&G and Amicus into Unite (2007); ÖTV, DAG, HBV,
 *                      DPG and IG Medien into ver.di (2001); the NUT and ATL into the NEU (2017).
 *   Federations        the national centres whose councils a union leader can sit on: the TUC (1868),
 *                      the AFL (1886) and AFL-CIO (1955), the ADGB (1919-33) and DGB (1949), the CGT,
 *                      the ACTU, the CLC, Sōhyō and Rengō, the ICTU.
 *   Works councils     elected by everyone at the workplace, member or not: Germany's Betriebsrat
 *                      (1920-33, again from 1952; the Personalrat in public service from 1955), Austria's,
 *                      France's comité d'entreprise (1945), the Dutch ondernemingsraad (1950). A chair at
 *                      a big German firm sits on the supervisory board (codetermination, 1976).
 *   Into politics      labour parties choose union leaders as candidates: a sponsored candidate starts
 *                      the campaign with the unions' and the party's backing.
 *
 * state.unions.council = { body, chair, since, employer }; state.unions.mine.federation = { since };
 * state.politics.unionSponsored = { union, until }.
 */
import { clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { sideRng } from '../org/Organizations.js';
import { myUnion, roleTitle, UNION_ROLES } from './LaborUnions.js';

/** Today's union name → its old names: [until, name], earliest first. */
const UNION_PAST = {
  // America's federal unions: the Treasury's was the National Association of Internal Revenue Employees (1938) until 1973.
  'National Treasury Employees Union': [[1973, 'National Association of Internal Revenue Employees']],
  'Unison (ambulance)': [[1993, 'NUPE (ambulance)']],
  Unite: [[2007, 'Transport and General Workers\' Union']],
  'Unite (transport)': [[2007, 'Transport and General Workers\' Union']],
  'Unite (aviation)': [[2007, 'Transport and General Workers\' Union']],
  'Unite (construction)': [[1971, 'Amalgamated Society of Woodworkers'], [2017, 'UCATT']],
  GMB: [[1924, 'National Union of General Workers'], [1982, 'General and Municipal Workers\' Union'], [1989, 'GMBATU']],
  'GMB (hospitality)': [[1982, 'General and Municipal Workers\' Union'], [1989, 'GMBATU']],
  'National Education Union': [[2017, 'National Union of Teachers']],
  'Communication Workers Union': [[1920, 'Postmen\'s Federation'], [1980, 'Union of Post Office Workers'], [1995, 'Union of Communication Workers']],
  RMT: [[1913, 'Amalgamated Society of Railway Servants'], [1990, 'National Union of Railwaymen']],
  Prospect: [[1989, 'Institution of Professional Civil Servants'], [2001, 'IPMS']],
  Usdaw: [[1947, 'National Union of Distributive and Allied Workers']],
  'Fire Brigades Union': [[1930, 'Firemen\'s Trade Union']],
  'ver.di Verkehr': [[2001, 'ÖTV']],
  'ver.di Gesundheit': [[2001, 'ÖTV']],
  'ver.di Rettungsdienst': [[2001, 'ÖTV']],
  'ver.di Handel': [[2001, 'HBV']],
  'IG BAU': [[1996, 'IG Bau-Steine-Erden']],
  EVG: [[2000, 'Gewerkschaft der Eisenbahner Deutschlands (GdED)'], [2010, 'Transnet']],
  'IG Metall': [[1933, 'Deutscher Metallarbeiter-Verband']],
  Unifor: [[2013, 'Canadian Auto Workers']],
  'Unifor (transportation)': [[2013, 'Canadian Auto Workers']],
  'Community and Public Sector Union': [[1994, 'Public Sector Union']],
  'Australian Nursing and Midwifery Federation': [[2013, 'Australian Nursing Federation']],
  Unison: [[1905, 'a municipal officers\' guild'], [1993, 'NALGO']],
  'ver.di': [[1949, 'a public services union'], [2001, 'ÖTV']],
  // America's unions before their founding or their present names (each row: [until, name]).
  AFSCME: [[1936, 'a city employees\' association']],
  'American Federation of Government Employees': [[1932, 'a federal employees\' association']],
  'UNITE HERE': [[1891, 'a waiters\' union'], [2004, 'Hotel Employees and Restaurant Employees Union (HERE)']],
  Teamsters: [[1903, 'a team drivers\' union']],
  'Amalgamated Transit Union': [[1892, 'a street-railway men\'s union'], [1964, 'Amalgamated Association of Street, Electric Railway and Motor Coach Employees']],
  'United Auto Workers (UAW)': [[1935, 'an auto workers\' federal labor union']],
  UFCW: [[1890, 'a retail clerks\' protective association'], [1979, 'Retail Clerks International Union']],
  'Transport Workers Union': [[1934, 'a transit workers\' union']],
  SEIU: [[1921, 'a building workers\' local'], [1968, 'Building Service Employees International Union']],
  'SMART Transportation Division': [[1883, 'a railway brotherhood'], [1969, 'Brotherhood of Railroad Trainmen'], [2014, 'United Transportation Union']],
  'Seafarers International Union': [[1892, 'a sailors\' union'], [1938, 'International Seamen\'s Union']],
  'the ILWU': [[1937, 'the International Longshoremen\'s Association']],
  'Fraternal Order of Police': [[1915, 'a police benevolent association']],
  'International Association of Fire Fighters': [[1918, 'a firemen\'s benevolent association']],
  'American Federation of Teachers': [[1916, 'a teachers\' association']],
  CUPE: [[1963, 'a civic employees\' union']],
};

/** What a merger year says, for the unions whose merger made news. */
const MERGERS = {
  Unison: 'NALGO, NUPE and COHSE merged into Unison, the biggest union in Britain.',
  Unite: 'The Transport and General Workers\' Union and Amicus merged into Unite.',
  'Unite (transport)': 'The Transport and General Workers\' Union and Amicus merged into Unite.',
  'Unite (aviation)': 'The Transport and General Workers\' Union and Amicus merged into Unite.',
  'Unite (construction)': 'UCATT merged into Unite.',
  'National Education Union': 'The NUT and the ATL merged into the National Education Union.',
  'ver.di': 'ÖTV, DAG, HBV, DPG and IG Medien merged into ver.di, the United Services Union.',
  'ver.di Handel': 'HBV and four other unions merged into ver.di.',
  'ver.di Verkehr': 'ÖTV and four other unions merged into ver.di.',
  'ver.di Gesundheit': 'ÖTV and four other unions merged into ver.di.',
  Unifor: 'The Canadian Auto Workers and the Communications, Energy and Paperworkers merged into Unifor.',
};
/** A union's name in a year (null-safe: unknown names are their own). */
export function unionNameIn(modern, y) {
  if (!modern) return modern;
  // "AFSCME Local 1001", "Teamsters Local 831", "SEIU State Workers": the union's history by its stem.
  const key = UNION_PAST[modern] ? modern : PAST_KEYS.find((k) => modern.startsWith(`${k} `) || modern.startsWith(`${k},`));
  const row = (UNION_PAST[key] ?? []).find(([until]) => y < until);
  return row ? row[1] : modern;
}
const PAST_KEYS = Object.keys(UNION_PAST).sort((a, b) => b.length - a.length);

/** The national trade-union centre and what its council is called, by year (null: none free). */
export function federationOf(cc, y) {
  const T = {
    US: y >= 1955 ? 'the AFL-CIO Executive Council' : y >= 1886 ? 'the AFL Executive Council' : y >= 1869 ? 'the Knights of Labor\'s General Executive Board' : null,
    GB: y >= 1921 ? 'the TUC General Council' : y >= 1868 ? 'the TUC Parliamentary Committee' : null,
    IE: y >= 1959 ? 'the ICTU Executive Council' : y >= 1894 ? 'the Irish Trades Union Congress executive' : null,
    DE: y >= 1949 ? 'the DGB-Bundesvorstand' : y >= 1919 && y < 1933 ? 'the ADGB-Bundesvorstand' : null,
    FR: y >= 1895 && !(y >= 1940 && y < 1944) ? 'the CGT\'s bureau confédéral' : null,
    AU: y >= 1927 ? 'the ACTU Executive' : null,
    NZ: y >= 1987 ? 'the NZCTU National Affiliates Council' : y >= 1937 ? 'the Federation of Labour\'s executive' : null,
    CA: y >= 1956 ? 'the CLC Executive Council' : y >= 1883 ? 'the Trades and Labour Congress executive' : null,
    JP: y >= 1989 ? 'Rengō\'s Central Executive Committee' : y >= 1950 ? 'Sōhyō\'s executive' : null,
  };
  return T[cc] ?? null;
}

/** The elected works council at your workplace this year (null: none in law). */
export function worksCouncilOf(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const job = state.career?.job;
  if (!job) return null;
  const pub = job.sector !== 'private';
  if (cc === 'DE') return pub ? (y >= 1955 ? 'Personalrat' : null) : ((y >= 1920 && y < 1933) || y >= 1952 ? 'Betriebsrat' : null);
  if (cc === 'AT') return (y >= 1919 && y < 1934) || y >= 1947 ? (pub ? 'Personalvertretung' : 'Betriebsrat') : null;
  if (cc === 'FR' && !pub) return y >= 1945 ? (y >= 2018 ? 'comité social et économique (CSE)' : "comité d'entreprise") : null;
  if (cc === 'NL' && !pub) return y >= 1950 ? 'ondernemingsraad' : null;
  return null;
}
const sameEmployer = (state) => state.unions?.council?.employer === state.career?.job?.employer?.name;

/** Rename the unions in your world as their names change; tell you when yours merges. */
function renames(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const mine = myUnion(state);
  for (const u of Object.values(state.unions?.byId ?? {})) {
    const first = u.modern == null;
    u.modern ??= u.name;
    const now = unionNameIn(u.modern, y);
    if (now === u.name) continue;
    if (u === mine && !first) ctx.log(MERGERS[u.modern] && now === u.modern ? MERGERS[u.modern] : `Your union is now ${now}.`, '✊', 'info');
    u.name = now;
  }
  const eu = state.career?.job?.employer?.union;
  if (eu?.name) { eu.modern ??= eu.name; eu.name = unionNameIn(eu.modern, y); }
}

/** A works council seat lasts while you stay at the employer. */
function councilYear(ctx) {
  const { state } = ctx;
  const c = state.unions?.council;
  if (!c) return;
  if (!sameEmployer(state)) { delete state.unions.council; return; }
  const job = state.career.job;
  job.coworkers = Math.min(100, (job.coworkers ?? 50) + 1);
  ctx.stat('stress', c.chair ? 3 : 1);
  if (state.unions.mine) state.unions.mine.standing = Math.min(100, state.unions.mine.standing + 1);
  // Codetermination: the chair of a big firm's works council sits on the supervisory board; the fee goes mostly to the unions' foundation.
  if (c.chair && (state.character.countryId ?? 'US') === 'DE' && job.sector === 'private' && ['enterprise', 'mega'].includes(job.employer.size) && yearNow(state) >= 1976) {
    const fee = Math.round((job.salary ?? 0) * 0.04 / 100) * 100;
    if (fee > 0) ctx.earn(fee, 'Supervisory board fee (the rest to the Hans-Böckler-Stiftung)', { wage: true });
  }
}

/** Labour parties pick union leaders; a sponsored candidate gets the unions' and the party's backing. */
function politics(ctx) {
  const { state } = ctx;
  const sp = state.politics?.unionSponsored;
  const c = state.politics?.campaign;
  if (sp && state.character.age <= sp.until && c) {
    for (const id of ['labor', 'party']) if (!c.endorsements.includes(id)) c.endorsements.push(id);
  }
  const mine = state.unions?.mine;
  const cc = state.character.countryId ?? 'US';
  if (!mine || (UNION_ROLES[mine.role]?.rank ?? 0) < UNION_ROLES.president.rank || sp || state.politics?.office || state.politics?.campaign) return;
  const party = { GB: yearNow(state) >= 1900 ? 'the Labour Party' : null, AU: 'the Labor Party', NZ: yearNow(state) >= 1916 ? 'the Labour Party' : null, IE: yearNow(state) >= 1912 ? 'the Labour Party' : null, DE: yearNow(state) >= 1949 || (yearNow(state) >= 1890 && yearNow(state) < 1933) ? 'the SPD' : null, CA: yearNow(state) >= 1961 ? 'the NDP' : yearNow(state) >= 1932 ? 'the CCF' : null, US: yearNow(state) >= 1936 ? 'the Democrats' : null }[cc];
  if (!party || state.prompts.some((p) => p.type === 'unionLife.candidate') || !sideRng(state).chance(0.05 + (mine.federation ? 0.05 : 0))) return;
  ctx.prompt({ type: 'unionLife.candidate', icon: '🌹', title: 'The Party Calls', text: `${party.replace(/^./, (x) => x.toUpperCase())} wants a trade unionist as its candidate in a safe seat, and your name is at the top of the list. The union would sponsor your campaign.`, options: [
    { id: 'yes', label: '🌹 Accept the nomination', hint: 'Run from the Politics tab with the unions and the party behind you' },
    { id: 'no', label: '✊ Stay with the union' },
  ], data: { party } });
}

export const UnionLifeModule = {
  id: 'unionLife',
  // After the unions' own year.
  order: 31,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.unions) return;
    renames(ctx);
    councilYear(ctx);
    politics(ctx);
  },
  actions: {
    /** Stand for the works council at your workplace (elected every few years by all the staff). */
    standCouncil(ctx) {
      const { state } = ctx;
      const body = worksCouncilOf(state);
      if (!body || state.unions?.council) return ctx.toast('No works council election for you.', 'warn');
      if (yearlyCount(state, 'unionLife.council')) return ctx.toast('One election a year.', 'warn');
      bumpYearly(state, 'unionLife.council');
      const job = state.career.job;
      const odds = clamp(0.3 + ((job.coworkers ?? 50) - 50) / 120 + (state.unions?.mine ? 0.1 : 0), 0.08, 0.85);
      if (!ctx.rng.chance(odds)) return ctx.log(`You stood for the ${body} and came up a few votes short.`, '🗳️', 'warn');
      state.unions ??= { seed: 7, byId: {}, seeded: {}, mine: null };
      state.unions.council = { body, chair: false, since: state.character.age, employer: job.employer.name };
      return ctx.log(`Your colleagues elected you to the ${body}: consulted on hirings, dismissals, overtime and the rota, and protected from dismissal yourself.`, '🗳️', 'good');
    },
    /** Become chair of the works council (after two years on it). */
    chairCouncil(ctx) {
      const { state } = ctx;
      const c = state.unions?.council;
      if (!c || c.chair || state.character.age - c.since < 2) return ctx.toast('Two years on the council first.', 'warn');
      if (yearlyCount(state, 'unionLife.chair')) return ctx.toast('Once a year.', 'warn');
      bumpYearly(state, 'unionLife.chair');
      if (!ctx.rng.chance(0.45)) return ctx.log(`The ${c.body} chose someone else as its chair.`, '🗳️', 'warn');
      c.chair = true;
      const big = ['large', 'enterprise', 'mega'].includes(state.career.job.employer.size);
      return ctx.log(`You were elected chair of the ${c.body}${big ? ': at a firm this size the law releases you from your job to do it full time' : ''}.`, '🗳️', 'milestone');
    },
    /** Stand for the national federation's council (head of a union, or high in one). */
    federation(ctx) {
      const { state } = ctx;
      const mine = state.unions?.mine;
      const body = federationOf(state.character.countryId ?? 'US', yearNow(state));
      if (!mine || !body || mine.federation) return ctx.toast('Not open to you.', 'warn');
      if ((UNION_ROLES[mine.role]?.rank ?? 0) < UNION_ROLES.national.rank) return ctx.toast(`For a ${roleTitle(state, 'national')} or the head of a union.`, 'warn');
      if (yearlyCount(state, 'unionLife.federation')) return ctx.toast('Once a year, at the congress.', 'warn');
      bumpYearly(state, 'unionLife.federation');
      const odds = clamp(0.2 + (mine.standing - 60) / 100 + (mine.role === 'general' ? 0.25 : 0), 0.05, 0.85);
      if (!ctx.rng.chance(odds)) return ctx.log(`The congress passed you over for ${body} this year.`, '🗳️', 'warn');
      mine.federation = { since: state.character.age, body };
      mine.standing = Math.min(100, mine.standing + 5);
      return ctx.log(`The congress elected you to ${body}: you speak for the whole labour movement now.`, '✊', 'milestone');
    },
  },
  resolvers: {
    candidate(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'yes') return ctx.log('You stayed with the union.', '✊', 'info');
      state.politics.unionSponsored = { union: myUnion(state)?.name ?? 'the union', until: state.character.age + 6 };
      return ctx.log(`${data.party.replace(/^./, (x) => x.toUpperCase())} selected you as a union-sponsored candidate. Declare from the Politics tab: the unions and the party will be behind you.`, '🌹', 'milestone');
    },
  },
};
