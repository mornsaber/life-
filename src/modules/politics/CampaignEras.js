/**
 * How campaigns were fought, era by era: the moments a candidate's year on the trail brings that
 * only its own time could (CampaignTrail has the timeless ones: gaffes, attack ads, the pledge).
 *
 *   America   torchlight parades and campaign songs (from the Log Cabin campaign of 1840), the
 *             front porch and the whistle-stop train, radio (1924), the television spot (1952) and
 *             the televised debate (1960), direct mail (1970s), the donation limits of the 1974
 *             FECA amendments, the website and email list (1996), social media (2008), super PACs
 *             after Citizens United (2010), micro-targeting and fake accounts (2016), deepfakes.
 *   Britain   treating at the pubs before the Corrupt Practices Act (1883), the hustings in a
 *             church hall, the loudspeaker van, the local radio phone-in (1967, BBC Radio Leicester).
 *   Elsewhere posters and meetings, radio (1930), television (1965), social media (2008).
 *
 * Its own random stream. Effects land on the campaign (politics.campaign: funds, momentum).
 */
import { Random } from '../../core/Random.js';
import { currentYear } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { OFFICES } from './Offices.js';
import { raceCost } from './PoliticsOfTheDay.js';
import { commitOffense } from '../legal/JusticeSystem.js';

const cc = (s) => s.character.countryId ?? 'US';
const US = (c) => c === 'US';
const GB = (c) => c === 'GB' || c === 'IE';
const OTHER = (c) => !US(c) && !GB(c);
/** [id, label, hint, { cost, raise (fractions of the race's cost), momentum, recognition, offense, risk }, log] */
const O = (id, label, hint, fx, log) => ({ id, label, hint, fx, log });

export const ERA_EVENTS = [
  { id: 'torchlight', where: US, from: 1840, to: 1900, title: 'Torchlight and Hard Cider', text: 'Since the Log Cabin campaign of 1840, a race means parades: torches, brass bands, campaign songs and a barbecue with a barrel of cider.', options: [O('parade', '🔥 Lay on a torchlight parade and barbecue', 'Costs money; the crowds love it', { cost: 0.1, momentum: 0.03 }, 'Your parade wound through town with two hundred torches and a band; the barbecue ran out of cider by nine.'), O('speech', '🎤 A sober speech at the courthouse', 'Cheap', { momentum: 0.005 }, 'You gave a two-hour speech on the courthouse steps. People expected no less.')] },
  { id: 'porch', where: US, from: 1880, to: 1912, title: 'Porch or Stump?', text: 'Some candidates stay home and let the delegations come to their front porch; others ride out and speak at every crossroads.', options: [O('porch', '🏡 A front-porch campaign', 'Dignified; the party brings the voters', { cost: 0.04, momentum: 0.015 }, 'Delegation after delegation trooped across your lawn. You shook every hand from the porch.'), O('stump', '🗣️ Take the stump', 'Exhausting; it reaches people', { momentum: 0.025, recognition: 2 }, 'You spoke at every crossroads, schoolhouse and county fair in the district.')] },
  { id: 'whistlestop', where: US, from: 1880, to: 1956, title: 'The Whistle-Stop', text: 'The railroad will rent you a car. Speak from the rear platform at every town on the line, ten minutes and away.', options: [O('train', '🚂 Hire the car and ride the line', 'Costs money', { cost: 0.12, momentum: 0.035 }, 'You spoke from the back platform at thirty towns in a week. Your voice was gone by Thursday.'), O('no', '🚗 Drive yourself', 'Cheaper', { momentum: 0.01 }, 'You drove the district yourself, town by town.')] },
  { id: 'treating', where: GB, from: 1832, to: 1882, title: 'The Agent\'s Bill', text: 'Your agent says the electors expect it: the pubs open on your account, carriages to the poll, a little "head money". The other side are doing it.', options: [O('treat', '🍺 Open the pubs', 'Costly; a petition could unseat you', { cost: 0.2, momentum: 0.04, risk: 0.15 }, 'The beer flowed for a week on your account.'), O('pure', '📜 Fight it clean', 'Admired, and outspent', { momentum: -0.01, recognition: 2 }, 'You fought a pure election. The Times approved; the voters drank the other man\'s beer.')] },
  { id: 'hustings', where: GB, from: 1883, to: 9999, title: 'The Hustings', text: 'The churches have organised a hustings: every candidate on one platform in a cold hall, questions from the floor.', options: [O('go', '🎤 Take every question', 'It can go wrong', { momentum: 0.02 }, 'You stood up for two hours in a draughty hall and answered everything, even the man about the bypass.'), O('skip', '🙅 Send your apologies', 'The local paper will notice', { momentum: -0.01 }, 'You sent your apologies. The empty chair was in the paper.')] },
  { id: 'radio', where: (c) => !GB(c), from: 1924, to: 1959, title: 'On the Air', text: 'The radio station will sell you fifteen minutes on Thursday evening. Half the district listens.', options: [O('buy', '📻 Buy the time and speak', 'Costs money', { cost: 0.08, momentum: 0.03 }, 'You spoke into the microphone as if to one family by its set. Letters came in by the sackful.'), O('no', '🗞️ Stick to the papers', '', { momentum: 0 }, 'You stuck to the newspapers.')] },
  { id: 'loudspeaker', where: (c) => GB(c) || OTHER(c), from: 1930, to: 1975, title: 'The Loudspeaker Van', text: 'A van with a loudspeaker on the roof, and you in the passenger seat with a microphone.', options: [O('van', '📢 Tour the estates by loudspeaker van', 'Cheap and cheerful', { cost: 0.02, momentum: 0.015 }, 'You toured every estate, waving from the van and booming your name.'), O('walk', '🚶 Walk the streets instead', 'Free', { momentum: 0.005 }, 'You walked the streets and knocked on doors.')] },
  { id: 'phonein', where: GB, from: 1967, to: 9999, title: 'The Phone-In', text: 'The local radio station wants you on its phone-in for an hour: anyone can ring.', options: [O('go', '☎️ Take the calls', 'Live, unscripted', { momentum: 0.02 }, 'An hour of callers: the bins, the buses, a woman who knew your mother.'), O('no', '🙅 Decline', '', { momentum: 0 }, 'You declined.')] },
  { id: 'tvspot', where: US, from: 1952, to: 1995, title: 'The Spot', text: 'An advertising man says that since "Eisenhower Answers America" in 1952, a race is won in thirty-second spots.', options: [O('spot', '📺 Film a run of spots', 'Costly', { cost: 0.15, momentum: 0.04 }, 'You filmed spots in a studio, then on a farm, then with your family. They ran in every break.'), O('no', '🚪 Spend it on the ground', '', { momentum: 0.01 }, 'You put the money into canvassing instead.')] },
  { id: 'tvdebate', where: (c) => US(c) || OTHER(c), from: 1960, to: 9999, us: 1960, other: 1970, title: 'The Televised Debate', text: 'The local station wants a televised debate. Everyone remembers 1960: people who heard Kennedy and Nixon on the radio thought Nixon won; people who watched did not.', options: [O('makeup', '💄 Accept, and wear the make-up', 'Look at the camera, not the opponent', { momentum: 0.03 }, 'You looked straight into the camera and kept your answers short. The overnight poll gave it to you.'), O('refuse', '🙅 Refuse: debates help the challenger', 'An empty podium', { momentum: -0.015 }, 'You refused to debate. They put an empty podium on stage.')] },
  { id: 'mail', where: US, from: 1970, to: 2004, title: 'Direct Mail', text: 'A direct-mail consultant has lists of a million donors who give to candidates like you, and a letter that makes them angry enough to write a cheque.', options: [O('mail', '✉️ Mail the lists', 'Costs money; raises more', { cost: 0.06, raise: 0.12 }, 'The letters went out by the hundred thousand, and the cheques came back.'), O('no', '🙅 No, it\'s junk mail', '', { momentum: 0 }, 'You passed.')] },
  { id: 'envelope', where: US, from: 1900, to: 1974, title: 'The Envelope', text: 'A businessman who wants a contract has left an envelope of cash with your treasurer. Nothing on paper.', options: [O('take', '💵 Take it, unrecorded', 'Rarely prosecuted before the reforms of 1971–74, but a scandal if it leaks', { raise: 0.15, risk: 0.1 }, 'The envelope went into the campaign safe.'), O('return', '↩️ Send it back', '', { recognition: 1 }, 'You sent the envelope back with a polite note.')] },
  { id: 'briefcase', where: US, from: 1975, to: 9999, title: 'The Briefcase', text: 'A donor wants to give far more than the $1,000 the 1974 law allows one person — through his employees, in their names, with his money.', options: [O('straw', '🗂️ Take it through straw donors', 'A federal crime', { raise: 0.2, offense: 'campaignFinance', risk: 0.3 }, 'Forty of his employees each gave the maximum the same afternoon.'), O('no', '🙅 Tell him the limit', '', { recognition: 1 }, 'You thanked him for his maximum contribution and no more.')] },
  { id: 'online', where: (c) => true, from: 1996, to: 2007, title: 'Online', text: 'A volunteer says the campaign needs a website, an email list and a way to give money online.', options: [O('web', '🌐 Build it', 'Cheap; small donors add up', { cost: 0.02, raise: 0.05, momentum: 0.01 }, 'Your website went up, and the small donations began to trickle, then to flow.'), O('no', '📇 Stick to the phone tree', '', { momentum: 0 }, 'You stuck with the phone tree.')] },
  { id: 'social', where: (c) => true, from: 2008, to: 9999, title: 'Going Viral', text: 'A clip of you answering a heckler is all over social media. Your digital director wants to push it — and to pay for targeted ads to the people most likely to share it.', options: [O('boost', '📱 Boost it with targeted ads', 'Costs money', { cost: 0.05, momentum: 0.035 }, 'The clip went everywhere. Strangers quoted you back at yourself.'), O('organic', '🌱 Let it spread on its own', '', { momentum: 0.015 }, 'It spread for a day, then the feed moved on.')] },
  { id: 'bots', where: (c) => true, from: 2016, to: 9999, title: 'The Network', text: 'A consultant offers a network of thousands of fake accounts to "amplify" you and smear your opponent. Since 2016 everyone knows it works — and that it gets found out.', options: [O('buy', '🤖 Buy the network', 'If it leaks, it\'s the story', { cost: 0.06, momentum: 0.03, risk: 0.3 }, 'The accounts went to work.'), O('no', '🙅 Throw him out', '', { recognition: 1 }, 'You threw him out of the office.')] },
  { id: 'superpac', where: US, from: 2010, to: 9999, title: 'The Super PAC', text: 'Since Citizens United, an outside group can spend without limit for you, so long as it doesn\'t coordinate with your campaign. One is ready to spend millions.', options: [O('welcome', '🤝 Say nothing and let them spend', 'Their attack ads carry your name', { momentum: 0.04, risk: 0.1 }, 'The super PAC\'s ads ran day and night. Some of them made you wince.'), O('disavow', '🙅 Disavow it publicly', 'Clean hands; outspent', { momentum: -0.01, recognition: 2 }, 'You disavowed the super PAC. It kept spending anyway.')] },
  { id: 'deepfake', where: (c) => true, from: 2023, to: 9999, title: 'The Deepfake', text: 'Audio of "you" saying something vile is circulating. It is fake, generated by software, and it sounds exactly like you.', options: [O('rebut', '📢 Rebut it everywhere, with experts', 'Costs money', { cost: 0.04, momentum: 0.01 }, 'Forensic experts took it apart on the news. Some people will believe it forever.'), O('ignore', '🙄 Ignore it', 'It might die — or not', { momentum: -0.02 }, 'You ignored it. It did not quite go away.')] },
];

/** The era moments open to this campaign now. */
export function eraEventsNow(state) {
  const c = cc(state);
  const y = yearNow(state);
  const seen = state.politics?.campaign?.eraSeen ?? [];
  return ERA_EVENTS.filter((e) => e.where(c) && y >= (e.id === 'tvdebate' && OTHER(c) ? e.other : e.from) && y <= e.to && !seen.includes(e.id));
}

export const CampaignErasResolvers = {
  moment(ctx, data, optionId) {
    const { state, rng } = ctx;
    const c = state.politics?.campaign;
    const e = ERA_EVENTS.find((x) => x.id === data.id);
    const o = e?.options.find((x) => x.id === optionId);
    if (!c || !o) return;
    const full = raceCost(state, OFFICES[c.officeId]) || 0;
    const fx = o.fx;
    const cost = Math.round(full * (fx.cost ?? 0));
    if (cost && c.funds < cost) return ctx.log('The war chest couldn\'t stretch to it.', '💸', 'warn');
    c.funds -= cost;
    c.funds += Math.round(full * (fx.raise ?? 0));
    c.momentum = (c.momentum ?? 0) + (fx.momentum ?? 0);
    if (fx.recognition) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + fx.recognition);
    ctx.log(o.log, '🗳️', 'info');
    if (fx.risk && rng.chance(fx.risk)) {
      c.momentum -= 0.06;
      if (fx.offense) commitOffense(ctx, { offenseId: fx.offense, caught: true, evidence: 0.8, context: 'the campaign\'s money' });
      ctx.log(e.id === 'treating' ? 'Your opponent has lodged an election petition alleging treating and bribery.' : 'A reporter got the story. It led the news for a week.', '📰', 'bad');
    }
  },
};

export const CampaignErasModule = {
  id: 'campaignEras',
  order: 33.5,
  resolvers: CampaignErasResolvers,
  onAgeUp(ctx) {
    const { state } = ctx;
    const c = state.politics?.campaign;
    if (!c || c.legacy || currentYear(state) >= c.electionYear) return;
    if (state.prompts.some((p) => p.type === 'politics.trail' || p.type === 'campaignEras.moment')) return;
    const rng = new Random((((state.world?.seed ?? 3) * 4801) ^ (state.character.age * 557 + 0x2c1)) >>> 0);
    const pool = eraEventsNow(state);
    if (!pool.length || !rng.chance(0.7)) return;
    const e = rng.pick(pool);
    c.eraSeen = [...(c.eraSeen ?? []), e.id];
    const full = raceCost(state, OFFICES[c.officeId]) || 0;
    ctx.prompt({ type: 'campaignEras.moment', icon: '🗳️', title: e.title, text: e.text, data: { id: e.id }, options: e.options.map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}), ...(o.fx.offense ? { illegal: 'campaign finance fraud' } : {}), ...(o.fx.cost && c.funds < Math.round(full * o.fx.cost) ? { disabled: true, hint: 'Not enough in the war chest' } : {}) })) });
  },
};
