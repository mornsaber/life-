/**
 * After you: the thirty years that follow a life, told once at its end (and kept, so the story
 * doesn't change when you look again).
 *
 *   Your children   what became of each: marriage, a family, the work they did, how long they lived.
 *   Your business   carried on, sold, or closed: by how well it was doing when you left it.
 *   Your town       what came next on its own clock (TownStory.js): the mill closing, the mall.
 *   Your cause      a movement you led wins on history's date, or fades.
 *   Your club       a title or a relegation you didn't live to see.
 *   The world       the history of the next thirty years, as it came.
 *
 * state.epilogue = { from, to, lines: [{ year, icon, text }] }
 */
import { shoahMemory } from '../world/Shoah.js';
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { EVENTS } from '../world/History.js';
import { MILESTONES, dueYear } from '../life/TownStory.js';
import { REGIONS } from '../life/Regions.js';
import { CAUSES, victoryYear } from '../civic/Activism.js';
import { obituaryText, afterLines } from './Obituary.js';

const SPAN = 30;
const LABEL = {
  ww1: 'The Great War', spanishFlu: 'The influenza pandemic', russianRevolution: 'Revolution in Russia', depression: 'The Great Depression', ww2: 'The Second World War',
  coldWar: 'The Cold War begins', koreanWar: 'War in Korea', vietnamWar: 'War in Vietnam', oilShock: 'The oil shock', sovietCollapse: 'The Soviet Union breaks up',
  dotcom: 'The dot-com bubble bursts', gfc: 'The banks crash', covid: 'A pandemic closes the world', aiWave: 'Thinking machines arrive', marsLanding: 'People walk on Mars', climateTipping: 'The climate tips',
};

/** The family's history as the grandchildren tell it: the camp, the boat, the removal, the struggle. */
function familyHistory(state, from, rng, kids) {
  const out = [];
  const heir = kids[0]?.firstName ?? 'A grandchild';
  const at = (lo, hi) => from + rng.int(lo, hi);
  const st = state.standing ?? {};
  const cs = state.colonialSociety ?? {};
  const r = state.resistance;
  const p = state.peoples ?? {};
  if (st.interned) out.push({ year: at(5, 25), icon: '📜', text: `Your grandchildren found your camp ID tag from ${st.interned.camp} in a shoebox, and took it to the museum there. ${heir} read your name aloud at the pilgrimage.` });
  if (cs.windrush) out.push({ year: at(5, 25), icon: '🚢', text: `On Windrush Day ${heir}'s children wore their great-grandparent's medals from ${cs.windrush.from === 'JM' ? 'Jamaica' : 'home'}, and told the school how you came in ${cs.windrush.arrived}.` });
  if (st.seen?.removal) out.push({ year: at(5, 25), icon: '🏘️', text: `${heir} lodged a land claim for the house the bulldozers took. ${rng.chance(0.4) ? 'The claim was granted: a cheque, not the street.' : 'The claim is still in a file somewhere in Pretoria.'}` });
  if (st.seen?.exodus || cs.seen?.goingHome) out.push({ year: at(5, 25), icon: '🧳', text: `${heir} went back once to see where you grew up. Someone else lives in the house; they let ${heir} look round the garden.` });
  if (st.seen?.removed) out.push({ year: at(3, 15), icon: '🤝', text: `In the year of the national apology, ${heir} traced your mother's people and brought your story back to country.` });
  if (st.residential) out.push({ year: at(3, 15), icon: '🧡', text: `${heir}'s children wear orange shirts every 30 September, and know why.` });
  if (st.askedEmigrate && state.migration?.birthCountry && state.migration.birthCountry !== (state.character.countryId ?? 'US')) out.push({ year: at(5, 25), icon: '🕍', text: `${heir} searched the old records for your village, and found the name of the synagogue, and that nobody was left there.` });
  if (r && Object.keys(r.joined ?? {}).length) out.push({ year: at(2, 20), icon: '✊', text: `A street in your home town was named for the ${Object.keys(r.joined).length > 1 ? 'veterans' : 'veteran'} of the struggle; ${heir} was asked to unveil the plaque with your name on it.` });
  if (p.settler) out.push({ year: at(3, 20), icon: '🕯️', text: `${heir} lit a candle on the anniversary of the deportation, in a town that has a memorial for it now.` });
  if (state.colonialSociety?.seen?.nagpur && state.community?.faith?.traditionId === 'buddhist') out.push({ year: at(2, 20), icon: '☸️', text: `Every 14 October your family goes to the Deekshabhoomi in Nagpur, where you converted.` });
  const ht = state.hardTimes ?? {};
  const famine = Object.keys(ht.famine ?? {})[0];
  if (famine) out.push({ year: at(5, 30), icon: '🌾', text: `${heir} still can't bear to see food thrown away. "Your ${state.character.gender === 'female' ? 'grandmother' : 'grandfather'} lived through the hunger," they tell their own children.` });
  if (ht.migrated && ht.migrated !== 'stayed') out.push({ year: at(5, 30), icon: '🚂', text: `At the family reunion down South, the cousins from ${{ chicago: 'Chicago', detroit: 'Detroit', nyc: 'New York', losangeles: 'Los Angeles' }[ht.migrated] ?? 'up North'} tell the story of the train you took.` });
  const con = state.contract;
  if (con?.stayed && con.id === 'gastarbeiter') out.push({ year: at(5, 30), icon: '🧳', text: `${heir} keeps the cardboard suitcase you came with in the cellar. It was in an exhibition about the guest workers once.` });
  else if (con && !con.stayed && con.sent) out.push({ year: at(5, 30), icon: '🏠', text: `The house you built with the money sent home is still the biggest on the street. ${heir} lives in it.` });
  if (state.institutions?.committed) out.push({ year: at(10, 40), icon: '📁', text: `${heir} requested your file from the old asylum's archive and read what they wrote about you. Then wrote your story down properly.` });
  if (state.privateLives?.out && state.character.age >= 40) out.push({ year: at(3, 20), icon: '🏳️‍🌈', text: `${heir} marched at Pride with your photograph on a placard: "out since ${state.privateLives.out.year}".` });
  if (state.aftermaths?.seen?.redCross) out.push({ year: at(5, 30), icon: '✉️', text: `${heir} found your parents' names on the transport list in the Arolsen archive, and put up a stone for them.` });
  const shoah = shoahMemory(state);
  if (shoah) out.unshift({ year: at(5, 30), icon: '🕯️', text: shoah });
  return out.slice(0, 3);
}

export function writeEpilogue(state) {
  const from = yearNow(state);
  const to = from + SPAN;
  const rng = new Random(((state.world?.seed ?? 1) * 92821 + (state.character.birthYear ?? 0)) >>> 0);
  const lines = [];
  // The children.
  const kids = (state.people?.list ?? []).filter((p) => p.alive && p.relation === 'child').slice(0, 5);
  for (const k of kids) {
    const age = state.character.age + (k.ageOffset ?? -25);
    const job = k.job ?? k.career?.title ?? null;
    const married = (k.married || age > 25) && rng.chance(0.75);
    const nKids = married ? rng.int(0, from < 1950 ? 5 : 3) : 0;
    const lived = Math.max(age + 1, Math.round(rng.float(0.8, 1.15) * (from < 1900 ? 62 : from < 1950 ? 70 : 80)));
    const year = from + rng.int(1, 20);
    lines.push({ year, icon: '👪', text: `${k.firstName}${job ? `, a ${String(job).toLowerCase()},` : ''} ${married ? `married${nKids ? ` and had ${nKids === 1 ? 'a child' : `${nKids} children`}` : ''}` : 'never married'}${lived - age <= SPAN ? `, and died at ${lived}` : `, and was still living ${SPAN} years after you`}.` });
  }
  if (!kids.length) lines.push({ year: from + 1, icon: '🕯️', text: 'There were no children. A nephew cleared the house, and kept one photograph.' });
  // What the family carried: the history that happened to you, told by the next generations.
  for (const line of familyHistory(state, from, rng, kids)) lines.push(line);
  // The life lived: the widow, the house, the town's memory, how it ended (Obituary.js).
  for (const line of afterLines(state, from, to, kids[0]?.firstName)) lines.push(line);
  // The business.
  const biz = state.business?.current;
  if (biz) {
    const strong = (biz.lastYear?.profit ?? 0) > 0;
    const y = from + rng.int(3, 20);
    lines.push({ year: y, icon: '🏪', text: strong ? (rng.chance(0.5) ? `${biz.name} carried on under new hands, and was sold in ${y} for more than you ever made from it.` : `${biz.name} was still trading ${SPAN} years on, your name over the door.`) : `${biz.name} closed in ${y}. A charity shop has the premises now.` });
  }
  // The town's next chapters.
  const regionId = state.character.regionId;
  const seen = state.world?.townStory?.[regionId] ?? {};
  const town = REGIONS[regionId]?.name?.split(',')[0] ?? 'the town';
  for (const m of MILESTONES) {
    if (seen[m.id] || (m.needs && !seen[m.needs] && m.id !== 'regeneration')) continue;
    const due = dueYear(m, regionId, state.character.countryId ?? 'US');
    if (due != null && due > from && due <= to) lines.push({ year: due, icon: m.icon, text: m.text(town, false, state.character.countryId ?? 'US') });
  }
  // The cause.
  const mv = state.civic?.movement;
  if (mv) {
    const won = victoryYear(mv.cause, state.character.countryId ?? 'US', state);
    lines.push(won && won > from && won <= to
      ? { year: won, icon: '🏆', text: `${mv.name} won what you founded it for: ${(CAUSES[mv.cause]?.name ?? 'the cause').toLowerCase()}. Someone said your name from the platform.` }
      : { year: from + rng.int(5, 15), icon: '🍂', text: `${mv.name} dwindled to a newsletter and an annual dinner, then not even that.` });
  }
  // The club.
  if (state.fandom) { const y = from + rng.int(1, SPAN); lines.push({ year: y, icon: rng.chance(0.4) ? '🏆' : '📉', text: rng.chance(0.4) ? `${state.fandom.club} finally won the title in ${y}. ${kids.length ? 'Your grandchildren said you would have wept.' : 'The old men in your seat said you would have wept.'}` : `${state.fandom.club} went down in ${y}, and came back up three years later.` }); }
  // The world.
  for (const [id, e] of Object.entries(EVENTS)) {
    const at = e.at ?? null;
    if (at && at > from && at <= to && LABEL[id]) lines.push({ year: at, icon: '🌍', text: `${LABEL[id]}.` });
  }
  lines.sort((a, b) => a.year - b.year);
  state.epilogue = { from, to, lines: lines.slice(0, 20), obituary: obituaryText(state) };
  return state.epilogue;
}

export const EpilogueModule = {
  id: 'epilogue',
  order: 99,
  setup(engine) {
    engine.bus.on('life:ended', ({ ctx }) => { if (!ctx.state.epilogue) writeEpilogue(ctx.state); });
  },
};
export const epilogueOf = (state) => state.epilogue ?? null;
