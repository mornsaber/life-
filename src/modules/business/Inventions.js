/**
 * Inventions and patents: tinker in the garage, file a patent, then decide
 * what it's for.
 *
 *  - Develop: pick a field; each year costs money and moves the prototype on
 *    (faster and better with smarts). Some never work.
 *  - Patent: file it (a fee, a wait, and an examiner who may say no) — or give
 *    it away as open hardware.
 *  - Commercialise: license it for yearly royalties, sell it outright, or
 *    build a company around it (the next business you start gets the patent).
 *  - Fights: big companies infringe (sue or settle into a licence) and patent
 *    trolls sue you. Patents run 20 years, then anyone can use them.
 *
 * state.inventions = { projects: [...], patents: [...], founding: patentId | null }
 */
import { Random } from '../../core/Random.js';
import { priceLevel } from '../world/Countries.js';
import { inventionInEra, yearNow } from '../world/Eras.js';
import { patentOfficeOf, employerClaim } from '../science/PatentOffices.js';
import { leaveJob } from '../career/CareerEngine.js';

export const FIELDS = {
  kitchen: { label: '🍳 Kitchen gadget', cost: 3000, work: 1, ceiling: 55, smarts: 0, nouns: ['Peeler', 'Spatula', 'Lid', 'Blender Blade', 'Egg Timer'] },
  software: { label: '💻 Software method', cost: 5000, work: 1, ceiling: 70, smarts: 45, nouns: ['Compression Algorithm', 'Search Index', 'Sync Protocol', 'Image Codec'] },
  gadget: { label: '🔌 Consumer device', cost: 9000, work: 2, ceiling: 75, smarts: 40, nouns: ['Charger', 'Earbud', 'Smart Lock', 'Bike Light', 'Thermostat'] },
  green: { label: '🌱 Clean energy', cost: 16000, work: 3, ceiling: 90, smarts: 60, nouns: ['Solar Film', 'Battery Cell', 'Heat Pump Valve', 'Turbine Blade'] },
  medical: { label: '🩺 Medical device', cost: 25000, work: 3, ceiling: 95, smarts: 65, nouns: ['Stent', 'Glucose Sensor', 'Inhaler', 'Surgical Clamp'] },
};
const ADJ = ['Flex', 'Quantum', 'Nimbus', 'Vela', 'Orbit', 'Kestrel', 'Lumen', 'Arc', 'Tidal', 'Halo'];
// Before the brand-name age, inventions were 'improved' and 'patent' things.
const OLD_ADJ = ['Improved', 'Patent', 'Universal', 'Excelsior', 'Victor', 'Empire', 'Reliance', 'Champion', 'Climax', 'Paragon'];
const OLD_NOUNS = { kitchen: ['Apple Parer', 'Egg Beater', 'Mangle', 'Knife Cleaner', 'Butter Churn'], gadget: ['Electric Fan', 'Toaster', 'Wireless Set', 'Flashlamp', 'Vacuum Sweeper'], medical: ['Truss', 'Ear Trumpet', 'Splint', 'Clinical Thermometer', 'Surgical Clamp'] };
const LICENSEES = ['Halvorsen Industries', 'Kitamura Electric', 'Brandt & Cole', 'Apex Consumer Goods', 'Medisure Devices', 'Northwind Manufacturing'];
const OLD_LICENSEES = ['Brandt & Cole', 'Halvorsen & Sons', 'the Northwind Manufacturing Company', 'Kitamura & Co.', 'Ashby Brothers', 'the Union Novelty Works'];
export const PATENT_YEARS = 20;
export const patentFee = (state) => Math.round(12000 * priceLevel(state) * patentOfficeOf(state).feeMult);
const local = (state, n) => Math.round(n * priceLevel(state));
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 40099 + state.character.age * 4211 + salt) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);

export const inventionsOf = (state) => state.inventions ?? { projects: [], patents: [], founding: null };
function ensure(state) {
  state.inventions ??= { projects: [], patents: [], founding: null };
  return state.inventions;
}
/** Yearly royalties a licence pays (quality 0–100). */
export const royaltyFor = (state, quality, rng) => local(state, Math.round(quality * quality * 14 * rng.float(0.6, 1.4)));
export const livePatents = (state) => inventionsOf(state).patents.filter((p) => !['expired', 'sold', 'open', 'state', 'employer'].includes(p.status));

export function inventionsTick(ctx) {
  const { state } = ctx;
  const inv = state.inventions;
  if (!inv) return;
  const rng = sideRng(state, 0x1a7);
  const age = state.character.age;

  for (const pr of [...inv.projects]) {
    const f = FIELDS[pr.field];
    if (pr.pendingAt != null) {
      // The examiner's decision.
      // An examining office takes two years; a registry that doesn't examine grants within the year.
      const office = patentOfficeOf(state);
      if (age - pr.pendingAt < (office.exam ? 2 : 1)) continue;
      inv.projects = inv.projects.filter((x) => x !== pr);
      if (rng.chance(office.exam ? 0.55 + pr.quality / 250 : 0.95)) {
        const term = office.term || PATENT_YEARS;
        const patent = { id: pr.id, name: pr.name, field: pr.field, quality: pr.quality, grantedAge: age, expires: age + term - (office.exam ? 2 : 1), status: 'held', royalty: 0, licensee: null, ...(office.exam ? {} : { weak: true }) };
        inv.patents.push(patent);
        ctx.log(`Patent granted by ${office.name}: the ${pr.name}. It's yours to use, license or sell until age ${patent.expires}.${office.exam ? '' : ' Nobody examined it, so it is only as strong as it proves in court.'}`, '📜', 'milestone');
        commercialisePrompt(ctx, patent);
      } else ctx.log(`The patent office rejected your ${pr.name} application: prior art. Someone got there first.`, '📜', 'bad');
      continue;
    }
    if (pr.done) continue;
    if (!ctx.spend(local(state, f.cost), `Prototype development — ${pr.name}`, { credit: true })) {
      if (!pr.stalled) ctx.log(`You couldn't fund work on the ${pr.name}. It waits until you can.`, '🔧', 'warn');
      pr.stalled = true;
      continue;
    }
    pr.stalled = false;
    pr.spent += local(state, f.cost);
    pr.progress += Math.round((100 / f.work) * (0.8 + state.stats.smarts / 250) * rng.float(0.85, 1.2));
    pr.quality = Math.min(f.ceiling, Math.round(pr.quality + rng.int(8, 20) * (0.5 + state.stats.smarts / 100)));
    if (pr.progress < 100) continue;
    if (rng.chance(0.2 + Math.max(0, f.smarts - state.stats.smarts) / 100)) {
      inv.projects = inv.projects.filter((x) => x !== pr);
      ctx.stat('happiness', -4);
      ctx.log(`The ${pr.name} prototype never worked. Back to the drawing board.`, '💥', 'bad');
      continue;
    }
    pr.done = true;
    prototypePrompt(ctx, pr);
  }
  // A working prototype still waiting on a decision (the filing fee was out of reach).
  for (const pr of inv.projects) if (pr.done && pr.pendingAt == null && pr.decideAt != null && pr.decideAt < age && !pending(state, 'inventions.prototype')) prototypePrompt(ctx, pr);
  inventionsAfterProjects(ctx, inv, rng, age);
}

function prototypePrompt(ctx, pr) {
  const { state } = ctx;
  const f = FIELDS[pr.field];
  pr.decideAt = state.character.age;
  // Made on the company's time: the contract (or the law) says whose it is.
  const claim = employerClaim(state);
  if (claim && !pr.ownTime) {
    const firm = state.career.job.employer?.name ?? 'your employer';
    ctx.prompt({
      type: 'inventions.assign', icon: '📝', title: `Whose Is the ${pr.name}?`,
      text: `Your ${pr.name} works. ${claim.rule} ${firm} has asked for your notebooks.`,
      options: [
        { id: 'handOver', label: '📝 Sign it over', hint: { dollar: 'A token sum and a pat on the back', statutory: 'Compensation set by law', outstanding: 'You can claim more if it makes the firm a fortune', state: 'A state reward' }[claim.pay] },
        ...(claim.pay === 'state' ? [] : [{ id: 'claim', label: '⚖️ Insist you made it at home, on your own time', hint: 'A fight with your employer; you may lose your job' }]),
      ],
      data: { id: pr.id, pay: claim.pay, firm },
    });
    return;
  }
  const office = patentOfficeOf(state);
  if (office.kind !== 'patent') {
    ctx.prompt({
      type: 'inventions.prototype', icon: '💡', title: `It Works: the ${pr.name}`,
      text: `Your prototype works. There is ${office.kind === 'none' ? `no patent to be had: ${office.name}` : `no private patent here: ${office.name}`}.`,
      options: [
        ...(office.kind === 'certificate' ? [{ id: 'patent', label: '📜 Register it for a certificate', hint: 'The state takes it; you get a reward' }] : []),
        { id: 'open', label: '🌍 Publish it for anyone', hint: 'No money; goodwill and a name' },
        { id: 'shelve', label: '📦 Shelve it' },
      ],
      data: { id: pr.id },
    });
    return;
  }
  {
    ctx.prompt({
      type: 'inventions.prototype', icon: '💡', title: `It Works: the ${pr.name}`,
      text: `Your ${f.label.split(' ').slice(1).join(' ').toLowerCase()} prototype works${pr.quality >= 60 ? ' — and it\'s genuinely better than anything on the market' : ''}. What now?`,
      options: [
        { id: 'patent', label: `📜 File with ${office.name.replace(/ \(.*\)$/, '')}`, hint: `≈${patentFee(state).toLocaleString()} · ${office.exam ? 'two years to grant' : 'registered within the year, unexamined'}${office.europe ? ' · or through the European Patent Office' : ''}` },
        { id: 'open', label: '🌍 Publish it open for anyone', hint: 'No money; goodwill and a name' },
        { id: 'shelve', label: '📦 Shelve it' },
      ],
      data: { id: pr.id },
    });
  }
}

/** A patent your employer holds (it pays you what the law or the contract says). */
function toEmployer(ctx, pr, pay, firm) {
  const { state } = ctx;
  const inv = ensure(state);
  inv.projects = inv.projects.filter((p) => p !== pr);
  inv.patents.push({ id: pr.id, name: pr.name, field: pr.field, quality: pr.quality, grantedAge: state.character.age, expires: state.character.age + (patentOfficeOf(state).term || PATENT_YEARS), status: 'employer', royalty: 0, licensee: firm, pay });
  if (state.career.job) state.career.job.performance = Math.min(100, (state.career.job.performance ?? 50) + 6);
}

function inventionsAfterProjects(ctx, inv, rng, age) {
  const { state } = ctx;
  for (const p of inv.patents) {
    if (['expired', 'sold', 'open', 'state'].includes(p.status)) continue;
    if (age >= p.expires) {
      p.status = 'expired';
      ctx.log(`Your patent on the ${p.name} expired. Anyone can make it now.`, '📜', 'info');
      continue;
    }
    if (p.status === 'licensed') {
      ctx.earn(p.royalty, `Patent royalties — ${p.name}`);
      // Good inventions sell more each year; weaker ones fade, and everything tails off as rivals design around it.
      const left = p.expires - age;
      p.royalty = Math.round(p.royalty * (left <= 3 ? 0.8 : p.quality >= 60 ? 1.06 : p.quality >= 40 ? 1.02 : 0.95));
    }
    // Licensees under-report, and licensees go bust.
    if (p.status === 'licensed' && p.royalty > 0 && rng.chance(0.04) && !pending(state, 'inventions.audit')) {
      ctx.prompt({
        type: 'inventions.audit', icon: '🧾', title: 'Thin Royalty Statements',
        text: `${p.licensee ?? 'Your licensee'}'s sales of the ${p.name} are everywhere, but its royalty statements say otherwise.`,
        options: [{ id: 'audit', label: '🧾 Exercise your audit rights', hint: `≈${local(state, 15000).toLocaleString()} for the accountants` }, { id: 'let', label: '🤷 Let it go' }],
        data: { id: p.id },
      });
    } else if (p.status === 'licensed' && rng.chance(0.012)) {
      p.status = 'held';
      p.royalty = 0;
      ctx.log(`${p.licensee ?? 'Your licensee'} went bankrupt. The ${p.name} licence came back to you, and the last royalties never came.`, '📉', 'bad');
    }
    // A product your employer took from you becomes a hit.
    if (p.status === 'employer' && !p.windfall && p.quality >= 65 && rng.chance(0.12) && !pending(state, 'inventions.windfall')) {
      p.windfall = true;
      ctx.prompt({
        type: 'inventions.windfall', icon: '🏭', title: `The ${p.name} Is a Hit`,
        text: `${p.licensee} is making a fortune from the ${p.name} you invented.${p.pay === 'dollar' ? ' You got a dollar.' : p.pay === 'outstanding' ? ' The law says an employee can claim a fair share of an outstanding benefit, though few ever win.' : ''}`,
        options: [
          { id: 'claim', label: p.pay === 'outstanding' || p.pay === 'statutory' ? '⚖️ Claim your compensation in court' : '💬 Ask for a share', hint: p.pay === 'dollar' ? 'They owe you nothing' : `≈${local(state, 60000).toLocaleString()} in legal fees` },
          { id: 'let', label: '🤷 Let it go' },
        ],
        data: { id: p.id },
      });
    }
    // The company that held it closed or was sold without it: the patent comes back to you.
    if (p.status === 'company' && ![state.business?.current, ...(state.business?.holdings ?? [])].some((b) => b?.patent?.name === p.name)) {
      p.status = 'held';
      ctx.log(`With your company gone, the ${p.name} patent is yours again to license or sell.`, '📜', 'info');
    }
    // Someone big copies it.
    if (['held', 'company'].includes(p.status) && rng.chance(0.05 + p.quality / 1500) && !pending(state, 'inventions.infringe')) {
      ctx.prompt({
        type: 'inventions.infringe', icon: '⚖️', title: 'They Copied It',
        text: `${yearNow(state) < 1920 ? 'A big manufacturing concern' : 'A household-name manufacturer'} is selling something remarkably like your ${p.name}.`,
        options: [
          { id: 'sue', label: '⚖️ Sue for infringement', hint: `≈$${local(state, 150000).toLocaleString()} in legal fees; big damages if you win` },
          { id: 'license', label: '🤝 Offer them a licence' },
          { id: 'ignore', label: '🙄 Let it go' },
        ],
        data: { id: p.id },
      });
    }
  }
  // A patent troll: a shell company with a vague patent and a lawyer.
  if ((livePatents(state).length || state.business?.current) && rng.chance(0.03) && yearNow(state) >= 1990 && !pending(state, 'inventions.troll')) {
    ctx.prompt({
      type: 'inventions.troll', icon: '🧌', title: 'A Patent Troll',
      text: 'A company that makes nothing says your work infringes its patent on "a method of transmitting data". It offers to settle.',
      options: [
        { id: 'settle', label: '💸 Settle', hint: `≈$${local(state, 50000).toLocaleString()}` },
        { id: 'fight', label: '🥊 Fight it', hint: `≈$${local(state, 80000).toLocaleString()} in fees; usually you win` },
      ],
      data: {},
    });
  }
}

export function commercialisePrompt(ctx, patent) {
  const { state } = ctx;
  const rng = sideRng(state, 0xc0);
  const royalty = royaltyFor(state, patent.quality, rng);
  const sale = Math.round(royalty * rng.float(4, 7));
  ctx.prompt({
    type: 'inventions.commercialise', icon: '💼', title: `What to Do With the ${patent.name}`,
    text: `Manufacturers are interested. One offers a licence; another wants to buy the patent outright.`,
    options: [
      { id: 'license', label: '📃 License it', hint: `≈$${royalty.toLocaleString()} a year in royalties` },
      { id: 'sell', label: '💰 Sell the patent', hint: `$${sale.toLocaleString()} now` },
      { id: 'company', label: '🚀 Build a company around it', hint: 'Your next business starts with it' },
      { id: 'hold', label: '🗄️ Hold it for now' },
    ],
    data: { id: patent.id, royalty, sale },
  });
}

const patentById = (state, id) => inventionsOf(state).patents.find((p) => p.id === id);

export const InventionsModule = {
  id: 'inventions',
  order: 51,

  setup(engine) {
    // The company you said you'd build: the next business you start owns the patent.
    engine.bus.on('business:started', ({ ctx, biz }) => {
      const inv = ctx.state.inventions;
      const p = inv?.founding && patentById(ctx.state, inv.founding);
      if (!p || !biz) return;
      inv.founding = null;
      p.status = 'company';
      biz.patent = { name: p.name, quality: p.quality };
      biz.quality = Math.min(100, (biz.quality ?? 50) + Math.round(p.quality / 5));
      ctx.log(`${biz.name} launched with your patented ${p.name} at its heart.`, '🚀', 'good');
    });
  },

  onAgeUp(ctx) {
    if (ctx.state.character.age >= 16) inventionsTick(ctx);
  },

  actions: {
    /** arg: a FIELDS id. */
    start(ctx, field) {
      const { state } = ctx;
      const f = FIELDS[field];
      if (!f || !inventionInEra(state, field)) return;
      if (state.character.age < 16) return ctx.toast('16+', 'warn');
      if (state.legal?.incarceration) return ctx.toast('Not from inside.', 'warn');
      const inv = ensure(state);
      if (inv.projects.filter((p) => p.pendingAt == null && !p.done).length >= 2) return ctx.toast('Two projects at once is plenty.', 'warn');
      if (state.stats.smarts < f.smarts) return ctx.toast(`That field needs more know-how (smarts ${f.smarts}+).`, 'warn');
      const rng = sideRng(state, inv.projects.length + inv.patents.length + 7);
      const old = yearNow(state) < 1950;
      const name = `${rng.pick(old ? OLD_ADJ : ADJ)} ${rng.pick(old && OLD_NOUNS[field] && yearNow(state) < (field === 'gadget' ? 1945 : 1930) ? OLD_NOUNS[field] : f.nouns)}`;
      inv.projects.push({ id: `inv_${state.character.age}_${inv.projects.length + inv.patents.length}`, name, field, progress: 0, quality: 10, spent: 0, startedAge: state.character.age });
      ctx.log(`You started work on an invention: the ${name}.`, '💡', 'good');
    },
    abandon(ctx, id) {
      const inv = ensure(ctx.state);
      const pr = inv.projects.find((p) => p.id === id && p.pendingAt == null);
      if (!pr) return;
      inv.projects = inv.projects.filter((p) => p !== pr);
      ctx.log(`You gave up on the ${pr.name}.`, '📦', 'muted');
    },
    /** arg: patent id — reopen the licensing/sale talks for a patent you're holding. */
    shop(ctx, id) {
      const p = patentById(ctx.state, id);
      if (!p || p.status !== 'held' || pending(ctx.state, 'inventions.commercialise')) return;
      commercialisePrompt(ctx, p);
    },
  },

  resolvers: {
    prototype(ctx, data, optionId) {
      const { state } = ctx;
      const inv = ensure(state);
      const pr = inv.projects.find((p) => p.id === data.id);
      if (!pr) return;
      if (optionId === 'patent') {
        const office = patentOfficeOf(state);
        if (office.kind === 'certificate') {
          inv.projects = inv.projects.filter((p) => p !== pr);
          inv.patents.push({ id: pr.id, name: pr.name, field: pr.field, quality: pr.quality, grantedAge: state.character.age, expires: state.character.age, status: 'state', royalty: 0 });
          const sum = local(state, 500 + pr.quality * 50);
          ctx.earn(sum, `Inventor's reward — ${pr.name}`);
          return ctx.log(`${office.name.replace(/ \(.*\)$/, '')} registered the ${pr.name} to the state and paid you a reward of ${sum.toLocaleString()}.`, '📜', 'good');
        }
        if (office.kind === 'none') return ctx.log(`There is nowhere to patent the ${pr.name}.`, '📜', 'warn');
        if (!ctx.spend(patentFee(state), 'Patent application', { credit: true })) return ctx.log(`You couldn't afford the filing fee for the ${pr.name}. You can decide again next year.`, '📜', 'warn');
        pr.pendingAt = state.character.age;
        return ctx.log(`You filed a patent on the ${pr.name}. Patent pending.`, '📜', 'info');
      }
      inv.projects = inv.projects.filter((p) => p !== pr);
      if (optionId === 'open') {
        inv.patents.push({ id: pr.id, name: pr.name, field: pr.field, quality: pr.quality, grantedAge: state.character.age, expires: state.character.age, status: 'open', royalty: 0 });
        ctx.stat('happiness', 6);
        ctx.emit('fame:buzz', { amount: Math.round(pr.quality / 10) });
        return ctx.log(`You published the ${pr.name} design for anyone to build. Makers around the world did.`, '🌍', 'good');
      }
      ctx.log(`You put the ${pr.name} in a box in the ${yearNow(state) < 1920 ? 'shed' : 'garage'}.`, '📦', 'muted');
    },
    assign(ctx, data, optionId) {
      const { state, rng } = ctx;
      const inv = ensure(state);
      const pr = inv.projects.find((p) => p.id === data.id);
      if (!pr) return;
      if (optionId === 'claim') {
        ctx.stat('stress', 8);
        if (rng.chance(0.3)) {
          pr.ownTime = true;
          ctx.log(`Your home notebooks carried the day: ${data.firm} let the ${pr.name} go. It's yours.`, '⚖️', 'good');
          return prototypePrompt(ctx, pr);
        }
        toEmployer(ctx, pr, data.pay, data.firm);
        if (state.career.job && rng.chance(0.5)) {
          leaveJob(ctx, 'fired', { fired: true });
          return ctx.log(`${data.firm}'s lawyers took the ${pr.name}, and you were shown the door.`, '⚖️', 'bad');
        }
        return ctx.log(`${data.firm}'s lawyers took the ${pr.name}. You kept your job, barely.`, '⚖️', 'bad');
      }
      toEmployer(ctx, pr, data.pay, data.firm);
      if (data.pay === 'statutory') {
        const sum = Math.round(royaltyFor(state, pr.quality, rng) * 1.5);
        ctx.earn(sum, `Employee invention compensation — ${pr.name}`);
        return ctx.log(`You signed the ${pr.name} over to ${data.firm}, which paid you ${sum.toLocaleString()} in compensation, as the law requires.`, '📝', 'good');
      }
      if (data.pay === 'state') {
        const sum = local(state, 800 + pr.quality * 60);
        ctx.earn(sum, `Inventor's reward — ${pr.name}`);
        return ctx.log(`The ${pr.name} was registered to the state with your name on the author's certificate, and a reward of ${sum.toLocaleString()}.`, '📜', 'good');
      }
      ctx.log(`You signed the ${pr.name} over to ${data.firm}${data.pay === 'dollar' ? ' for a dollar' : ''}. Your name goes on the patent; the money goes to them.`, '📝', 'info');
    },
    audit(ctx, data, optionId) {
      const { state, rng } = ctx;
      const p = patentById(state, data.id);
      if (!p) return;
      if (optionId === 'let') return ctx.log(`You let ${p.licensee ?? 'the licensee'}'s figures stand.`, '🤷', 'muted');
      ctx.spend(local(state, 15000), 'Royalty audit', { allowDebt: true });
      if (rng.chance(0.55)) {
        const back = Math.round(p.royalty * rng.float(0.5, 1.5));
        ctx.earn(back, `Unpaid royalties recovered — ${p.name}`);
        return ctx.log(`The auditors found the hole: ${back.toLocaleString()} in unpaid royalties on the ${p.name}.`, '🧾', 'good');
      }
      ctx.log('The audit found the statements were honest. Sales really were that thin.', '🧾', 'muted');
    },
    windfall(ctx, data, optionId) {
      const { state, rng } = ctx;
      const p = patentById(state, data.id);
      if (!p || optionId === 'let') return ctx.log('You let it go. Your name is on the patent, at least.', '🤷', 'muted');
      if (p.pay === 'dollar') {
        if (rng.chance(0.25)) { const b = local(state, 20000); ctx.earn(b, `Bonus — ${p.name}`); return ctx.log(`Management gave you a ${b.toLocaleString()} bonus, out of goodwill rather than duty.`, '💬', 'good'); }
        return ctx.log('Management reminded you what you signed.', '💬', 'warn');
      }
      ctx.spend(local(state, 60000), 'Employee invention claim', { allowDebt: true });
      ctx.stat('stress', 6);
      if (rng.chance(p.pay === 'statutory' ? 0.45 : 0.15)) {
        const sum = local(state, Math.round(p.quality * rng.int(6000, 20000)));
        ctx.earn(sum, `Employee compensation award — ${p.name}`);
        return ctx.log(`The court found the ${p.name} brought your employer a benefit far beyond your pay: ${sum.toLocaleString()} in compensation.`, '⚖️', 'milestone');
      }
      ctx.log(`You lost your compensation claim over the ${p.name}.`, '⚖️', 'bad');
    },
    commercialise(ctx, data, optionId) {
      const { state, rng } = ctx;
      const p = patentById(state, data.id);
      if (!p || p.status !== 'held') return;
      if (optionId === 'license') {
        p.status = 'licensed';
        p.royalty = data.royalty;
        p.licensee = rng.pick(yearNow(state) < 1950 ? OLD_LICENSEES : LICENSEES);
        return ctx.log(`You licensed the ${p.name} to ${p.licensee}: about $${p.royalty.toLocaleString()} a year in royalties.`, '📃', 'good');
      }
      if (optionId === 'sell') {
        p.status = 'sold';
        ctx.earn(data.sale, `Sale of patent — ${p.name}`);
        return ctx.log(`You sold the ${p.name} patent for $${data.sale.toLocaleString()}.`, '💰', 'good');
      }
      if (optionId === 'company') {
        ensure(state).founding = p.id;
        return ctx.log(`You decided to build a company around the ${p.name}. Start a business (Business tab) and the patent goes in with you.`, '🚀', 'info');
      }
      ctx.log(`You held on to the ${p.name} patent.`, '🗄️');
    },
    infringe(ctx, data, optionId) {
      const { state, rng } = ctx;
      const p = patentById(state, data.id);
      if (!p) return;
      if (optionId === 'ignore') return ctx.log(`You let the copy of your ${p.name} slide.`, '🙄', 'muted');
      if (optionId === 'license') {
        if (p.status === 'company') return ctx.log('Your company kept the patent to itself.', '🤝');
        p.status = 'licensed';
        p.royalty = royaltyFor(state, p.quality, rng);
        p.licensee = 'the copycat';
        return ctx.log(`The copycat took a licence: about $${p.royalty.toLocaleString()} a year.`, '🤝', 'good');
      }
      ctx.spend(local(state, 150000), 'Patent litigation', { allowDebt: true });
      ctx.stat('stress', 8);
      if (rng.chance(0.4 + p.quality / 300)) {
        const damages = local(state, Math.round(p.quality * rng.int(8000, 20000)));
        ctx.earn(damages, `Patent infringement damages — ${p.name}`);
        return ctx.log(`A jury found they infringed your ${p.name} patent: $${damages.toLocaleString()} in damages.`, '⚖️', 'milestone');
      }
      if (rng.chance(p.weak ? 0.55 : 0.35)) { p.status = 'expired'; return ctx.log(`Worse than losing: the court invalidated your ${p.name} patent.`, '⚖️', 'bad'); }
      ctx.log(`You lost the infringement case over the ${p.name}.`, '⚖️', 'bad');
    },
    troll(ctx, _data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'settle') {
        ctx.spend(local(state, 50000), 'Patent troll settlement', { allowDebt: true });
        return ctx.log('You paid the troll to go away. It will be back for someone else.', '🧌', 'warn');
      }
      ctx.spend(local(state, 80000), 'Patent defence', { allowDebt: true });
      if (rng.chance(0.7)) return ctx.log('You fought the troll and won: its patent was thrown out.', '🧌', 'good');
      ctx.spend(local(state, 120000), 'Patent judgment', { allowDebt: true });
      ctx.log('You fought the troll and lost.', '🧌', 'bad');
    },
  },
};
