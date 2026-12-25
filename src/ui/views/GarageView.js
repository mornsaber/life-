/**
 * Garage tab: what you drive, sail and fly — loans, leases, insurance on
 * your driving record — and the showroom.
 */
import { MODES, transitQuality, modeAvailable, resolvedMode, passCost, rideshareCost, commutes } from '../../modules/transit/Transit.js';
import { regionOf } from '../../modules/life/Regions.js';
import { esc, money, button, card, kv, chip } from '../Components.js';
import { vehicleInEra, VEHICLE_TYPES, CATEGORIES, vehiclesOf, typeOf, premiumFor, riskMultiplier, purchaseCheck, autoRate, loanPayment, leasePayment, canCharter } from '../../modules/vehicles/Vehicles.js';
import { hasCredential } from '../../modules/credentials/LicensingEngine.js';
import { yearNow, creditScoresExist } from '../../modules/world/Eras.js';
import { gettingAroundCard } from './GettingAroundCards.js';

function ownedCard(state) {
  const list = vehiclesOf(state);
  const r = state.vehicles.record;
  const rows = list.map((v) => {
    const t = typeOf(v);
    const terms = v.loan ? `loan ${money(v.loan.balance)} left · ${money(v.loan.payment)}/yr · ${v.loan.yearsLeft} yr` : v.lease ? `lease ${money(v.lease.payment)}/yr · ${v.lease.yearsLeft} yr left` : 'owned outright';
    const underwater = v.loan && v.loan.balance > v.value ? ` ${chip('underwater', 'bad')}` : '';
    return `<li class="fund-row"><span>${t.icon} <b>${esc(t.name)}</b> <small>${v.lease ? 'leased' : `worth ${money(v.value)}`} · ${terms} · ${v.insured ? `insured ${money(premiumFor(state, v))}/yr` : '<span class="neg">uninsured</span>'} · upkeep ${money(t.upkeep)}/yr</small>${underwater}</span>
      ${canCharter(v) ? button(v.charter ? '⚓ Chartered out' : '⚓ Charter it out', 'vehicles.charter', { arg: v.id, variant: v.charter ? 'tiny on' : 'tiny', hint: v.charter ? (v.lastCharter != null ? `${money(v.lastCharter)} net last year` : 'Earning from bookings') : `≈${money(v.value * t.charter * 0.7)}/yr net` }) : ''}
      ${v.loan ? button('Pay off', 'vehicles.payoff', { arg: v.id, variant: 'tiny', hint: money(v.loan.balance) }) : ''}
      ${button(v.insured ? 'Drop insurance' : 'Insure', 'vehicles.toggleInsurance', { arg: v.id, variant: 'tiny ghost' })}
      ${button(v.lease ? 'End lease' : 'Sell', 'vehicles.sell', { arg: v.id, variant: 'tiny danger' })}</li>`;
  }).join('');
  return card('Your Vehicles', `
    ${kv([
      ['Driving record', `${r.points} point${r.points === 1 ? '' : 's'} · ${r.accidents.filter((a) => state.character.age - a < 5).length} at-fault accident(s) in 5 yr`],
      yearNow(state) >= 1925 ? ['Insurance rating', `×${riskMultiplier(state).toFixed(2)} of base`] : null,
      state.vehicles.repos.length ? ['Repossessions', `<span class="neg">${state.vehicles.repos.length}</span>`] : null,
    ])}
    ${rows ? `<ul class="history">${rows}</ul>` : `<p class="muted">No vehicles. You get around ${yearNow(state) < 1830 ? 'on foot and by the carrier\'s cart' : yearNow(state) < 1900 ? 'on foot, by omnibus and by train' : 'by bus, bike and favors'}.</p>`}
    <div class="toggle-row">${state.era && yearNow(state) < 1964 ? '' : button('🚦 Defensive driving course', 'vehicles.trafficSchool', { variant: 'small', disabled: !r.points || Boolean(state.yearly['vehicles.school']), hint: '$150 · −2 points' })}</div>
    <p class="fine">Points, at-fault accidents and DUIs raise your premiums for years. Lenders require full coverage, and repossess when you fall far behind — you still owe what the auction doesn't cover.</p>`, { icon: '🚗', accent: 'cyan' });
}

function showroom(state, ui = {}) {
  const groups = {};
  const afford = ui.showAfford === '1';
  const canBuy = (id, t) => purchaseCheck(state, id, 'cash').ok || purchaseCheck(state, id, 'loan').ok || (t.lease && yearNow(state) >= 1990 && purchaseCheck(state, id, 'lease').ok);
  for (const [id, t] of Object.entries(VEHICLE_TYPES)) if (vehicleInEra(state, t) && (!afford || canBuy(id, t))) (groups[t.category] ??= []).push([id, t]);
  // One category at a time: the one you picked, else the first with something you can buy.
  const cats = Object.keys(groups);
  const cat = groups[ui.showCat] ? ui.showCat : cats.find((c) => groups[c].some(([id, t]) => canBuy(id, t))) ?? cats[0];
  const tabs = `<div class="toggle-row chips-row">${cats.map((c) => button(`${esc(CATEGORIES[c])} (${groups[c].length})`, 'ui.set', { arg: `showCat=${c}`, variant: c === cat ? 'tiny on' : 'tiny' })).join('')}${button(afford ? '✅ Only what I can buy' : '💵 Only what I can buy', 'ui.set', { arg: `showAfford=${afford ? '' : '1'}`, variant: afford ? 'tiny on' : 'tiny ghost' })}</div>`;
  const rows = tabs + (!cat ? '<p class="muted">Nothing you can buy right now.</p>' : '') + Object.entries(groups).filter(([c]) => c === cat).map(([c, list]) => `<h4 class="sub">${esc(CATEGORIES[c])}</h4><ul class="history">${list.map(([id, t]) => {
    const how = (h) => purchaseCheck(state, id, h);
    const cash = how('cash');
    const loan = how('loan');
    const lease = t.lease && yearNow(state) >= 1990 ? how('lease') : null;
    const LICENSE = { privatePilot: 'pilot license', instrumentRating: 'instrument rating', motorcycle: 'motorcycle endorsement', driverLicense: "driver's license" };
    const needs = t.license && !hasCredential(state, t.license) ? ` ${chip(`needs ${LICENSE[t.license] ?? t.license}`, 'warn')}` : '';
    return `<li class="fund-row"><span>${t.icon} <b>${esc(t.name)}</b> <small>${money(t.price)} · ins. ≈${money(t.insurance)}/yr · upkeep ${money(t.upkeep)}/yr${t.crew ? ' incl. crew' : ''}${t.fun ? ' · fun' : ''}${t.charter ? ' · can charter' : ''}${t.appreciates ? ' · gains value' : ''}</small>${needs}</span>
      ${button('Cash', 'vehicles.buy', { arg: `${id}:cash`, variant: 'tiny', disabled: !cash.ok, title: cash.reason ?? '' })}
      ${button('Finance', 'vehicles.buy', { arg: `${id}:loan`, variant: 'tiny', disabled: !loan.ok, title: loan.reason ?? '', hint: loan.ok ? `${money(loanPayment(t.price * 0.9, autoRate(state, t.used), 5))}/yr` : '' })}
      ${lease ? button('Lease', 'vehicles.buy', { arg: `${id}:lease`, variant: 'tiny', disabled: !lease.ok, title: lease.reason ?? '', hint: lease.ok ? `${money(leasePayment(state, t).payment)}/yr` : '' }) : ''}</li>`;
  }).join('')}</ul>`).join('');
  const y = yearNow(state);
  return card(y < 1905 ? 'Stables & Dealers' : 'Showroom', `${rows}<p class="fine">${y < 1920 ? 'Horses, carriages and machines are bought for cash.' : `Loans: 10% down over ${yearNow(state) < 1960 ? '2' : '5'} years at a rate set by ${creditScoresExist(state) ? 'your credit score' : 'what the dealer thinks of you'}.${y >= 1990 ? ' Leases: 3 years, then turn it in or buy it out.' : ''}`}</p>`, { icon: y < 1905 ? '🐎' : '🏪' });
}

export function garageView(state, ui = {}) {
  if (!state.vehicles) return '';
  return `${commuteCard(state)}${gettingAroundCard(state)}${ownedCard(state)}${state.character.age >= 16 ? showroom(state, ui) : ''}`;
}

/** How you get to work or school, and what it costs. */
function commuteCard(state) {
  if (!state.transit || state.character.age < 14) return '';
  const q = transitQuality(state);
  const region = regionOf(state);
  const mode = state.transit.mode ?? 'auto';
  const resolved = resolvedMode(state);
  const last = state.transit.last;
  const buttons = [['auto', '🔄 Automatic', yearNow(state) < 1905 ? 'Your horse if you keep one, then the omnibus, then walking' : 'Car if you have one, then transit, then walking']].concat(Object.entries(MODES).map(([id, m]) => {
    const check = modeAvailable(state, id);
    const cost = id === 'transit' ? `${money(passCost(state))}/yr pass` : id === 'rideshare' ? `≈${money(rideshareCost(state))}/yr` : id === 'drive' ? 'Your car costs' : 'Free';
    return [id, `${m.icon} ${m.label}`, check.ok ? cost : check.reason, !check.ok];
  })).map(([id, label, hint, disabled]) => button(label, 'transit.setMode', { arg: id, variant: mode === id ? 'tiny on' : 'tiny', hint, disabled })).join('');
  const quality = q >= 70 ? 'Excellent — frequent rail and buses' : q >= 40 ? 'Decent — buses and some rail' : q >= 15 ? 'Limited — infrequent buses' : 'None to speak of';
  return card('Commute', `${kv([
    ['Transit here', `${quality} (${q}/100)`],
    ['Monthly pass', region.fare ? money(region.fare) : '—'],
    ['Getting around', !commutes(state) ? 'Not commuting this year' : resolved === 'stranded' ? '<span class="neg">No way to get to work — buy a car or move somewhere with transit</span>' : `${MODES[resolved].icon} ${MODES[resolved].label}`],
    last?.cost ? ['Last year', money(last.cost)] : null,
  ])}
    <div class="toggle-row chips-row">${buttons}</div>
    <p class="fine">Reliable transit lets you read on the way; unreliable transit makes you late. Large employers offer pre-tax commuter benefits; seniors and students ride half fare.</p>`, { icon: '🚇' });
}
