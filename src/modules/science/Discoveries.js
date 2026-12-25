/**
 * At the bench when history happened: careers that live through real discoveries, as a member
 * of the team rather than the famous name. A biochemist in Toronto in 1921, a technician in
 * Oxford's penicillin team, a physicist at Bell Labs in 1947, a crystallographer at King's in
 * 1952, a virologist in Pittsburgh in 1954, a programmer at UCLA in 1969, one of three thousand
 * names on the Higgs paper in 2012.
 *
 *   The offer    In the right field, country and years, a group doing the work wants you.
 *   The years    Long nights, rival groups, a boss who takes the credit, the moment it works.
 *   The day      The result goes public on its real date. Your name is on the paper, or in the
 *                acknowledgements. History's prize goes where it went.
 *   Who gets in  Women and the institutions that shut them out: the Royal Society elected its
 *                first women Fellows in 1945, the French Academy of Sciences in 1979; Cambridge
 *                gave women full degrees only in 1948; American universities' anti-nepotism rules
 *                kept scientist wives off the faculty. In Germany, the civil service law of April
 *                1933 threw Jewish scientists out of their posts.
 *
 * state.discoveries = { joined: { id: { year, credit } }, offered: { id: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { leaveJob } from '../career/CareerEngine.js';

const cc = (s) => s.character.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 61027 + state.character.age * 1973 + salt + 0xd15c) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);

/** Jobs from which you could be on a research team. */
export const BENCH_PROFESSIONS = ['research', 'nationalLab', 'university', 'college', 'medical', 'engineering', 'electricalEng', 'chemicalEng', 'mechanicalEng', 'aerospaceEng', 'nuclearEng', 'tech', 'pharmacy', 'publicHealth', 'dataScience'];
const BIO = ['biology', 'chemistry', 'nursing', 'agriculture'];
const PHYS = ['physics', 'mathematics', 'engineering'];
const CS = ['computerScience', 'mathematics', 'engineering', 'physics'];
const CERN = ['CH', 'FR', 'DE', 'GB', 'IT', 'ES', 'NL', 'BE', 'SE', 'NO', 'DK', 'AT', 'PL', 'PT', 'GR', 'FI', 'CZ', 'HU', 'IL', 'US', 'JP', 'RU', 'IN', 'CN'];

/**
 * from–to: the years the work ran; the result went public in `to`. where: the institution per
 * country. credit: what history recorded (public facts only). sidelined: what history did to
 * the people who weren't named.
 */
export const DISCOVERIES = {
  radium: { name: 'Radium and polonium', icon: '☢️', from: 1898, to: 1902, countries: ['FR'], majors: ['physics', 'chemistry'], where: { FR: 'the École de physique et chimie industrielles in Paris' }, work: 'tonnes of pitchblende boiled down in a leaking shed', credit: 'The Nobel Prize in Physics for 1903 went to Henri Becquerel and Pierre and Marie Curie.', hazard: 'radiation' },
  draper: { name: 'The Henry Draper star catalogue', icon: '🔭', from: 1886, to: 1918, countries: ['US'], majors: ['physics', 'mathematics'], where: { US: 'the Harvard College Observatory' }, work: 'classifying the spectra of hundreds of thousands of stars from glass plates, at a computer\'s wage', credit: 'The catalogue was published from 1918; the women who made it were paid as "computers".' },
  insulin: { name: 'Insulin', icon: '💉', from: 1921, to: 1922, countries: ['CA'], majors: BIO, where: { CA: 'the University of Toronto' }, work: 'dog experiments, failed extracts, and a purification that finally worked', credit: 'The Nobel Prize for 1923 went to Frederick Banting and J. J. R. Macleod, who shared it with their colleagues amid a bitter fight over credit.' },
  fission: { name: 'Nuclear fission', icon: '⚛️', from: 1935, to: 1938, countries: ['DE'], majors: ['chemistry', 'physics'], where: { DE: 'the Kaiser Wilhelm Institute for Chemistry in Berlin' }, work: 'bombarding uranium with neutrons and finding barium where nobody expected it', credit: 'The Nobel Prize in Chemistry for 1944 went to Otto Hahn alone; Lise Meitner, driven into exile in 1938, was left out.' },
  penicillin: { name: 'Penicillin', icon: '🧫', from: 1939, to: 1941, countries: ['GB'], majors: BIO, where: { GB: 'the Sir William Dunn School of Pathology in Oxford' }, work: 'growing mould in bedpans and milk churns, with a team of young women hired as "penicillin girls"', credit: 'The Nobel Prize for 1945 went to Alexander Fleming, Howard Florey and Ernst Chain.' },
  penicillinUS: { name: 'Mass-produced penicillin', icon: '🏭', from: 1941, to: 1944, countries: ['US'], majors: [...BIO, 'chemicalEng'], where: { US: 'the Department of Agriculture\'s Northern Regional Research Laboratory in Peoria' }, work: 'corn steep liquor, a mouldy cantaloupe from the market and deep-tank fermentation', credit: 'By D-Day American plants were making enough penicillin for every Allied casualty.' },
  streptomycin: { name: 'Streptomycin', icon: '🧪', from: 1943, to: 1944, countries: ['US'], majors: BIO, where: { US: 'the agricultural college at Rutgers' }, work: 'screening soil microbes, one dish at a time, for anything that killed tuberculosis', credit: 'The Nobel Prize for 1952 went to Selman Waksman; a graduate student\'s lawsuit over credit and royalties was settled in 1950.', royalties: true },
  eniac: { name: 'ENIAC, the electronic computer', icon: '🧮', from: 1943, to: 1946, countries: ['US'], majors: CS, where: { US: 'the Moore School of Electrical Engineering in Philadelphia' }, work: 'eighteen thousand vacuum tubes and a programme set by hand with cables and switches', credit: 'ENIAC was unveiled in February 1946; the women who programmed it were left out of the photographs\' captions.' },
  transistor: { name: 'The transistor', icon: '🔌', from: 1945, to: 1947, countries: ['US'], majors: ['physics', 'engineering', 'chemistry'], where: { US: 'Bell Telephone Laboratories in Murray Hill, New Jersey' }, work: 'germanium, gold foil and a paper clip, and a December afternoon when it amplified', credit: 'The Nobel Prize in Physics for 1956 went to John Bardeen, Walter Brattain and William Shockley.' },
  baby: { name: 'The stored-program computer', icon: '💾', from: 1946, to: 1948, countries: ['GB'], majors: CS, where: { GB: 'the University of Manchester' }, work: 'a cathode-ray tube that remembered, and a first program that ran in June 1948', credit: 'The Manchester Baby ran the world\'s first stored program on 21 June 1948.' },
  dna: { name: 'The structure of DNA', icon: '🧬', from: 1951, to: 1953, countries: ['GB'], majors: [...BIO, 'physics'], where: { GB: 'the Cavendish Laboratory and King\'s College London' }, work: 'X-ray photographs of DNA fibres, cardboard models and a rivalry between two labs', credit: 'The Nobel Prize for 1962 went to Francis Crick, James Watson and Maurice Wilkins. Rosalind Franklin, whose photographs were the key, had died in 1958.' },
  polio: { name: 'The polio vaccine', icon: '💉', from: 1948, to: 1955, countries: ['US'], majors: BIO, where: { US: 'the Virus Research Laboratory at the University of Pittsburgh' }, work: 'monkey kidney cells, formaldehyde and the biggest field trial in history: 1.8 million "Polio Pioneers"', credit: 'On 12 April 1955 the vaccine was declared safe and effective. It was never patented.' },
  pill: { name: 'The contraceptive pill', icon: '💊', from: 1953, to: 1960, countries: ['US'], majors: BIO, where: { US: 'the Worcester Foundation for Experimental Biology' }, work: 'synthetic progestins, rabbit trials and the first human trials', credit: 'The FDA approved the first oral contraceptive in 1960.' },
  laser: { name: 'The laser', icon: '🔦', from: 1958, to: 1960, countries: ['US'], majors: ['physics', 'engineering'], where: { US: 'Hughes Research Laboratories in Malibu' }, work: 'a ruby rod, a coiled photographer\'s flash lamp and a beam brighter than the sun', credit: 'The first laser fired in May 1960, and was called "a solution looking for a problem".' },
  pulsars: { name: 'Pulsars', icon: '📡', from: 1965, to: 1968, countries: ['GB'], majors: PHYS, where: { GB: 'the Mullard Radio Astronomy Observatory in Cambridge' }, work: 'four acres of wire antenna and miles of chart paper, and a bit of "scruff" that pulsed every 1.3 seconds', credit: 'The Nobel Prize in Physics for 1974 went to Antony Hewish and Martin Ryle; the graduate student who spotted the signal, Jocelyn Bell, was not included.' },
  arpanet: { name: 'The ARPANET', icon: '🖧', from: 1968, to: 1969, countries: ['US'], majors: CS, where: { US: 'UCLA, the Stanford Research Institute and Bolt Beranek and Newman' }, work: 'interface message processors the size of refrigerators, and a login that crashed after "LO"', credit: 'On 29 October 1969 the first message passed between UCLA and SRI.' },
  smallpox: { name: 'Smallpox eradication', icon: '🌍', from: 1967, to: 1977, countries: ['*'], majors: [...BIO, 'nursing'], professions: ['medical', 'publicHealth', 'research', 'nursing'], where: { '*': 'the World Health Organization\'s Intensified Eradication Programme' }, work: 'ring vaccination with bifurcated needles, village by village, case by case', credit: 'The last natural case was in Somalia in 1977; the world was declared free of smallpox in 1980.' },
  recombinant: { name: 'Recombinant DNA', icon: '✂️', from: 1972, to: 1974, countries: ['US'], majors: BIO, where: { US: 'Stanford and the University of California, San Francisco' }, work: 'cutting genes with restriction enzymes and splicing them into bacteria', credit: 'The Cohen–Boyer patents earned their universities hundreds of millions of dollars in licences.', patent: true },
  ivf: { name: 'In vitro fertilisation', icon: '👶', from: 1968, to: 1978, countries: ['GB'], majors: BIO, professions: ['medical', 'research', 'university', 'nursing'], where: { GB: 'Oldham General Hospital and the Cambridge Physiological Laboratory' }, work: 'a decade of failed embryo transfers, unpaid nights and public outrage', credit: 'The first IVF baby was born in Oldham on 25 July 1978. The 2010 Nobel Prize went to Robert Edwards; the embryologist Jean Purdy was long left off the plaque.' },
  web: { name: 'The World Wide Web', icon: '🌐', from: 1989, to: 1991, countries: ['CH', 'FR'], majors: CS, where: { CH: 'CERN in Geneva', FR: 'CERN, across the border in Geneva' }, work: 'hypertext on a NeXT computer, and a proposal marked "vague but exciting"', credit: 'The Web went public in August 1991, and CERN put it in the public domain in 1993.' },
  genome: { name: 'The human genome', icon: '🧬', from: 1990, to: 2003, countries: ['US', 'GB', 'FR', 'DE', 'JP', 'CN'], majors: [...BIO, 'computerScience'], where: { US: 'a Human Genome Project sequencing centre', GB: 'the Sanger Centre at Hinxton', FR: 'Genoscope at Évry', DE: 'a German Human Genome Project centre', JP: 'the RIKEN Genomic Sciences Center', CN: 'the Beijing Genomics Institute' }, work: 'sequencing machines running day and night, and a race with a private company', credit: 'The draft was announced in June 2000 and the genome declared complete in April 2003.' },
  higgs: { name: 'The Higgs boson', icon: '⚛️', from: 2008, to: 2012, countries: CERN, majors: PHYS, where: { '*': 'the ATLAS and CMS experiments at CERN' }, work: 'night shifts in the control room and petabytes of collisions', credit: 'On 4 July 2012 CERN announced a new particle. The 2013 Nobel Prize went to Peter Higgs and François Englert, who had predicted it in 1964.' },
  crispr: { name: 'CRISPR gene editing', icon: '✂️', from: 2011, to: 2012, countries: ['US', 'SE', 'AT', 'DE'], majors: BIO, where: { US: 'the University of California, Berkeley', SE: 'Umeå University', AT: 'the University of Vienna', DE: 'the Helmholtz Centre for Infection Research' }, work: 'a bacterial immune system turned into programmable molecular scissors', credit: 'The 2020 Nobel Prize in Chemistry went to Emmanuelle Charpentier and Jennifer Doudna; a patent war with the Broad Institute ran for a decade.', patent: true },
  ligo: { name: 'Gravitational waves', icon: '🌊', from: 2014, to: 2016, countries: ['US', 'GB', 'DE', 'IT', 'FR', 'IN', 'AU'], majors: PHYS, where: { US: 'the LIGO observatories', '*': 'the LIGO–Virgo collaboration' }, work: 'mirrors held still to a thousandth of a proton\'s width, and a chirp in September 2015', credit: 'The detection was announced in February 2016; the 2017 Nobel Prize went to Rainer Weiss, Barry Barish and Kip Thorne.' },
  mrna: { name: 'The mRNA vaccines', icon: '💉', from: 2020, to: 2021, countries: ['DE', 'US', 'GB'], majors: BIO, where: { DE: 'BioNTech in Mainz', US: 'Moderna in Cambridge, Massachusetts', GB: 'the Oxford vaccine group (the AstraZeneca vaccine)' }, work: 'a vaccine designed in a weekend in January 2020 and tested at a speed nobody thought possible', credit: 'The first vaccines were authorised in December 2020; the 2023 Nobel Prize went to Katalin Karikó and Drew Weissman for the mRNA work behind them.' },
};

export const discoveriesOf = (state) => state.discoveries ?? { joined: {}, offered: {} };
const ensure = (state) => (state.discoveries ??= { joined: {}, offered: {} });
const placeOf = (d, c) => d.where[c] ?? d.where['*'] ?? Object.values(d.where)[0];
const woman = (state) => state.character.gender === 'female';
const majorsHeld = (state) => (state.education?.degrees ?? []).map((g) => g.major).filter(Boolean);

/** Is this discovery's team open to you now (field, country, job, years)? */
export function discoveryOpen(state, id, y = yearNow(state)) {
  const d = DISCOVERIES[id];
  const job = state.career?.job;
  if (!d || !job || y < d.from || y >= d.to) return false;
  if (!d.countries.includes('*') && !d.countries.includes(cc(state))) return false;
  if (!(d.professions ?? BENCH_PROFESSIONS).includes(job.professionId)) return false;
  return majorsHeld(state).some((m) => d.majors.includes(m));
}
/** The team you are on now, if any. */
export const activeDiscovery = (state) => Object.entries(discoveriesOf(state).joined).find(([id, j]) => !j.credit && DISCOVERIES[id])?.[0] ?? null;

const YEAR_EVENTS = [
  { id: 'nights', icon: '🌙', title: 'Nights in the Lab', text: (d) => `The work on ${d.name.toLowerCase()} runs into the small hours. ${d.work[0].toUpperCase()}${d.work.slice(1)}.`, options: [{ id: 'push', label: '🔥 Push on', hint: 'Faster; harder on you' }, { id: 'pace', label: '🛌 Keep sane hours' }] },
  { id: 'rival', icon: '🏁', title: 'A Rival Group', text: (d) => `Word comes that another group is close on ${d.name.toLowerCase()}. Your chief wants everything written up now.`, options: [{ id: 'rush', label: '✍️ Write it up', hint: 'Risky if it isn\'t ready' }, { id: 'check', label: '🔬 Check it once more' }] },
  { id: 'boss', icon: '🎤', title: 'Your Chief Gives a Talk', text: () => 'At a meeting, your chief presents your results as the group\'s, without your name.', options: [{ id: 'speak', label: '🙋 Speak up afterwards' }, { id: 'quiet', label: '🤐 Let it go; it\'s how labs work' }] },
];

function offer(ctx, id) {
  const { state } = ctx;
  const d = DISCOVERIES[id];
  ensure(state).offered[id] = yearNow(state);
  ctx.prompt({
    type: 'discoveries.offer', icon: d.icon, title: `A Place on the Team: ${d.name}`,
    text: `A group at ${placeOf(d, cc(state))} needs someone with your training: ${d.work}. Nobody knows yet whether it will work.`,
    options: [{ id: 'join', label: '🔬 Join them', hint: 'A few hard years; maybe history' }, { id: 'no', label: '🙅 Stay with your own work' }],
    data: { id },
  });
}

function conclude(ctx, id) {
  const { state } = ctx;
  const d = DISCOVERIES[id];
  const j = ensure(state).joined[id];
  const rng = sideRng(state, 0x77);
  // Before the 1970s a woman's name was far likelier to end up in the acknowledgements.
  const sideline = (woman(state) && yearNow(state) < 1975 ? 0.5 : 0.15) - (j.spoke ? 0.1 : 0) + (j.rushed ? 0.05 : 0);
  j.credit = rng.chance(sideline) ? 'acknowledged' : 'author';
  state.science ??= { grant: null, papers: 0, unfunded: 0, scooped: 0 };
  state.science.papers = (state.science.papers ?? 0) + 1;
  state.science.citations = (state.science.citations ?? 0) + (j.credit === 'author' ? rng.int(400, 1500) : 0);
  ctx.emit('news:story', { tier: 'world', headline: `${d.name}: ${d.credit.split(';')[0].split('. ')[0]}`, weight: 7, icon: d.icon });
  if (j.credit === 'author') {
    ctx.emit('fame:buzz', { amount: 6 });
    ctx.stat('happiness', 10);
    ctx.log(`${d.name}: it worked, and your name is on the paper. ${d.credit}`, d.icon, 'milestone');
  } else {
    ctx.stat('happiness', -4);
    ctx.log(`${d.name}: it worked, and you were thanked in the acknowledgements${woman(state) && yearNow(state) < 1975 ? ', like most of the women in the lab' : ''}. ${d.credit}`, d.icon, 'warn');
  }
  if (state.career.job) state.career.job.performance = Math.min(100, (state.career.job.performance ?? 50) + 8);
  if (d.hazard === 'radiation') { ctx.stat('health', -8); ctx.log('Your fingertips are cracked and scarred from handling the stuff. Nobody yet knows what it does to a body.', '☢️', 'warn'); }
  if (d.royalties && !pending(state, 'discoveries.royalties')) {
    ctx.prompt({
      type: 'discoveries.royalties', icon: '⚖️', title: 'The Patent and the Royalties',
      text: `The patent on ${d.name.toLowerCase()} names your professor, and the royalties are pouring in. Your own notebooks show the work was yours too.`,
      options: [{ id: 'sue', label: '⚖️ Sue for credit and a share of the royalties', hint: 'It will end your career in that department' }, { id: 'no', label: '🤐 Keep quiet' }],
      data: { id },
    });
  }
  if (d.patent && j.credit === 'author') {
    const share = ctx.today(rng.int(20, 120) * 1000);
    ctx.earn(share, `Inventor's share of university licence income — ${d.name}`);
    ctx.log(`Your institution patented the work, and as a named inventor you get a share of the licence income: $${share.toLocaleString()} this year.`, '📜', 'good');
  }
}

/** Women barred and Jewish scientists purged: the gates around the bench, once each. */
function accessTick(ctx) {
  const { state } = ctx;
  const job = state.career.job;
  if (!job || !BENCH_PROFESSIONS.includes(job.professionId)) return;
  const y = yearNow(state);
  const c = cc(state);
  const seen = (state.discoveries ??= { joined: {}, offered: {} }).seen ??= {};
  const faith = state.community?.faith?.traditionId ?? '';
  if (c === 'DE' && y >= 1933 && y < 1939 && /jewish/i.test(faith) && !seen.purge) {
    seen.purge = y;
    ctx.log('The Law for the Restoration of the Professional Civil Service (April 1933) has thrown Jewish scholars out of their posts, and you with them. In Britain, the new Academic Assistance Council is finding places for refugees.', '🚫', 'bad');
    leaveJob(ctx, 'fired', { fired: true });
    return;
  }
  if (!woman(state)) return;
  if (c === 'GB' && y < 1948 && ['university', 'college', 'research'].includes(job.professionId) && !seen.cambridge) {
    seen.cambridge = y;
    ctx.log('Cambridge still won\'t give women full degrees or membership of the university (it gives way in 1948); the Royal Society has never elected a woman (it does in 1945).', '🚪', 'warn');
  } else if (c === 'US' && y >= 1920 && y < 1972 && ['university', 'college'].includes(job.professionId) && state.people?.list?.some((p) => p.relation === 'spouse' && p.alive !== false && ['university', 'college'].includes(p.job?.professionId)) && !seen.nepotism) {
    seen.nepotism = y;
    ctx.stat('happiness', -4);
    ctx.log('The university\'s anti-nepotism rule says a husband and wife can\'t both hold faculty posts. You are kept on as an unpaid "research associate".', '🚪', 'bad');
  } else if (y < 1970 && !seen.pay) {
    seen.pay = y;
    ctx.log('You are paid less than the men beside you at the bench, and the senior posts are not advertised to women. Everyone says that is simply how it is.', '⚖️', 'warn');
  }
}

export const DiscoveriesModule = {
  id: 'discoveries',
  order: 31.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.legal?.incarceration || state.character.age < 18) return;
    accessTick(ctx);
    const y = yearNow(state);
    const rng = sideRng(state);
    const active = activeDiscovery(state);
    if (active) {
      const d = DISCOVERIES[active];
      // Off the bench: you left the job, so the team went on without you.
      if (!state.career.job) { delete state.discoveries.joined[active]; return ctx.log(`You left the team working on ${d.name.toLowerCase()}. They carried on without you.`, '🚪', 'muted'); }
      if (y >= d.to) return conclude(ctx, active);
      if (rng.chance(0.45) && !pending(state, 'discoveries.event')) {
        const e = rng.pick(YEAR_EVENTS);
        ctx.prompt({ type: 'discoveries.event', icon: e.icon, title: e.title, text: e.text(d), options: e.options, data: { id: active, eventId: e.id } });
      }
      return;
    }
    if (!state.career.job || pending(state, 'discoveries.offer')) return;
    const open = Object.keys(DISCOVERIES).filter((id) => !discoveriesOf(state).offered[id] && discoveryOpen(state, id, y));
    if (open.length && rng.chance(0.3)) offer(ctx, rng.pick(open));
  },
  resolvers: {
    offer(ctx, data, optionId) {
      const d = DISCOVERIES[data.id];
      if (!d) return;
      if (optionId !== 'join') return ctx.log(`You turned down a place on the ${d.name.toLowerCase()} team. Years later, you would read about it in the papers.`, '🙅', 'muted');
      ensure(ctx.state).joined[data.id] = { year: yearNow(ctx.state) };
      ctx.stat('stress', 3);
      ctx.log(`You joined the team at ${placeOf(d, cc(ctx.state))}: ${d.work}.`, d.icon, 'good');
    },
    event(ctx, data, optionId) {
      const { state } = ctx;
      const j = discoveriesOf(state).joined[data.id];
      if (!j) return;
      switch (`${data.eventId}.${optionId}`) {
        case 'nights.push': ctx.stat('stress', 6); ctx.stat('health', -2); j.pushed = true; return ctx.log('You lived in the lab. It moved faster.', '🌙', 'info');
        case 'nights.pace': ctx.stat('happiness', 2); return ctx.log('You kept sane hours and slept at home.', '🛌');
        case 'rival.rush': j.rushed = true; ctx.stat('stress', 4); return ctx.log('You wrote through a weekend. The draft went off with holes in it.', '✍️', 'warn');
        case 'rival.check': return ctx.log('You checked again. It held.', '🔬', 'good');
        case 'boss.speak': j.spoke = true; ctx.stat('stress', 3); return ctx.log('You said, politely, that the figures were yours. Your chief looked surprised, then nodded.', '🙋', 'info');
        default: ctx.stat('happiness', -2); return ctx.log('You let it go. Everyone does.', '🤐', 'muted');
      }
    },
    royalties(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'sue') return ctx.log('You kept quiet. The royalties went where the name on the patent was.', '🤐', 'muted');
      ctx.spend(ctx.today(20000), 'Lawsuit over credit and royalties', { allowDebt: true });
      ctx.stat('stress', 10);
      const rng = sideRng(state, 0x5e7);
      if (rng.chance(0.6)) {
        const sum = ctx.today(rng.int(60, 140) * 1000);
        ctx.earn(sum, 'Royalty settlement');
        ctx.log(`The university settled: you are named a co-discoverer, with $${sum.toLocaleString()} and a small share of the royalties. No department in the field will touch you now.`, '⚖️', 'milestone');
      } else ctx.log('You lost. The patent stays in your professor\'s name, and the field closes ranks.', '⚖️', 'bad');
      if (state.career.job) state.career.job.performance = Math.max(0, (state.career.job.performance ?? 50) - 25);
    },
  },
};
