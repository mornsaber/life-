/**
 * Land reform as farmers lived it. FarmOfTheDay.js puts the farm in its century (tenure, the
 * collective arriving, famines, the tractor); this layer follows what came after the knock at
 * the door.
 *
 *   China        the Agrarian Reform Law (June 1950): a work team, class labels (landlord, rich,
 *                middle or poor peasant), speak-bitterness meetings, the land shared out by head
 *                (1950–52). Then the mutual-aid teams and co-operatives (1953–55), the people's
 *                communes of the Great Leap Forward (1958): the free mess halls, the backyard
 *                furnaces, and the harvest reports that fed the famine (1959–61).
 *   Soviet Union on the kolkhoz: Stalin's "Dizzy with Success" (2 March 1930), when members could
 *                walk out and half of them did, for a season; the Law of Spikelets (7 August 1932);
 *                no internal passport for collective farmers (1932, issued at last from 1976); the
 *                machine-tractor stations wound up (1958); a guaranteed wage in place of
 *                labour-days (1966).
 *   Israel       the kibbutz (Degania, 1910): everything held in common, the children's houses
 *                (communal sleeping, ended by the 1990s), the 1985 debt crisis, privatisation and
 *                differential pay (from the late 1990s).
 *   Mexico       the ejido: land the village holds and the ejidatario works but may not sell, until
 *                the 1992 reform of Article 27 and PROCEDE certificates (from 1993); NAFTA's cheap
 *                corn (1994).
 *   Zimbabwe     fast-track land reform (2000–02): commercial farms occupied by "war veterans" and
 *                taken without compensation for the land; A1 plots for the landless, without title.
 *   Green Revolution  the semi-dwarf wheat of Mexico's programme (released 1962), IR8 rice (1966),
 *                India and Pakistan's new seed (1966): fertiliser, tube wells, doubled yields, and
 *                later the falling water table and the debts.
 *   (Tanzania's ujamaa villages are RegionalEpisodes' tz.ujamaa; Soviet dekulakisation and the
 *   collective's arrival are FarmOfTheDay's.)
 *
 * state.landReform = { seen: { [id]: year }, cnClass, kibbutz: { since, privatised } | null,
 *                      green, ejido, a1, inflated }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { ageOf } from '../people/People.js';
import { groupHere, jewish } from '../people/Ancestry.js';
import { ensureFarm } from './Farm.js';
import { arrive } from '../world/Migration.js';

const cc = (state) => state.character.countryId ?? 'US';
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 7) * 48271 + state.character.age * 919 + 0x1a2d + salt) >>> 0);
const ensure = (state) => (state.landReform ??= { seen: {} });
const farming = (state) => Boolean(state.farm?.acres || state.farm?.leased);
const rural = (state) => farming(state) || /rural/i.test(REGIONS[state.character.regionId]?.type ?? '');
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('landReform.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const SOVIET = ['RU', 'UA', 'BY', 'KZ'];
const onCollective = (state) => Boolean(state.farmDay?.collective);
const ask = (ctx, p) => ctx.prompt({ ...p, type: `landReform.${p.type}` });
/** Give the household land (keeping whatever it already farms). */
const grant = (state, acres, perAcre = 1000) => {
  state.farm ??= ensureFarm({ acres: 0, valuePerAcre: 0, regionId: null, mode: 'operate', insured: true, coverage: 0.7, loan: null, prices: {}, lastYear: null });
  const f = state.farm;
  f.acres = (f.acres ?? 0) + acres;
  f.valuePerAcre ||= perAcre;
  f.regionId ??= state.character.regionId;
};
const strip = (state) => { const f = state.farm; if (!f) return; f.acres = 0; f.leased = 0; f.loan = null; if (f.herd) f.herd.head = 0; };

/** China's class label for a household under the Agrarian Reform Law. */
export function chineseClass(state) {
  const f = state.farm ?? {};
  if ((f.acres ?? 0) >= 30 || (f.acres && f.mode === 'rent')) return 'landlord';
  if ((f.acres ?? 0) >= 12 || (f.herd?.head ?? 0) >= 6) return 'rich';
  if (f.acres) return 'middle';
  return 'poor';
}
const CLASS_WORD = { landlord: 'landlord', rich: 'rich peasant', middle: 'middle peasant', poor: 'poor peasant' };

/** Where the Green Revolution's seed reached farmers, and from when. */
export const GREEN_FROM = { MX: 1962, IN: 1966, PK: 1966, PH: 1966, ID: 1968, TR: 1967, BD: 1972, LK: 1970 };

export function landReformTick(ctx) {
  const { state } = ctx;
  if (pending(state) || state.legal?.incarceration) return;
  const y = yearNow(state);
  const c = cc(state);
  const lr = ensure(state);
  const rng = rngOf(state);
  const f = state.farm;
  const age = state.character.age;

  // ---------- China ----------
  if (c === 'CN' && hap(state, 'prc') && state.character.regionId !== 'lhasa') {
    if (y >= 1950 && y <= 1952 && rural(state) && once(state, 'cnReform')) {
      const cls = chineseClass(state);
      lr.cnClass = cls;
      const big = ['landlord', 'rich'].includes(cls);
      return ask(ctx, {
        type: 'cnReform', icon: '🚩', title: 'The Work Team',
        text: `A land reform work team has come to the village under the Agrarian Reform Law. Every household is given a class label; yours is "${CLASS_WORD[cls]}". Tonight there is a speak-bitterness meeting at the threshing floor.${big ? ' The landlords will stand on the platform.' : ' The land, the tools and the draught animals of the landlords are to be shared out by head.'}`,
        options: big
          ? [{ id: 'yield', label: '🙇 Hand over the land and the deeds', hint: 'Keep a share like everyone' }, { id: 'flee', label: '🌊 Get out to Hong Kong', hint: 'Leave everything' }, { id: 'hide', label: '🏺 Bury the silver and deny everything', hint: 'If they find it…' }]
          : [{ id: 'speak', label: '🗣️ Stand up and speak bitterness' }, { id: 'quiet', label: '🤐 Stay at the back' }],
        data: { cls },
      });
    }
    if (y >= 1953 && y <= 1955 && farming(state) && once(state, 'cnCoop')) {
      return ctx.log(y < 1955 ? 'The village has formed mutual-aid teams: you lend your ox at ploughing and borrow your neighbour\'s hands at harvest.' : 'The mutual-aid team has become an elementary co-operative: the land is pooled, and you are paid partly for the land you put in, partly for your work.', '🤝', 'info');
    }
    if (onCollective(state) && y === 1958 && once(state, 'cnLeap')) {
      return ask(ctx, {
        type: 'cnFurnace', icon: '🔥', title: 'The Great Leap Forward',
        text: 'The co-operatives are a people\'s commune now. The private plots are gone; the commune mess hall feeds everyone free ("eat your fill"). A backyard furnace is going day and night to overtake Britain in steel, and the cadres want every iron pot, door hinge and plough in the village.',
        options: [{ id: 'give', label: '🍳 Give the pots to the furnace' }, { id: 'hide', label: '🫙 Hide the family wok', hint: 'Criticised if found' }],
        data: {},
      });
    }
    if (onCollective(state) && y === 1959 && once(state, 'cnReport')) {
      return ask(ctx, {
        type: 'cnReport', icon: '📋', title: 'The Harvest Report',
        text: 'The brigade is drawing up its harvest report. The next brigade claimed ten thousand jin a mu and got a red banner. The state takes its procurement quota from what is reported, not from what is in the granary.',
        options: [{ id: 'inflate', label: '🎌 Sign the big number' }, { id: 'honest', label: '⚖️ Say what is really in the granary', hint: 'After Lushan, that is "right deviation"' }],
        data: {},
      });
    }
    if (lr.inflated && y >= 1960 && y <= 1961 && once(state, `cnHunger${y}`)) {
      ctx.stat('health', -6);
      return ctx.log('The procurement teams took the grain your brigade reported, which was more than it grew. The mess hall serves thin gruel, then nothing.', '🥣', 'bad');
    }
    if (onCollective(state) && y === 1961 && once(state, 'cnMessClose')) {
      return ctx.log('The commune mess halls have closed; private plots are allowed back. You cook at home again, if you have a pot.', '🍲', 'info');
    }
  }

  // ---------- The Soviet kolkhoz ----------
  if (SOVIET.includes(c) && onCollective(state)) {
    if (y === 1930 && once(state, 'dizzy')) {
      return ask(ctx, {
        type: 'dizzy', icon: '📰', title: '"Dizzy with Success"',
        text: 'Pravda has printed an article by Stalin: collectivisation was to be voluntary, and the local comrades have been "dizzy with success". The village reads it aloud. People are taking their horses back out of the kolkhoz stable.',
        options: [{ id: 'leave', label: '🐴 Take back the horse and the strip', hint: 'They will come again' }, { id: 'stay', label: '🏚️ Stay in the kolkhoz' }],
        data: {},
      });
    }
    if (y === 1932 && once(state, 'passport')) ctx.log('Internal passports are issued in the towns, but not to collective farmers: you cannot leave the kolkhoz without the chairman\'s paper.', '📕', 'warn');
    if (y >= 1932 && y <= 1933 && once(state, 'spikelets')) {
      return ask(ctx, {
        type: 'spikelets', icon: '🌾', title: 'The Law of Spikelets',
        text: 'The decree of 7 August 1932 makes kolkhoz grain "socialist property". Gleaning a few ears left in the stubble can mean ten years in a camp. There is nothing in the house.',
        options: [{ id: 'glean', label: '🌾 Go out to the stubble at night' }, { id: 'no', label: '🥀 Go hungry' }],
        data: {},
      });
    }
    if (y >= 1958 && y <= 1959 && once(state, 'mts')) return ctx.log('The machine-tractor stations are wound up: the kolkhoz must buy their tractors, on credit it doesn\'t have.', '🚜', 'info');
    if (y >= 1966 && y <= 1967 && once(state, 'kolkhozWage')) { ctx.stat('happiness', 3); return ctx.log('Labour-days are abolished: kolkhoz members are paid a guaranteed monthly wage, like workers in the towns.', '💵', 'good'); }
    if (y >= 1976 && y <= 1981 && once(state, 'passportGiven')) { ctx.stat('happiness', 3); return ctx.log('You were issued an internal passport at last. A collective farmer may move to the town like anyone else.', '📕', 'good'); }
  }

  // ---------- The kibbutz ----------
  if (lr.kibbutz) return kibbutzYear(ctx, rng);
  if (c === 'IL' && y >= 1910 && age >= 18 && age <= 35 && (y >= 1948 ? true : jewish(state)) && !lr.seen.kibbutzOffer && rng.chance(0.12)) {
    lr.seen.kibbutzOffer = y;
    return ask(ctx, {
      type: 'kibbutz', icon: '🌿', title: 'The Kibbutz',
      text: y < 1948
        ? 'Friends from the youth movement are joining a kibbutz in the valley: a tower and stockade, the swamp to drain, everything held in common.'
        : 'A kibbutz up north is taking new members: you would work its fields, orchards and factory, eat in the dining hall, and own nothing of your own.',
      options: [{ id: 'join', label: '🌿 Join', hint: 'Your savings go to the kibbutz' }, { id: 'no', label: '🏙️ Keep your own life' }],
      data: {},
    });
  }

  // ---------- Mexico: the ejido ----------
  if (c === 'MX' && farming(state)) {
    if (state.farmDay?.seen?.reform1934) lr.ejido ??= 1934;
    if (y >= 1993 && y <= 1996 && (lr.ejido || (f.acres ?? 0) <= 25) && !lr.seen.procede) {
      lr.ejido ??= y;
      lr.seen.procede = y;
      return ask(ctx, {
        type: 'procede', icon: '📜', title: 'PROCEDE',
        text: 'The 1992 reform of Article 27 has ended the land reform. Ejido land, which an ejidatario could work and pass on but never sell, rent or mortgage, can be measured and certified under PROCEDE, and then sold. A buyer from an agribusiness is asking about your parcel.',
        options: [{ id: 'sell', label: '💰 Certify it and sell' }, { id: 'certify', label: '📜 Certify it and keep farming' }, { id: 'no', label: '🤝 Keep it in the ejido' }],
        data: {},
      });
    }
    if (y >= 1994 && y <= 2003 && (f.acres ?? 0) <= 60 && f.lastYear?.revenue) {
      if (once(state, 'nafta')) ctx.log('NAFTA: subsidised American corn is coming over the border, and the price of maize has fallen by half.', '🌽', 'bad');
      ctx.spend(Math.round(f.lastYear.revenue * 0.12), 'Cheap imported corn', { allowDebt: true });
    }
  }

  // ---------- Zimbabwe: fast-track land reform ----------
  if (c === 'ZW' && y >= 2000 && y <= 2002) {
    const white = groupHere(state) === 'white';
    if (white && (f?.acres ?? 0) >= 300 && once(state, 'zwFarm')) {
      return ask(ctx, {
        type: 'zwFarm', icon: '🚧', title: 'At the Gate',
        text: 'Men calling themselves war veterans have set up camp at the farm gate, with drums, and pegged out the lands. A Section 8 order says the farm is acquired. The police say it is a political matter.',
        options: [{ id: 'court', label: '⚖️ Fight it in the courts' }, { id: 'deal', label: '🤝 Offer them part of the farm' }, { id: 'leave', label: '🚗 Pack the car and go' }],
        data: { acres: f.acres },
      });
    }
    if (!white && age >= 18 && (f?.acres ?? 0) < 20 && once(state, 'zwA1')) {
      return ask(ctx, {
        type: 'zwA1', icon: '🪧', title: 'A Plot of Land',
        text: 'The district land committee is allocating A1 plots on a commercial farm that was occupied: about six hectares to plough and grazing in common. There is no title deed; the land belongs to the state.',
        options: [{ id: 'take', label: '🪧 Take a plot' }, { id: 'no', label: '🏠 Stay where you are' }],
        data: {},
      });
    }
  }
  if (lr.a1 && c === 'ZW' && y >= 2001 && y <= 2008 && f?.lastYear?.revenue) {
    if (once(state, 'zwInputs')) ctx.log('No seed, no fertiliser, no diesel for a hired tractor: the plot is there, but the inputs aren\'t.', '🌱', 'bad');
    ctx.spend(Math.round(f.lastYear.revenue * 0.25), 'Seed and fertiliser shortages', { allowDebt: true });
  }

  // ---------- The Green Revolution ----------
  const gf = GREEN_FROM[c];
  if (gf && farming(state) && !onCollective(state)) {
    if (lr.green && f.lastYear?.revenue) {
      ctx.earn(Math.round(f.lastYear.revenue * 0.2), 'High-yielding varieties');
      if (['IN', 'PK'].includes(c) && y >= 1990 && once(state, 'waterTable')) ctx.log('The water table has fallen so far the tube well needs a deeper bore and a bigger pump. The fields want more fertiliser every year for the same yield.', '💧', 'warn');
      if (['IN', 'PK'].includes(c) && y >= 1990) ctx.spend(Math.round(f.lastYear.revenue * 0.06), 'Deeper bores and more fertiliser', { allowDebt: true });
    } else if (!lr.seen.green && y >= gf && y < gf + 15 && rng.chance(0.35)) {
      lr.seen.green = y;
      const seed = c === 'PH' || c === 'ID' || c === 'BD' || c === 'LK' ? 'IR8 rice from the institute at Los Baños' : 'the new dwarf wheat bred in Mexico';
      return ask(ctx, {
        type: 'green', icon: '🌾', title: 'The New Seed',
        text: `The extension officer is showing ${seed}: short, stiff stalks that don't fall over under a heavy head. It needs chemical fertiliser, and water when the rain doesn't come.`,
        options: [{ id: 'adopt', label: '🌾 Buy the seed, the fertiliser and a pump', hint: 'An outlay now' }, { id: 'wait', label: '🐂 Wait and see' }],
        data: {},
      });
    }
  }
}

function kibbutzYear(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const k = state.landReform.kibbutz;
  if (cc(state) !== 'IL') { state.landReform.kibbutz = null; return; }
  // The common purse: before privatisation, what you earn goes to the kibbutz, and it keeps you.
  if (!k.privatised) {
    const keep = ctx.today(4000);
    const over = Math.round((state.finances.cash ?? 0) - keep);
    if (over > 0) ctx.spend(over, 'Into the kibbutz\'s common purse');
    ctx.earn(ctx.today(1500), 'The kibbutz personal budget');
    ctx.stat('stress', -2);
  }
  const kids = (state.people?.list ?? []).filter((p) => p.alive && p.relation === 'child' && ageOf(state, p) < 12);
  if (kids.length && y < 1990 && once(state, 'childrensHouse')) return ctx.log(`${kids[0].firstName} sleeps in the children's house with the others of that age, and comes to your room for the afternoon hours. You tuck them in at the children's house each night.`, '🛏️', 'info');
  if (y >= 1967 && y < 1990 && once(state, 'volunteers')) return ctx.log('The volunteers have come for the season: Swedes, Britons, Americans in the banana plantation and the dining hall.', '🌍', 'info');
  if (y >= 1985 && y <= 1988 && once(state, 'kibbutzDebt')) {
    ctx.stat('stress', 6);
    return ctx.log('The kibbutz debts: inflation, bad investments and interest have bankrupted the movement. The banks and the government are negotiating a rescue; the young people are leaving for the city.', '📉', 'bad');
  }
  if (!k.privatised && y >= 1998 && once(state, 'privatise')) {
    return ask(ctx, {
      type: 'privatise', icon: '🗳️', title: 'Privatisation',
      text: 'The general meeting is voting on "renewal": differential salaries paid to members, the dining hall charging for meals, the houses to be registered to their families.',
      options: [{ id: 'yes', label: '✋ Vote for renewal' }, { id: 'no', label: '✊ Vote for the commune' }],
      data: {},
    });
  }
  if (rng.chance(0.06)) {
    return ask(ctx, {
      type: 'leaveKibbutz', icon: '🏙️', title: 'The City',
      text: 'A friend who left for Tel Aviv says there is a job and a flat. Leaving the kibbutz means leaving with little more than a small leaving grant.',
      options: [{ id: 'leave', label: '🏙️ Leave' }, { id: 'stay', label: '🌿 Stay' }],
      data: {},
    });
  }
}

export const LandReformModule = {
  id: 'landReform',
  order: 47.6,
  onAgeUp(ctx) {
    if (ctx.state.character.age >= 16) landReformTick(ctx);
  },
  resolvers: {
    cnReform(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 1);
      if (optionId === 'flee') {
        strip(state);
        ctx.stat('happiness', -10);
        ctx.log('You left at night with what could be sewn into a jacket. The land, the house and the graves of your ancestors stayed behind.', '🌊', 'bad');
        // Approximation: the Hong Kong border was open in practice until controls began in 1950-51; refugees then settled with no papers asked.
        return arrive(ctx, 'HK', { visa: 'resident', reason: 'You crossed the border at Lo Wu into Hong Kong, a refugee among hundreds of thousands.' });
      }
      if (optionId === 'yield' || optionId === 'hide') {
        const share = Math.min(state.farm?.acres ?? 0, 2);
        strip(state);
        if (share) grant(state, share);
        ctx.stat('happiness', -12);
        ctx.stat('stress', 18);
        if (optionId === 'hide' && rng.chance(0.5)) {
          ctx.stat('health', -20);
          return ctx.log('They found the silver under the kitchen floor. You were struggled against on the platform for three nights, and beaten. You survived; not every landlord in the county did.', '🔥', 'bad');
        }
        ctx.stat('health', -8);
        return ctx.log(`You stood on the platform with a placard round your neck while your tenants spoke against you. The deeds were burnt; you were left ${share ? 'a share of land like everyone else' : 'nothing'}, and the label "${CLASS_WORD[data.cls]}" for life.`, '🔥', 'bad');
      }
      grant(state, 2, 800);
      ctx.stat('happiness', 12);
      if (optionId === 'speak') ctx.stat('stress', 6);
      ctx.log(optionId === 'speak'
        ? 'You stood up and told the meeting what the landlord\'s rent had cost your family. The deeds were burnt in a bonfire. The land certificate in your hands has your name on it.'
        : 'The land was measured out by head. For the first time your family owns the fields it works.', '📜', 'milestone');
    },
    cnFurnace(ctx, _data, optionId) {
      if (optionId === 'give') { ctx.stat('happiness', -3); return ctx.log('The pots went into the furnace and came out as lumps of pig iron nobody could use. The harvest rotted while everyone tended the fires.', '🔥', 'warn'); }
      if (rngOf(ctx.state, 2).chance(0.4)) { ctx.stat('stress', 10); return ctx.log('A cadre found the wok in the straw. You were criticised at the brigade meeting as a "backward element", and the wok went to the furnace anyway.', '🫙', 'bad'); }
      ctx.log('You kept the wok hidden in the straw. When the mess hall closed, you were one of the few who could still cook.', '🫙', 'info');
    },
    cnReport(ctx, _data, optionId) {
      const lr = ensure(ctx.state);
      if (optionId === 'inflate') { lr.inflated = true; return ctx.log('You signed. The brigade got its red banner, and a procurement quota to match.', '🎌', 'warn'); }
      ctx.stat('stress', 12);
      if (rngOf(ctx.state, 3).chance(0.5)) { ctx.stat('happiness', -8); return ctx.log('You were labelled a "right deviationist" and struggled against at a brigade meeting. But your brigade\'s quota stayed nearer the truth.', '⚖️', 'bad'); }
      ctx.log('The brigade leader quietly sent the honest figure. Your village went hungry in the years that followed, but it did not starve as others did.', '⚖️', 'good');
    },
    dizzy(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'stay') return ctx.log('You stayed in the kolkhoz. By autumn the pressure was back, and those who had left were taxed until they rejoined.', '🏚️', 'info');
      state.farmDay.collective = false;
      grant(state, 15, 400);
      ctx.stat('happiness', 6);
      ctx.log('You led your horse home from the kolkhoz stable and ploughed your own strip that spring. Half the village did the same.', '🐴', 'good');
    },
    spikelets(ctx, _data, optionId) {
      if (optionId === 'no') { ctx.stat('health', -8); return ctx.log('You went hungry rather than risk the stubble.', '🥀', 'bad'); }
      if (rngOf(ctx.state, 4).chance(0.2)) {
        ctx.stat('health', -20);
        ctx.stat('happiness', -15);
        return ctx.log('A watchman caught you with a pocketful of ears. The court gave you ten years under the decree; you came back from the camp years later, a different person.', '⛓️', 'bad');
      }
      ctx.stat('health', 3);
      ctx.log('You brought home a few handfuls of grain in your apron, ground it in the coffee mill, and the children ate.', '🌾', 'warn');
    },
    kibbutz(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You stayed in town and kept your own pay packet.', '🏙️', 'muted');
      ensure(state).kibbutz = { since: yearNow(state), privatised: false };
      const keep = ctx.today(1000);
      const give = Math.round((state.finances.cash ?? 0) - keep);
      if (give > 0) ctx.spend(give, 'Your savings, given to the kibbutz');
      ctx.stat('happiness', 6);
      ctx.log('You joined the kibbutz: a room, a work roster, meals in the dining hall and a vote in the general meeting.', '🌿', 'milestone');
    },
    privatise(ctx, _data, optionId) {
      const k = ensure(ctx.state).kibbutz;
      if (!k) return;
      if (optionId === 'yes') { k.privatised = true; return ctx.log('The renewal passed. You are paid a salary now, and pay for your meals.', '🗳️', 'info'); }
      // Approximation: most kibbutzim had voted for some form of renewal by the late 2000s.
      if (rngOf(ctx.state, 5).chance(0.6)) { k.privatised = true; return ctx.log('You voted against, but renewal passed anyway. The common purse is closed.', '🗳️', 'warn'); }
      ctx.log('The commune held: your kibbutz stayed one of the few still sharing everything.', '✊', 'good');
    },
    leaveKibbutz(ctx, _data, optionId) {
      const lr = ensure(ctx.state);
      if (optionId === 'stay') return ctx.log('You stayed. The orchards were in blossom.', '🌿', 'info');
      const priv = lr.kibbutz?.privatised;
      lr.kibbutz = null;
      ctx.earn(ctx.today(priv ? 15000 : 3000), 'A leaving grant from the kibbutz');
      ctx.log('You left the kibbutz with a suitcase and a leaving grant, to start again in the city.', '🏙️', 'info');
    },
    procede(ctx, _data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'sell' && f?.acres) {
        const price = Math.round(f.acres * (f.valuePerAcre || 1000) * 0.8);
        f.acres = 0;
        ctx.earn(price, 'Sold the certified ejido parcel');
        return ctx.log('You certified the parcel and sold it. The money went further than the corn ever had; your sons went north.', '💰', 'info');
      }
      if (optionId === 'certify') return ctx.log('The surveyors came with GPS and a certificate of agrarian rights. The parcel is yours to sell, rent or mortgage now.', '📜', 'good');
      ctx.log('You kept the parcel under the ejido assembly, as your father did.', '🤝', 'info');
    },
    zwFarm(ctx, data, optionId) {
      const { state } = ctx;
      ctx.stat('stress', 20);
      if (optionId === 'deal' && rngOf(state, 6).chance(0.15)) {
        const kept = Math.round(data.acres * 0.2);
        strip(state);
        grant(state, kept);
        return ctx.log('You gave up most of the farm and kept the homestead and a corner of the lands, for now. The compensation was for improvements only, and paid in Zimbabwe dollars.', '🤝', 'warn');
      }
      strip(state);
      ctx.stat('happiness', -20);
      if (optionId === 'court') return ctx.log('The courts found for you, and the order was ignored. You were given ninety days to leave; the land went without compensation, the irrigation pipes were sold for scrap.', '⚖️', 'bad');
      ctx.log('You loaded what you could into the car and left the farm your family had worked. Some neighbours went to Zambia and Mozambique to farm again; some went to the cities.', '🚗', 'bad');
    },
    zwA1(ctx, _data, optionId) {
      if (optionId === 'no') return ctx.log('You stayed in the communal lands.', '🏠', 'muted');
      ensure(ctx.state).a1 = yearNow(ctx.state);
      grant(ctx.state, 15, 300);
      ctx.stat('happiness', 6);
      ctx.log('You were allocated an A1 plot: fifteen acres of ploughland and a share of the grazing, on land a white farmer had worked a year ago. An offer letter, not a title deed.', '🪧', 'milestone');
    },
    green(ctx, _data, optionId) {
      if (optionId === 'wait') return ctx.log('You kept the old seed. Your neighbours\' fields stood twice as heavy at harvest.', '🐂', 'info');
      const lr = ensure(ctx.state);
      lr.green = yearNow(ctx.state);
      ctx.spend(ctx.today(2500), 'Seed, fertiliser and a pump', { allowDebt: true });
      ctx.log('You planted the new seed with fertiliser and water from the tube well. The harvest was the biggest the village had seen.', '🌾', 'milestone');
    },
  },
};
