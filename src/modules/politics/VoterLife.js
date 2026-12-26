/**
 * The ordinary voter: history's general elections (politics/RealElections.js) as one of the crowd.
 *
 *   Who may vote   citizens of the voting age (21, then 18 around 1970; 20 in Japan to 2016), the
 *                  property franchise and the Jim Crow South (PoliticsOfTheDay.voteBar), descent
 *                  (Franchise.js), women by the statute book, plus: British women over thirty from
 *                  1918 to 1928, no popular vote for president before 1824 (most legislatures
 *                  chose the electors) or in South Carolina to 1860, none in the territories or in
 *                  Washington, D.C. before 1964, and none from prison.
 *   The vote       one small prompt in the year of each general election you can vote in: the real
 *                  parties of the day, open voting before the secret ballot, the booth, the lever
 *                  machine, the EVM; registering the first time; a postal or early vote where it
 *                  had arrived. Stay at home and, where voting is compulsory, pay the fine.
 *   The result     history's: the real winner, heard on election night by bulletin board,
 *                  wireless, television or phone. Your vote doesn't change it.
 *   Episodes       the Southern registrar's test, registering after the Voting Rights Act (1965),
 *                  and voting at 18 after the voting age came down.
 *
 * A party member keeps the party's own ballot (Parties.js, with its canvassing) and hears the result.
 * Where the life has left history (the country's regime reformed, a national office of your own),
 * history's results stand down. Elsewhere the generic ballot (Parties.js) is the voter's.
 *
 * Its own random stream. state.voter = { registered, votes: [{ year, cc, choice, winner }], seen: {}, barred: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { isCitizen } from '../world/Countries.js';
import { electionsHere } from '../world/Regimes.js';
import { stateIdOf } from '../life/Regions.js';
import { voteBar, secretBallot, inTerritory, VOTING_AGE_18_FROM } from './PoliticsOfTheDay.js';
import { womenVoteHere, suffrageYearHere } from './StatuteBook.js';
import { OFFICES } from './Offices.js';
import { electionIn, coversYear, compulsoryVoting, pollingText, electionNight, postalNote, contestName, leaderTitle } from './RealElections.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 3) * 7919) ^ (state.character.age * 709 + 0x3b1)) >>> 0);
const ensure = (state) => {
  const v = (state.voter ??= { registered: false, votes: [], seen: {}, barred: {} });
  v.votes ??= []; v.seen ??= {}; v.barred ??= {};
  return v;
};
const once = (state, k) => { const v = ensure(state); if (v.seen[k]) return false; v.seen[k] = yearNow(state); return true; };

/** Why you can't vote in this national election (or null). */
export function voterBar(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (!isCitizen(state, c)) return 'Only citizens vote in national elections';
  if (state.legal?.incarceration) return 'Prisoners cannot vote';
  const bar = voteBar(state);
  if (bar) return bar;
  if (state.character.gender === 'female' && !womenVoteHere(state)) {
    // The Representation of the People Act 1918: women over thirty. Approximation: ignores its
    // property qualification (householders, wives of householders, graduates).
    if (c === 'GB' && y >= 1918 && y < 1928 && state.character.age >= 30) return null;
    return c === 'GB' && y >= 1918 ? 'Women under thirty cannot vote (until 1928)' : `Women cannot vote here (until ${suffrageYearHere(state)})`;
  }
  if (c === 'US') {
    if (y < 1824) return 'Most state legislatures choose the presidential electors themselves';
    if (stateIdOf(state) === 'SC' && y <= 1860) return 'South Carolina\'s legislature chooses its presidential electors';
    if (stateIdOf(state) === 'DC' && y < 1964) return 'Washington, D.C. has no presidential vote (until the 23rd Amendment, first used in 1964)';
    if (inTerritory(state)) return 'A territory has no vote for president';
  }
  return null;
}

/** Whether history's elections hold in this life: free voting, history's regime, no national office of yours. */
function historyHolds(state) {
  const c = cc(state);
  if (['none', 'sham'].includes(electionsHere(state))) return false;
  if (state.world?.reforms?.[c]) return false;
  const o = OFFICES[state.politics?.office?.id];
  return !(o && (o.national || o.headOfState || o.level >= 6));
}
/** Whether the real elections here stand in for the generic ballot (Parties.js) this year. */
export const realElectionsHere = (state) => coversYear(cc(state), yearNow(state)) && historyHolds(state);

const resultLine = (e) => {
  const lead = e.who ? `${e.who} is ${leaderTitle(e.cc, e.y)}.` : '';
  return `Winner: ${e.win}.${lead ? ` ${lead}` : ''}${e.note ? ` ${e.note}` : ''}`;
};

/** One-off moments: the vote arriving for you. */
function arrivals(ctx) {
  const { state } = ctx;
  const c = cc(state);
  const y = yearNow(state);
  const v = ensure(state);
  // The voting age and the Voting Rights Act, when the bar you lived under lifts. (A woman's first
  // vote is people/WomenOfTheDay.js's; the Act itself, History.js's and ProtestMovements.js's.)
  if (v.barred.age && !voterBar(state) && state.character.age < 21 && once(state, 'votingAge')) {
    ctx.log(`The voting age came down to 18 in ${VOTING_AGE_18_FROM[c] ?? VOTING_AGE_18_FROM['*']}: you can vote years sooner than your parents could.`, '🗳️', 'good');
  }
  if (c === 'US' && y > 1965 && v.barred.jimCrow && !voterBar(state) && once(state, 'registeredVra')) {
    delete v.barred.jimCrow;
    ctx.log('You went down to the courthouse and registered to vote. No poll tax, no test on the Constitution; a federal examiner at the table.', '🗳️', 'milestone');
    ctx.stat('happiness', 6);
  }
}

/** Remember what kept you from voting, for the day it lifts. */
function noteBar(ctx, e, bar) {
  const { state } = ctx;
  const v = ensure(state);
  if (/voting age/i.test(bar)) v.barred.age = true;
  else if (/poll tax|literacy|Black men/.test(bar)) v.barred.jimCrow = true;
  const head = `The ${e.y} ${contestName(e.cc, e.y)}: ${resultLine(e)}`;
  if (v.barred.jimCrow && /poll tax|literacy/.test(bar) && once(state, 'registrar')) {
    // The registrar's test: approximation of the Southern practice (questions on the state constitution, the poll tax receipt).
    return ctx.log(`${head} You went to the courthouse to register. The registrar wanted a poll-tax receipt for two years back, then handed you a page of the state constitution to "interpret". He failed you. Some who tried lost their jobs.`, '🚫', 'bad');
  }
  ctx.log(`${head} (You couldn't vote: ${bar.charAt(0).toLowerCase()}${bar.slice(1)}.)`, '🗳️', 'muted');
}

export const VoterModule = {
  id: 'voter',
  order: 33.3,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.character.age < 16 || !state.character.alive) return;
    arrivals(ctx);
    const c = cc(state);
    const y = yearNow(state);
    const e = electionIn(c, y);
    const v = ensure(state);
    if (!e || v.seen[`e${y}`] || !historyHolds(state)) return;
    v.seen[`e${y}`] = y;
    const bar = voterBar(state);
    if (bar) return state.character.age >= 18 ? noteBar(ctx, e, bar) : undefined;
    // A party member votes with the party (Parties.js); a candidate has a race of their own; one prompt at a time.
    if (state.civic?.party || state.politics?.campaign || state.prompts.some((p) => ['voter.ballot', 'party.ballot'].includes(p.type))) {
      return ctx.log(`The ${y} ${contestName(c, y)}: ${resultLine(e)}`, '🗳️', 'info');
    }
    const secret = secretBallot(state);
    const must = compulsoryVoting(c, y);
    const first = !v.registered;
    const regLine = first ? (c === 'US' ? 'You registered to vote at the county clerk\'s office. ' : c === 'AU' && y >= 1912 ? 'You\'re on the roll: enrolment is compulsory. ' : 'Your name is on the electoral register for the first time. ') : '';
    const text = [
      `${regLine}${pollingText(c, y, secret)}`,
      must && first ? must.text : null,
      postalNote(c, y),
    ].filter(Boolean).join(' ');
    v.registered = true;
    const hint = (name) => e.cands?.[name] ?? undefined;
    ctx.prompt({
      type: 'voter.ballot', icon: '🗳️', title: `The ${y} ${contestName(c, y)}`, text,
      options: [
        ...e.opts.map((name, i) => ({ id: `p${i}`, label: `🗳️ ${name}`, ...(hint(name) ? { hint: hint(name) } : {}) })),
        { id: 'skip', label: '🛋️ Stay at home', ...(must?.fine ? { hint: 'Voting is compulsory: a fine' } : must ? { hint: 'Voting is compulsory' } : {}) },
      ],
      data: { year: y, cc: c, secret },
    });
  },

  resolvers: {
    ballot(ctx, data, optionId) {
      const { state } = ctx;
      const e = electionIn(data.cc, data.year);
      if (!e) return;
      const v = ensure(state);
      const night = electionNight(e.cc, e.y);
      if (optionId === 'skip') {
        v.votes = [...v.votes.slice(-19), { year: e.y, cc: e.cc, choice: null, winner: e.win }];
        const must = compulsoryVoting(e.cc, e.y);
        if (must?.fine) ctx.spend(ctx.today(must.fine), 'Fine for not voting', { allowDebt: true });
        return ctx.log(`You didn't vote in the ${e.y} ${contestName(e.cc, e.y)}. ${resultLine(e)}${must ? ` ${must.fine ? 'The fine for not voting came in the post.' : 'Your failure to vote went on the record.'}` : ''}`, '🗳️', must ? 'warn' : 'muted');
      }
      const choice = e.opts[Number(String(optionId).slice(1))];
      if (!choice) return;
      const won = choice === e.win;
      v.votes = [...v.votes.slice(-19), { year: e.y, cc: e.cc, choice, winner: e.win }];
      ctx.stat('happiness', won ? 3 : -2);
      let open = '';
      // Before the secret ballot everyone knew: the landlord's agent, the foreman, the party men.
      if (!data.secret && rngOf(state).chance(0.2)) {
        open = data.cc === 'US' ? ' The party men at the polls saw which colour of ticket went in the box.' : ' Your vote was there in the poll book for anyone to read, and your landlord\'s agent read it.';
        ctx.stat('stress', 4);
      }
      ctx.log(`You voted ${choice}.${open} ${night} ${resultLine(e)} ${won ? 'Your side won.' : 'Your side lost.'}`, '🗳️', won ? 'good' : 'info');
    },
  },
};
