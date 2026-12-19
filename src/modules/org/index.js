/**
 * Organizations domain module (`orgs.`): persistent employers and their
 * people (Organizations), vacancies (Vacancies, driven from the career
 * loop), leaving / returning / moving within an employer (Reentry), and
 * supervisors' powers over their named reports (Supervision), and the
 * politics behind public employers (Government).
 */
import { OrganizationsModule } from './Organizations.js';
import { ReentryActions, ReentryResolvers } from './Reentry.js';
import { SupervisionActions } from './Supervision.js';
import { GovernmentActions, politicalTurnover, oversightTick } from './Government.js';
import { npcBusinessesTick } from './Businesses.js';
import { ExecutiveActions, executiveResolvers, refreshExecutiveSearch } from './Executives.js';
import { hire } from '../career/CareerEngine.js';
import { governmentTier } from '../career/Employers.js';
import { recalcSalary } from '../career/Compensation.js';
import { ensureDepartment } from '../career/ManagementEngine.js';
import { employerAt } from './Reentry.js';
import { OfficeActions, officeTick, syncOfficeSeat } from './ElectedOffices.js';

/** No post is held by someone who has left: people leave by many roads, so sweep once. */
function clearDepartedHeads(state) {
  const myOrg = state?.career?.job?.employer?.orgId ?? null;
  for (const org of Object.values(state?.orgs?.byId ?? {})) {
    if (!org?.people || org.military) continue;
    // You no longer work there: you no longer head it (or any of its departments).
    if (org.id !== myOrg) { if (org.playerHead) org.playerHead = false; for (const d of Object.values(org.departments ?? {})) if (d.playerHead) d.playerHead = false; }
    for (const d of Object.values(org.departments ?? {})) if (d.head && !org.people[d.head]) d.head = null;
    if (org.head && !org.people[org.head]) org.head = null;
  }
}

export const OrgModule = {
  ...OrganizationsModule,
  actions: { ...ReentryActions, ...SupervisionActions, ...GovernmentActions, ...ExecutiveActions, ...OfficeActions },

  setup(engine) {
    // Winning or leaving office changes who runs the sheriff's office, the DA's office, the county or the city.
    engine.bus.on('politics:officeChanged', ({ ctx }) => syncOfficeSeat(ctx));
    // …and after every decision, before it is saved.
    engine.bus.on('beforeCommit', (state) => clearDepartedHeads(state));
  },
  resolvers: { ...ReentryResolvers, ...executiveResolvers({ hire, recalcSalary, employerAt, ensureDepartment, governmentTier }) },

  onAgeUp(ctx) {
    // Elections and new administrations reach into the agency you work for; your own appointees shape your approval.
    if (ctx.state.career.job) politicalTurnover(ctx, ctx.state.career.job);
    oversightTick(ctx);
    officeTick(ctx);
    npcBusinessesTick(ctx);
    refreshExecutiveSearch(ctx.state);
  },

  /**
   * After everything else this year: no post is held by someone who has left. People leave by many
   * roads (turnover, appointments, mergers), and a head can be filed under another department
   * than the one they run, so sweep once rather than at each road.
   */
  onYearEnd(ctx) {
    clearDepartedHeads(ctx.state);
  },
};
