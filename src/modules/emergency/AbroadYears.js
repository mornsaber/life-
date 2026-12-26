/**
 * The years of a volunteer service outside the US (data in emergency/abroad/):
 *   - history moves the unit on: the AFS becomes the National Fire Service in 1941, the communal
 *     corps a centre of the SDIS in 1996, the two Dutch lifeboat societies the KNRM in 1991 —
 *     the unit is renamed and answers to its new parent; a service stood down (the Civil Defence
 *     Corps, 1968) lets its members go
 *   - real disasters call the volunteers out (Black Saturday, the Watersnoodramp, Aberfan…)
 *   - Swiss communes charge the fire-service exemption tax to those who don't serve
 * Calm: one callout a year at most, logs otherwise.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { SERVICES, leaveService } from './EmergencyEngine.js';
import { liveDefs, defByKey, placeOf, unitName } from './abroad/index.js';
import { CALLOUTS } from './abroad/Callouts.js';
import { parentFor, ensureVolunteerOrg } from '../org/VolunteerOrgs.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6007) ^ (state.character.age * 1453 + 0xab0a)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const memberships = (state) => Object.entries(state.emergency ?? {}).filter(([id, m]) => id !== 'history' && m && SERVICES[id]);

/** File the era a membership belongs to (set by localUnit when you joined or moved). */
function fileKey(state, id, m, live) {
  const pending = state.volunteerAbroad?.pending?.[id];
  if (pending && pending.unit === m.unit) { m.abroadKey = pending.key; delete state.volunteerAbroad.pending[id]; }
  if (!defByKey(m.abroadKey) && live?.length) m.abroadKey = live[0].key;
}

/** Move a unit on to the body that succeeded its own, or let its members go when nothing did. */
function eraTick(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = placeOf(state, REGIONS[state.character.regionId]);
  for (const [id, m] of memberships(state)) {
    const live = liveDefs(cc(state), id, y, p);
    if (!live) continue;
    fileKey(state, id, m, live);
    const own = defByKey(m.abroadKey);
    if (own && live.includes(own)) continue;
    if (!live.length) {
      leaveService(ctx, id, own?.endNote ?? `The ${own?.name ?? SERVICES[id].name} was stood down`);
      continue;
    }
    const next = live.find((d) => d.from === own?.until) ?? live[0];
    const from = m.unit;
    m.abroadKey = next.key;
    m.unit = unitName(next, p, rng);
    const org = state.orgs?.byId?.[m.orgId];
    if (org) {
      // The unit keeps its people and seats under its new name and parent.
      const key = `vol:${id}:${m.unit}`;
      delete state.orgs.byId[org.id];
      org.id = key;
      org.name = m.unit;
      org.parent = parentFor(state, id);
      org.hqId = null;
      state.orgs.byId[key] = org;
      m.orgId = key;
      ensureVolunteerOrg(state, SERVICES[id], m);
    }
    if (from !== m.unit) ctx.log(`${from} became ${m.unit}.${next.note ? ` ${next.note}` : ''}`, SERVICES[id].icon, 'info');
  }
}

/** A real disaster where you live calls out the service you're in (once each). */
function calloutTick(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = placeOf(state, REGIONS[state.character.regionId]);
  const seen = ((state.volunteerAbroad ??= {}).callouts ??= []);
  for (const c of CALLOUTS) {
    if (c.cc !== cc(state) || c.year !== y || seen.includes(`${c.cc}:${c.year}:${c.name}`)) continue;
    if (c.cities && !c.cities.includes(p.cityId)) continue;
    if (c.states && !c.states.includes(p.stateId)) continue;
    const id = c.svcs.find((s) => state.emergency?.[s] && !state.emergency[s].onLeave);
    if (!id) continue;
    seen.push(`${c.cc}:${c.year}:${c.name}`);
    const m = state.emergency[id];
    if (c.kind === 'log') { ctx.log(`${m.unit}: ${c.text}`, '🕯️', 'milestone'); continue; }
    if (state.prompts.some((x) => x.type === 'emergency.disasterCallout')) continue;
    ctx.prompt({
      type: 'emergency.disasterCallout',
      icon: SERVICES[id].icon,
      title: `${SERVICES[id].short} Callout — ${c.name[0].toUpperCase()}${c.name.slice(1)}`,
      text: `${m.unit}\n${c.text}`,
      options: [
        { id: 'frontline', label: '🦺 Go to the front line', hint: 'High risk', tone: 'danger' },
        { id: 'support', label: '📋 Run the staging area and logistics', hint: 'Low risk' },
      ],
      data: { serviceId: id, severity: c.severity, name: c.name },
    });
    return;
  }
}

/**
 * Switzerland: fire service is a duty of the commune — serve in the militia brigade or pay the
 * Feuerwehrpflichtersatzabgabe. Approximation: a flat sum of about $300 a year, ages 20–50,
 * for women as well as men from 1998 (communes extended the duty in the late 1990s).
 */
function swissTax(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  if (cc(state) !== 'CH' || age < 20 || age > 50 || state.emergency?.fire || state.legal?.incarceration) return;
  if (state.character.gender === 'female' && yearNow(state) < 1998) return;
  const amount = ctx.today(300);
  ctx.spend(amount, 'Feuerwehrpflichtersatzabgabe (fire-service exemption tax)', { allowDebt: true });
  const flag = (state.volunteerAbroad ??= {});
  if (!flag.swissTaxNoted) {
    flag.swissTaxNoted = true;
    ctx.log('Your commune sent the fire-service exemption tax: serve in the militia fire brigade, or pay it every year.', '🧾', 'muted');
  }
}

export const VolunteersAbroadModule = {
  id: 'volunteersAbroad',
  order: 40.5,
  onAgeUp(ctx) {
    if (cc(ctx.state) === 'US' || !ctx.state.character.alive) return;
    const rng = rngOf(ctx.state);
    eraTick(ctx, rng);
    calloutTick(ctx);
    swissTax(ctx);
  },
};
