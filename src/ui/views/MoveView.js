/**
 * Move panel: compare regions and states before relocating — cost of living,
 * pay, state income tax, laws, disaster risk, which of your licenses would
 * need transferring, and what happens to your job and pension.
 */
import { settleIn } from '../../modules/world/Habitation.js';
import { lifeMap } from './MapView.js';
import { servicePassports, PASSPORT_LABEL, ISSUERS, PASSPORT_ICON } from '../../modules/world/Passports.js';
import { esc, money, button, card, chip, disclosure } from '../Components.js';
import { REGIONS, MOVE_COST, regionOf, residencyYears } from '../../modules/life/Regions.js';
import { STATES, topStateRate, DISASTER_LABEL, stateIncomeTax } from '../../modules/life/States.js';
import { CREDENTIALS, RECIPROCITY_LABEL } from '../../modules/credentials/CredentialRegistry.js';
import { PENSION_PLANS } from '../../modules/retirement/PensionPlans.js';
import { tierRent } from '../../modules/realestate/index.js';
import { regionsHere, regionsIn } from '../../modules/life/Regions.js';
import { isAbroad, COUNTRIES, citizenshipsOf } from '../../modules/world/Countries.js';
import { GAP_YEAR, gapYearCheck } from '../../modules/world/Expat.js';
import { livingAbroad, expatOf } from '../../modules/world/ExpatLife.js';
import { cityCard } from './CirclesView.js';
import { UK_PENSION_FROZEN_IN } from '../../modules/retirement/RetirementEngine.js';
import { TRANSFER_SIZES, IMMIGRATION, ASYLUM, nationalityCode, residencyOf, prYearsLeft, naturalizationYearsLeft, speaksLocal, localLanguage, nativeLanguages, birthCountryOf, LANGUAGE_FLUENT, EMIGRATION_COST, onTemporaryVisa, ASYLUM_COST } from '../../modules/world/Immigration.js';
import { routesTo, departureBlock, LANGUAGE_CLASS_COST, regularizeOptions, keepsBerth } from '../../modules/world/Migration.js';
import { optionRow, kv } from '../Components.js';
import { regimeSummary } from '../../modules/world/Regimes.js';
import { defectionPlan } from '../../modules/world/Defection.js';
import { cityStateOfDay, innerBorder, getEraState, hasTech, yearNow, periodCountryName } from '../../modules/world/Eras.js';
import { shortStateName } from '../../modules/world/StartCountries.js';
import { CONTINENT, TRIPS, travelBlock, bestEntry, tripCost, advisory } from '../../modules/world/Travel.js';
import { flagImg, flagFrom } from '../Flags.js';
import { internalMigrationCard } from './InternalMigrationCard.js';

function licenseImpact(state, toState) {
  const out = [];
  for (const [id, h] of Object.entries(state.credentials.held)) {
    const c = CREDENTIALS[id];
    if (h.status !== 'active' || c.jurisdiction !== 'state' || h.states?.includes(toState)) continue;
    if (c.reciprocity === 'automatic') continue;
    if (c.reciprocity === 'compact' && STATES[toState].nlc && h.states?.some((s) => STATES[s].nlc)) continue;
    out.push(`${c.icon} ${c.name}: ${RECIPROCITY_LABEL[c.reciprocity]}`);
  }
  return out;
}

/** Languages any big city's schools and evening classes taught (shown first after your own country's). */
const WIDELY_TAUGHT = ['English', 'Spanish', 'French', 'German', 'Mandarin', 'Arabic', 'Japanese', 'Russian', 'Portuguese', 'Italian', 'Korean', 'Hindi', 'Dutch', 'Swedish', 'Turkish', 'Polish', 'Greek', 'Hebrew', 'Latin', 'Persian', 'Vietnamese', 'Swahili', 'Urdu', 'Cantonese', 'Indonesian', 'Thai'];
/** Before the 1950s: the European languages and the classics. */
const EUROPEAN_CLASSES = ['French', 'German', 'Italian', 'Spanish', 'English', 'Portuguese', 'Russian', 'Dutch', 'Swedish', 'Danish', 'Norwegian', 'Polish', 'Czech', 'Hungarian', 'Greek', 'Latin', 'Finnish', 'Romanian', 'Catalan', 'Irish', 'Welsh', 'Scottish Gaelic'];

export function moveView(state, ui = {}) {
  const here = regionOf(state);
  const job = state.career.job;
  const income = state.finances.lastYear?.gross ?? job?.salary ?? 0;
  const pensionPlan = job?.employer.benefits.pension;
  const dayState = (id) => cityStateOfDay(state, id);
  const row = (r) => {
    const st = STATES[r.state];
    const isHere = r.id === here.id;
    const crossState = r.state !== here.state;
    const licenses = crossState ? licenseImpact(state, r.state) : [];
    const disasters = Object.entries(st.disasters).map(([d, p]) => `${DISASTER_LABEL[d].icon}${Math.round(p * 100)}%`).join(' ');
    const impacts = [];
    if (!isHere && job) impacts.push(keepsBerth(job) ? '🚢 You keep sailing: fly out to each ship' : job.remote ? `🌐 Remote job stays (pay ×${(r.market / here.market).toFixed(2)})` : job.sector === 'federal' || TRANSFER_SIZES.includes(job.employer.size) ? '📍 Ask for a transfer instead (Career tab)' : '🚪 You\'d leave your job');
    if (!isHere && pensionPlan && !job?.remote) impacts.push(`🏦 ${PENSION_PLANS[pensionPlan].short} pension frozen (deferred)`);
    if (!isHere && crossState && !isAbroad(state)) impacts.push('🎓 Out-of-state tuition for 1 yr');
    if (!isHere && state.housing.properties.some((p) => p.use === 'primary')) impacts.push('🏡 Sell or rent out your home');
    return `<li class="move-row ${isHere ? 'here' : ''}">
      <div class="move-head"><span>${r.icon} <b>${esc(r.name)}</b> <small>${r.type} · ${st.name}${dayState(r.id) ? ` · ${flagFrom(dayState(r.id).spec)} ${esc(dayState(r.id).name)}` : ''}</small></span>
        ${isHere ? chip('You live here', 'good') : button(`Move (${money(MOVE_COST)})`, 'region.move', { arg: r.id, variant: 'tiny', disabled: state.character.age < 18 || Boolean(innerBorder(state, here.id, r.id)), hint: innerBorder(state, here.id, r.id) ?? '' })}</div>
      <div class="move-stats">
        ${chip(`🏷️ COL ×${r.col.toFixed(2)}`)} ${chip(`💼 Pay ×${r.market.toFixed(2)}`)} ${isAbroad(state) ? '' : chip(`🦅 Fed locality +${Math.round(r.locality * 100)}%`)}
        ${chip(`🧾 ${isAbroad(state) ? 'Regional tax' : 'State tax'} ${topStateRate(r.state) ? `${(topStateRate(r.state) * 100).toFixed(1)}% top${income ? ` (~${money(stateIncomeTax(r.state, income))})` : ''}` : 'none'}`, topStateRate(r.state) ? '' : 'good')}
        ${chip(`🔑 Apt ${money(tierRent(state, 'apartment', r.id))}/mo`)}
        ${isAbroad(state) ? '' : chip(st.rightToWork ? '✊ Right-to-work' : '✊ Union-friendly')} ${chip(st.cannabis ? '🌿 Cannabis legal' : '🚫 Cannabis illegal')} ${chip(`🍺 DUI ×${st.dui.fineMult}`)} ${chip(`💵 Min wage $${st.minWage}`)}
        ${disasters ? chip(`⚠️ ${disasters}`, 'warn') : ''}
      </div>
      ${licenses.length ? `<small class="why">🪪 Licenses to transfer: ${licenses.map(esc).join(' · ')}</small>` : ''}
      ${impacts.length ? `<small class="fine">${impacts.map(esc).join(' · ')}</small>` : ''}
    </li>`;
  };
  // Where you live, and one place to compare it with (picked from the list).
  const places = regionsHere(state);
  const states = [...new Set(places.map((r) => r.state))].sort((a, b) => (a === here.state ? -1 : b === here.state ? 1 : STATES[a].name.localeCompare(STATES[b].name)));
  const pick = places.find((r) => r.id === ui.moveRegion && r.id !== here.id);
  const picker = `<label class="country-pick">Compare with<select data-ui-set="moveRegion" aria-label="A place to compare"><option value="">Choose a place…</option>${states.map((sid) => `<optgroup label="${esc(STATES[sid].name)}">${places.filter((r) => r.state === sid && r.id !== here.id).map((r) => `<option value="${esc(r.id)}"${r.id === pick?.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  const cheaper = places.filter((r) => r.id !== here.id).sort((a, b) => a.col / a.market - b.col / b.market).slice(0, 3);
  const quick = `<div class="btn-row">${cheaper.map((r) => button(`${r.icon} ${r.name}`, 'ui.set', { arg: `moveRegion=${r.id}`, variant: 'tiny ghost', hint: 'Good value' })).join('')}</div>`;
  const body = `<p class="muted">You've lived in ${STATES[here.state].name} for ${residencyYears(state)} year${residencyYears(state) === 1 ? '' : 's'}. Moving between ${isAbroad(state) ? 'provinces and regions' : 'states'} changes your taxes, which licenses you can use, your tuition and your union protections.</p>
    <ul class="move-list">${row(here)}${pick ? row(pick) : ''}</ul>${picker}${pick ? '' : `<p class="fine">Good value for what you'd earn:</p>${quick}`}`;
  // Abroad first (it's what most people come here for), then home: moving within the country, your city, the map.
  return regimeCard(state) + passportCard(state) + worldCard(state, ui) + expatLifeCard(state) + internalMigrationCard(state) + card(`Move within ${esc(COUNTRIES[state.character.countryId ?? 'US']?.name ?? 'the country')}`, body, { icon: '🗺️', accent: 'cyan', open: Boolean(pick), summary: pick ? `vs ${esc(pick.name)}` : `${places.length} places` }) + cityCard(state) + gapYearCard(state) + lifeMap(state);
}


/** A year out between school and what comes next. */
const CIRCLE_LABEL = { expat: '🍻 The expat crowd', local: '🏘️ Locals', exchange: '🗣️ Language exchange' };
function expatLifeCard(state) {
  const e = expatOf(state);
  if (!livingAbroad(state) || !e || e.cc !== (state.character.countryId ?? 'US') || e.returnedAt != null) return '';
  const years = state.character.age - e.since;
  const btns = Object.entries(CIRCLE_LABEL).map(([id, label]) => button(label, 'expatLife.circle', { arg: id, variant: e.circle === id ? 'small primary' : 'small' })).join('');
  return card('Life Abroad', `${kv([['Here for', `${years} year${years === 1 ? '' : 's'}`], ['Belonging', `${e.belonging}/100`], ['Your circle', CIRCLE_LABEL[e.circle] ?? 'Still finding it'], ['Settled', e.settled ? 'Yes — this is home' : 'Not yet']])}<p class="muted">Locals and language partners make it feel like home faster; the expat crowd is easier but keeps you a visitor. After a few years you'll decide where to settle.</p><div class="action-grid">${btns}</div>`, { icon: '🧳', accent: 'cyan', summary: `Belonging ${e.belonging}` });
}

function gapYearCard(state) {
  const check = gapYearCheck(state);
  if (state.character.age < 17 || state.character.age > 26 || state.migration?.gapYear || (state.era && yearNow(state) < 1965)) return '';
  const rows = Object.entries(GAP_YEAR).map(([id, g]) => button(g.label, 'expat.gapYear', { arg: id, variant: 'small', hint: g.cost ? money(g.cost) : 'Earn instead', disabled: !check.ok })).join('');
  return card('Gap Year', `<p class="muted">A year off: travel, volunteer abroad or work and save. Working-holiday visas (Move Abroad below) let young people work their way around partner countries.</p>${check.ok ? '' : `<p class="why">${esc(check.reason)}</p>`}<div class="action-grid">${rows}</div>`, { icon: '🎒' });
}

const STATUS_LABEL = { visa: 'Temporary visa', permanent: 'Permanent resident', asylum: 'Asylum seeker', refugee: 'Refugee', undocumented: 'No legal status' };

/** Passports, your status where you live, and the road to staying for good. */
const REGIME_WORDS = {
  elections: { free: 'Free and contested', controlled: 'Held, but the ruling side always wins', sham: 'One candidate per seat; turnout 99.9%', none: 'None' },
  press: { free: 'Free', state: 'State-controlled' },
  exit: { free: 'Free to leave', restricted: 'Exit permits; travel bans for critics', closed: 'Leaving without permission is a crime' },
  business: { free: 'Free enterprise', restricted: 'Licences go to the connected', state: 'Illegal: the state owns everything' },
  religion: { free: 'Free', state: 'A state religion; apostasy is a crime', restricted: 'Registered congregations only', banned: 'Banned' },
  internet: { open: 'Open', censored: 'Censored (VPNs needed)', none: 'None: a national intranet' },
  women: { equal: 'Equal in law', restricted: 'Dress codes, guardianship, some jobs closed', barred: 'No school past 12, no university, most work closed' },
  banking: { open: 'Open', domestic: 'Cut off from Visa, Mastercard and SWIFT', state: 'No consumer credit; cash only' },
};

/** What life is like under this government, and what you can do about it. */
function regimeCard(state) {
  const { r, s } = regimeSummary(state);
  const c = COUNTRIES[state.character.countryId ?? 'US'];
  if (r.kind === 'democracy' && !s) return '';
  const g = state.regime ?? {};
  const rows = [
    ['Government', esc(r.name ?? r.kind)],
    r.leader ? ['Rules', esc(r.leader)] : null,
    ['Elections', esc(REGIME_WORDS.elections[r.elections])],
    ['Press', esc(REGIME_WORDS.press[r.press] ?? r.press)],
    ['Leaving', esc(REGIME_WORDS.exit[r.exit])],
    r.business !== 'free' ? ['Business', esc(REGIME_WORDS.business[r.business])] : null,
    r.religion !== 'free' ? ['Religion', esc(REGIME_WORDS.religion[r.religion])] : null,
    r.internet !== 'open' && hasTech(state, 'internet') ? ['Internet', esc(REGIME_WORDS.internet[r.internet])] : null,
    r.women !== 'equal' ? ['Women', esc(REGIME_WORDS.women[r.women])] : null,
    r.banking !== 'open' ? ['Banking', esc(REGIME_WORDS.banking[r.banking])] : null,
    r.jobs === 'assigned' ? ['Work', 'Assigned by the state'] : null,
    r.alcohol === false ? ['Alcohol', 'Prohibited'] : null,
    r.songbun && g.songbun ? ['Your songbun', `${esc(g.songbun)} class${g.songbun === 'hostile' ? ' — barred from the Party, university and Pyongyang' : g.songbun === 'core' ? ' — trusted by the state' : ''}`] : null,
    s ? ['Sanctions', `${chip(`🚫 Level ${s.level}`, s.level >= 2 ? 'bad' : 'warn')} by ${esc(s.by)}<br><small class="fine">${esc(s.note)}</small>`] : null,
    g.sanctioned ? ['You', `<span class="neg">Personally sanctioned by ${esc(g.sanctioned.by)}${g.sanctioned.travelBan ? ': no travel to the West' : ''}</span>`] : null,
  ];
  const adult = state.character.age >= 16;
  const btns = [
    adult ? button('📢 Speak out', 'regime.speakOut', { hint: r.press === 'free' ? 'Free speech' : `Risky: ≈${Math.round(Math.min(0.9, r.surveillance * (1 + (g.dissent ?? 0) * 0.4)) * 100)}% arrest`, disabled: Boolean(state.yearly['regime.speakOut']) }) : '',
    r.business === 'state' && adult ? button('🧺 Trade at the market', 'regime.trade', { hint: 'Jangmadang: the real economy', disabled: Boolean(state.yearly['regime.trade']) }) : '',
    r.foreignMedia && state.character.age >= 14 ? button(g.foreignMedia ? '💾 Stop watching foreign dramas' : '💾 Watch smuggled foreign dramas', 'regime.foreignMedia', { hint: g.foreignMedia ? 'Safer' : '+Happiness, but the 109 Group raids' }) : '',
    r.exit === 'closed' && adult ? (() => { const p = defectionPlan(state); return button(`${p.icon} ${p.verb ?? 'Defect'}`, 'regime.defect', { variant: 'danger', hint: p.hint }); })() : '',
  ].join('');
  return card(`Life in ${esc(c.name)}`, `${kv(rows.filter(Boolean))}${btns ? `<div class="action-grid">${btns}</div>` : ''}`, { icon: flagImg(c.id), accent: r.kind === 'democracy' ? 'yellow' : 'red', summary: esc(r.name ?? '') });
}


function passportCard(state) {
  const here = state.character.countryId ?? 'US';
  const passports = citizenshipsOf(state).map((c) => chip(`${flagImg(c)} ${COUNTRIES[c].demonym}`, c === here ? 'good' : '')).join(' ');
  const res = residencyOf(state);
  const law = IMMIGRATION[here];
  const lines = [];
  if (res) {
    const asylumLaw = ASYLUM[here];
    const visa = res.status === 'undocumented' ? `Overstayed since age ${res.overstaySince}: cash work only, and removal with a re-entry ban if caught`
      : res.status === 'asylum' ? `${asylumLaw.name}${res.tolerated ? ' (refused — tolerated stay)' : res.appealed ? ' (on appeal)' : ''}`
      : res.temporary ? asylumLaw.temporary
        : res.status === 'refugee' ? 'Refugee status'
          : res.visa === 'freeMovement' ? `Right to live and work (${res.scheme ?? 'free movement'})`
          : res.status === 'permanent' && !law.visas[res.visa]?.permanent ? law.pr?.name ?? 'Permanent residence' : law.visas[res.visa]?.name ?? (res.visa === 'family' ? 'Dependent residence' : 'Residence');
    lines.push(`<p>${chip(STATUS_LABEL[res.status] ?? res.status, res.status === 'permanent' ? 'good' : 'warn')} ${esc(visa)}${res.expires != null ? ` · renews at ${res.expires}` : ''}${res.grace != null ? ` · ${chip(`⚠️ Conditions not met: leave by ${res.grace}`, 'bad')}` : ''}${res.removal ? ` ${chip('Removal ordered', 'bad')}` : ''}</p>`);
    if (res.status === 'undocumented') {
      const opts = regularizeOptions(state);
      lines.push(`<small class="fine">${res.irregular ? 'You crossed without papers' : 'You overstayed'}. Getting legal status is hard, and applying means coming forward: a refusal can end in removal.</small>`);
      lines.push(`<div class="toggle-row">${opts.map((o) => button(o.label, 'migration.regularize', { arg: o.id, variant: 'small', disabled: !o.ok || Boolean(state.yearly['migration.regularize']), hint: o.ok ? `≈${Math.round(o.odds * 100)}% · ${money(o.fee)} with a lawyer` : o.reason })).join('')}</div>`);
    }
    if (res.status === 'asylum') {
      lines.push(`<small class="fine">⏳ Decision ${res.decisionAt > state.character.age ? `in ${res.decisionAt - state.character.age} yr` : 'due this year'} · ${state.character.age < res.workFrom ? 'no permission to work yet' : 'may work'} · reception housing${asylumLaw.support ? ` · ${money(asylumLaw.support)}/yr support` : ''}</small>`);
    }
    if (res.status === 'refugee') {
      const pr = prYearsLeft(state);
      lines.push(pr == null ? '<small class="fine">🛡️ Protected as a refugee. No route to permanent residence here.</small>'
        : pr > 0 ? `<small class="fine">🛡️ Protected as a refugee · permanent residence in ${pr} yr</small>`
          : button('🪪 Apply for permanent residence', 'migration.applyPR', { variant: 'small', hint: money(law.pr?.fee ?? 0), disabled: Boolean(state.yearly['migration.pr']) }));
    }
    if (law.surcharge && res.status === 'visa') lines.push(`<small class="fine">Immigration Health Surcharge ${money(law.surcharge)}/yr while on a visa.</small>`);
    if (onTemporaryVisa(state) && (res.visa === 'student' || state.education.enrolled)) lines.push('<small class="fine">🎓 International-student tuition applies while you\'re on a visa.</small>');
    const pr = prYearsLeft(state);
    if (res.status === 'visa') {
      lines.push(pr == null ? `<small class="why">No route to permanent residence on this visa.</small>`
        : pr > 0 ? `<small class="fine">🪪 ${esc(law.pr.name)} in ${pr} yr</small>`
          : button(`🪪 Apply for ${law.pr.name}`, 'migration.applyPR', { variant: 'small', hint: money(law.pr.fee), disabled: Boolean(state.yearly['migration.pr']) }));
      const spouseHere = state.people.list.find((p) => p.alive && p.relation === 'spouse' && nationalityCode(p) === here);
      if (spouseHere && res.visa !== 'family' && law.visas.family) lines.push(button(`💍 Switch to a ${law.visas.family.name}`, 'migration.adjust', { arg: 'family', variant: 'small', hint: money(law.visas.family.fee) }));
      if (['student', 'workingHoliday', 'nomad'].includes(res.visa) && state.career.job && law.visas.work) lines.push(button(`💼 Switch to a ${law.visas.work.name}`, 'migration.adjust', { arg: 'work', variant: 'small', hint: money(law.visas.work.fee) }));
    }
    const nat = naturalizationYearsLeft(state);
    const dualNote = law.dualIn ? '' : ' · you must give up your other passports';
    lines.push(nat == null ? `<small class="fine">🛂 Citizenship: ${law.nat.fromArrival ? `${law.nat.years} yr here, the last ${law.nat.prMin} as a permanent resident` : `${law.nat.needsPR ? 'permanent residence first, then ' : ''}${law.nat.years} yr`}${law.nat.married ? ` (${law.nat.married} if married to a citizen)` : ''}</small>`
      : nat > 0 ? `<small class="fine">🛂 Citizenship in ${nat} yr${esc(dualNote)}</small>`
        : `${button(`🛂 Apply for ${COUNTRIES[here].demonym} citizenship`, 'migration.naturalize', { variant: 'small', hint: money(law.nat.fee), disabled: !speaksLocal(state, here) || Boolean(state.yearly['migration.nat']) })}<span class="${speaksLocal(state, here) ? 'fine' : 'why'}">${speaksLocal(state, here) ? `Citizenship test${esc(dualNote)}` : `Needs working ${esc(localLanguage(here))}`}</span>`);
  }
  const a = state.migration?.assignment;
  if (a) lines.push(`<p>${chip('🌐 Overseas assignment', 'good')} <small class="fine">From ${esc(COUNTRIES[a.home].name)} · ends at ${a.endsAt} · housing paid · ${Math.round(a.uplift * 100)}% allowance</small></p>`);
  // Languages: what you speak and what you're learning.
  const native = nativeLanguages(birthCountryOf(state));
  const studied = Object.entries(state.migration?.languages ?? {}).filter(([l]) => !native.includes(l));
  const target = localLanguage(here);
  const langs = [...native.map((l) => chip(`🗣️ ${l}`, 'good')), ...studied.map(([l, v]) => chip(`🗣️ ${l} ${v >= LANGUAGE_FLUENT ? '' : `${v}%`}`.trim(), v >= LANGUAGE_FLUENT ? 'good' : ''))].join(' ');
  // Classes in the languages taught here and then: before the Second World War, the European ones (and Latin's cousins), not Korean in 1865.
  const taughtThen = (l) => !state.era || yearNow(state) >= 1950 || (COUNTRIES[here]?.languages ?? [target]).includes(l) || EUROPEAN_CLASSES.includes(l);
  // Six classes, the ones that matter to this life: the languages where you live, your family's, ones you've
  // started, your employer's parent company's, the places you hold papers for; then the widely taught.
  const open = (l) => l && !native.includes(l) && (state.migration?.languages?.[l] ?? 0) < LANGUAGE_FLUENT && taughtThen(l);
  const ccLang = (cc) => COUNTRIES[cc]?.languages ?? [];
  const family = (state.people?.list ?? []).filter((p) => p.alive && ['spouse', 'partner', 'mother', 'father', 'fiance'].includes(p.relation)).flatMap((p) => ccLang(nationalityCode(p) ?? p.livesIn));
  const papers = [...citizenshipsOf(state), ...Object.keys(state.migration?.residences ?? {})].flatMap((c) => ccLang(c).slice(0, 1));
  const reasons = [
    ...ccLang(here).map((l) => [l, 'Spoken here']),
    ...Object.keys(state.migration?.languages ?? {}).map((l) => [l, 'Keep going']),
    ...family.map((l) => [l, 'Your family\'s']),
    ...(state.career?.job?.employer?.parent ? ccLang(state.career.job.employer.parent).slice(0, 1).map((l) => [l, 'Your employer\'s parent']) : []),
    ...papers.map((l) => [l, 'Where you hold papers']),
    ...WIDELY_TAUGHT.map((l) => [l, 'Widely taught']),
  ];
  const picks = [];
  for (const [l, why] of reasons) if (open(l) && !picks.some(([x]) => x === l) && picks.length < 6) picks.push([l, why]);
  const classes = state.character.age >= 12 && picks.length ? `<div class="btn-row">${picks.map(([l, why]) => button(`📚 ${l}`, 'migration.study', { arg: l, variant: 'tiny ghost', hint: `${why} · ${money(LANGUAGE_CLASS_COST)}`, disabled: Boolean(state.yearly['migration.study']) })).join('')}</div>` : '';
  const renounce = citizenshipsOf(state).length > 1 ? citizenshipsOf(state).filter((c) => c !== here).map((c) => button(`Renounce ${COUNTRIES[c].demonym}`, 'migration.renounce', { arg: c, variant: 'tiny ghost' })).join('') : '';
  const service = servicePassports(state).map((p) => chip(`${PASSPORT_ICON[p.kind]} ${flagImg(p.country) || (ISSUERS[p.country]?.flag ?? '')} ${PASSPORT_LABEL[p.kind]} · ${esc(p.why)}`, p.kind === 'diplomatic' ? 'honor' : 'cyan')).join(' ');
  return card('Passports & Residency', `<p>${passports}${service ? ` ${service}` : ''}</p>${service ? '<p class="fine">Official and diplomatic passports belong to the state: they\'re for travel on duty, and go back when the job ends — except that former heads of state and government, foreign ministers and sovereigns keep a diplomatic passport for life. Immunity comes with accreditation, not the passport.</p>' : ''}${lines.join('')}<p>${langs}</p>${classes ? disclosure('move.languages', '📚 Learn a language', classes) : ''}${renounce ? `<div class="btn-row">${renounce}</div>` : ''}`, { icon: '🛂', accent: 'cyan', summary: `${citizenshipsOf(state).map((c) => flagImg(c)).join(' ')}${res ? ` · ${STATUS_LABEL[res.status]}` : ''}` });
}

/** A country divided this year (West and East Germany): each side's name, flag and a city on it. */
const TOWNS_OF = new Map();
const townsOf = (c) => {
  if (!TOWNS_OF.size) for (const r of Object.values(REGIONS)) { if (!TOWNS_OF.has(r.country)) TOWNS_OF.set(r.country, []); TOWNS_OF.get(r.country).push(r.id); }
  return [...new Set([...(c.hometowns ?? []), ...(TOWNS_OF.get(c.id) ?? [])])];
};
function sidesOf(c) {
  const st = getEraState();
  if (!st) return [];
  const towns = townsOf(c);
  const seen = new Map();
  for (const id of towns) {
    const d = cityStateOfDay(st, id);
    const key = d?.name ?? c.name;
    if (!seen.has(key)) seen.set(key, { name: key, flag: d ? flagFrom(d.spec) : flagImg(c.id), city: id, short: key.match(/\(([^)]+)\)$/)?.[1] ?? key.replace(/^the /, '') });
  }
  return seen.size > 1 ? [...seen.values()] : [];
}


const KIND = { free: ['✅', 'good'], eta: ['📝', 'good'], evisa: ['💻', ''], tour: ['🚌', 'warn'], visa: ['🛂', 'warn'] };
const RANK = { citizen: 0, resident: 1, freeMovement: 2 };
/** A country's cost of living and pay, as the average of its places (for comparing). */
const econ = (cc) => {
  const rs = regionsIn(cc);
  if (!rs.length) return null;
  return { col: rs.reduce((a, r) => a + r.col, 0) / rs.length, market: rs.reduce((a, r) => a + r.market, 0) / rs.length };
};
/** Your easiest legal way into a country (null if none). */
const bestRoute = (routes) => routes.filter((r) => r.ok && r.kind !== 'irregular' && r.kind !== 'asylum').sort((a, b) => (RANK[a.kind] ?? 3) - (RANK[b.kind] ?? 3) || (b.odds ?? 0) - (a.odds ?? 0))[0] ?? null;

/**
 * The world, one country at a time: pick a country (or one of your best options) and see
 * everything about going there — a holiday, a move, retiring — in one panel.
 */
function worldCard(state, ui) {
  const here = state.character.countryId ?? 'US';
  // Only places that are there to settle in this year (no Quebec as a state of its own unless this world made one; no Antarctica).
  const others = Object.values(COUNTRIES).filter((c) => c.id !== here && settleIn(c.id, yearNow(state)));
  const placeName = (id) => { const n = shortStateName(periodCountryName(state, id, COUNTRIES[id].name)); return n[0].toUpperCase() + n.slice(1); };
  const routesFor = Object.fromEntries(others.map((c) => [c.id, routesTo(state, c.id)]));
  const open = (id) => Boolean(bestRoute(routesFor[id] ?? []));
  const best = others.map((c) => ({ c, r: bestRoute(routesFor[c.id]) })).filter((x) => x.r)
    .sort((a, b) => (RANK[a.r.kind] ?? 3) - (RANK[b.r.kind] ?? 3) || (b.r.odds ?? 0) - (a.r.odds ?? 0) || a.c.name.localeCompare(b.c.name)).slice(0, 8);
  const visited = state.travel?.countries ?? [];
  const cc = COUNTRIES[ui.place] && ui.place !== here ? ui.place : null;
  // Two steps instead of one long list: a region, then its countries (by default only those you can move to).
  const all = ui.moveAll === '1';
  const areas = Object.entries(CONTINENT).map(([name, ids]) => ({ name, ids: ids.filter((id) => COUNTRIES[id] && id !== here && settleIn(id, yearNow(state))) })).filter((a) => a.ids.length);
  const area = areas.find((a) => a.name === ui.moveArea) ?? areas.find((a) => a.ids.includes(cc)) ?? null;
  const areaChips = `<div class="btn-row">${areas.map((a) => { const n = a.ids.filter(open).length; return button(`${a.name}${n ? ` · ${n} ✓` : ''}`, 'ui.set', { arg: `moveArea=${a.name}`, variant: area?.name === a.name ? 'tiny primary' : 'tiny ghost' }); }).join('')}</div>`;
  const shown = area ? area.ids.filter((id) => all || open(id) || id === cc).sort((x, y) => Number(open(y)) - Number(open(x)) || placeName(x).replace(/^The /, '').localeCompare(placeName(y).replace(/^The /, ''))) : [];
  const countryBtns = area ? `<div class="btn-row">${shown.map((id) => button(`${flagImg(id)} ${placeName(id)}${open(id) ? ' ✓' : ''}`, 'ui.set', { arg: `place=${id}`, variant: id === cc ? 'tiny primary' : 'tiny ghost' })).join('') || '<span class="muted">No legal route to anywhere here.</span>'}</div>
    <div class="btn-row">${button(all ? 'Only where I can move' : `Show all ${area.ids.length}`, 'ui.set', { arg: `moveAll=${all ? '0' : '1'}`, variant: 'tiny' })}</div>` : '<p class="fine">Pick a region to see its countries.</p>';
  const chips = best.length ? `<p class="fine">⭐ Your easiest moves:</p><div class="btn-row">${best.map(({ c }) => button(`${flagImg(c.id)} ${placeName(c.id)}`, 'ui.set', { arg: `place=${c.id}`, variant: c.id === cc ? 'tiny primary' : 'tiny ghost' })).join('')}</div>` : '<p class="muted">No legal route abroad is open to you right now.</p>';
  const block = departureBlock(state);
  return card('Move & Travel Abroad', `${block ? `<p class="why">${esc(block)}</p>` : ''}${chips}<h4 class="sub">Browse by region</h4>${areaChips}${countryBtns}${cc ? countryPanel(state, cc, routesFor[cc], here) : ''}`, { icon: '🌍', accent: 'cyan', summary: cc ? `${flagImg(cc)} ${esc(placeName(cc))}` : visited.length ? `${visited.length} visited` : '' });
}

/** Everything about one country: facts, a trip, the routes to move there, retiring there. */
function countryPanel(state, cc, routes, here) {
  const c = COUNTRIES[cc];
  const age = state.character.age;
  const imm = IMMIGRATION[cc];
  // The facts, compared with home.
  const e = econ(cc);
  const h = econ(here);
  const rel = (x, y) => (x && y ? `${x / y >= 1 ? '+' : ''}${Math.round((x / y - 1) * 100)}% vs home` : '—');
  const facts = kv([
    ['Language', `${esc(localLanguage(cc))}${speaksLocal(state, cc) ? ' ✓ you speak it' : ''}`],
    ['Cost of living', e ? rel(e.col, h?.col) : '—'],
    ['Pay', e ? rel(e.market, h?.market) : '—'],
    ['Citizenship', `${imm.dualIn ? 'Dual citizenship allowed' : 'You must give up other passports'}${imm.birthright === true ? ' · children born there are citizens' : ''}`],
    ['Your passports', citizenshipsOf(state).includes(cc) ? 'You are a citizen' : visitedNote(state, cc)],
  ]);
  // Visiting.
  let visit = '';
  if (age >= 18) {
    const why = travelBlock(state, cc);
    const en = why ? null : bestEntry(state, cc);
    const warn = why ? null : advisory(state, cc);
    const k = en ? KIND[en.kind] ?? ['🛂', ''] : null;
    visit = why ? `<p class="why">${esc(why)}</p>` : `<div class="chips">${chip(`${k[0]} ${flagImg(en.passport) || ''} ${en.note}${en.refusal >= 0.1 ? ` · ≈${Math.round(en.refusal * 100)}% refused` : ''}`, k[1])}${warn ? ` ${chip(`⚠️ ${warn}`, 'bad')}` : ''} ${chip(`from ${money(tripCost(state, cc, 'budget'))}`)}</div>
      <div class="btn-row">${button('✈️ Plan a trip', 'travel.plan', { arg: cc, variant: 'small', disabled: (state.yearly['travel.trip'] ?? 0) >= 2, hint: `${Object.keys(TRIPS).length} styles · two trips a year` })}</div>`;
  }
  // Moving.
  const block = departureBlock(state);
  const sides = sidesOf(c);
  const moveRows = routes.map((r) => optionRow({
    title: esc(r.label),
    meta: r.ok ? (r.kind === 'irregular' ? `⚠️ Illegal · ${money(r.fee)} to a smuggler · caught: sent back and banned · then life without papers` : r.kind === 'asylum' ? `${r.temporary ? 'Granted on arrival' : `≈${Math.round(r.odds * 100)}% recognized`} · ${money(ASYLUM_COST)} to get out` : `${r.odds < 1 ? `${Math.round(r.odds * 100)}% approval · ` : ''}${money(EMIGRATION_COST + r.fee)} with the move`) : esc(r.reason),
    tone: r.ok ? '' : 'why',
    locked: !r.ok,
    action: (sides.length > 1 ? sides : [null]).map((sd) => button(sd ? `${r.kind === 'irregular' ? 'Cross' : 'Apply'}: ${sd.flag} ${sd.short}` : r.kind === 'irregular' ? 'Cross' : 'Apply', 'migration.emigrate', { arg: sd ? `${cc}:${r.kind}:${sd.city}` : `${cc}:${r.kind}`, variant: r.kind === 'irregular' ? 'tiny danger' : 'tiny', disabled: !r.ok || Boolean(block) || Boolean(state.yearly[`migration.apply.${cc}`]) })).join(' '),
  })).join('');
  const move = `${keepsBerth(state.career.job) ? '<p class="fine">🚢 You keep your berth and fly out from your new home to join each ship.</p>' : ''}<ul class="job-list">${moveRows}</ul><p class="fine">Your job, home and office stay behind (an intra-company transfer keeps the job). Licenses need recognizing; pension records stay with each country and pay out together.</p>`;
  // Retiring.
  const v = imm.visas.retiree;
  const retire = age >= 50 && v ? `<p>${esc(v.name)} <small class="fine">age ${v.minAge}+ · show ${money(v.amount)}${v.permanent ? ' · permanent' : ''} · private health cover about ${money(2500 + Math.max(0, age - 45) * 220)}/yr</small></p>${UK_PENSION_FROZEN_IN.includes(cc) && (state.retirement.records?.GB?.length || here === 'GB') ? '<p class="why">🧊 A UK State Pension is frozen (never uprated) here.</p>' : ''}` : '';
  const sec = (t, b) => (b ? `<h4 class="sub">${t}</h4>${b}` : '');
  return `<div class="country-panel" style="border-top:1px solid var(--line,#333);margin-top:10px;padding-top:8px">
    <h3 style="margin:4px 0">${flagImg(cc)} ${esc(c.name)}</h3>${facts}${sec('✈️ Visit', visit)}${sec('🧳 Move there', move)}${sec('🌴 Retire there', retire)}</div>`;
}
const visitedNote = (state, cc) => ((state.travel?.countries ?? []).includes(cc) ? 'Visited before' : 'Not yet visited');
