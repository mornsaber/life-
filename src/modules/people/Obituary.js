/**
 * The obituary and what came after: the notice in the paper in the voice of its day, and the
 * lines of the epilogue that depend on the life lived (Epilogue.js shows them).
 *
 *   The notice      before 1900 "We regret to record the death of Mr. ... Friends will please
 *                   accept this intimation"; 1900–1949 "The death occurred of..."; 1950–1994
 *                   "..., who has died aged 78, was..."; from 1995 "died peacefully, surrounded by
 *                   family", donations in lieu of flowers, tributes online from 2005. The cause is
 *                   told as the paper would have told it: "a long and painful illness", "a melancholy
 *                   accident", "killed on active service", "of the influenza".
 *   After you       the widow or widower, the house, how the town remembers you (by the work you did:
 *                   the teacher's old pupils, the farmer's field still called by your name, the
 *                   publican's tankard), the war memorial, a funeral in a pandemic, a death no
 *                   paper reported, the scrapbook of clippings (LocalPaper.js).
 *
 * Its own Random stream, so the older epilogue lines stay as they were.
 */
import { Random } from '../../core/Random.js';
import { REGIONS } from '../life/Regions.js';
import { clippingsOf } from '../life/LocalPaper.js';
import { paperOf } from '../life/News.js';
import { standing, rememberedOf } from './Remembered.js';
import { PURSUITS } from '../life/pursuits/registry.js';
import { commissionLines } from '../military/ForeignCommissionRank.js';

const yr = (s) => (s.character.birthYear ?? 0) + s.character.age;
const era = (y) => (y < 1900 ? 'victorian' : y < 1950 ? 'early' : y < 1995 ? 'postwar' : 'modern');
const ord = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const cc = (s) => s.character.countryId ?? 'US';
const town = (s) => REGIONS[s.character.regionId]?.name?.split(',')[0] ?? 'the town';
const people = (s) => s.people?.list ?? [];
const he = (s) => (s.character.gender === 'female' ? 'she' : 'he');
const his = (s) => (s.character.gender === 'female' ? 'her' : 'his');
const cap = (t) => `${t[0].toUpperCase()}${t.slice(1)}`;
const an = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const jobsOf = (s) => [...(s.career?.history ?? []), s.career?.job].filter(Boolean);
const peakJob = (s) => jobsOf(s).sort((a, b) => (b.peakGrade ?? b.grade ?? 0) - (a.peakGrade ?? a.grade ?? 0))[0] ?? null;

/** How it ended, as the paper would sort it. */
export function causeKind(cause = '', y = 0) {
  const c = String(cause);
  if (/in action|at the front|died of wounds|shot down|torpedoed|killed fighting|active service|in battle|in combat|partisans/i.test(c)) return 'war';
  if (/camp|massacre|death march|Trail of Tears|Aktion|sack of|deport/i.test(c)) return 'atrocity';
  if (/lynch/i.test(c)) return 'lynched';
  if (/executed|hanged|shot for|firing squad|guillotin/i.test(c)) return 'executed';
  if (/murder|killed by|assassinat|shot by|stabbed|gang war|kidnap|massacre/i.test(c)) return 'violent';
  if (/(influenza|spanish flu)/i.test(c) && y >= 1918 && y <= 1920) return 'pandemic';
  if (/covid|coronavirus/i.test(c) && y >= 2020) return 'pandemic';
  if (/accident|crash|drown|fell |fall|explosion|collapse|run over|fire\b|line of duty/i.test(c)) return 'accident';
  if (/cancer|tumou?r|leukaemia|leukemia|carcinoma/i.test(c)) return 'cancer';
  if (/heart|stroke|apoplexy|cardiac|aneurysm/i.test(c)) return 'sudden';
  if (/cholera|typhoid|tubercul|consumption|smallpox|diphtheria|scarlet|measles|plague|yellow fever|malaria|influenza|pneumonia|dysentery/i.test(c)) return 'disease';
  return 'natural';
}

const CAUSE_PHRASE = {
  victorian: { war: 'having fallen in action', pandemic: 'of the influenza', accident: 'in a melancholy accident', violent: 'in shocking circumstances', cancer: 'after a long and painful illness, borne with great patience', sudden: 'from a sudden seizure', disease: 'after a short illness', natural: 'full of years' },
  early: { war: 'killed on active service', pandemic: 'of the influenza', accident: 'as the result of an accident', violent: 'in tragic circumstances', cancer: 'after a long illness', sudden: 'suddenly', disease: 'after a short illness', natural: 'after a long illness' },
  postwar: { war: 'killed on active service', pandemic: 'of influenza', accident: 'in an accident', violent: 'in tragic circumstances', cancer: 'after a long illness', sudden: 'suddenly', disease: 'after a short illness', natural: 'peacefully' },
  modern: { war: 'killed on active service', pandemic: 'with Covid-19', accident: 'in an accident', violent: 'in tragic circumstances', cancer: 'after a long illness, bravely borne', sudden: 'suddenly', disease: 'after a short illness', natural: 'peacefully, surrounded by family' },
};

/** Born before one thing, died after another: for the very long lived. (Approximation: the world's first dates, not each country's.) */
const MARVELS = [[1830, 'the railway'], [1844, 'the telegraph'], [1876, 'the telephone'], [1886, 'the motor car'], [1903, 'the aeroplane'], [1922, 'the wireless'], [1936, 'television'], [1969, 'the Moon landing'], [1991, 'the World Wide Web'], [2007, 'the smartphone']];
function marvels(state) {
  const b = state.character.birthYear ?? 0;
  const d = yr(state);
  const before = MARVELS.find(([y]) => y > b);
  const after = [...MARVELS].reverse().find(([y]) => y < d);
  if (!before || !after || after[0] - before[0] < 40) return null;
  return `born before ${before[1]}, ${he(state)} lived to see ${after[1]}`;
}

/** The obituary notice, or null where no paper printed one. */
export function obituaryText(state) {
  const c = state.character;
  const y = yr(state);
  const e = era(y);
  const kind = causeKind(c.causeOfDeath, y);
  if (['atrocity', 'executed', 'lynched'].includes(kind)) return null;
  const rng = new Random(((state.world?.seed ?? 1) * 40507 + (c.birthYear ?? 0) * 17 + c.age) >>> 0);
  const spouse = people(state).find((p) => p.relation === 'spouse');
  const female = c.gender === 'female';
  const name = e === 'victorian' ? `${female ? (spouse ? 'Mrs.' : 'Miss') : 'Mr.'} ${c.firstName} ${c.lastName}` : `${c.firstName} ${c.lastName}`;
  const inPrison = Boolean(state.legal?.incarceration);
  const phrase = inPrison ? 'in custody' : CAUSE_PHRASE[e][kind] ?? CAUSE_PHRASE[e].natural;
  const parts = [];
  // The opening.
  if (e === 'victorian') parts.push(`We regret to record the death of ${name}, which took place on the ${ord(rng.int(1, 28))} inst., ${phrase}, at the age of ${c.age}.`);
  else if (e === 'early') parts.push(`The death occurred of ${name}, aged ${c.age}, ${phrase}.`);
  else if (e === 'postwar') parts.push(`${name} has died ${phrase}, aged ${c.age}.`);
  else parts.push(`${name} died ${phrase}, aged ${c.age}.`);
  // The work.
  const job = peakJob(state);
  const served = (state.military?.history ?? []).length > 0 || Boolean(state.military?.service);
  if (job?.title) {
    const t = job.title.toLowerCase();
    const where = job.employerName ?? job.employer?.name;
    parts.push(e === 'victorian' ? `The deceased was well known in the district as ${an(t)} ${t}${where ? ` with ${where}` : ''}.`
      : e === 'early' ? `${cap(he(state))} was for many years ${an(t)} ${t}${where ? ` at ${where}` : ''}.`
        : `${cap(he(state))} worked as ${an(t)} ${t}${where ? ` at ${where}` : ''}${state.retirement?.retired ? ', and enjoyed a long retirement' : ''}.`);
  } else if (female && e !== 'modern' && spouse) parts.push(`${cap(he(state))} kept a home for ${his(state)} family all ${his(state)} married life.`);
  if (served) parts.push(e === 'victorian' ? `${cap(he(state))} had served with the colours.` : `${cap(he(state))} served in the armed forces.`);
  if (commissionLines(state).length) parts.push(`${cap(he(state))} later held a foreign commission: ${commissionLines(state).join('; ')}.`);
  // What people knew them for.
  const hobby = Object.entries(state.hobbies ?? {}).sort((a, b) => b[1].skill - a[1].skill)[0];
  const long = c.age >= 90 ? marvels(state) : null;
  if (long) parts.push(`${cap(long)}.`);
  else if (state.fandom?.club) parts.push(`${cap(he(state))} was a familiar face at ${state.fandom.club} matches for ${Math.max(1, y - (state.fandom.since ?? y))} years.`);
  else if (hobby && hobby[1].skill >= 40) parts.push(`${cap(he(state))} was a keen hand at ${(PURSUITS[hobby[0]]?.label ?? hobby[0]).toLowerCase()}${hobby[1].wins ? `, with ${hobby[1].wins} prize${hobby[1].wins === 1 ? '' : 's'} to ${his(state)} name` : ''}.`);
  else if ((state.community?.faith?.attendance ?? 0) >= 60) parts.push(`${cap(he(state))} was a faithful member of ${his(state)} congregation.`);
  // The family.
  const kids = people(state).filter((p) => p.relation === 'child');
  const liveKids = kids.filter((p) => p.alive).length;
  const grand = people(state).filter((p) => p.relation === 'grandchild').length;
  const sp = spouse?.alive ? spouse : null;
  const widow = sp ? (sp.gender === 'female' ? 'widow' : 'widower') : null;
  if (e === 'victorian') {
    if (sp || liveKids) parts.push(`${cap(he(state))} leaves ${sp ? `a ${widow}` : ''}${sp && liveKids ? ' and ' : ''}${liveKids ? `${liveKids === 1 ? 'one child' : `${liveKids} children`}` : ''} to mourn ${his(state)} loss.`);
  } else if (sp || liveKids || grand) {
    const fam = [sp ? `${his(state)} ${widow}, ${sp.firstName}` : null, liveKids ? `${liveKids === 1 ? 'a child' : `${liveKids} children`}` : null, grand ? `${grand} grandchild${grand === 1 ? '' : 'ren'}` : null].filter(Boolean);
    parts.push(`${cap(he(state))} is survived by ${fam.length > 1 ? `${fam.slice(0, -1).join(', ')} and ${fam.at(-1)}` : fam[0]}.`);
  } else if (people(state).some((p) => p.relation === 'spouse' || p.wasSpouse)) parts.push(`${cap(he(state))} was predeceased by ${his(state)} ${female ? 'husband' : 'wife'}.`);
  // The close.
  if (inPrison) { /* no funeral notice from the prison */ } else if (e === 'victorian') parts.push(['GB', 'IE'].includes(cc(state)) ? 'Friends will please accept this intimation.' : 'Friends are invited to attend the funeral.');
  else if (e === 'early') parts.push(kind === 'pandemic' ? 'The funeral was private.' : 'The funeral was largely attended.');
  else if (y >= 2005 && ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'].includes(cc(state))) parts.push(rng.chance(0.5) ? 'Donations in lieu of flowers. Tributes may be left on the paper\'s website.' : 'Family flowers only. Tributes may be left online.');
  else if (y >= 1960 && ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'].includes(cc(state))) parts.push('Family flowers only; donations, if desired, to charity.');
  return parts.join(' ');
}

/** War memorials with names on them, by country (after 1918 and again after 1945). */
const MEMORIALS = ['GB', 'IE', 'FR', 'BE', 'DE', 'AT', 'IT', 'AU', 'NZ', 'CA', 'US', 'ZA'];

/** The lines of the epilogue that come from the life lived. */
export function afterLines(state, from, to, heirName) {
  const c = state.character;
  const rng = new Random(((state.world?.seed ?? 1) * 61909 + (c.birthYear ?? 0) * 13 + c.age) >>> 0);
  const out = [];
  const at = (lo, hi) => Math.min(to, from + rng.int(lo, hi));
  const heir = heirName ?? 'A cousin';
  const kind = causeKind(c.causeOfDeath, from);
  const here = town(state);
  // How it ended.
  if (kind === 'war' && MEMORIALS.includes(cc(state))) {
    const unveiled = from <= 1918 ? Math.max(from + 1, 1920) : from >= 1939 && from <= 1945 ? Math.max(from + 1, 1948) : from + rng.int(2, 6);
    if (unveiled <= to) out.push({ year: unveiled, icon: '🪦', text: `Your name was cut into the war memorial in ${here}. Every November someone reads it out.` });
  } else if (kind === 'war') out.push({ year: from + 1, icon: '✉️', text: 'Your family kept the letter that came from your commanding officer, and your last one home.' });
  if (kind === 'pandemic') out.push({ year: from, icon: '😷', text: from < 1950 ? 'They buried you quickly. The churches had stopped holding services while the influenza raged.' : 'Only a handful were allowed at the funeral; the rest of the family watched it on a laptop.' });
  if (kind === 'lynched' && cc(state) === 'US' && from >= 1877 && from <= 1950 && to >= 2018) out.push({ year: 2018, icon: '🕯️', text: 'Your name is on a steel column at the National Memorial for Peace and Justice in Montgomery, under your county\'s name.' });
  if (['atrocity', 'executed', 'lynched'].includes(kind)) out.push({ year: at(10, 30), icon: '📰', text: `No paper printed a notice at the time. ${heir} wrote one, years later, and put it where people would read it.` });
  if (kind === 'violent') out.push({ year: at(1, 4), icon: '🔍', text: rng.chance(0.5) ? 'The case went to trial. Your family sat through every day of it.' : 'The case was never solved. It is still in a file somewhere.' });
  if (c.age < 30) {
    const parent = people(state).find((p) => p.alive && p.relation === 'parent' && p.gender === 'female') ?? people(state).find((p) => p.alive && p.relation === 'parent');
    if (parent) out.push({ year: from + 1, icon: '🛏️', text: `Your ${parent.gender === 'female' ? 'mother' : 'father'} kept your room as it was for years.` });
  }
  // The one who was left.
  const sp = people(state).find((p) => p.alive && p.relation === 'spouse');
  if (sp) {
    const spAge = c.age + (sp.ageOffset ?? 0);
    const more = Math.max(1, Math.round((from < 1900 ? 64 : from < 1950 ? 72 : 82) * rng.float(0.85, 1.15) - spAge));
    const widow = sp.gender === 'female' ? 'widow' : 'widower';
    if (spAge < 45 && rng.chance(from < 1920 ? 0.6 : 0.4)) out.push({ year: at(2, 6), icon: '💍', text: `${sp.firstName} married again, ${from < 1920 ? 'as young widows and widowers did, with children to raise' : 'in time'}. Your photograph stayed on the dresser.` });
    else if (more <= to - from) out.push({ year: from + more, icon: '🕯️', text: `${sp.firstName}, your ${widow}, lived ${more} more year${more === 1 ? '' : 's'}, and was buried beside you.` });
    else out.push({ year: at(3, 15), icon: '🪑', text: `${sp.firstName} kept your chair by the ${from < 1960 ? 'fire' : 'window'}, and wouldn't let anyone else sit in it.` });
  }
  // The house.
  const home = (state.housing?.properties ?? []).find((p) => p.use === 'primary');
  if (home) { const sold = at(1, 3); out.push(rng.chance(0.5) && heirName ? { year: at(1, 5), icon: '🏠', text: `${heir} kept the house, and raised a family in it.` } : { year: sold, icon: '🏠', text: `The house was sold in ${sold}. The new people pulled out the ${from < 1960 ? 'range' : 'kitchen'} and kept your roses.` }); }
  // How the town remembers you.
  const job = jobsOf(state).map((j) => `${j.professionId ?? ''} ${j.title ?? ''}`).join(' ');
  const felon = (state.legal?.record ?? []).some((r) => r.severity === 'felony' && !r.pardoned);
  const st = standing(state);
  const named = (rememberedOf(state).namedAfter ?? []).find((n) => !n.removed);
  let townLine = null;
  if (named) townLine = `Children growing up near ${named.name} have no idea who you were. Their grandparents do.`;
  else if (felon && st < 40) townLine = `In ${here} they still lower their voices when your name comes up.`;
  else if (st >= 50) townLine = `${here} put up a plaque on the house where you lived.`;
  else if (/teach|schoolmaster|schoolmistress|governess|professor|lecturer/i.test(job)) townLine = `Your old pupils came to the funeral from all over. One of them is the head of ${here}'s school now.`;
  else if (/midwife/i.test(job)) townLine = `Half of ${here} was brought into the world by you, and they said so at the funeral.`;
  else if (/physician|doctor|surgeon|general practi|nurse/i.test(job)) townLine = `For years afterwards patients in ${here} would say "${c.lastName} would have known what it was."`;
  else if (/clergy|priest|vicar|rector|pastor|rabbi|imam|curate|minister of religion/i.test(job)) townLine = `Your old congregation paid for a memorial ${/rabbi|imam/i.test(job) ? 'plaque' : 'window'} with your name on it.`;
  else if (/farm|crofter|ranch|smallholder|shepherd|peasant/i.test(job)) townLine = `The field by the road is still called ${c.lastName}'s field, by people who never knew why.`;
  else if (/publican|innkeeper|tavern|bartender|barman|barmaid|pub /i.test(job)) townLine = 'The pub kept your tankard behind the bar for years, and nobody else drank from it.';
  else if (/police|constable|sheriff/i.test(job)) townLine = `The old hands at the ${here} station still tell stories about you.`;
  else if (/miner|collier/i.test(job) && kind === 'accident') townLine = `Your name is on the miners' memorial at the pithead in ${here}.`;
  else if (state.remembered?.temperament?.includes('kind')) townLine = `People in ${here} still tell a story about something kind you did.`;
  else townLine = rng.pick([`For a few years someone left flowers on your grave on your birthday. Nobody ever found out who.`, `Your name came up now and then in ${here}, always with a smile.`, `The bench you sat on outside the ${from < 1950 ? 'post office' : 'shops'} is still there. Nobody calls it yours any more.`]);
  out.push({ year: at(2, 12), icon: '🏘️', text: townLine });
  // The scrapbook.
  const clips = clippingsOf(state);
  if (clips.length >= 2) out.push({ year: at(1, 10), icon: '✂️', text: `${heir} found your scrapbook: ${clips.length} clippings from ${clips[0].paper.replace(/^The /, 'the ')} and the rest. The first: "${clips[0].headline}" (${clips[0].year}).` });
  else if (clips.length === 1) out.push({ year: at(1, 10), icon: '✂️', text: `In your wallet, folded small, the clipping from ${clips[0].year}: "${clips[0].headline}".` });
  // The obituary itself.
  const obit = obituaryText(state);
  if (obit && !clips.length) out.push({ year: from, icon: '📰', text: `Your notice in ${paperOf(state).name.replace(/^The /, 'the ')} was cut out and kept in a drawer for years.` });
  return out;
}
