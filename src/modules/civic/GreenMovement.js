/**
 * The environmental movement as an ordinary person met it: a book that changed how you saw the
 * garden, the first Earth Day, joining a society and paying the subscription, the campaign of the
 * year, a vote for the Greens, a climate strike. Activism.js holds the causes a full-time activist
 * takes up (two are added here: the environment, and disability rights); Movements.js is founding
 * one. Careers in it are the nonprofit and environmental-agency jobs (world/NamedFirms.js has
 * Greenpeace among the employers).
 *
 *   Silent Spring  Rachel Carson's book (1962; translated 1963) in the countries that read it.
 *   Earth Day      22 April 1970 in America; worldwide from 1990.
 *   Joining        the society of the day here: the Sierra Club (1892), WWF (1961), Friends of the
 *                  Earth (1969/1971), Greenpeace (1971 in Vancouver; elsewhere later), and in
 *                  India, Kenya and Australia the movements of their own (Chipko, the Green Belt
 *                  Movement, the Wilderness Society).
 *   Campaigns      the fight of the year where you are: Save the Whales, the Franklin Dam, the
 *                  Rainbow Warrior, Wackersdorf, Narmada, Clayoquot, Brent Spar, the climate
 *                  strikes and Extinction Rebellion. Direct action can mean a night in a cell.
 *   The Greens     the first green parties: New Zealand's Values Party (1972), Britain's PEOPLE
 *                  (1973), Die Grünen (1980), and on; a vote or a membership card.
 *
 * state.green = { aware, member: { org, since }, campaigns: n, greens, seen: { id: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { CAUSES, VICTORIES } from './Activism.js';

// Two more causes for the full-time activist (Activism.js). Added here to keep the shared table's diff small.
Object.assign(CAUSES, {
  environment: { name: 'Stop the pollution', icon: '🌳', allies: ['editorial'], from: 1962 },
  // From the first disability rights groups (the late 1960s–70s); won in each country the year its discrimination law passed.
  disabilityRights: { name: 'Disability rights', icon: '♿', allies: ['editorial'], from: 1970 },
});
Object.assign(VICTORIES, {
  disabilityRights: { US: 1990, AU: 1992, NZ: 1993, GB: 1995, IN: 1995, ZA: 1998, SE: 1999, DE: 2002, FR: 2005, KR: 2007, JP: 2013, BR: 2015, IE: 1998, CA: 1985 },
});

const cc = (state) => state.character.countryId ?? 'US';
const age = (state) => state.character.age;
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 9) * 40503) ^ (state.character.age * 9277 + 0x6e3 + salt)) >>> 0);
const ensure = (state) => (state.green ??= { seen: {}, campaigns: 0 });
const once = (state, id) => { const g = ensure(state); g.seen ??= {}; if (g.seen[id] != null) return false; g.seen[id] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('greenMovement.'));
const free = (state) => regimeHere(state)?.press !== 'state';
const ENGLISH = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'ZA'];

/** Every society you could join here and now, the likeliest first ([] where none are open to you). */
export function societiesHere(state) {
  const out = [];
  const y = yearNow(state);
  const c = cc(state);
  if (!free(state)) return out;
  const gp = { CA: 1972, NZ: 1974, US: 1975, GB: 1977, FR: 1977, AU: 1977, NL: 1978, DE: 1980, SE: 1983, DK: 1984, IT: 1986, ES: 1984, IE: 1980, AT: 1983, CH: 1984, BE: 1984, JP: 1989, AR: 1987, BR: 1992, IN: 2001, MX: 1993 }[c];
  if (gp && y >= gp) out.push({ org: 'Greenpeace', dues: 60, kind: 'direct' });
  const foe = { US: 1969, GB: 1971, FR: 1971, SE: 1971, NL: 1972, AU: 1974, IE: 1974, NZ: 1975, DE: 1975 }[c];
  if (foe && y >= foe) out.push({ org: 'Friends of the Earth', dues: 45, kind: 'campaign' });
  if (c === 'IN' && y >= 1973) out.push({ org: 'the Chipko andolan, hugging the trees against the loggers', dues: 0, kind: 'direct' });
  if (c === 'KE' && y >= 1977) out.push({ org: 'the Green Belt Movement, planting trees with the women\'s groups', dues: 0, kind: 'campaign' });
  if (c === 'AU' && y >= 1976) out.push({ org: 'the Tasmanian Wilderness Society', dues: 30, kind: 'direct' });
  if (y >= 1961) out.push({ org: c === 'US' || c === 'CA' ? 'the World Wildlife Fund' : 'WWF', dues: 40, kind: 'conserve' });
  if (c === 'US' && y >= 1892) out.push({ org: 'the Sierra Club', dues: 30, kind: 'conserve' });
  if (c === 'GB' && y >= 1889) out.push({ org: y >= 1904 ? 'the Royal Society for the Protection of Birds' : 'the Society for the Protection of Birds', dues: 20, kind: 'conserve' });
  return out;
}
/** The society you could join here and now (null: none open to you). */
export const societyHere = (state) => societiesHere(state)[0] ?? null;

/** The campaign of the year where you are. arrest: the chance direct action ends in a cell. */
const CAMPAIGNS = [
  { id: 'whales', years: [1975, 1986], where: null, icon: '🐋', text: 'Save the Whales: inflatable boats between the harpoons and the whales, on the evening news. The moratorium on commercial whaling is being fought for at the IWC.', arrest: 0.05, won: 'The IWC moratorium on commercial whaling came in 1986.' },
  { id: 'franklin', years: [1982, 1983], where: ['AU'], icon: '🏞️', text: 'The blockade of the Franklin River in Tasmania: thousands camped in the rain to stop the dam, and over a thousand arrested.', arrest: 0.35, won: 'In 1983 the High Court upheld the federal law that stopped the dam.' },
  { id: 'rainbow', years: [1985, 1985], where: ['NZ', 'AU', 'GB', 'FR', 'NL'], icon: '🚢', text: 'French secret agents have sunk the Rainbow Warrior in Auckland harbour, on its way to protest the nuclear tests at Moruroa. A photographer drowned.', arrest: 0, won: 'France\'s defence minister resigned; New Zealand stayed nuclear-free.' },
  { id: 'wackersdorf', years: [1985, 1989], where: ['DE'], icon: '☢️', text: 'Wackersdorf: the reprocessing plant in the Bavarian forest. Huts in the woods, water cannon, tear gas at the fence.', arrest: 0.2, won: 'In 1989 the plant was abandoned.' },
  { id: 'narmada', years: [1985, 2000], where: ['IN'], icon: '🌊', text: 'Narmada Bachao Andolan: the villages to be drowned by the Sardar Sarovar dam, hunger strikes and the monsoon "satyagraha" standing in the rising water.', arrest: 0.2, won: 'The World Bank pulled out in 1993; the dam was built anyway.' },
  { id: 'clayoquot', years: [1993, 1993], where: ['CA'], icon: '🌲', text: 'Clayoquot Sound: the summer blockade of the logging road through the old-growth rainforest on Vancouver Island.', arrest: 0.3, won: 'Over 850 people were arrested; logging in the Sound was cut back.' },
  { id: 'brentSpar', years: [1995, 1995], where: ['DE', 'GB', 'NL', 'DK'], icon: '🛢️', text: 'Shell wants to sink the Brent Spar oil platform in the Atlantic. Greenpeace has occupied it; across Germany people are boycotting Shell stations.', arrest: 0, won: 'Shell backed down; the platform was cut up on land.' },
  { id: 'roads', years: [1993, 1997], where: ['GB'], icon: '🌳', text: 'The road protests: tree-houses and tunnels in the path of the Newbury bypass and the M11 link road.', arrest: 0.25, won: 'The government cut its road-building programme in 1996.' },
  { id: 'kyoto', years: [1997, 1997], where: null, icon: '🌍', text: 'Kyoto: the world\'s governments are meeting to cut greenhouse gases. Rallies and petitions to make your own sign up.', arrest: 0, won: 'The Kyoto Protocol was agreed in December 1997.' },
  { id: 'fff', years: [2018, 2020], where: null, icon: '🪧', text: 'The climate strikes: schoolchildren walking out on Fridays, from a Swedish girl\'s lone strike outside parliament in August 2018 to millions on the streets in September 2019.', arrest: 0, won: null },
  { id: 'xr', years: [2018, 2023], where: ['GB', 'DE', 'NL', 'AU', 'US', 'FR', 'IE', 'NZ', 'CA'], icon: '⌛', text: 'Extinction Rebellion: bridges blocked, people glued to trains, a pink boat in the middle of a London crossroads.', arrest: 0.3, won: null },
];

/** The first green parties: [founded, name]. */
const GREENS = {
  NZ: [1972, 'the Values Party'], GB: [1973, 'PEOPLE (later the Ecology Party, then the Green Party)'], DE: [1980, 'Die Grünen'], BE: [1980, 'Ecolo and Agalev'], SE: [1981, 'Miljöpartiet de Gröna'],
  IE: [1981, 'the Ecology Party of Ireland'], FR: [1984, 'Les Verts'], AT: [1986, 'Die Grüne Alternative'], CA: [1983, 'the Green Party of Canada'], FI: [1987, 'Vihreä liitto'], NL: [1989, 'GroenLinks'], AU: [1992, 'the Australian Greens'], US: [1984, 'the Greens'], IT: [1990, 'the Federazione dei Verdi'],
};

function milestones(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const g = ensure(state);
  if (y >= 1962 && y <= 1966 && (ENGLISH.includes(cc(state)) || (y >= 1963 && ['DE', 'FR', 'SE', 'NL', 'DK', 'NO', 'JP', 'IT'].includes(cc(state)))) && age(state) >= 15 && rng.chance(0.25) && once(state, 'silentSpring')) {
    g.aware = true;
    ctx.stat('smarts', 1);
    ctx.log('You read Silent Spring: DDT in the robins\' eggs, the springs without birdsong. You looked at the crop-dusters differently afterwards.', '📗', 'info');
    return true;
  }
  if (((cc(state) === 'US' && y === 1970) || (y === 1990 && free(state))) && age(state) >= 10 && once(state, 'earthDay')) {
    ctx.prompt({ type: 'greenMovement.earthDay', icon: '🌍', title: y === 1970 ? 'The First Earth Day' : 'Earth Day 1990', text: y === 1970 ? '22 April 1970: teach-ins on every campus, Fifth Avenue closed to cars, twenty million Americans out for the planet.' : '22 April 1990: Earth Day goes worldwide, two hundred million people in 141 countries.', options: [
      { id: 'go', label: age(state) < 18 ? '🧹 Pick up litter with your class' : '🪧 Go to the teach-in and the rally' },
      { id: 'skip', label: '🙂 Another day like any other' },
    ] });
    return true;
  }
  return false;
}

function joining(ctx, rng) {
  const { state } = ctx;
  const g = ensure(state);
  if (g.member || age(state) < 16 || (g.seen?.joinAsked != null && yearNow(state) - g.seen.joinAsked < 12)) return false;
  const soc = societyHere(state);
  if (!soc || !rng.chance(g.aware ? 0.25 : 0.04)) return false;
  g.seen.joinAsked = yearNow(state);
  ctx.prompt({ type: 'greenMovement.join', icon: '🌳', title: 'Join Up?', text: `A stall in the high street, a leaflet through the door: ${soc.org}${soc.dues ? ` wants members, $${ctx.today(soc.dues).toLocaleString()} a year` : ' wants hands'}.`, data: soc, options: [
    { id: 'join', label: `🌳 Join ${soc.org.replace(/,.*/, '')}` },
    { id: 'no', label: '🙂 Not for you' },
  ] });
  return true;
}

function campaign(ctx, rng) {
  const { state } = ctx;
  const g = ensure(state);
  const y = yearNow(state);
  const kidStrike = y >= 2018 && y <= 2020 && age(state) >= 12 && age(state) <= 18;
  if ((!g.member && !g.aware && !kidStrike) || age(state) < 12 || !free(state)) return false;
  const c = CAMPAIGNS.find((x) => y >= x.years[0] && y <= x.years[1] && (!x.where || x.where.includes(cc(state))) && g.seen?.[`c.${x.id}`] == null);
  if (!c || !rng.chance(kidStrike && c.id === 'fff' ? 0.7 : g.member ? 0.5 : 0.2)) return false;
  once(state, `c.${c.id}`);
  ctx.prompt({ type: 'greenMovement.campaign', icon: c.icon, title: 'The Campaign', text: c.text, data: { id: c.id }, options: [
    ...(c.arrest ? [{ id: 'direct', label: '⛓️ Go to the front line', hint: 'Attention, and maybe a night in a cell', tone: 'danger' }] : []),
    { id: 'support', label: c.id === 'fff' && age(state) <= 18 ? '🪧 Walk out of school on Friday' : '🪧 March, sign, write to your representative' },
    { id: 'skip', label: '🙂 Leave it to others' },
  ] });
  return true;
}

function greens(ctx, rng) {
  const { state } = ctx;
  const g = ensure(state);
  const p = GREENS[cc(state)];
  if (!p || g.greens || age(state) < 18 || yearNow(state) < p[0] || yearNow(state) > p[0] + 15 || !free(state) || !(g.aware || g.member) || !rng.chance(0.2) || !once(state, 'greensAsked')) return false;
  ctx.prompt({ type: 'greenMovement.greens', icon: '🌻', title: 'The Greens', text: `A new party: ${p[1]}. Ecology, peace, the grassroots; sandals in the council chamber, the old parties say.`, data: { name: p[1] }, options: [
    { id: 'join', label: '🌻 Take out a membership card', hint: 'Meetings, leaflets, the long march through the institutions' },
    { id: 'vote', label: '🗳️ Vote for them, quietly' },
    { id: 'no', label: '🙂 A wasted vote' },
  ] });
  return true;
}

export const GreenMovementModule = {
  id: 'greenMovement',
  order: 31.2,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state) || state.legal?.incarceration) return;
    const g = ensure(state);
    // The subscription.
    if (g.member?.dues) ctx.spend(ctx.today(g.member.dues), `${g.member.org} membership`, { allowDebt: false });
    const rng = rngOf(state);
    milestones(ctx, rng) || joining(ctx, rng) || campaign(ctx, rng) || greens(ctx, rng);
  },
  actions: {
    /** Join a society of the day yourself (the Community or Volunteering tab). */
    join(ctx, org) {
      const { state } = ctx;
      const g = ensure(state);
      if (age(state) < 12) return ctx.toast('Old enough to join at 12', 'warn');
      if (g.member) return ctx.toast(`Already a member of ${g.member.org}`, 'warn');
      const soc = societiesHere(state).find((x) => x.org === org) ?? societyHere(state);
      if (!soc) return ctx.toast('No society you can join here and now', 'warn');
      g.member = { org: soc.org.replace(/,.*/, ''), since: yearNow(state), dues: soc.dues, kind: soc.kind };
      g.aware = true;
      ctx.stat('happiness', 2);
      return ctx.log(`You joined ${soc.org}.${soc.dues ? ' The subscription comes out once a year.' : ''}`, '🌳', 'good');
    },
    leave(ctx) {
      const g = ensure(ctx.state);
      if (!g.member) return ctx.toast('Not a member of anything', 'warn');
      const org = g.member.org;
      g.member = null;
      return ctx.log(`You let your ${org} membership lapse.`, '🍂', 'muted');
    },
    /** Turn up for this year's campaign (once a year): the same choice the campaign prompt gives. */
    campaign(ctx) {
      const { state } = ctx;
      const g = ensure(state);
      if (!g.member) return ctx.toast('Join a society first', 'warn');
      if (g.lastCampaign === state.character.age) return ctx.toast('Once a year', 'warn');
      g.lastCampaign = state.character.age;
      const y = yearNow(state);
      const c = CAMPAIGNS.find((x) => y >= x.years[0] && y <= x.years[1] && (!x.where || x.where.includes(cc(state))));
      if (!c) {
        g.campaigns = (g.campaigns ?? 0) + 1;
        ctx.stat('happiness', 2);
        return ctx.log(`You spent your weekends with ${g.member.org}: litter picks, leaflets, a stall in the high street.`, '🌱', 'good');
      }
      ctx.prompt({ type: 'greenMovement.campaign', icon: c.icon, title: 'The Campaign', text: c.text, data: { id: c.id }, options: [
        ...(c.arrest ? [{ id: 'direct', label: '⛓️ Go to the front line', hint: 'Attention, and maybe a night in a cell', tone: 'danger' }] : []),
        { id: 'support', label: '🪧 March, sign, write to your representative' },
        { id: 'skip', label: '🙂 Leave it to others' },
      ] });
      return undefined;
    },
  },
  resolvers: {
    earthDay(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('Earth Day came and went.', '🙂', 'muted');
      ensure(ctx.state).aware = true;
      ctx.stat('happiness', 2);
      return ctx.log(ctx.state.character.age < 18 ? 'Your class filled forty bags of litter from the creek. The teacher planted a tree by the gate.' : 'Teach-ins, speeches, a sea of people. You came home thinking about the river behind the factory.', '🌍', 'good');
    },
    join(ctx, data, optionId) {
      if (optionId !== 'join') return ctx.log('You took the leaflet and recycled it.', '🙂', 'muted');
      const g = ensure(ctx.state);
      g.member = { org: data.org.replace(/,.*/, ''), since: yearNow(ctx.state), dues: data.dues, kind: data.kind };
      g.aware = true;
      ctx.stat('happiness', 2);
      return ctx.log(`You joined ${data.org}. ${data.kind === 'direct' ? 'The newsletter is full of boats and banners; they need volunteers, and they hire campaigners.' : data.kind === 'conserve' ? 'A magazine with a panda on it, reserves to visit, a bird count every winter.' : 'Local groups, letters to the council, a campaign every year.'}`, '🌳', 'good');
    },
    campaign(ctx, data, optionId) {
      const { state } = ctx;
      const g = ensure(state);
      const c = CAMPAIGNS.find((x) => x.id === data.id);
      if (!c || optionId === 'skip') return ctx.log('You left it to others.', '🙂', 'muted');
      g.campaigns = (g.campaigns ?? 0) + 1;
      const a = state.civic?.activism;
      if (a) a.influence = Math.min(100, (a.influence ?? 0) + (optionId === 'direct' ? 8 : 3));
      ctx.stat('happiness', 3);
      if (optionId === 'direct') {
        ctx.stat('stress', 5);
        if (rngOf(state, 3).chance(c.arrest)) {
          ctx.log('You were carried off by four police officers and charged with obstruction.', '⛓️', 'warn');
          commitOffense(ctx, { offenseId: 'disorderly', caught: true, evidence: 0.9, context: 'direct action with an environmental campaign' });
        } else ctx.log('Cold, wet, shouted at, on the front line with people you will know for life.', '⛓️', 'good');
      } else ctx.log(c.id === 'fff' && state.character.age <= 18 ? 'You walked out of school with a cardboard sign. The headteacher marked you absent; your parents pretended to mind.' : 'You marched, signed and wrote the letter.', '🪧', 'good');
      if (c.won) ctx.log(c.won, c.icon, 'info');
      return undefined;
    },
    greens(ctx, data, optionId) {
      const g = ensure(ctx.state);
      if (optionId === 'join') { g.greens = 'member'; ctx.stat('happiness', 2); return ctx.log(`You joined ${data.name}. Meetings ran till midnight and everyone had a say.`, '🌻', 'good'); }
      if (optionId === 'vote') { g.greens = 'voter'; return ctx.log(`You voted for ${data.name}.`, '🗳️', 'info'); }
      return ctx.log('You stuck with the parties you knew.', '🙂', 'muted');
    },
  },
};
