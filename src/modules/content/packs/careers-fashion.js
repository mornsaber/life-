/**
 * Fashion: the couture house and the model's career.
 *
 *   fashionDesign  From the workroom up: the petite main who sews, the première who runs a
 *                  workroom, the sketcher, the designer, the creative director. Haute couture as
 *                  a trade begins with the Paris house Charles Frederick Worth opened in 1858
 *                  (fromYear); ready-to-wear lines arrive in the 1960s (career/studio/StudioLife.js).
 *   modelling      Worth's house showed gowns on living women, the first house mannequins; the
 *                  first modelling agencies opened in New York in the 1920s. A short career:
 *                  bookings dry up in the late twenties (StudioLife ages it out).
 *
 * Employers are generic houses, not real ones.
 */
const BASE = { sector: 'private', sizes: { small: 4, medium: 3, large: 1 }, background: 'lenient', union: null, entry: {}, fromYear: 1858, cyclical: 1.2 };
const SUP = (reports, extra = {}) => ({ abilities: ['supervise'], reports, ...extra });
const MGMT = (reports, extra = {}) => ({ track: 'mgmt', abilities: ['supervise', 'hire', 'budget'], reports, ...extra });

const careers = {
  fashionDesign: {
    ...BASE, id: 'fashionDesign', name: 'Fashion & Couture', icon: '👗', payMultiplier: 0.85, minAge: 15,
    employers: {
      FR: ['a couture house on the rue de la Paix', 'a maison de couture off the Faubourg Saint-Honoré', 'a dressmaker\'s atelier in {city}'],
      IT: ['an atelier in {city}', 'a fashion house in Milan', 'a sartoria in Rome'],
      GB: ['a couture house in Mayfair', 'a dress house in {city}', 'a ready-to-wear label in {city}'],
      US: ['a dress house on Seventh Avenue', 'a sportswear label in {city}', 'a department store\'s design room'],
      JP: ['a fashion house in Tokyo', 'a design studio in {city}'],
      '*': ['a fashion house in {city}', 'a dressmaker\'s atelier in {city}', 'a clothing label in {city}'],
    },
    ladder: [
      ['petiteMain', 'Petite Main (Workroom Seamstress)', 1, { years: 2 }],
      ['sketcher', 'Sketcher', 2, { years: 2 }],
      ['assistant', 'Assistant Designer', 3, { years: 2 }],
      ['designer', 'Designer', 5, { years: 3 }],
      ['premiere', 'Première (Head of a Workroom)', 4, { track: 'ic', ...SUP(20) }],
      ['head', 'Head Designer', 7, { track: 'ic', minSize: 'medium' }],
      ['studio', 'Studio Director', 6, MGMT(25)],
      ['creative', 'Creative Director', 9, MGMT(150, { minSize: 'medium', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec'] })],
      ['couturier', 'Couturier (House of Your Own Name)', 8, MGMT(60, { founder: true, abilities: ['supervise', 'hire', 'budget', 'delegate', 'sign'] })],
    ],
  },
  modelling: {
    ...BASE, id: 'modelling', name: 'Modelling', icon: '📸', payMultiplier: 0.9, minAge: 15, promotionOdds: 0.6, sizes: { small: 3, medium: 3, large: 2 },
    employers: {
      FR: ['a model agency in Paris', 'a couture house\'s cabine of mannequins'],
      US: ['a model agency in New York', 'a model agency in {city}', 'a catalogue studio in {city}'],
      GB: ['a model agency in London', 'a model agency in {city}'],
      IT: ['a model agency in Milan'],
      '*': ['a model agency in {city}', 'a fashion house\'s showroom in {city}'],
    },
    ladder: [
      ['newFace', 'New Face', 1, { years: 1 }],
      ['catalogue', 'Catalogue Model', 2, { years: 1 }],
      ['showroom', 'House Model', 3, { years: 1 }],
      ['editorial', 'Editorial Model', 5, { track: 'ic', years: 1 }],
      ['runway', 'Runway Model', 6, { track: 'ic', years: 2 }],
      ['campaign', 'Campaign Face', 8, { track: 'ic', minSize: 'medium' }],
      ['booker', 'Booker', 4, { track: 'mgmt', ...SUP(10) }],
      ['agencyHead', 'Agency Director', 7, MGMT(40)],
    ],
  },
};

export default { id: 'careers-fashion', version: 1, careers };
