/**
 * Family secrets: what families hid, and how it came out. Adoption itself (the baby-scoop years,
 * the mother-and-baby homes, sealed records, the adoptee's search) is people/Adoptees.js and
 * AdoptionHistory.js; inheritance by children born outside marriage is InheritanceLaw.js. This
 * module adds the secrets around them, and the ways they surfaced.
 *
 *   The sister who was your mother  a teenage pregnancy hidden by the family, the baby raised
 *                   by the grandparents as their own (common 1900s–60s). You may be the baby, or
 *                   the girl.
 *   Born outside marriage  the stigma of its day, and legitimation by the parents' later marriage
 *                   (Scotland and France always; England and Wales from 1927, a child born in
 *                   adultery from 1960; Ireland 1931 and 1987).
 *   Your father     misattributed paternity (about 1–2% of births), donor conception (anonymous in
 *                   Britain until April 2005, in Sweden until 1985, in most of the US still),
 *                   the war children: the "tyskerbarn" of occupied Norway, the children of German
 *                   soldiers in France, Denmark and the Low Countries, the GI babies of Britain and
 *                   Australia, the occupation children of post-war Germany.
 *   Hidden kin      an aunt or uncle shut in an asylum and never mentioned, found when the hospital
 *                   closed; a father's second family, found at his funeral (sometimes a bigamous
 *                   marriage); a grandparent's hidden Jewish birth (after the war, and under
 *                   communism) or a grandparent who "passed" as white in Jim Crow America; a
 *                   collaborator grandfather, found in the archives.
 *   How it came out  the full birth certificate sent for at marriage or for a passport, papers
 *                   after a funeral, a deathbed confession, and from the 2010s the consumer DNA test
 *                   (23andMe from 2007, relative matching 2009; AncestryDNA 2012), often a
 *                   Christmas present. One test can undo three generations of silence.
 *   Paternity fraud  a child who is not yours, found by a DNA test.
 *
 * Approximation: the odds are raised above history's so that lives meet these stories.
 *
 * state.familySecrets = { list: [{ kind, found, how?, year?, ... }], seen: {}, tested: year|null }
 */
import { Random } from '../../core/Random.js';
import { randomName, yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { stateIdOf } from '../life/Regions.js';
import { successionLaw } from '../world/SuccessionLaw.js';
import { parentsOf, spouseOf, byId, living, ageOf, clampRel, people } from './People.js';
import { babyScoop } from './AdoptionHistory.js';
import { ancestryOf, jewish } from './Ancestry.js';
import { markFault } from './OpenMarriage.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 52711) ^ (state.character.age * 619 + 0x3c7 + salt)) >>> 0);
const local = (state, n) => Math.round(n * priceLevel(state));
export const secretsOf = (state) => (state.familySecrets ??= { list: [], seen: {}, tested: null });
const find = (state, kind) => state.familySecrets?.list?.find((s) => s.kind === kind) ?? null;
const hidden = (state, kind) => { const s = find(state, kind); return s && !s.found ? s : null; };
const once = (state, k) => { const f = secretsOf(state); if (f.seen[k]) return false; f.seen[k] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('familySecrets.'));
const birthYear = (state) => yearNow(state) - state.character.age;

const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
const WEST_EUROPE = ['FR', 'DE', 'NL', 'BE', 'LU', 'IT', 'ES', 'PT', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI', 'IS'];
/** Where a teenage pregnancy was hidden in the family (Approximation: it happened everywhere; these are the countries the accounts come from). */
const SISTER_LANDS = [...ANGLO, ...WEST_EUROPE, 'MX', 'AR', 'BR', 'CL', 'PL'];
const RICH = [...ANGLO, ...WEST_EUROPE, 'IL', 'JP'];

/* ------------------------------------------------------------------ */
/* Law and history                                                     */
/* ------------------------------------------------------------------ */

/**
 * Consumer DNA tests with relative matching, by country. 23andMe sold its first kits in 2007 and
 * matched relatives from 2009, but the databases that found fathers and half-siblings grew with
 * AncestryDNA (US 2012; Britain, Ireland and Canada 2015; Australia and New Zealand 2016).
 * Approximation: elsewhere in the rich world 2016, everywhere else 2018.
 */
const DNA_FROM = { US: 2012, GB: 2015, IE: 2015, CA: 2015, AU: 2016, NZ: 2016 };
export function dnaHere(state, y = yearNow(state)) {
  const c = cc(state);
  return y >= (DNA_FROM[c] ?? (RICH.includes(c) ? 2016 : 2018));
}
export const dnaCost = (state) => local(state, 100);

/**
 * When a donor-conceived person could learn the donor's name (by year of conception). Sweden
 * first (1985); Austria 1992; Switzerland 2001; the Netherlands 2004; New Zealand 2005; Britain
 * for donations from 1 April 2005; Norway 2005; Finland 2007; Germany 2018; Ireland 2020. The
 * US has no national rule (Colorado banned anonymous donation from 2025).
 */
export const DONOR_OPEN = { SE: 1985, AT: 1992, CH: 2001, NL: 2004, NZ: 2005, GB: 2005, NO: 2005, FI: 2007, DE: 2018, IE: 2020 };
export const donorOpen = (country, conceived) => conceived >= (DONOR_OPEN[country] ?? 9999);

/**
 * Legitimation by the parents' later marriage. `adulterine`: born while a parent was married to
 * someone else. Scotland, by canon law, always (an adulterine child from the Legitimation
 * (Scotland) Act 1968); England and Wales from the Legitimacy Act 1926 (in force 1927), an
 * adulterine child from the Legitimacy Act 1959; Ireland's Legitimacy Act 1931, and for every
 * child the Status of Children Act 1987; France's Code civil always, an adulterine child from 1972.
 * Islamic family law knows no legitimation. Approximation: the US states (nearly all had it by
 * 1900), Germany (the BGB from 1900; an adulterine child from the 1970 reform) and everywhere else
 * by the civil or canon law, an adulterine child from 1975.
 */
export function legitimationAllowed(state, { adulterine = false, y = yearNow(state) } = {}) {
  const c = cc(state);
  if (successionLaw(state)?.family === 'islamic') return false;
  if (c === 'GB') {
    if (stateIdOf(state) === 'GB-SCT') return !adulterine || y >= 1968;
    return adulterine ? y >= 1960 : y >= 1927;
  }
  if (c === 'IE') return adulterine ? y >= 1987 : y >= 1931;
  if (c === 'FR') return !adulterine || y >= 1972;
  if (c === 'DE') return !adulterine || y >= 1970;
  return !adulterine || y >= 1975;
}

/** The war children: where and when a foreign soldier's child was born, and the words used. */
const WAR_CHILD = {
  NO: { from: 1941, to: 1946, p: 0.03, father: 'a German soldier', note: 'In Norway they were called "tyskerunger", and their mothers had their heads shaved in 1945.' },
  DK: { from: 1941, to: 1946, p: 0.01, father: 'a German soldier', note: 'In Denmark the mothers were called "tyskerpiger", German girls.' },
  FR: { from: 1941, to: 1945, p: 0.01, father: 'a German soldier', note: 'In France they were the "enfants de Boches"; at the Liberation their mothers were shorn in the street.' },
  NL: { from: 1941, to: 1945, p: 0.01, father: 'a German soldier', note: 'In the Netherlands the mothers were "moffenmeiden", and shorn at the Liberation.' },
  BE: { from: 1941, to: 1945, p: 0.01, father: 'a German soldier', note: 'In Belgium the children of German fathers were kept quiet about for fifty years.' },
  GB: { from: 1942, to: 1946, p: 0.008, father: 'an American serviceman', note: 'Tens of thousands of GI babies were born in Britain; the US Army discouraged marriage, and most fathers went home.' },
  AU: { from: 1942, to: 1946, p: 0.006, father: 'an American serviceman', note: 'Australia had its own GI babies; most of the fathers sailed home and never wrote.' },
  DE: { from: 1945, to: 1955, p: 0.01, father: 'an Allied soldier of the occupation', note: 'In Germany they were "Besatzungskinder", the occupation children, and the neighbours did not let them forget it.' },
};
/** Where a grandparent's Jewish birth was hidden after the war (and, in the East, under communism). */
const JEWISH_HIDDEN = ['PL', 'HU', 'CZ', 'SK', 'RO', 'DE', 'AT', 'FR', 'NL', 'BE'];
const POST_COMMUNIST = ['PL', 'HU', 'CZ', 'SK', 'RO'];
const OCCUPIED = ['FR', 'NL', 'NO', 'BE', 'DK'];
/**
 * When the old asylums closed. Britain's "care in the community" (the long-stay hospitals emptied
 * 1986–2000); Italy's Basaglia law (1978; the last asylums shut in 1999); American
 * deinstitutionalisation (1960s–80s); Ireland's from 1990. Approximation: elsewhere 1985–2005.
 */
const ASYLUM_CLOSE = { GB: [1986, 2000], IE: [1990, 2010], US: [1965, 1985], IT: [1979, 1999], CA: [1970, 1995], AU: [1985, 2000], NZ: [1985, 2000] };
const ASYLUM_WHY = ['for her nerves', 'after a fit at school (epilepsy, they would say now)', 'as "mentally defective", at fifteen', 'after a baby out of wedlock', 'for "melancholia", after the war'];

/** Bigamy by era, for a father's second marriage. Approximation: prosecutions were most common before divorce was easy. */
function bigamyNote(state, y) {
  const c = cc(state);
  if (c === 'GB' || c === 'IE') return 'His second marriage was bigamous, and void: a crime under the Offences Against the Person Act 1861 (up to seven years), prosecuted most often in the years before divorce was easy.';
  if (c === 'US') return `His second wedding was bigamous, a felony in every state${y < 1970 ? ', and in the days before easy divorce, not a rare one' : ''}. Neither widow knew.`;
  return 'His second marriage was bigamous, and void in law. Neither wife had known.';
}

/* ------------------------------------------------------------------ */
/* At birth                                                            */
/* ------------------------------------------------------------------ */

/** Roll a secret a life is born into (at most one). Exported for tests. */
export function rollBirthSecret(state, rng) {
  const y0 = birthYear(state);
  const c = cc(state);
  const w = WAR_CHILD[c];
  if (w && y0 >= w.from && y0 <= w.to && rng.chance(w.p)) return { kind: 'warChild', father: w.father, told: rng.chance(0.4) };
  if (SISTER_LANDS.includes(c) && y0 >= 1900 && y0 <= 1965 && rng.chance(0.008)) return { kind: 'sisterMother' };
  if (RICH.includes(c) && y0 >= 1960 && rng.chance(0.004)) return { kind: 'donor', told: rng.chance(y0 >= 2000 ? 0.6 : 0.15), open: donorOpen(c, y0 - 1) };
  if (rng.chance(0.012)) return { kind: 'misattributed' };
  if (JEWISH_HIDDEN.includes(c) && y0 >= 1960 && y0 <= 1995 && !jewish(state) && rng.chance(0.01)) return { kind: 'roots', roots: 'jewish' };
  if (c === 'US' && y0 >= 1915 && y0 <= 1995 && ancestryOf(state) === 'white' && rng.chance(0.006)) return { kind: 'roots', roots: 'passing' };
  if ((ANGLO.includes(c) || WEST_EUROPE.includes(c)) && y0 >= 1910 && y0 <= 1980 && rng.chance(0.012)) {
    const [a, b] = ASYLUM_CLOSE[c] ?? [1985, 2005];
    return { kind: 'asylum', gender: rng.chance(0.55) ? 'female' : 'male', why: rng.pick(ASYLUM_WHY), closeYear: Math.max(rng.int(a, b), y0 + 12) };
  }
  if (OCCUPIED.includes(c) && y0 >= 1940 && y0 <= 1995 && rng.chance(0.012)) return { kind: 'collaborator' };
  if (rng.chance(0.01)) return { kind: 'secondFamily', bigamous: rng.chance(0.3) };
  return null;
}

/** Make the family fit a sister-mother: an older sister, and "parents" a generation older. */
export function setUpSisterMother(ctx, secret, rng) {
  const { state } = ctx;
  const gap = rng.int(15, 19);
  let sister = living(state).find((p) => p.relation === 'sibling' && p.gender === 'female' && p.ageOffset >= 15 && p.ageOffset <= 19);
  if (!sister) {
    const n = randomName(rng, 'female');
    sister = { id: rng.id('per_'), firstName: n.firstName, lastName: state.character.lastName, gender: 'female', relation: 'sibling', ageOffset: gap, relationship: rng.int(60, 85), alive: true, income: 0, careerIncome: 0, nationality: cc(state) };
    state.people.list.push(sister);
  }
  for (const p of parentsOf(state)) {
    const min = sister.ageOffset + rng.int(18, 26);
    if (p.ageOffset < min) p.ageOffset = Math.min(min, 58);
  }
  sister.secretMother = true;
  secret.sisterId = sister.id;
}

/* ------------------------------------------------------------------ */
/* Coming out                                                          */
/* ------------------------------------------------------------------ */

const HOW = {
  certificate: 'Sending for your full birth certificate',
  papers: 'Clearing out the house after the funeral',
  deathbed: 'At the end, in the hospital',
  dna: 'The DNA results came back',
  told: 'Your parents told you',
  closure: 'A letter came from the hospital',
  archive: 'In the archives',
  funeral: 'At the funeral',
  child: 'A DNA test',
};

/** Bring a secret to light. Exported for tests. Returns true if it was revealed. */
export function reveal(ctx, secret, how) {
  const { state } = ctx;
  if (!secret || secret.found) return false;
  const rng = rngOf(state, 41);
  const y = yearNow(state);
  secret.found = true;
  secret.how = how;
  secret.year = y;
  const lead = HOW[how] ?? 'One day';
  const mother = parentsOf(state).find((p) => p.relation === 'mother');
  const father = parentsOf(state).find((p) => p.relation === 'father');
  switch (secret.kind) {
    case 'sisterMother': {
      const sis = byId(state, secret.sisterId);
      const name = sis?.firstName ?? 'your sister';
      const at = sis ? sis.ageOffset : 16;
      const line = how === 'certificate' ? `${lead}, you read the line marked "Mother". It said ${name}.` : how === 'dna' ? `${lead}: the website listed ${name} not as your sister but as your parent.` : how === 'deathbed' ? `${lead}, the woman you called Mother told you the truth.` : `${lead}, you found the letters.`;
      ctx.stat('happiness', -6);
      ctx.log(`${line} Your sister ${name} is your mother. She had you at ${at}, and your grandparents raised you as their own so that nobody would know.`, '🗝️', 'milestone');
      if (sis?.alive && !pending(state)) {
        ctx.prompt({ type: 'familySecrets.sister', icon: '🗝️', title: 'Your Sister, Your Mother', text: `${name} is ${ageOf(state, sis)} now. She has never said a word.`, data: { id: sis.id }, options: [
          { id: 'talk', label: `💬 Talk to ${name}` },
          { id: 'quiet', label: '🤐 Keep it to yourself', hint: 'Some families never say it aloud' },
        ] });
      }
      return true;
    }
    case 'misattributed': {
      const dad = father?.firstName ?? 'your father';
      ctx.stat('happiness', -5);
      ctx.log(how === 'deathbed' ? `${lead}, your mother told you: ${dad} was not your biological father. She had never told him either.` : `${lead}: no match with ${dad}'s family, and a close match with strangers. The man who raised you is not your biological father.`, '🧬', 'milestone');
      if (!pending(state)) ctx.prompt({ type: 'familySecrets.father', icon: '🧬', title: 'Not His', text: `You have always been ${dad}'s child. ${how === 'dna' ? 'A half-sibling you never knew existed has sent you a message.' : 'Your mother would not say who.'}`, options: [
        ...(mother?.alive ? [{ id: 'ask', label: '🗣️ Ask your mother' }] : []),
        ...(dnaHere(state) ? [{ id: 'search', label: '🔎 Look for your biological father' }] : []),
        { id: 'let', label: `🫶 ${dad} is your father; let it be` },
      ] });
      return true;
    }
    case 'donor': {
      const c = cc(state);
      const sibs = c === 'US' ? rng.int(4, 40) : rng.int(1, 9);
      if (how === 'told') ctx.log(`Your parents sat you down: you were conceived with a donor's sperm.${secret.open ? ' When you are eighteen the law lets you learn his name.' : ' The donor was anonymous; the clinic promised him that.'}`, '🧬', 'milestone');
      else {
        for (const p of parentsOf(state).filter((x) => x.alive)) p.relationship = clampRel((p.relationship ?? 60) - 6);
        ctx.stat('happiness', -4);
        ctx.log(`${lead}: you are donor-conceived. Your parents never told you. The test matched you with ${sibs} half-sibling${sibs > 1 ? 's' : ''}${c === 'US' ? ', from one donor at one clinic' : ''}.`, '🧬', 'milestone');
      }
      return true;
    }
    case 'warChild': {
      const w = WAR_CHILD[cc(state)];
      ctx.log(`${how === 'told' ? 'Your mother told you when you were small' : lead}: your father was ${secret.father}. ${w?.note ?? ''}`.trim(), '🕊️', 'milestone');
      if (how !== 'told') ctx.stat('happiness', -4);
      return true;
    }
    case 'roots': {
      if (secret.roots === 'jewish') ctx.log(`${how === 'dna' ? `${lead}: about a quarter Ashkenazi Jewish.` : `${lead}, there was a birth certificate in another name.`} Your grandmother was born Jewish. She survived the war on false papers, married, raised her children in the church, and never spoke of it.`, '🕯️', 'milestone');
      else ctx.log(`${how === 'dna' ? `${lead}: part West African.` : `${lead}, an old census page listed your grandfather as "Negro".`} He was born Black in the South, came north, and lived as white for the rest of his life, cutting off everyone he had grown up with. His children never knew.`, '🕯️', 'milestone');
      return true;
    }
    case 'asylum': {
      const n = randomName(rng, secret.gender);
      const ageNow = state.character.age + Math.max(20, (father?.ageOffset ?? 30) - 3);
      const aunt = { id: rng.id('per_'), firstName: n.firstName, lastName: state.character.lastName, gender: secret.gender, relation: secret.gender === 'female' ? 'aunt' : 'uncle', ageOffset: ageNow - state.character.age, relationship: 20, alive: ageNow < 92 && rng.chance(how === 'closure' ? 0.8 : 0.4), income: 0, careerIncome: 0, nationality: cc(state) };
      state.people.list.push(aunt);
      secret.personId = aunt.id;
      const word = secret.gender === 'female' ? 'aunt' : 'uncle';
      ctx.log(`${lead}: you had an ${word}, ${aunt.firstName}, put away in the county asylum ${secret.why}${how === 'closure' ? '. The hospital is closing, and they need a next of kin' : ''}. Nobody in the family ever said the name.${aunt.alive ? '' : ` ${aunt.firstName} had died there, in a grave with a number.`}`, '🏚️', 'milestone');
      return true;
    }
    case 'collaborator': {
      ctx.stat('happiness', -3);
      ctx.log(`${lead}: your grandfather's file from the post-war purge. He had worked for the occupiers, and served a sentence for it. The family story, that he had been a prisoner of war, was not true.`, '📂', 'milestone');
      return true;
    }
    case 'secondFamily': {
      ctx.stat('happiness', -6);
      if (mother?.alive) mother.relationship = clampRel((mother.relationship ?? 60) + 5);
      ctx.log(`${lead}, there was another woman at the back of the church, with two grown children who had ${father?.firstName ?? 'your father'}'s face. For ${rng.int(12, 30)} years he had kept a second family in another town. ${secret.bigamous ? bigamyNote(state, y) : ''}`.trim(), '⚰️', 'milestone');
      return true;
    }
    case 'notYours': {
      const kid = byId(state, secret.childId);
      const sp = spouseOf(state);
      if (!kid) return true;
      ctx.stat('happiness', -10);
      ctx.log(`${lead}: ${kid.firstName} is not your biological child.`, '🧬', 'bad');
      if (!pending(state)) ctx.prompt({ type: 'familySecrets.notYours', icon: '🧬', title: 'Not Yours', text: `${kid.firstName} has been yours for ${Math.max(0, ageOf(state, kid))} years. ${paternityLaw(state)}`, data: { childId: kid.id, spouseId: sp?.id ?? null }, options: [
        { id: 'stay', label: `🫶 ${kid.firstName} is still your child` },
        ...(sp ? [{ id: 'confront', label: `⚡ Confront ${sp.firstName}`, tone: 'danger' }] : []),
      ] });
      return true;
    }
    case 'raisedAsSibling': {
      const kid = byId(state, secret.childId);
      if (!kid?.alive) return true;
      const kind = rng.chance(0.6);
      kid.relationship = clampRel((kid.relationship ?? 50) + (kind ? 8 : -15));
      ctx.log(`${kid.firstName} found out: ${how === 'dna' ? 'a DNA test' : 'the full birth certificate'} named you as mother. ${kind ? `${kid.firstName} came to you and held on for a long time.` : `${kid.firstName} would not speak to you for months: "All those years, and you let me call you my sister."`}`, '🗝️', kind ? 'milestone' : 'bad');
      return true;
    }
    default: return true;
  }
}

/** What the law said about a child who is not the husband's. Approximation: summaries. */
function paternityLaw(state) {
  const c = cc(state);
  if (c === 'FR') return 'In France a DNA test without a court order is itself an offence.';
  if (c === 'US') return 'Some states let a man undo paternity if he acts quickly; most hold him to it for the child\'s sake.';
  if (c === 'GB') return 'In law the child is still yours; the courts look to the child\'s welfare.';
  return 'In law the child is still yours.';
}

/** A DNA test: reveals what genes can. how: 'dna' (your own test) or 'gift'. */
export function takeDnaTest(ctx, { gift = false } = {}) {
  const { state } = ctx;
  const f = secretsOf(state);
  f.tested = yearNow(state);
  if (gift) ctx.log('A DNA kit for Christmas. You spat in the tube and mailed it off.', '🎁', 'info');
  if (cc(state) === 'FR') ctx.log('Strictly, a recreational DNA test is against French law (a fine of €3,750). Tens of thousands of French people send off for one anyway.', '⚖️', 'info');
  let any = false;
  for (const s of f.list) {
    if (s.found) continue;
    if (['misattributed', 'donor', 'sisterMother', 'warChild', 'roots'].includes(s.kind)) any = reveal(ctx, s, 'dna') || any;
    else if (s.kind === 'notYours' && rngOf(state, 7).chance(0.5)) any = reveal(ctx, s, 'child') || any;
  }
  const a = state.adoptee;
  if (a && !a.told) {
    a.told = true;
    a.foundOutAge = state.character.age;
    ctx.stat('happiness', -6);
    ctx.log('The DNA results matched you with no one in your parents\' families, and with a first cousin you had never heard of. You were adopted, and nobody told you.', '🧬', 'bad');
    any = true;
  }
  if (!any) ctx.log(`The results came back: an ethnicity estimate that roughly matched the family story, and ${rngOf(state, 9).int(200, 1500)} distant cousins. No surprises.`, '🧬', 'info');
}

/** The girl's mother takes the baby as her own. Exported for Adoptees' baby-scoop prompt. */
export function raiseAsSibling(ctx, child) {
  const { state } = ctx;
  if (!child) return;
  child.raisedAsSibling = true;
  secretsOf(state).list.push({ kind: 'raisedAsSibling', childId: child.id, found: false });
  const mom = parentsOf(state).find((p) => p.relation === 'mother' && p.alive);
  if (mom) mom.relationship = clampRel((mom.relationship ?? 60) + 5);
  ctx.log(`You were "sent away to an aunt's" for the last months. When you came home, your mother${mom ? `, ${mom.firstName},` : ''} had a new baby, ${child.firstName}, and the neighbours were told so. To the world, ${child.firstName} is your little ${child.gender === 'female' ? 'sister' : 'brother'}.`, '🤫', 'milestone');
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */

function news(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const f = secretsOf(state);
  const touched = (state.adoptions?.relinquished?.length ?? 0) > 0 || Boolean(state.adoptee) || f.list.some((s) => ['sisterMother', 'raisedAsSibling'].includes(s.kind));
  const say = (id, ok, text, icon = '🕊️') => { if (ok && once(state, id)) ctx.log(text, icon, 'milestone'); };
  say('tuam', c === 'IE' && y >= 2014 && touched, 'A local historian in Tuam, Catherine Corless, had found death records for 796 children of the Bon Secours mother-and-baby home, and no graves. In 2017 the Commission confirmed remains in a disused sewage structure.');
  say('ca2018', c === 'CA' && y >= 2018 && touched, 'A Senate committee reported on the forced adoption of babies of unmarried mothers in post-war Canada ("The Shame is Ours") and called for a federal apology.');
  say('gb2022', c === 'GB' && y >= 2022 && touched && stateIdOf(state) !== 'GB-SCT', 'Parliament\'s Joint Committee on Human Rights reported on the forced adoptions of 1949–1976 and called on the government to apologise.');
  say('sct2023', c === 'GB' && y >= 2023 && touched && stateIdOf(state) === 'GB-SCT', 'At Holyrood the First Minister apologised to the mothers and children of Scotland\'s historic forced adoptions.');
  const war = find(state, 'warChild');
  say('no2000', c === 'NO' && y >= 2000 && war?.found, 'In his New Year speech the Prime Minister apologised to Norway\'s war children for how the country had treated them. A compensation scheme followed in 2005.');
  say('donorGB', c === 'GB' && y >= 2023 && find(state, 'donor')?.found, 'The first children conceived after the end of donor anonymity (April 2005) turned eighteen, and could ask the HFEA for their donor\'s name.', '🧬');
}

function yearly(ctx, rng) {
  const { state } = ctx;
  const f = secretsOf(state);
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  if (pending(state)) return;
  for (const s of f.list) {
    if (s.found) continue;
    switch (s.kind) {
      case 'warChild': if (s.told && age === 7) reveal(ctx, s, 'told'); break;
      case 'donor': if (s.told && age === 10) reveal(ctx, s, 'told'); break;
      case 'sisterMother': if (age >= 16 && age <= 30 && y >= 1930 && rng.chance(0.03)) reveal(ctx, s, 'certificate'); break;
      case 'asylum': if (y === s.closeYear && age >= 14) reveal(ctx, s, 'closure'); break;
      case 'collaborator': if (age >= 18 && rng.chance(c === 'FR' && y >= 2016 ? 0.05 : c === 'NL' && y >= 2025 ? 0.08 : 0.005)) reveal(ctx, s, 'archive'); break;
      case 'roots': if (s.roots === 'jewish' && POST_COMMUNIST.includes(c) && y >= 1990 && age >= 16 && rng.chance(0.03)) reveal(ctx, s, 'deathbed'); break;
      case 'notYours': { const k = byId(state, s.childId); if (k?.alive && dnaHere(state) && ageOf(state, k) >= 18 && rng.chance(0.03)) reveal(ctx, s, 'child'); break; }
      case 'raisedAsSibling': { const k = byId(state, s.childId); if (k?.alive && ageOf(state, k) >= 16 && ageOf(state, k) <= 45 && rng.chance(0.02 + (dnaHere(state) ? 0.04 : 0))) reveal(ctx, s, dnaHere(state) && rng.chance(0.5) ? 'dna' : 'certificate'); break; }
      default: break;
    }
    if (pending(state)) return;
  }
  if (!f.tested && dnaHere(state) && age >= 25 && age <= 80 && rng.chance(0.03)) takeDnaTest(ctx, { gift: true });
}

/** A parent's (or the sister-mother's) death: papers, confessions, the other family at the funeral. */
function onDeath(ctx, person) {
  const { state } = ctx;
  if (!state.character?.alive || !state.familySecrets) return;
  const rng = rngOf(state, 77);
  const rel = person.relation;
  const isParent = rel === 'mother' || rel === 'father';
  for (const s of state.familySecrets.list) {
    if (s.found) continue;
    const k = s.kind;
    if (k === 'secondFamily' && rel === 'father' && rng.chance(0.85)) reveal(ctx, s, 'funeral');
    else if (k === 'misattributed' && rel === 'mother' && (person.diedAge ?? 0) >= 55 && rng.chance(0.3)) reveal(ctx, s, 'deathbed');
    else if (k === 'sisterMother' && (isParent || person.secretMother) && rng.chance(0.35)) reveal(ctx, s, rel === 'mother' ? 'deathbed' : 'papers');
    else if (isParent && ['asylum', 'roots', 'collaborator', 'warChild'].includes(k) && rng.chance(0.25)) reveal(ctx, s, 'papers');
  }
}

/** Born outside marriage, in the years when it carried a name. */
function birthStigma(ctx, child) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (y >= 1970 || !(ANGLO.includes(c) || WEST_EUROPE.includes(c)) || !once(state, 'stigma')) return;
  const word = c === 'FR' ? '"enfant naturel"' : c === 'DE' ? '"unehelich"' : '"illegitimate"';
  ctx.log(`${child.firstName} was registered with the father's space left blank: ${word}, in the words of the day.${c === 'GB' && y >= 1947 ? ' At least the short birth certificate, without parents\' names (from 1947), would spare the child at school and at work.' : ' The word would follow the child through school and every form.'}`, '📜', 'warn');
}

export const FamilySecretsResolvers = {
  sister(ctx, data, optionId) {
    const sis = byId(ctx.state, data.id);
    if (!sis) return;
    if (optionId === 'quiet') { ctx.stat('stress', 3); return ctx.log('You said nothing. At Christmas you watched her across the table, and she watched you.', '🤐', 'info'); }
    const warm = rngOf(ctx.state, 3).chance(0.7);
    sis.relationship = clampRel((sis.relationship ?? 60) + (warm ? 15 : -10));
    ctx.log(warm ? `${sis.firstName} cried. She had been fifteen, and they had told her it was for the best. "I was always there. I just couldn't say."` : `${sis.firstName} went white and said it was nobody's business now. It was a long time before you spoke again.`, '💬', warm ? 'good' : 'bad');
  },
  father(ctx, _d, optionId) {
    const { state } = ctx;
    const rng = rngOf(state, 5);
    const mother = parentsOf(state).find((p) => p.relation === 'mother' && p.alive);
    if (optionId === 'ask' && mother) {
      mother.relationship = clampRel((mother.relationship ?? 60) - 10);
      return ctx.log(`${mother.firstName} told you, in the end: ${rng.pick(['a man she knew before the wedding', 'a summer, a mistake, a man who moved away', 'someone from work, long dead now'])}. "Your father is the man who raised you. Don't you ever tell him."`, '🗣️', 'info');
    }
    if (optionId === 'search') {
      if (rng.chance(0.55)) { ctx.stat('happiness', 3); return ctx.log('The half-siblings\' family trees led to one man. He was old, and surprised, and kind on the phone. You met once, and exchanged Christmas cards after that.', '🔎', 'good'); }
      return ctx.log('The matches led to a man who had died some years ago. His children did not answer your message.', '🔎', 'warn');
    }
    ctx.stat('happiness', 2);
    return ctx.log('Genes are one thing. You decided the man who taught you to ride a bicycle is your father, and that is that.', '🫶', 'good');
  },
  notYours(ctx, data, optionId) {
    const { state } = ctx;
    const kid = byId(state, data.childId);
    const sp = data.spouseId ? byId(state, data.spouseId) : null;
    if (optionId === 'confront' && sp) {
      sp.relationship = clampRel((sp.relationship ?? 60) - 35);
      markFault(state, 'them');
      ctx.stat('stress', 10);
      return ctx.log(`${sp.firstName} did not deny it. An affair, years ago; ${sp.gender === 'female' ? 'she' : 'they'} had hoped it would never matter. The marriage may not survive it.`, '⚡', 'bad');
    }
    if (kid) kid.relationship = clampRel((kid.relationship ?? 60) + 5);
    if (sp) sp.relationship = clampRel((sp.relationship ?? 60) - 15);
    ctx.log(`You said nothing to ${kid?.firstName ?? 'the child'}. You read the bedtime stories; you are the father.`, '🫶', 'info');
  },
  hide(ctx, data, optionId) {
    const child = byId(ctx.state, data.childId);
    if (!child) return;
    if (optionId === 'family') return raiseAsSibling(ctx, child);
    for (const p of parentsOf(ctx.state).filter((x) => x.alive)) p.relationship = clampRel((p.relationship ?? 60) - 10);
    ctx.log('You kept the baby, and kept your head up. The whispers at church were the price.', '👶', 'warn');
  },
};

export const FamilySecretsActions = {
  /** Send off a DNA kit (once in a life). */
  dnaTest(ctx) {
    const { state } = ctx;
    if (!dnaHere(state) || state.character.age < 16) return ctx.toast('No such test yet', 'warn');
    if (secretsOf(state).tested) return ctx.toast('You have already tested', 'warn');
    if (yearlyCount(state, 'familySecrets.dna')) return;
    bumpYearly(state, 'familySecrets.dna');
    if (!ctx.spend(dnaCost(state), 'DNA test kit')) return ctx.toast('You can\'t afford the kit', 'warn');
    takeDnaTest(ctx);
  },
};

export const FamilySecretsModule = {
  id: 'familySecrets',
  order: 9.8,
  setup(engine) {
    engine.bus.on('people:died', ({ ctx, person }) => { if (ctx?.state && person) onDeath(ctx, person); });
    engine.bus.on('people:born', ({ ctx, person, adopted }) => {
      const state = ctx?.state;
      if (!state?.character || adopted || !person || person.relation !== 'child') return;
      const y = yearNow(state);
      const e = state.people?.expecting;
      // A man's child that may not be his.
      const sp = spouseOf(state);
      if (state.character.gender === 'male' && sp && !e?.via && rngOf(state, person.ageOffset + 11).chance(0.012)) {
        secretsOf(state).list.push({ kind: 'notYours', childId: person.id, found: false });
      }
      if (sp || state.character.gender !== 'female' || e?.via) return;
      birthStigma(ctx, person);
      // A girl's baby, raised by her mother as her own (outside the baby-scoop years, which Adoptees.js asks about).
      const mom = parentsOf(state).find((p) => p.relation === 'mother' && p.alive);
      if (state.character.age > 21 || !mom || ageOf(state, mom) > 52 || y < 1900 || y > 1969 || !SISTER_LANDS.includes(cc(state)) || babyScoop(state) || pending(state)) return;
      ctx.prompt({ type: 'familySecrets.hide', icon: '🤫', title: 'Nobody Need Know', text: `You are ${state.character.age}, unmarried, with a baby. Your mother, ${mom.firstName}, has a plan: she will say the baby is hers.`, data: { childId: person.id }, options: [
        { id: 'family', label: `🤫 Let ${mom.firstName} raise it as her own` },
        { id: 'keep', label: '👶 Raise your child yourself', hint: 'The town will talk' },
      ] });
    });
    // Legitimation: a child born outside marriage, when its parents marry.
    engine.bus.on('people:married', ({ ctx, personId }) => {
      const state = ctx?.state;
      if (!state?.people || !personId) return;
      for (const k of people(state).filter((p) => p.relation === 'child' && p.alive && p.bornOutside && p.otherParentId === personId)) {
        if (!legitimationAllowed(state, { adulterine: k.bornOutside === 'adulterine' })) continue;
        k.legitimatedFrom = k.bornOutside;
        delete k.bornOutside;
        k.legitimated = yearNow(state);
        ctx.log(`By your marriage ${k.firstName} was legitimated in law: the same rights as a child born in wedlock.`, '📜', 'good');
      }
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.people || !state.character.alive) return;
    const f = secretsOf(state);
    const rng = rngOf(state);
    if (!f.rolled) {
      f.rolled = true;
      if (state.era && state.character.age <= 1 && !state.adoptee) {
        const s = rollBirthSecret(state, rng);
        if (s) {
          s.found = false;
          if (s.kind === 'sisterMother') setUpSisterMother(ctx, s, rng);
          f.list.push(s);
        }
      }
    }
    yearly(ctx, rng);
    news(ctx);
  },
  actions: FamilySecretsActions,
  resolvers: FamilySecretsResolvers,
};
