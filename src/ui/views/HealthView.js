/**
 * Health tab: coverage, conditions (treatment toggles and yearly cost under
 * your plan), mental health and trauma, addiction and rehab, medical debt,
 * disability coverage and VA rating.
 */
import { systemHere, privatePremium, goPrivateCost, levySurcharge } from '../../modules/health/HealthSystems.js';
import { esc, money, button, card, chip, meter, kv, empty, select, optionRow } from '../Components.js';
import { genesOf, GENE_LABEL } from '../../modules/health/Genetics.js';
import { medicineCard } from './MedicineCard.js';
import { teethCard } from './TeethCard.js';
import { outbreakCard } from './OutbreakCard.js';
import { cosmeticCard } from './CosmeticCard.js';

/** Family history, the genetic test, and prevention once you know. */
function geneticsBlock(state) {
  const g = genesOf(state);
  if (!g || state.character.age < 18) return '';
  if (!g.known && state.era && yearNow(state) < 2007) return '';
  if (!g.known) return `<div class="toggle-row">${button('🧬 Take a genetic test', 'health.geneticTest', { variant: 'small', hint: 'Find out what runs in the family' })}</div>`;
  const high = Object.keys(GENE_LABEL).filter((k) => g[k] >= 1.5);
  const prevent = ['cancer', 'heart'].filter((k) => g[k] >= 1.5).map((k) => button(g.prevention[k] ? `✅ ${k === 'cancer' ? 'Risk-reducing surgery done' : 'On statins'}` : k === 'cancer' ? '🧬 Risk-reducing surgery' : '💊 Start statins', 'health.prevent', { arg: k, variant: 'small', disabled: Boolean(g.prevention[k]), hint: k === 'cancer' ? 'Cuts the risk by two-thirds' : 'A daily pill; cuts the risk' })).join('');
  return `<p>🧬 Genetic risk: ${high.length ? high.map((k) => `<b>${esc(GENE_LABEL[k])}</b> ×${g[k]}`).join(', ') : 'nothing notable'}</p>${prevent ? `<div class="toggle-row">${prevent}</div>` : ''}`;
}
import {
  CONDITIONS, KINDS, REHAB_COST, coverage, estimateOutOfPocket, vaCovers, dutyDisqualifier, disablingConditions, conditionMortality, VA_COMPENSATION, DUTY_STANDARD,
} from '../../modules/health/index.js';

import { THERAPIES, MEDS, therapyCost, isMental, ofDay } from '../../modules/health/MentalHealth.js';
import { eraMindCard } from './EraMindCard.js';
import { warMindCard } from './WarMindCard.js';
import { ssdiEligibility, ssdiAmount, approvalOdds, ATTORNEY_CAP, disabilityHere, disabilityName, stageLabel } from '../../modules/health/SSDI.js';
import { countryOf } from '../../modules/world/Countries.js';
import { VETERANS } from '../../modules/world/CountryLaw.js';
import { peekLifestyle, riskProfile, bmiLabel, LEVELS } from '../../modules/health/Lifestyle.js';
import { screeningsFor } from '../../modules/health/HealthEngine.js';
import { careSystemHere, careCost, CARE_LABEL } from '../../modules/health/EndOfLife.js';
import { yearNow } from '../../modules/world/Eras.js';

/** One habit as a row of choices (the Lifestyle card, and the doctor's card on the overview). */
function habitRow(state, l, key, cls = 'toggle-row') {
  const age = state.character.age;
  return `<div class="${cls}"><span class="care-label">${key[0].toUpperCase()}${key.slice(1)}</span>${Object.entries(LEVELS[key]).map(([lv, label]) => button(label, 'health.habit', { arg: `${key}:${lv}`, variant: l[key] === lv ? 'tiny on' : 'tiny', disabled: key === 'drinking' && lv !== 'none' && age < 16 })).join('')}</div>`;
}

/** Habits and what they do to your odds. */
function lifestyleCard(state) {
  const l = peekLifestyle(state);
  if (!l) return '';
  const age = state.character.age;
  const habit = (key) => habitRow(state, l, key);
  const smoking = l.smoking === 'current'
    ? `<div class="toggle-row"><span class="care-label">🚬 Quit</span>${button('Cold turkey', 'health.quitSmoking', { arg: 'cold', variant: 'tiny', disabled: Boolean(state.yearly['health.quit']) })}${button('Patches & gum', 'health.quitSmoking', { arg: 'nrt', variant: 'tiny', disabled: Boolean(state.yearly['health.quit']) })}${button('Prescription + support', 'health.quitSmoking', { arg: 'rx', variant: 'tiny', disabled: Boolean(state.yearly['health.quit']) })}</div>`
    : age >= 13 ? `<div class="toggle-row">${button(l.smoking === 'former' ? '🚬 Start again' : '🚬 Start smoking', 'health.smoke', { variant: 'tiny danger' })}</div>` : '';
  const risks = riskProfile(state);
  return card('Lifestyle', `${kv([['Smoking', l.smoking === 'current' ? `Smoker · ${l.packYears} pack-years` : l.smoking === 'former' ? `Quit at ${l.quitAge}` : 'Never'], ['Weight', `BMI ${l.bmi.toFixed(1)} · ${bmiLabel(l.bmi)}`]])}
    ${habit('exercise')}${habit('diet')}${age >= 16 ? habit('drinking') : ''}${smoking}
    ${risks.length ? `<ul class="plain">${risks.map(([tone, t]) => `<li>${chip(tone === 'good' ? 'lowers risk' : 'raises risk', tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : 'warn')} ${esc(t)}</li>`).join('')}</ul>` : ''}
    <p class="fine">Your habits change the odds of almost everything on this page: smoking drives lung disease and cancer; weight drives diabetes and blood pressure; exercise protects the heart, mood and memory.</p>`, { icon: '🏃' });
}

/** Screenings due, vaccines, and planning for the end. */
function preventionCard(state) {
  const due = screeningsFor(state);
  const h = state.health;
  const care = h.care;
  const sys = careSystemHere(state);
  return card('Prevention & Planning', `
    ${due.length ? `<p>Your next checkup includes: ${due.map((s) => esc(s.name.replace(/^An? /, ''))).join(', ')}.</p>` : '<p class="muted">No screenings due at your age.</p>'}
    <div class="toggle-row">${!state.era || yearNow(state) >= 1945 ? button('💉 Flu jab', 'health.fluShot', { variant: 'small', disabled: Boolean(state.yearly['health.fluShot']), hint: 'Cuts flu and pneumonia this year' }) : ''}${state.character.age >= 18 && (!state.era || yearNow(state) >= 1976) ? button(h.directive ? '📝 Advance directive written' : '📝 Write an advance directive', 'health.directive', { variant: h.directive ? 'small on' : 'small', disabled: Boolean(h.directive), hint: 'What you want if you can\'t say' }) : ''}</div>
    ${geneticsBlock(state)}
    ${care ? kv([['Care', CARE_LABEL[care.kind]], ['Since', `age ${care.since}`], ['Costs you', `${money(careCost(state, care.kind))}/yr`]]) : ''}
    ${state.character.age >= 60 ? `<p class="fine">Long-term care here is paid for by ${esc(sys.name)}. A care home would cost you about ${money(careCost(state, 'facility'))} a year.</p>` : ''}`, { icon: '🛡️' });
}

/** Therapy and medication for depression, anxiety and PTSD: two pickers, not a wall of buttons. */
function carePlan(state, c) {
  if (!isMental(c) || c.remission) return '';
  const care = c.care ?? {};
  const therapies = Object.entries(THERAPIES).filter(([, t]) => (!t.ptsd || c.id === 'ptsd') && ofDay(state, t));
  const meds = Object.entries(MEDS).filter(([, m]) => (!m.anxietyOnly || c.id === 'anxiety') && (!m.ptsdOnly || c.id === 'ptsd') && ofDay(state, m));
  const t = care.therapy ? THERAPIES[care.therapy] : null;
  const m = care.meds ? MEDS[care.meds] : null;
  if (!t && !m && !therapies.length && !meds.length) return '<small class="care-note">No talking cure or pill for this yet: rest, the doctor\'s tonic, the family\'s patience, or the asylum.</small>';
  const therapyOpts = [...therapies.map(([id, x]) => ({ value: id, label: `${x.icon} ${x.name}` })), ...(t ? [{ value: 'none', label: 'Stop therapy' }] : [])];
  const medOpts = [...meds.map(([id, x]) => ({ value: id, label: `${x.icon} ${x.name.split(' (')[0]}` })), ...(m ? [{ value: 'taper', label: '📉 Taper off (safer)' }, { value: 'stop', label: 'Stop now' }] : [])];
  return `<div class="care-plan">
    ${t || therapies.length ? `<div class="care-line" data-collect-root>
      <span class="care-label">Therapy</span>
      <input type="hidden" data-part="c" value="${esc(c.id)}">${select('t', therapyOpts, { value: care.therapy ?? '' })}
      ${button(t ? 'Change' : 'Start', 'mental.therapy', { variant: 'tiny', collect: true })}
    </div>
    ${t ? `<small class="care-note">${esc(t.name)}${care.waitlist ? ' · waitlisted' : ''}${care.inNetwork ? '' : ' · out of network'} · ≈${money(therapyCost(state, { ...care, waitlist: false }))}/yr ${button('Switch therapist', 'mental.switchTherapist', { arg: c.id, variant: 'tiny ghost' })}</small>` : `<small class="care-note">${esc(therapies[0]?.[1].desc ?? '')}</small>`}` : ''}
    ${m || meds.length ? `<div class="care-line" data-collect-root>
      <span class="care-label">Medication</span>
      <input type="hidden" data-part="c" value="${esc(c.id)}">${select('m', medOpts, { value: care.meds ?? '' })}
      ${button(m ? 'Change' : 'Start', 'mental.meds', { variant: 'tiny', collect: true })}
    </div>
    ${m ? `<small class="care-note">${esc(m.name.split(' (')[0])} · year ${care.medYears}${care.taper ? ' · tapering' : ''} · side effects: ${esc(m.sideEffects)}</small>` : ''}` : ''}
  </div>`;
}

const fmtPct = (x) => (x === Infinity ? 'all' : `${Math.round(x * 100)}%`);
const fmtMoney = (x) => (x === Infinity ? 'none' : money(x));

function coverageCard(state) {
  const plan = coverage(state);
  const sys = systemHere(state);
  const abroad = (state.character.countryId ?? 'US') !== 'US';
  const h = state.health;
  return card('Coverage', `
    <p class="big-status">${plan.icon} <b>${esc(plan.name)}</b> ${plan.id === 'none' ? chip('Uninsured', 'bad') : ''}</p>
    ${kv([
      ['Your premium', `${money(plan.premium)}/yr`],
      ['Deductible', fmtMoney(plan.deductible)],
      ['Coinsurance', fmtPct(plan.coinsurance)],
      ['Out-of-pocket max', fmtMoney(plan.oopMax)],
      ['Paid this year', money(state.yearly['health.oop'] ?? 0)],
      h.va.rating ? ['VA care', `Service-connected care covered (${h.va.rating}% rating)`] : null,
    ])}
    <div class="toggle-row">
      ${state.era && yearNow(state) < 1948 ? '' : button('🩺 Annual checkup', 'health.checkup', { variant: 'small', disabled: Boolean(state.yearly['health.checkup']), hint: 'Free preventive care; catches silent conditions early' })}
      ${abroad || yearNow(state) < 2014 ? '' : button(h.marketplace ? '🛒 Marketplace backup: ON' : '🛒 Marketplace backup: OFF', 'health.toggleMarketplace', { variant: h.marketplace ? 'small on' : 'small', hint: 'Buy an ACA plan when nothing else covers you' })}
      ${sys?.private && (plan.id === 'national' || h.privateCover) ? button(h.privateCover ? `🛡️ ${sys.private.name}: ON` : `🛡️ ${sys.private.name}: OFF`, 'health.togglePrivateCover', { variant: h.privateCover ? 'small on' : 'small', hint: `${money(privatePremium(state))}/yr · ${sys.private.skipsWait ? 'skip waiting lists' : 'covers co-payments'}` }) : ''}
    </div>
    ${sys ? `<p class="fine">${sys.wait ? `⏳ Non-urgent specialist care waits about ${sys.wait} months on the ${esc(sys.waitName)}.` : 'No waiting lists to speak of.'}${sys.note ? ` ${esc(sys.note)}` : ''}${levySurcharge(state) ? ` You pay a ${money(levySurcharge(state))} Medicare Levy Surcharge without private hospital cover.` : ''}</p>` : ''}
    <p class="fine">${plan.id === 'charity' || plan.id === 'friendlySociety' || plan.id === 'feeForService' || plan.id === 'blueCross' ? 'Before health insurance: a sick club through your work pays a lodge doctor, the charity ward and dispensary take the poor, and everyone else pays the doctor\'s bill.' : abroad && plan.id === 'national' ? `Everyone who lives here is covered by ${esc(countryOf(state).health.name)}, paid for through taxes and contributions: small co-payments, capped each year, and no medical debt spiral.` : (yearNow(state) < 1966 ? 'Plans by circumstance: an employer plan if your job has one, Blue Cross if you can afford it, the charity ward if you can\'t.' : `Plans by circumstance: employer, ${yearNow(state) < 1995 ? 'CHAMPUS' : 'TRICARE'}${yearNow(state) >= 2010 ? ', a parent\'s plan to 26' : ''}, Medicare at 65 (or after 2 yrs of SSDI), Medicaid on low income${yearNow(state) >= 2014 ? ' (not in TX/FL unless disabled), marketplace' : ''}, or nothing.`)}</p>`, { icon: '🏥', accent: plan.id === 'none' ? 'red' : 'green' });
}

function conditionRow(state, c) {
  const def = CONDITIONS[c.id];
  const cost = def.annualCost ? estimateOutOfPocket(state, def.annualCost, c) : 0;
  const addiction = def.kind === 'addiction';
  const risk = conditionMortality(c, state);
  const action = c.remission ? '' : addiction
    ? button(state.era && yearNow(state) < 1950 ? '🏥 Take the cure' : '🏥 Rehab', 'health.rehab', { arg: c.id, variant: 'tiny', disabled: Boolean(state.yearly['health.rehab']), hint: `~${money(estimateOutOfPocket(state, REHAB_COST, c))}` })
    : c.waitUntil != null ? button('🏥 Go private', 'health.goPrivate', { arg: c.id, variant: 'tiny', hint: money(goPrivateCost(state, def)) })
      : isMental(c) ? '' : button(c.treated ? 'Stop treatment' : 'Treat', 'health.treat', { arg: c.id, variant: 'tiny' });
  const status = c.remission ? chip('Remission', 'good') : c.waitUntil != null ? chip(`⏳ Waiting list to ${c.waitUntil}`, 'warn') : c.treated || (isMental(c) && (c.care?.therapy || c.care?.meds)) ? chip(isMental(c) ? 'In care' : 'Treated', 'good') : chip(addiction ? 'Active' : 'Untreated', 'bad');
  const meta = [KINDS[def.kind].name, `since age ${c.onsetAge}`, risk >= 0.005 ? `${(risk * 100).toFixed(1)}%/yr mortality` : null, def.annualCost && !c.remission && !isMental(c) ? `treatment ~${money(cost)}/yr${vaCovers(state, c) ? ' (VA)' : ''}` : null, c.serviceConnected ? 'service-connected' : null].filter(Boolean).join(' · ');
  return `<li class="cond-row">
    <div class="cond-head"><span class="cond-name">${def.icon} <b>${esc(def.name)}</b></span>${status}</div>
    <small class="cond-meta">${esc(meta)}</small>
    ${c.remission ? '' : `<div class="cond-body">${meter(c.severity, { tone: c.severity >= 70 ? 'bad' : c.severity >= 40 ? 'mid' : 'good', label: 'Severity', suffix: '' })}${action}</div>`}
    ${carePlan(state, c)}
  </li>`;
}

export function healthParts(state) {
  const h = state.health;
  if (!h) return null;
  const known = h.conditions.filter((c) => c.diagnosed);
  const active = known.filter((c) => !c.remission);
  const past = known.filter((c) => c.remission);
  const ffd = dutyDisqualifier(state);
  const standard = state.military.service ? 'military' : DUTY_STANDARD[state.career.job?.professionId];
  const disabling = disablingConditions(state);
  const d = h.disability;

  const conditions = card('Conditions', `
    ${active.length ? `<ul class="cond-list">${active.map((c) => conditionRow(state, c)).join('')}</ul>` : empty('No diagnosed conditions. Annual checkups catch silent ones (blood pressure, diabetes, early cancer).')}
    ${past.length ? `<h4 class="sub">In remission / recovery</h4><ul class="cond-list">${past.map((c) => conditionRow(state, c)).join('')}</ul>` : ''}
    ${standard ? `<p class="${ffd ? 'why' : 'req'}">${ffd ? `✗ Fails the ${standard} fitness-for-duty standard: ${esc(CONDITIONS[ffd.id].name)}` : `✓ Meets the ${standard} fitness-for-duty standard`}</p>` : ''}`, { icon: '🩺', accent: active.some((c) => !c.treated) ? 'yellow' : '' });

  const mind = card('Mind & Trauma', `
    ${meter(Math.min(100, h.trauma), { tone: h.trauma >= 40 ? 'bad' : h.trauma >= 20 ? 'mid' : 'good', label: 'Traumatic exposure', suffix: '' })}
    <p class="fine">Combat, emergency calls, first-responder and CPS casework, prison and disasters build up exposure; it fades with time. High exposure can become ${yearNow(state) < 1915 ? 'a lasting case of nerves' : yearNow(state) < 1980 ? (yearNow(state) < 1940 ? 'shell shock' : 'combat fatigue') : 'PTSD — therapy (or VA care for service-connected PTSD) helps'}.</p>
    <p class="fine">Therapy works slowly and lasts; medication works faster with side effects; together they work best. ${yearNow(state) >= 2022 ? 'In a crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline) any time.' : yearNow(state) >= 1958 ? 'In a crisis, call a crisis line any time.' : 'In a crisis, send for the doctor or the minister.'}</p>`, { icon: '🧠' });

  const benefits = d.benefits.map((b) => `<li><b>${esc(b.label)}</b> — ${money(b.annual)}/yr until ${b.endAge}</li>`).join('');
  // Veterans of other countries' forces claim through their own veterans' agency.
  const lastNation = state.military.history.at(-1)?.nation;
  const vetCare = lastNation ? VETERANS[lastNation]?.care ?? null : null;
  const disability = card(vetCare || state.character.countryId || yearNow(state) < 1930 ? 'Disability & Veterans' : 'Disability & VA', `
    ${kv([
      ['Long-term disability policy', d.policy ? 'Yes (1.5% of salary)' : 'No'],
      (!vetCare && !h.va.rating && (state.character.countryId ?? 'US') !== 'US') || (yearNow(state) < 1930 && !h.va.rating) ? null : [vetCare ? 'Service disability rating' : 'VA rating', h.va.rating ? `${h.va.rating}% · ${money(VA_COMPENSATION[h.va.rating])}/yr` : 'None'],
      h.disability.ssdiYears ? [`Years on ${disabilityName(state)}`, h.disability.ssdiYears] : null,
      d.ssdiClaim ? [`${disabilityName(state)} claim`, `${stageLabel(state, d.ssdiClaim.stage)} · filed at ${d.ssdiClaim.filedAge}${d.ssdiClaim.denials ? ` · denied ${d.ssdiClaim.denials}×` : ''}${d.ssdiClaim.lawyer ? ' · attorney' : ''} · ≈${Math.round(approvalOdds(state, d.ssdiClaim.stage, d.ssdiClaim.lawyer) * 100)}% odds`] : null,
      state.retirement.ssEarnings?.length >= (disabilityHere(state)?.minYears ?? 5) ? [`${disabilityName(state)} if approved`, `${money(ssdiAmount(state))}/yr`] : null,
    ])}
    ${benefits ? `<ul class="history">${benefits}</ul>` : ''}
    ${disabling.length ? `<p class="why">Disabling: ${disabling.map((c) => esc(CONDITIONS[c.id].name)).join(', ')}</p>` : ''}
    <div class="toggle-row">
      ${yearNow(state) < 1950 && !d.policy ? '' : button(d.policy ? '🛡️ Cancel disability policy' : '🛡️ Buy disability insurance', 'health.toggleDisabilityPolicy', { variant: d.policy ? 'small on' : 'small', hint: 'Pays 60% of salary if you can\'t work' })}
      ${button('♿ Claim disability', 'health.claimDisability', { variant: 'small', disabled: !disabling.length || d.benefits.length > 0, hint: yearNow(state) < 1956 ? 'A private policy, a union sick fund, or your employer\'s goodwill' : `LTD, a ${disabilityName(state)} application and disability retirement` })}
      ${yearNow(state) < 1956 ? '' : (() => { const e = ssdiEligibility(state); return button(`📨 Apply for ${disabilityName(state)}`, 'ssdi.apply', { variant: 'small', disabled: !e.ok, hint: e.ok ? (disabilityHere(state) ? 'A medical assessment decides it' : 'Most first applications are denied; appeals often win') : e.reason }); })()}
      ${state.military.history.length ? button(vetCare ? `🎖️ Claim through ${vetCare}` : '🇺🇸 File VA claim', 'health.vaClaim', { variant: 'small', hint: 'Re-rate service-connected conditions' }) : ''}
    </div>
    <p class="fine">${yearNow(state) < 1956 ? 'There is no state disability pension yet: a private policy, your union\'s sick fund or your family is what stands between an injury and the poorhouse.' : disabilityHere(state) ? `${esc(disabilityName(state))}: a medical assessment of your capacity to work; refusals can be reviewed and appealed to a tribunal.` : `SSDI: 5-month waiting period; initial decisions approve about 1 in 3; a hearing before a judge comes a year or more later. Disability attorneys take 25% of back pay (max ${money(ATTORNEY_CAP)}). ${yearNow(state) >= 1973 ? 'Medicare after 24 months of benefits.' : ''}`}</p>`, { icon: '♿' });

  const debt = h.medicalDebt ? card('Medical Debt', `
    <p><b class="neg">${money(h.medicalDebt)}</b> ${h.collections ? chip('In collections', 'bad') : ''}</p>
    ${button('💵 Pay it down', 'health.payMedicalDebt', { variant: 'small', disabled: state.finances.cash <= 0 })}
    <p class="fine">Payments of 10%/yr come out automatically. Big balances relative to income can be discharged in bankruptcy.</p>`, { icon: '🧾', accent: 'red' }) : '';

  const history = h.history.length ? card('Medical History', `<ul class="history">${[...h.history].reverse().slice(0, 12).map((e) => `<li><small>Age ${e.age}</small> ${esc(e.text)}</li>`).join('')}</ul>`, { icon: '📋' }) : '';

  return { coverage: coverageCard(state), medicine: medicineCard(state) + outbreakCard(state), conditions, lifestyle: lifestyleCard(state), prevention: preventionCard(state), debt, mind, disability, history };
}

/** 🩺 Overview: how you are, what your doctor would say, and what to do next. */
export function healthOverview(state) {
  if (!state.health) return '';
  return doctorCard(state);
}
/** 🫀 Conditions: what you have, the care for each, the mind, the record. */
export function conditionsTab(state) {
  const x = healthParts(state);
  return x ? `${x.conditions}${x.mind}${eraMindCard(state)}${warMindCard(state)}${x.history}` : '';
}
/** 🏥 Cover: insurance or the national system, medicines, medical debt, disability. */
export function coverTab(state) {
  const x = healthParts(state);
  return x ? `${x.coverage}${x.medicine}${x.debt}${x.disability}` : '';
}
/** 🏃 Lifestyle: habits, screenings, vaccines, planning. */
export function lifestyleTab(state) {
  const x = healthParts(state);
  return x ? `${x.lifestyle}${x.prevention}${teethCard(state)}${cosmeticCard(state)}` : '';
}
/** Every health card (for tests and the printout). */
export function healthAll(state) {
  const x = healthParts(state);
  return x ? `${healthOverview(state)}${x.coverage}${x.medicine}${x.conditions}${x.lifestyle}${x.prevention}${x.debt}${x.mind}${x.disability}${x.history}` : '';
}
/** Kept for anything that asked for the whole tab. */
export const healthView = healthAll;

const BODY = [
  { id: 'heart', icon: '🫀', label: 'Heart & blood', re: /heart|blood pressure|hypertension|stroke|cholesterol|cardio|arrhythm/i },
  { id: 'lungs', icon: '🫁', label: 'Lungs', re: /lung|asthma|copd|pneumonia|bronch|emphysema|tubercul/i },
  { id: 'metabolic', icon: '🩸', label: 'Metabolism', re: /diabet|thyroid|kidney|liver|obes/i },
  { id: 'cancer', icon: '🎗️', label: 'Cancer', re: /cancer|tumou?r|leuk|lymph|melanoma/i },
  { id: 'mind', icon: '🧠', label: 'Mind', kind: ['mental', 'addiction'], re: /dementia|alzheim|parkinson|depress|anxiety|ptsd|bipolar|schizo/i },
  { id: 'body', icon: '🦴', label: 'Bones & joints', re: /bone|back|joint|arthritis|knee|hip|osteo|injur|fracture/i },
];
/** The body, system by system: clear, being treated, or a problem. */
function bodyMap(state) {
  const active = state.health.conditions.filter((c) => c.diagnosed && !c.remission);
  return `<div class="chips">${BODY.map((b) => {
    const here = active.filter((c) => b.kind?.includes(CONDITIONS[c.id]?.kind) || b.re.test(CONDITIONS[c.id]?.name ?? c.id));
    const bad = here.some((c) => !(c.treated || c.care?.therapy || c.care?.meds));
    return chip(`${b.icon} ${b.label}${here.length ? `: ${here.map((c) => CONDITIONS[c.id].name).join(', ')}` : ' ✓'}`, here.length ? (bad ? 'bad' : 'warn') : 'good');
  }).join(' ')}</div>`;
}

/** What your doctor would say: the state of you, the risks, and the next three things to do. */
function doctorCard(state) {
  const h = state.health;
  const age = state.character.age;
  const st = state.stats.health;
  const known = h.conditions.filter((c) => c.diagnosed && !c.remission);
  const untreated = known.filter((c) => !c.treated && !(isMental(c) && (c.care?.therapy || c.care?.meds)) && c.waitUntil == null);
  const l = peekLifestyle(state);
  const risks = riskProfile(state).filter(([tone]) => tone !== 'good').slice(0, 4);
  const plan = coverage(state);
  // The next steps, most important first.
  const steps = [];
  for (const c of untreated.slice(0, 2)) {
    const def = CONDITIONS[c.id];
    if (def.kind === 'addiction') steps.push(['🏥', `Get help for ${def.name.toLowerCase()}`, button(state.era && yearNow(state) < 1950 ? 'Take the cure' : 'Rehab', 'health.rehab', { arg: c.id, variant: 'tiny', disabled: Boolean(state.yearly['health.rehab']) }), 'Conditions']);
    else if (isMental(c)) steps.push(['🧠', `Start care for ${def.name.toLowerCase()}`, button('See the options', 'ui.tab', { arg: 'conditions', variant: 'tiny' }), 'Conditions']);
    else steps.push(['💊', `Treat your ${def.name.toLowerCase()} (${(conditionMortality({ ...c, treated: false }, state) * 100).toFixed(1)}%/yr risk untreated)`, button('Treat', 'health.treat', { arg: c.id, variant: 'tiny' }), 'Conditions']);
  }
  for (const c of known.filter((x) => x.waitUntil != null).slice(0, 1)) steps.push(['⏳', `${CONDITIONS[c.id].name}: waiting until ${c.waitUntil}`, button(`Go private (${money(goPrivateCost(state, CONDITIONS[c.id]))})`, 'health.goPrivate', { arg: c.id, variant: 'tiny' }), 'Cover']);
  if (!state.yearly['health.checkup']) steps.push(['🩺', screeningsFor(state).length ? `A checkup: ${screeningsFor(state).map((s) => s.name.replace(/^An? /, '')).slice(0, 2).join(', ')} due` : 'An annual checkup catches silent conditions early', button('Book it', 'health.checkup', { variant: 'tiny' }), 'Cover']);
  if (l?.smoking === 'current') steps.push(['🚬', 'Stop smoking: the single biggest thing you can do', button('Quit with support', 'health.quitSmoking', { arg: 'rx', variant: 'tiny', disabled: Boolean(state.yearly['health.quit']) }), 'Lifestyle']);
  if (plan.id === 'none') steps.push(['🛡️', 'You have no health cover: one bad year could ruin you', button('See cover', 'ui.tab', { arg: 'cover', variant: 'tiny' }), 'Cover']);
  if (l && l.exercise === 'none' && age >= 12) steps.push(['🏃', 'Get moving: exercise protects the heart, mood and memory', button('Exercise more', 'health.habit', { arg: 'exercise:some', variant: 'tiny' }), 'Lifestyle']);
  const hab = h.routine?.habits ?? {};
  for (const [k, icon, label] of [['drinking', '🍺', 'drinking'], ['gambling', '🎰', 'gambling']]) {
    if ((hab[k] ?? 0) >= 45) steps.push([icon, `Your ${label} is becoming a habit (${hab[k]}%)${hab[k] >= 70 ? ': you are dependent' : ''}`, k === 'drinking' ? button('Stop drinking', 'health.habit', { arg: 'drinking:none', variant: 'tiny' }) : '', 'Lifestyle']);
  }
  if ((!state.era || yearNow(state) >= 1945) && !state.yearly['health.fluShot']) steps.push(['💉', 'A flu jab cuts flu and pneumonia this year', button('Get it', 'health.fluShot', { variant: 'tiny' }), 'Lifestyle']);
  if (h.medicalDebt) steps.push(['🧾', `Medical debt of ${money(h.medicalDebt)}`, button('Pay it down', 'health.payMedicalDebt', { variant: 'tiny', disabled: state.finances.cash <= 0 }), 'Cover']);
  const verdict = st >= 85 ? 'You are in excellent shape.' : st >= 65 ? 'You are in good health.' : st >= 45 ? 'Your health needs some attention.' : st >= 25 ? 'You are not well. Treatment matters now.' : 'You are seriously ill.';
  return card('Your Doctor Says', `${meter(st, { label: '❤️ Health', tone: st >= 65 ? 'good' : st >= 40 ? 'mid' : 'bad' })}
    <p><b>${esc(verdict)}</b> ${known.length ? `${known.length} condition${known.length === 1 ? '' : 's'} on file${untreated.length ? `, ${untreated.length} untreated` : ''}.` : 'Nothing on file.'}</p>
    ${steps.length ? `<h4 class="sub">Next steps</h4><ul class="job-list">${steps.slice(0, 4).map(([icon, text, act, tab]) => optionRow({ icon, title: esc(text), meta: `In ${tab}`, action: act })).join('')}</ul>` : '<p class="muted">Nothing to do but keep it up.</p>'}
    ${l && age >= 12 ? `<div class="habit-quick">${['exercise', 'diet', ...(age >= 16 ? ['drinking'] : [])].map((k) => habitRow(state, l, k, 'toggle-row desk-row')).join('')}</div>` : ''}
    ${bodyMap(state)}
    ${risks.length ? `<p class="fine">Risks: ${risks.map(([, t]) => esc(t)).join(' · ')}</p>` : ''}
    <p class="fine">${esc(plan.icon)} ${esc(plan.name)}${plan.premium ? ` · ${money(plan.premium)}/yr` : ''}</p>`, { icon: '👩‍⚕️', accent: st >= 65 ? 'green' : st >= 40 ? 'yellow' : 'red' });
}
