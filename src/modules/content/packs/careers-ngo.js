/**
 * The international charities: Save the Children (1919), Oxfam, CARE, the IRC, MSF and the rest
 * (world/NamedFirms.js names them, world/Charities.js runs their year). From a volunteer in a
 * famine camp to the chief executive in the head office, with field postings to the crises of the
 * day in between.
 */
export default {
  id: 'careers-ngo',
  version: 1,
  careers: {
    aidWorker: {
      id: 'aidWorker', name: 'Humanitarian Aid & Development', icon: '🤲', sector: 'private', nonprofit: true, payMultiplier: 0.8, minAge: 18, sizes: { large: 3, enterprise: 2 }, background: 'standard',
      employers: ['a relief agency', 'an international development charity', 'a refugee aid committee'],
      entry: { education: { level: 'highschool' } },
      ladder: [
        ['volunteer', 'Field Volunteer', 1, { entry: true }],
        ['assistant', 'Program Assistant', 2],
        ['field', 'Field Officer', 3],
        ['programme', 'Program Officer', 4],
        ['projectMgr', 'Project Manager', 5, { track: 'ic' }],
        ['advocacy', 'Advocacy and Policy Adviser', 5, { track: 'ic' }],
        ['fundraising', 'Head of Fundraising', 6, { track: 'ic', minSize: 'large' }],
        ['countryDirector', 'Country Director', 6, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget'], reports: 120 }],
        ['regional', 'Regional Director', 7, { track: 'mgmt', minSize: 'large', abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 800 }],
        ['programmesDirector', 'Director of Programs', 8, { track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'policy'], reports: 3000 }],
        ['ceo', 'Chief Executive', 9, { track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'sign', 'policy'], reports: 8000 }],
      ],
    },
  },
};
