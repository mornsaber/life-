/**
 * Medicine arriving where you live, in your lifetime: the year ether, insulin, penicillin or the
 * polio vaccine reached your country's doctors (health/PeriodHealth.js TREATMENTS and its lag for
 * poorer countries), the contraceptive pill on the date it became legal here, and IVF.
 *
 * What each one changes is PeriodHealth.js (treatmentWorks, conditionEraFactor, treatedAcuteDeath);
 * this module says so when it happens.
 *
 * state.medicineArrives = { known: { [treatment]: year }, seen: { [id]: year } }
 */
import { yearNow } from '../world/Eras.js';
import { TREATMENTS, available, medicineLag } from './PeriodHealth.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** What arrived, in the words of the day. Missing ones get "Doctors here now have X". */
const ARRIVED = {
  anaesthesia: (s) => (cc(s) === 'GB' ? 'Chloroform: surgeons in Edinburgh put patients to sleep before the knife. The Queen herself will have it for a birth.' : 'Ether: in Boston a patient slept through an operation in front of a theatre full of doctors. Surgery no longer means being held down.'),
  antisepsis: 'Surgeons now wash their hands and spray carbolic acid over the wound, as Lister taught. Far fewer die of the fever after an operation.',
  sanitation: 'Clean piped water and proper sewers: the cholera and typhoid are fading from the town.',
  xray: 'X-rays: the doctor can see the bones inside your hand.',
  bcgVaccine: 'The BCG vaccine against tuberculosis is being given to children.',
  diphtheriaVaccine: 'Children are being immunised against diphtheria, the "strangling angel".',
  insulin: 'Insulin, from Toronto: diabetic children who were starving to death on a diet are eating again.',
  sulfa: 'Sulfa drugs: the first pills that kill the germs inside you. Pneumonia and childbed fever are no longer a death sentence.',
  bloodBank: 'A blood bank at the hospital: blood can be stored and given to the bleeding.',
  antibiotics: 'Penicillin, the miracle mould, for civilians at last: blood poisoning, pneumonia and gonorrhoea cured in days.',
  streptomycin: 'Streptomycin cures tuberculosis. Within a few years the sanatoria are emptying.',
  whoopingVaccine: 'A vaccine against whooping cough for the babies.',
  chemotherapy: 'Chemotherapy: drugs that can push back leukaemia, and some other cancers.',
  polioVaccine: 'The polio vaccine has arrived. Queues of children at every school and clinic.',
  dialysis: 'Kidney dialysis: a machine that does what failed kidneys can\'t. There aren\'t enough machines, and committees decide who gets one.',
  measlesVaccine: 'A measles vaccine. A childhood illness everyone had is about to become rare.',
  cardiacCare: 'Coronary care units and bypass surgery: a heart attack is something people survive now.',
  ct: 'CT scanners: a picture of the inside of your head, slice by slice.',
  statins: 'Statins: a daily pill that brings down cholesterol and heart attacks with it.',
  haart: 'Combination therapy for HIV: a handful of pills a day, and AIDS is no longer fatal.',
  antihypertensives: 'Pills for high blood pressure. Strokes start to fall.',
  antidepressants: 'The first antidepressants.',
  inhalers: 'Asthma inhalers: a puff and you can breathe.',
  hepCCure: 'A cure for hepatitis C: twelve weeks of pills.',
  oralRehydration: 'Oral rehydration salts: a packet of sugar and salt in clean water saves a child with diarrhoea. The Lancet called it potentially the most important medical advance of the century.',
};

/**
 * The pill: [year legal here, what that meant]. Elsewhere it arrives with the rest of medicine
 * (1961 plus the lag); in the Soviet bloc it existed mostly on paper.
 */
export const PILL = {
  US: [1960, 'The FDA has approved Enovid as a contraceptive: "the pill". Some states still ban contraceptives outright, until the Supreme Court strikes that down for married couples (1965) and the unmarried (1972).'],
  AU: [1961, 'The pill is on sale, the first country after America, with a 27.5% sales tax on it as a luxury.'],
  GB: [1961, 'The pill on the NHS, for married women. The unmarried will wait for the Family Planning Act of 1967, or a sympathetic doctor; from 1974 it is free to everyone.'],
  NZ: [1961, 'The pill is available from your doctor, if he approves of you.'],
  DE: [1961, 'Schering\'s Anovlar, the pill: prescribed at first to married women for "menstrual problems".'],
  FR: [1967, 'The Neuwirth law makes contraception legal, overturning the law of 1920. From 1974 the Sécurité sociale will pay for the pill.'],
  CA: [1969, 'Contraception is legal: the Criminal Code no longer bans it. Doctors had been prescribing the pill for years "to regulate the cycle".'],
  IT: [1971, 'The Constitutional Court strikes down the Fascist-era ban on contraception. Until now the pill was sold only as a "cycle regulator".'],
  ES: [1978, 'Contraception is legal again, three years after Franco: the pill can be prescribed openly.'],
  IE: [1979, 'The Family Planning Act: contraceptives on prescription, "for bona fide family planning" only. "An Irish solution to an Irish problem," said the minister.'],
  JP: [1999, 'Japan approves the low-dose pill, after decades of waiting. Viagra was approved in six months.'],
};
const SOVIET = ['RU', 'UA', 'BY', 'EE', 'LV', 'LT', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM'];
const CATHOLIC = ['IE', 'IT', 'ES', 'PT', 'PL', 'PH', 'MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'VE', 'EC', 'BO', 'PY', 'UY', 'MT', 'AT', 'BE', 'HR', 'SI', 'SK', 'LT', 'CR', 'GT', 'HN', 'NI', 'SV', 'DO', 'PA'];
/** The year the pill is legal and sold here. */
export const pillYear = (state) => PILL[cc(state)]?.[0] ?? 1961 + medicineLag(state);

/**
 * IVF: the first IVF birth here (Oldham 1978, Melbourne 1980, Norfolk VA 1981, Paris 1982...).
 * Costa Rica's Constitutional Court banned it from 2000 until 2016, after the Inter-American Court ruled.
 */
export const IVF_FIRST = { GB: 1978, IN: 1978, AU: 1980, US: 1981, FR: 1982, DE: 1982, SE: 1982, IL: 1982, JP: 1983, CA: 1983, SG: 1983, BR: 1984, KR: 1985, TW: 1985, CN: 1988 };
export function ivfOpen(state) {
  const y = yearNow(state);
  if (cc(state) === 'CR' && y >= 2000 && y < 2016) return false;
  return y >= (IVF_FIRST[cc(state)] ?? 1978 + medicineLag(state));
}

function ensure(state) { return (state.medicineArrives ??= { known: {}, seen: {} }); }

export const MedicineArrivesModule = {
  id: 'medicineArrives',
  order: 42.7,
  init(state) { ensure(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era) return;
    const m = ensure(state);
    const y = yearNow(state);
    const age = state.character.age;
    // What was already here in your first year isn't news.
    if (!m.started) {
      m.started = y;
      for (const id of Object.keys(TREATMENTS)) if (available(state, id)) m.known[id] = y;
    }
    let told = 0;
    for (const id of Object.keys(TREATMENTS)) {
      if (m.known[id] != null || !available(state, id)) continue;
      m.known[id] = y;
      // A small child doesn't notice; the first few years of a life aren't news either.
      if (age < 8 || told >= 2) continue;
      told += 1;
      const t = ARRIVED[id];
      ctx.log(typeof t === 'function' ? t(state) : t ?? `Doctors here now have ${TREATMENTS[id][0].toLowerCase()}.`, '⚕️', 'milestone');
    }
    if (age < 16) return;
    const pill = PILL[cc(state)];
    if (!m.seen.pill && y >= pillYear(state) && y <= pillYear(state) + 1 && y >= 1960) {
      m.seen.pill = y;
      ctx.log(pill?.[1] ?? (SOVIET.includes(cc(state)) && y < 1992 ? 'The pill exists, but the pharmacies never seem to have it; abortion is how most women here manage.' : 'The contraceptive pill is on sale here.'), '💊', 'milestone');
    }
    if (!m.seen.humanaeVitae && y === 1968 && CATHOLIC.includes(cc(state))) {
      m.seen.humanaeVitae = y;
      ctx.log('Pope Paul VI\'s encyclical Humanae Vitae says no to the pill. Many Catholics take it anyway.', '⛪', 'info');
    }
    if (!m.seen.ivf && ivfOpen(state) && y <= (IVF_FIRST[cc(state)] ?? 1978 + medicineLag(state)) + 1) {
      m.seen.ivf = y;
      ctx.log(cc(state) === 'GB' && y === 1978 ? 'The world\'s first "test-tube baby" was born in Oldham on 25 July.' : 'The first IVF baby here has been born. Infertility has a treatment, for those who can pay.', '🧫', 'milestone');
    }
  },
};
