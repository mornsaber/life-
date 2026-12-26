/**
 * Continental Europe's volunteer services, era by era (see abroad/index.js): Germany (with the
 * GDR's services 1949–90), Austria, Switzerland, France, the Low Countries, the Nordics,
 * Italy, Spain and Portugal.
 */
const pick = (list, n) => list[(n - 1) % list.length];

/* ---------------- Germany ---------------- */
const DE_WEST = ['DE-BY', 'DE-BW', 'DE-HE', 'DE-NW', 'DE-RP', 'DE-SL', 'DE-NI', 'DE-SH', 'DE-HH', 'DE-HB', 'DE-BE'];
// Approximation: Berlin counts as West Berlin; the GDR's years are taken as 1949–1990.
const DE_EAST = ['DE-SN', 'DE-TH', 'DE-ST', 'DE-BB', 'DE-MV'];
const REUNIFIED = 'With reunification in October 1990 the GDR\'s units were taken into the West German organisations.';
/** A West German body, with the GDR's own from 1949 to 1990 in the east (and the western one there from 1990). */
const eastWest = (def, gdr) => [
  ...(def.from < 1949 ? [{ ...def, until: 1949 }] : []),
  { ...def, from: Math.max(def.from, 1949), states: DE_WEST },
  ...(gdr ? [{ ...gdr, from: 1949, until: 1990, states: DE_EAST }] : []),
  { ...def, from: 1990, states: DE_EAST, note: REUNIFIED },
];
/** Where a German city's volunteer brigade is one of several (by district or Löschzug). */
const DE_FF = {
  berlin: (n) => `Freiwillige Feuerwehr Berlin-${pick(['Kladow', 'Gatow', 'Wannsee', 'Frohnau', 'Lübars', 'Heiligensee'], n)}`,
  hamburg: (n) => `Freiwillige Feuerwehr ${pick(['Altengamme', 'Finkenwerder', 'Volksdorf', 'Duvenstedt', 'Moorburg', 'Curslack'], n)} (Hamburg)`,
  munich: (n) => `Freiwillige Feuerwehr München – Abteilung ${pick(['Aubing', 'Feldmoching', 'Trudering', 'Pasing', 'Solln', 'Riem'], n)}`,
  cologne: (n) => `Freiwillige Feuerwehr Köln – Löschgruppe ${pick(['Worringen', 'Rodenkirchen', 'Porz', 'Dellbrück', 'Esch', 'Lövenich'], n)}`,
  frankfurt: (n) => `Freiwillige Feuerwehr Frankfurt-${pick(['Nieder-Erlenbach', 'Harheim', 'Bergen-Enkheim', 'Sossenheim', 'Nied', 'Kalbach'], n)}`,
  stuttgart: (n) => `Freiwillige Feuerwehr Stuttgart – Abteilung ${pick(['Vaihingen', 'Möhringen', 'Degerloch', 'Untertürkheim', 'Weilimdorf', 'Zuffenhausen'], n)}`,
  hanover: (n) => `Freiwillige Feuerwehr Hannover – Ortsfeuerwehr ${pick(['Ahlem', 'Bemerode', 'Kirchrode', 'Misburg', 'Wülfel', 'Vinnhorst'], n)}`,
  leipzig: (n) => `Freiwillige Feuerwehr Leipzig-${pick(['Lindenthal', 'Wiederitzsch', 'Holzhausen', 'Mölkau', 'Böhlitz-Ehrenberg', 'Liebertwolkwitz'], n)}`,
};
const ff = (p, suffix = '') => (DE_FF[p.cityId] ? DE_FF[p.cityId](p.n) : `Freiwillige Feuerwehr ${p.town}${p.n > 6 ? ` – Löschzug ${p.n - 6}` : ''}`) + suffix;
const DE_MUNI = { name: 'the Gemeinde {town} (Träger des Brandschutzes)', level: 'municipal', funds: 0.95, grant: 'a Land fire-protection grant (Feuerschutzsteuer)', elected: true };

/* ---------------- Austria ---------------- */
const AT_MUNI = { name: 'the Gemeinde {town} (Bezirksfeuerwehrkommando)', level: 'municipal', funds: 0.9, grant: 'a Landesfeuerwehrverband grant', elected: true };

/* ---------------- France ---------------- */
const FR_DEPT = { lyon: 'du Rhône', toulon: 'du Var', toulouse: 'de la Haute-Garonne', bordeaux: 'de la Gironde', brest: 'du Finistère', strasbourg: 'du Bas-Rhin', lille: 'du Nord', lepuy: 'de la Haute-Loire', aurillac: 'du Cantal', rodez: "de l'Aveyron", mende: 'de la Lozère', gueret: 'de la Creuse', perigueux: 'de la Dordogne', morlaix: 'du Finistère', verdun: 'de la Meuse', digne: 'des Alpes-de-Haute-Provence' };
const sdis = (p) => (p.cityId === 'lyon' && p.y >= 2015 ? 'SDMIS (Rhône et Métropole de Lyon)' : `SDIS ${FR_DEPT[p.cityId] ?? 'du département'}`);

/* ---------------- Netherlands ---------------- */
const NL_REGIO = { amsterdam: 'Amsterdam-Amstelland', rotterdam: 'Rotterdam-Rijnmond', thehague: 'Haaglanden', utrecht: 'Utrecht', eindhoven: 'Brabant-Zuidoost', groningen: 'Groningen', nijmegen: 'Gelderland-Zuid', delfzijl: 'Groningen', texel: 'Noord-Holland Noord', winterswijk: 'Noord- en Oost-Gelderland', boxmeer: 'Brabant-Noord', middelharnis: 'Zuid-Holland Zuid' };

/* ---------------- Italy ---------------- */
const IT_PROV = { aviano: 'Pordenone', cortina: 'Belluno', tolmezzo: 'Udine', corleone: 'Palermo' };

export const EUROPE = {
  DE: {
    fire: [
      // The first volunteer brigades: Meißen 1841, Durlach 1846; most towns had one by the 1880s.
      { from: 1841, until: 1938, name: 'Freiwillige Feuerwehr', ranks: ['Anwärter', 'Spritzenmann', 'Steiger', 'Maschinist', 'Rottenführer', 'Zugführer', 'Kommandant'], unit: (p) => ff(p), parent: DE_MUNI },
      // The Reichsfeuerwehrgesetz of 23 November 1938.
      { from: 1938, until: 1945, name: 'Freiwillige Feuerwehr (Hilfspolizei)', ranks: ['Feuerwehrmann-Anwärter', 'Feuerwehrmann', 'Oberfeuerwehrmann', 'Truppführer', 'Obertruppführer', 'Haupttruppführer', 'Wehrführer'],
        unit: (p) => ff(p, ' (technische Hilfspolizeitruppe)'), parent: { name: 'the Ordnungspolizei (Feuerschutzpolizei)', level: 'national', funds: 1, grant: null },
        note: 'The Reich fire-brigade law of November 1938 made every volunteer brigade an auxiliary police troop: no more elected leaders.' },
      ...eastWest(
        { from: 1945, name: 'Freiwillige Feuerwehr', ranks: ['Feuerwehrmann-Anwärter', 'Feuerwehrmann', 'Oberfeuerwehrmann', 'Hauptfeuerwehrmann', 'Löschmeister', 'Brandmeister', 'Wehrführer'], unit: (p) => ff(p), parent: DE_MUNI, note: 'After 1945 the brigades went back to their Gemeinden and elected their own Wehrführer again.' },
        { name: 'Freiwillige Feuerwehr (DDR)', unit: (p) => ff(p), parent: { name: 'the Ministerium des Innern (Hauptabteilung Feuerwehr)', level: 'national', funds: 1, grant: null }, note: 'In the GDR the volunteer brigades answered to the Interior Ministry and the Volkspolizei.' },
      ),
    ],
    police: [
      { from: 1963, name: 'Freiwilliger Polizeidienst', states: ['DE-BW'], unit: (p) => `Freiwilliger Polizeidienst — Polizeirevier ${p.town}`, parent: { name: 'the Polizei Baden-Württemberg', level: 'state', funds: 1, grant: null } },
      { from: 1994, name: 'Sicherheitswacht', states: ['DE-BY'], unit: (p) => `Sicherheitswacht ${p.town}`, parent: { name: 'the Bayerische Polizei', level: 'state', funds: 1, grant: null } },
      { from: 1998, name: 'Sächsische Sicherheitswacht', states: ['DE-SN'], unit: (p) => `Sächsische Sicherheitswacht — ${p.town}`, parent: { name: 'the Polizei Sachsen', level: 'state', funds: 1, grant: null } },
      { from: 2000, name: 'Freiwilliger Polizeidienst Hessen', states: ['DE-HE'], unit: (p) => `Freiwilliger Polizeidienst — ${p.town}`, parent: { name: 'the Hessische Polizei', level: 'state', funds: 1, grant: null } },
      { from: 1952, until: 1990, name: 'Freiwillige Helfer der Volkspolizei', states: DE_EAST, unit: (p) => `Freiwillige Helfer der Deutschen Volkspolizei — VPKA ${p.town}`, parent: { name: 'the Deutsche Volkspolizei', level: 'national', funds: 1, grant: null }, endNote: 'The Volkspolizei\'s volunteer helpers were disbanded with the GDR' },
    ],
    sar: [
      // The Deutsche Bergwacht, Munich 1920; in the Red Cross from 1945.
      { from: 1920, name: 'Bergwacht', only: ['garmisch', 'munich', 'passau', 'titisee', 'winterberg', 'fulda'],
        local: { garmisch: 'Bergwacht Bayern — Bereitschaft Garmisch-Partenkirchen', munich: 'Bergwacht Bayern — Bereitschaft München', passau: 'Bergwacht Bayern — Bereitschaft Bayerwald', titisee: 'Bergwacht Schwarzwald — Ortsgruppe Titisee-Neustadt', winterberg: 'DRK-Bergwacht Winterberg', fulda: 'DRK-Bergwacht Rhön' },
        unit: (p) => p.local, parent: { name: 'the Bergwacht (DRK)', level: 'national', funds: 0.4, grant: 'a Land rescue-service grant' } },
      // Rescue-dog squadrons (Bundesverband Rettungshunde, 1976) everywhere else.
      { from: 1976, name: 'Rettungshundestaffel', except: ['garmisch', 'munich', 'passau', 'titisee', 'winterberg', 'fulda'], unit: (p) => `Rettungshundestaffel ${p.town} (BRH)`, parent: null },
    ],
    ambulance: [
      { from: 1888, until: 1933, name: 'Arbeiter-Samariter-Bund', ranks: ['Helfer in Ausbildung', 'Samariter', 'Sanitäter', 'Kolonnenführer-Stellvertreter', 'Kolonnenführer', 'Bezirksführer', 'Landesführer'], unit: (p) => `Arbeiter-Samariter-Kolonne ${p.town}` },
      { from: 1933, until: 1945, name: 'DRK-Sanitätskolonne', unit: (p) => `DRK-Sanitätskolonne ${p.town}`, note: 'The Nazis banned the Arbeiter-Samariter-Bund in 1933; ambulance volunteers served in the Red Cross columns.' },
      ...eastWest({ from: 1945, name: 'Arbeiter-Samariter-Bund', ranks: ['Helfer in Ausbildung', 'Sanitätshelfer', 'Rettungssanitäter', 'Gruppenführer', 'Zugführer', 'Bereitschaftsleiter', 'Kreisbereitschaftsleiter'], unit: (p) => `ASB-Ortsverband ${p.town}` },
        { name: 'DRK der DDR', unit: (p) => `DRK der DDR — Sanitätszug ${p.town}` }),
      ...eastWest({ from: 1952, name: 'Johanniter-Unfall-Hilfe', unit: (p) => `Johanniter-Unfall-Hilfe — Ortsverband ${p.town}` }),
      ...eastWest({ from: 1953, name: 'Malteser Hilfsdienst', unit: (p) => `Malteser Hilfsdienst ${p.town}` }),
    ],
    auxiliary: [
      // The DGzRS (1865) on the coast; the DLRG (1913) on lakes, rivers and pools.
      { from: 1865, name: 'DGzRS', only: ['kiel'], unit: () => 'DGzRS — Freiwilligen-Station Laboe', parent: { name: 'the DGzRS (Deutsche Gesellschaft zur Rettung Schiffbrüchiger)', level: 'national', funds: 1, grant: null } },
      ...eastWest({ from: 1913, name: 'DLRG', except: ['kiel'], ranks: ['Rettungsschwimmer-Anwärter', 'Rettungsschwimmer', 'Bootsführer', 'Wachführer', 'Stationsleiter'], unit: (p) => `DLRG-Ortsgruppe ${p.town}`, parent: null },
        { name: 'Wasserrettungsdienst des DRK der DDR', unit: (p) => `DRK-Wasserrettungsdienst ${p.town}`, parent: null }),
    ],
    cert: [
      // The Technische Nothilfe (1919–45), the THW's forerunner.
      { from: 1919, until: 1945, name: 'Technische Nothilfe', ranks: ['Nothelfer', 'Truppführer', 'Zugführer', 'Ortsgruppenführer'], unit: (p) => `Technische Nothilfe — Ortsgruppe ${p.town}`, endNote: 'The Technische Nothilfe was dissolved in 1945' },
      ...eastWest({ from: 1950, name: 'THW', ranks: ['Helfer', 'Truppführer', 'Zugführer', 'Ortsbeauftragter'], unit: (p) => `THW-Ortsverband ${p.town}`, parent: { name: 'the Bundesanstalt THW', level: 'national', funds: 1, grant: null }, note: 'The Technisches Hilfswerk was founded in 1950.' }),
      { from: 1958, until: 1990, name: 'Zivilverteidigung der DDR', states: DE_EAST, unit: (p) => `${p.y < 1970 ? 'Luftschutz' : 'Zivilverteidigung'} der DDR — Kreis ${p.town}`, parent: { name: 'the Ministerium des Innern (Zivilverteidigung)', level: 'national', funds: 1, grant: null } },
    ],
    redcross: [
      // Württemberg founded the first national Red Cross society in November 1863.
      { from: 1863, until: 1921, name: 'Sanitätskolonne vom Roten Kreuz', unit: (p) => `Sanitätskolonne vom Roten Kreuz ${p.town}` },
      ...eastWest({ from: 1921, name: 'Deutsches Rotes Kreuz', unit: (p) => `DRK-Bereitschaft ${p.town}`, note: 'The Länder societies joined in 1921 as the Deutsches Rotes Kreuz.' },
        { name: 'DRK der DDR', unit: (p) => `DRK der DDR — Kreiskomitee ${p.town}` }),
    ],
  },
  AT: {
    fire: [
      { from: 1857, until: 1938, name: 'Freiwillige Feuerwehr', except: ['vienna'], ranks: ['Anwärter', 'Spritzenmann', 'Steiger', 'Maschinist', 'Rottführer', 'Zugsführer', 'Kommandant'], unit: (p) => atFF(p), parent: AT_MUNI },
      { from: 1938, until: 1945, name: 'Freiwillige Feuerwehr (Hilfspolizei)', except: ['vienna'], ranks: ['Feuerwehrmann-Anwärter', 'Feuerwehrmann', 'Oberfeuerwehrmann', 'Truppführer', 'Obertruppführer', 'Haupttruppführer', 'Wehrführer'], unit: (p) => atFF(p), parent: { name: 'the Ordnungspolizei (Feuerschutzpolizei)', level: 'national', funds: 1, grant: null }, note: 'After the Anschluss the German fire-brigade law of 1938 applied in Austria too.' },
      { from: 1945, name: 'Freiwillige Feuerwehr', except: ['vienna'], ranks: ['Probefeuerwehrmann', 'Feuerwehrmann', 'Oberfeuerwehrmann', 'Hauptfeuerwehrmann', 'Löschmeister', 'Oberbrandinspektor', 'Hauptbrandinspektor (Kommandant)'], unit: (p) => atFF(p), parent: AT_MUNI, note: 'In 1945 the Austrian brigades were refounded under the Länder fire-brigade laws.', endNote: 'Vienna has only its Berufsfeuerwehr' },
    ],
    sar: [{ from: 1946, name: 'Österreichischer Bergrettungsdienst', only: ['innsbruck', 'salzburg', 'zell', 'graz'], ranks: ['Anwärter', 'Bergretter', 'Bergretter (Ausbilder)', 'Einsatzleiter', 'Ortsstellenleiter-Stellvertreter', 'Ortsstellenleiter', 'Landesleiter'], unit: (p) => `Bergrettung ${({ innsbruck: 'Tirol', salzburg: 'Salzburg', zell: 'Salzburg', graz: 'Steiermark' })[p.cityId]} — Ortsstelle ${p.town}`, parent: null }],
    ambulance: [
      { from: 1880, name: 'Österreichisches Rotes Kreuz', except: ['vienna'], ranks: ['Rettungssanitäter in Ausbildung', 'Rettungssanitäter', 'Notfallsanitäter', 'Einsatzfahrer', 'Gruppenkommandant', 'Ortsstellenleiter', 'Bezirksstellenleiter'], unit: (p) => `Rotes Kreuz — Bezirksstelle ${p.town}` },
      { from: 1880, name: 'Wiener Rotes Kreuz', only: ['vienna'], unit: () => 'Wiener Rotes Kreuz — Rettungsdienst' },
      { from: 1927, name: 'Arbeiter-Samariter-Bund Österreichs', only: ['vienna', 'graz', 'salzburg'], unit: (p) => `Arbeiter-Samariter-Bund — Gruppe ${p.town}` },
    ],
    auxiliary: [{ from: 1957, name: 'Österreichische Wasserrettung', unit: (p) => `Österreichische Wasserrettung — Einsatzstelle ${p.town}`, parent: null }],
    redcross: [{ from: 1880, name: 'Österreichisches Rotes Kreuz', unit: (p) => `Österreichisches Rotes Kreuz — Ortsstelle ${p.town}` }],
  },
  CH: {
    // Militia fire brigades: service is compulsory in most communes, or a yearly exemption tax (abroad/AbroadYears.js).
    fire: [{ from: 1800, name: 'Milizfeuerwehr', ranks: ['Rekrut', 'Soldat', 'Gefreiter', 'Korporal', 'Wachtmeister', 'Oberleutnant', 'Kommandant (Major)'],
      unit: (p) => (p.stateId === 'CH-GE' ? `Compagnie ${p.n} des sapeurs-pompiers volontaires de Genève` : p.stateId === 'CH-VD' ? (p.y >= 2014 ? `SDIS ${p.town} — détachement de premier secours` : `Corps des sapeurs-pompiers de ${p.town}`) : p.stateId === 'CH-TI' ? `Corpo civici pompieri di ${p.town}` : p.cityId === 'zurich' ? `Milizfeuerwehr Zürich — Kompanie ${p.n}` : `Feuerwehr ${p.town}`),
      parent: { name: 'the Gemeinde {town} (Feuerwehrkommission)', level: 'municipal', funds: 1, grant: null, paid: 'oncall' } }],
    sar: [
      { from: 1903, until: 2005, name: 'SAC rescue station', only: ['davos', 'bern', 'lugano'], unit: (p) => `Rettungsstation ${p.cityId === 'bern' ? 'Grindelwald' : p.town} (Schweizer Alpen-Club)`, parent: null },
      { from: 2005, name: 'Alpine Rettung Schweiz', only: ['davos', 'bern', 'lugano'], unit: (p) => `Alpine Rettung Schweiz — Rettungsstation ${p.cityId === 'bern' ? 'Grindelwald' : p.town}`, parent: { name: 'Alpine Rettung Schweiz (Rega and the SAC)', level: 'national', funds: 0.6, grant: null }, note: 'In 2005 the SAC and Rega founded Alpine Rettung Schweiz.' },
    ],
    ambulance: [{ from: 1888, name: 'Samariterverein', unit: (p) => (p.stateId === 'CH-GE' || p.stateId === 'CH-VD' ? `Section des samaritains de ${p.town}` : p.stateId === 'CH-TI' ? `Sezione samaritani di ${p.town}` : `Samariterverein ${p.town}`), parent: null }],
    auxiliary: [
      { from: 1885, name: 'Société internationale de sauvetage du Léman', only: ['geneva', 'lausanne'], unit: (p) => `Société de sauvetage du Léman — section de ${p.town}`, parent: null },
      { from: 1933, name: 'SLRG', except: ['geneva', 'lausanne'], unit: (p) => `SLRG-Sektion ${p.town}`, parent: null },
    ],
    redcross: [{ from: 1866, name: 'Schweizerisches Rotes Kreuz', unit: (p) => `Schweizerisches Rotes Kreuz — Kantonalverband ${p.town}` }],
  },
  FR: {
    fire: [
      // Paris has had the military Sapeurs-Pompiers since 1811; Marseille its marine battalion since the 1938 Nouvelles Galeries fire.
      { from: 1800, until: 1996, name: 'Corps communal de sapeurs-pompiers', except: ['paris', 'marseille'], ranks: ['Sapeur stagiaire', 'Sapeur', 'Caporal', 'Caporal-chef', 'Sergent', 'Lieutenant', 'Capitaine (chef de corps)'], unit: (p) => `Corps des sapeurs-pompiers de ${p.town}`, parent: { name: 'the mairie de {town}', level: 'municipal', funds: 0.8, grant: 'a conseil général equipment subsidy', paid: 'oncall' } },
      { from: 1800, until: 1939, name: 'Corps communal de sapeurs-pompiers', only: ['marseille'], unit: () => 'Corps des sapeurs-pompiers de Marseille', parent: { name: 'the mairie de Marseille', level: 'municipal', funds: 0.8, grant: null, paid: 'oncall' }, endNote: 'After the Nouvelles Galeries fire the Navy took over Marseille\'s fire service (the Bataillon de marins-pompiers, 1939)' },
      { from: 1996, name: 'SDIS', except: ['paris', 'marseille'], unit: (p) => `Centre d'incendie et de secours de ${p.town} — ${sdis(p)}`, parent: { name: (p) => `the ${sdis(p)}`, level: 'state', funds: 1, grant: null, paid: 'oncall' }, note: 'The law of 3 May 1996 placed every communal corps under its département\'s SDIS.' },
    ],
    auxiliary: [
      { from: 1865, until: 1967, name: 'Société centrale de sauvetage des naufragés', only: ['brest', 'morlaix', 'toulon', 'marseille', 'bordeaux', 'lille'], local: { brest: 'Brest', morlaix: 'Roscoff', toulon: 'Toulon', marseille: 'Marseille', bordeaux: 'Arcachon', lille: 'Dunkerque' }, unit: (p) => `Station de sauvetage de ${p.local} (Société centrale de sauvetage des naufragés)` },
      { from: 1967, name: 'SNSM', only: ['brest', 'morlaix', 'toulon', 'marseille', 'bordeaux', 'lille'], local: { brest: 'Brest', morlaix: 'Roscoff', toulon: 'Toulon', marseille: 'Marseille', bordeaux: 'Arcachon', lille: 'Dunkerque' }, unit: (p) => `Station SNSM de ${p.local}`, note: 'In 1967 the Société centrale and the Hospitaliers sauveteurs bretons merged into the SNSM.' },
    ],
    ambulance: [{ from: 1965, name: 'Protection Civile', unit: (p) => `Protection Civile — antenne de ${p.town}`, parent: null }],
    // Approximation: the gendarmerie's operational reserve dates from the reserve law of 1999.
    police: [{ from: 2000, name: 'Réserve opérationnelle de la Gendarmerie', unit: (p) => `Réserve opérationnelle — Compagnie de gendarmerie de ${p.town}` }],
    cert: [{ from: 2004, name: 'Réserve communale de sécurité civile', unit: (p) => `Réserve communale de sécurité civile de ${p.town}`, parent: { name: 'the mairie de {town}', level: 'municipal', funds: 1, grant: null } }],
    // Approximation: the communal forest-fire committees of Provence spread from the 1980s.
    wildland: [{ from: 1985, name: 'CCFF', only: ['toulon', 'marseille', 'digne'], unit: (p) => `Comité Communal Feux de Forêts de ${p.town}`, parent: { name: 'the mairie de {town}', level: 'municipal', funds: 0.8, grant: 'a département CCFF subsidy' } }],
    redcross: [
      { from: 1864, until: 1940, name: 'Société de secours aux blessés militaires', unit: (p) => `Société de secours aux blessés militaires — comité de ${p.town}` },
      { from: 1940, name: 'Croix-Rouge française', unit: (p) => `Croix-Rouge française — unité locale de ${p.town}`, note: 'In 1940 the three societies merged into the Croix-Rouge française.' },
    ],
  },
  NL: {
    fire: [
      { from: 1800, until: 2010, name: 'Vrijwillige brandweer', ranks: ['Aspirant-brandwacht', 'Brandwacht', 'Brandwacht 1e klasse', 'Hoofdbrandwacht', 'Onderbrandmeester', 'Brandmeester', 'Commandant'], unit: (p) => `Vrijwillige Brandweer ${p.town}`, parent: { name: 'the gemeente {town}', level: 'municipal', funds: 1, grant: null, paid: 'oncall' } },
      // Approximation: the Wet veiligheidsregio's of 2010; the last municipal brigades were regionalised by 2014.
      { from: 2010, name: 'Brandweer (veiligheidsregio)', unit: (p) => `Brandweer ${NL_REGIO[p.cityId] ?? p.town} — post ${p.town}`, parent: { name: (p) => `the Veiligheidsregio ${NL_REGIO[p.cityId] ?? p.town}`, level: 'state', funds: 1, grant: null, paid: 'oncall' }, note: 'The fire services passed from the gemeenten to the 25 veiligheidsregio\'s.' },
    ],
    auxiliary: [
      { from: 1824, until: 1991, name: 'KNZHRM', only: ['texel', 'amsterdam', 'delfzijl'], local: { texel: 'Texel', amsterdam: 'IJmuiden', delfzijl: 'Delfzijl' }, unit: (p) => `Reddingstation ${p.local} (Noord- en Zuid-Hollandsche Redding-Maatschappij)` },
      { from: 1824, until: 1991, name: 'KZHMRS', only: ['thehague', 'rotterdam', 'middelharnis'], local: { thehague: 'Scheveningen', rotterdam: 'Hoek van Holland', middelharnis: 'Stellendam' }, unit: (p) => `Reddingstation ${p.local} (Zuid-Hollandsche Maatschappij tot Redding van Schipbreukelingen)` },
      { from: 1991, name: 'KNRM', only: ['texel', 'amsterdam', 'delfzijl', 'thehague', 'rotterdam', 'middelharnis'], local: { texel: 'Texel', amsterdam: 'IJmuiden', delfzijl: 'Delfzijl', thehague: 'Scheveningen', rotterdam: 'Hoek van Holland', middelharnis: 'Stellendam' }, unit: (p) => `KNRM reddingstation ${p.local}`, note: 'In 1991 the two royal lifeboat societies merged into the KNRM.' },
    ],
    // Approximation: the Vrijwillige Politie (1948) became politievrijwilligers with the regional police of 1994.
    police: [
      { from: 1948, until: 1994, name: 'Vrijwillige Politie', unit: (p) => `Vrijwillige Politie — ${p.town}` },
      { from: 1994, name: 'Politievrijwilliger', unit: (p) => `Politievrijwilligers — basisteam ${p.town}` },
    ],
    ambulance: [{ from: 1910, name: 'EHBO-vereniging', unit: (p) => `EHBO-vereniging ${p.town}`, parent: null }],
    redcross: [{ from: 1867, name: 'Nederlandsche Roode Kruis', unit: (p) => `${p.y < 1950 ? 'Nederlandsche Roode Kruis' : 'Nederlandse Rode Kruis'} — afdeling ${p.town}` }],
  },
  BE: {
    // Approximation: Belgium's firefighters are mostly volunteers; the 2015 reform grouped the communal services into rescue zones.
    fire: [
      { from: 1800, until: 2015, name: 'Service d\'incendie communal', except: ['brussels'], ranks: ['Sapeur-pompier stagiaire', 'Sapeur-pompier', 'Caporal', 'Sergent', 'Adjudant', 'Lieutenant', 'Capitaine (chef de service)'], unit: (p) => (p.stateId === 'BE-VAN' ? `Brandweer ${p.town === 'Antwerp' ? 'Antwerpen' : p.town} — vrijwillige post` : `Service d'incendie de ${p.town}`), parent: { name: 'the commune of {town}', level: 'municipal', funds: 1, grant: null, paid: 'oncall' } },
      { from: 2015, name: 'Zone de secours', except: ['brussels'], unit: (p) => ({ antwerp: 'Brandweer Zone Antwerpen — vrijwillige post', mons: 'Zone de secours Hainaut-Centre — poste de Mons', bastogne: 'Zone de secours Luxembourg — poste de Bastogne' }[p.cityId] ?? `Zone de secours — poste de ${p.town}`), parent: { name: (p) => (p.stateId === 'BE-VAN' ? 'the hulpverleningszone' : 'the zone de secours'), level: 'state', funds: 1, grant: null, paid: 'oncall' }, note: 'On 1 January 2015 the communal fire services became rescue zones.' },
    ],
    redcross: [{ from: 1864, name: 'Croix-Rouge de Belgique', unit: (p) => (p.stateId === 'BE-VAN' ? `Rode Kruis-Vlaanderen — afdeling ${p.town === 'Antwerp' ? 'Antwerpen' : p.town}` : `Croix-Rouge de Belgique — maison de ${p.town}`) }],
  },
  SE: {
    fire: [
      { from: 1870, until: 1944, name: 'Frivillig brandkår', ranks: ['Brandman (aspirant)', 'Brandman', 'Äldre brandman', 'Maskinist', 'Brandförman', 'Brandmästare', 'Brandchef'], unit: (p) => `${p.town} frivilliga brandkår`, parent: null },
      { from: 1944, until: 1986, name: 'Deltidsbrandkår', ranks: ['Brandman (aspirant)', 'Deltidsbrandman', 'Äldre brandman', 'Maskinist', 'Brandförman', 'Brandmästare', 'Brandchef'], unit: (p) => `${p.town} brandkår — deltidsstyrkan`, parent: { name: 'the {town} kommun (brandkåren)', level: 'municipal', funds: 1, grant: null, paid: 'oncall' }, note: 'The fire law of 1944 made every kommun keep a fire brigade, with paid part-time firemen.' },
      { from: 1986, name: 'Räddningstjänst', unit: (p) => `Räddningstjänsten ${p.town} — RIB-styrka`, note: 'The räddningstjänst law of 1986 turned the brandkårer into rescue services.' },
    ],
    auxiliary: [{ from: 1907, name: 'Sjöräddningssällskapet', only: ['gothenburg', 'stromstad', 'ystad', 'simrishamn', 'stockholm', 'osthammar', 'lidkoping', 'vadstena', 'umea'], local: { gothenburg: 'Långedrag', umea: 'Holmsund', osthammar: 'Öregrund' }, unit: (p) => `Räddningsstation ${p.local ?? p.town} (Sjöräddningssällskapet)`, parent: { name: 'Sjöräddningssällskapet', level: 'national', funds: 0.7, grant: 'a Sjöräddningssällskapet donor grant' } }],
    redcross: [{ from: 1865, name: 'Svenska Röda Korset', unit: (p) => `Svenska Röda Korset — ${p.town} krets` }],
  },
  NO: {
    fire: [{ from: 1860, name: 'Brannvesen (deltid)', except: ['oslo'], ranks: ['Brannkonstabel (aspirant)', 'Brannkonstabel', 'Røykdykker', 'Utrykningssjåfør', 'Utrykningsleder', 'Varabrannsjef', 'Brannsjef'], unit: (p) => `${p.town} brannvesen — deltidsmannskap`, parent: { name: 'the {town} kommune', level: 'municipal', funds: 1, grant: null, paid: 'oncall' }, endNote: 'Oslo has only a full-time brannvesen' }],
    auxiliary: [{ from: 1891, name: 'Redningsselskapet', only: ['bergen', 'stavanger', 'tromso', 'trondheim', 'oslo'], unit: (p) => `${p.y < 1950 ? 'Norsk Selskab til Skibbrudnes Redning' : 'Redningsselskapet'} — redningsstasjon ${p.town}`, parent: { name: 'Redningsselskapet', level: 'national', funds: 0.7, grant: null } }],
    sar: [{ from: 1932, name: 'Røde Kors Hjelpekorps', unit: (p) => `${p.town} Røde Kors Hjelpekorps`, parent: null }],
    redcross: [{ from: 1865, name: 'Norges Røde Kors', unit: (p) => `Norges Røde Kors — ${p.town}` }],
  },
  FI: {
    // The first volunteer fire brigade (vapaaehtoinen palokunta), Turku 1838.
    fire: [{ from: 1838, name: 'VPK', ranks: ['Palomies (koulutettava)', 'Palomies', 'Vanhempi palomies', 'Ylipalomies', 'Ryhmänjohtaja', 'Palomestari', 'Palopäällikkö'], unit: (p) => ({ helsinki: 'Helsingin VPK', tampere: 'Tampereen VPK', rovaniemi: 'Rovaniemen VPK' }[p.cityId] ?? `${p.town} VPK`), parent: { name: 'the pelastuslaitos (rescue department)', level: 'state', funds: 0.8, grant: null, paid: 'oncall' } }],
    sar: [{ from: 1964, name: 'Vapepa', unit: (p) => `Vapaaehtoinen pelastuspalvelu (Vapepa) — ${p.town}`, parent: null }],
    auxiliary: [{ from: 1897, name: 'Suomen Meripelastusseura', only: ['helsinki'], unit: () => 'Helsingin Meripelastusyhdistys (Suomen Meripelastusseura)', parent: null }],
    redcross: [{ from: 1877, name: 'Suomen Punainen Risti', unit: (p) => `Suomen Punainen Risti — ${p.town} osasto` }],
  },
  DK: {
    // Approximation: Denmark's frivillige brandværn date from the late 1800s; the 2016 reform merged the municipal services into regional beredskaber.
    fire: [
      { from: 1870, until: 2016, name: 'Frivilligt brandværn', except: ['copenhagen', 'nuuk'], ranks: ['Brandmand (aspirant)', 'Brandmand', 'Erfaren brandmand', 'Chauffør', 'Holdleder', 'Indsatsleder', 'Brandkaptajn'], unit: (p) => `${p.town} Frivillige Brandværn`, parent: null },
      { from: 2016, name: 'Beredskab', except: ['copenhagen', 'nuuk'], unit: (p) => `${p.town} frivillige brandværn — ${({ aarhus: 'Østjyllands Brandvæsen', aalborg: 'Nordjyllands Beredskab', skive: 'Midt- og Vestjyllands Beredskab' })[p.cityId] ?? 'det kommunale beredskab'}`, parent: { name: 'the regional beredskab', level: 'state', funds: 1, grant: null }, note: 'In 2016 the municipal fire services merged into regional beredskaber.' },
    ],
    redcross: [{ from: 1876, name: 'Dansk Røde Kors', unit: (p) => `Dansk Røde Kors — ${p.town} afdeling` }],
  },
  IT: {
    fire: [
      { from: 1800, until: 1939, name: 'Corpo dei Pompieri', ranks: ['Allievo pompiere', 'Pompiere', 'Pompiere scelto', 'Macchinista', 'Caposquadra', 'Capo reparto', 'Comandante del corpo'], unit: (p) => `Corpo dei Pompieri di ${p.town}`, parent: { name: 'the Comune di {town}', level: 'municipal', funds: 0.8, grant: null, paid: 'oncall' } },
      // Volunteer detachments are in small towns: the big cities have only permanent crews.
      { from: 1939, name: 'Vigili del Fuoco volontari', except: ['rome', 'milan', 'naples', 'turin', 'palermo', 'florence'], unit: (p) => (IT_PROV[p.cityId] ? `Distaccamento volontario di ${p.town} — Comando provinciale VVF di ${IT_PROV[p.cityId]}` : `Comando provinciale dei Vigili del Fuoco di ${p.town} — distaccamento volontario`), note: 'The Corpo Nazionale dei Vigili del Fuoco was formed in 1939–41 from the provincial corps of 1935.', endNote: 'The big cities have only permanent fire crews' },
    ],
    ambulance: [
      // The Misericordia of Florence, founded 1244.
      { from: 1800, name: 'Misericordia', only: ['florence'], ranks: ['Aspirante volontario', 'Volontario soccorritore', 'Soccorritore di livello avanzato', 'Autista soccorritore', 'Capo squadra', 'Capo servizio', 'Governatore'], unit: () => 'Venerabile Arciconfraternita della Misericordia di Firenze', parent: null },
      // Approximation: the Pubbliche Assistenze and Croci (Verde, Bianca) spread from the 1870s.
      { from: 1875, name: 'Pubblica Assistenza', except: ['florence'], unit: (p) => (p.cityId === 'turin' && p.y >= 1907 ? 'Croce Verde Torino' : `Pubblica Assistenza ${p.town}`), parent: null },
    ],
    sar: [{ from: 1954, name: 'CNSAS', only: ['sondrio', 'belluno', 'cortina', 'tolmezzo', 'aviano', 'rieti', 'turin'], local: { aviano: 'Pordenone', turin: 'Torino' }, unit: (p) => `Corpo Nazionale Soccorso Alpino — Stazione di ${p.local ?? p.town}`, note: 'The Corpo Soccorso Alpino of the CAI was founded in 1954.' }],
    cert: [
      // Approximation: after the Irpinia earthquake of 1980 volunteer groups formed everywhere; Law 225 of 1992 set up the national service.
      { from: 1980, until: 1992, name: 'Volontari di protezione civile', unit: (p) => `Volontari di protezione civile — ${p.town}`, parent: null },
      { from: 1992, name: 'Protezione Civile', unit: (p) => `Gruppo comunale volontari di Protezione Civile di ${p.town}`, note: 'Law 225 of 1992 created the national civil protection service.' },
    ],
    // Approximation: the forest-fire framework law of 1975.
    wildland: [{ from: 1975, name: 'Antincendio Boschivo', unit: (p) => `Squadra AIB volontari di ${p.town}`, parent: { name: 'the Regione (AIB)', level: 'state', funds: 0.7, grant: 'a regional AIB grant' } }],
    redcross: [{ from: 1864, name: 'Croce Rossa Italiana', unit: (p) => `Croce Rossa Italiana — Comitato di ${p.town}` }],
  },
  ES: {
    // Volunteer firefighters in Spain are Catalonia's (Bombers de la Generalitat, from 1985); elsewhere crews are paid.
    fire: [
      { from: 1800, until: 1939, name: 'Cos de Bombers', states: ['ES-CT'], except: ['barcelona'], unit: (p) => `Cos de Bombers Voluntaris d'${p.town}`, parent: { name: "the Ajuntament d'{town}", level: 'municipal', funds: 0.8, grant: null } },
      // Under Franco, Catalan names went: the corps were Spanish-named until the transition.
      { from: 1939, until: 1977, name: 'Cuerpo de Bomberos Voluntarios', states: ['ES-CT'], except: ['barcelona'], unit: (p) => `Cuerpo de Bomberos Voluntarios de ${p.town}`, parent: { name: 'the Ayuntamiento de {town}', level: 'municipal', funds: 0.8, grant: null } },
      { from: 1977, until: 1985, name: 'Cos de Bombers', states: ['ES-CT'], except: ['barcelona'], unit: (p) => `Cos de Bombers Voluntaris d'${p.town}`, parent: { name: "the Ajuntament d'{town}", level: 'municipal', funds: 0.8, grant: null } },
      { from: 1985, name: 'Bombers de la Generalitat', states: ['ES-CT'], except: ['barcelona'], ranks: ['Bomber voluntari en pràctiques', 'Bomber voluntari', 'Bomber voluntari de primera', 'Conductor', 'Caporal', 'Sergent', 'Cap de parc'], unit: (p) => `Parc de Bombers Voluntaris d'${p.town} — Bombers de la Generalitat`, parent: { name: 'the Bombers de la Generalitat de Catalunya', level: 'state', funds: 1, grant: null, paid: 'oncall' }, note: 'In 1985 the Generalitat took over the volunteer parcs.' },
    ],
    ambulance: [
      // DYA (Detente y Ayuda), Bilbao 1966.
      { from: 1966, name: 'DYA', states: ['ES-PV'], unit: (p) => `DYA ${p.town === 'Gernika' ? 'Bizkaia' : p.town} — volunteer ambulances`, parent: null },
      { from: 1985, name: 'Protección Civil', unit: (p) => `Agrupación de Voluntarios de Protección Civil de ${p.town}`, parent: { name: 'the Ayuntamiento de {town} (Protección Civil)', level: 'municipal', funds: 0.8, grant: 'an autonomous-community emergency grant' } },
    ],
    cert: [{ from: 1985, name: 'Protección Civil', unit: (p) => `Agrupación de Voluntarios de Protección Civil de ${p.town}`, note: 'The Protección Civil law of 1985 let every municipality raise a volunteer group.' }],
    auxiliary: [
      { from: 1880, until: 1971, name: 'Sociedad Española de Salvamento de Náufragos', only: ['barcelona', 'malaga', 'valenciaES', 'bilbao', 'gernika'], local: { gernika: 'Bermeo', valenciaES: 'Valencia' }, unit: (p) => `Estación de salvamento de ${p.local ?? p.town} (Sociedad Española de Salvamento de Náufragos)` },
      { from: 1971, name: 'Cruz Roja del Mar', only: ['barcelona', 'malaga', 'valenciaES', 'bilbao', 'gernika'], local: { gernika: 'Bermeo', valenciaES: 'Valencia' }, unit: (p) => `Cruz Roja del Mar — base de ${p.local ?? p.town}`, note: 'The lifeboat society\'s stations passed to the Red Cross\'s Cruz Roja del Mar.' },
    ],
    // Approximation: Catalonia's Agrupacions de Defensa Forestal from the mid-1980s.
    wildland: [{ from: 1986, name: 'ADF', states: ['ES-CT'], unit: (p) => `Agrupació de Defensa Forestal de ${p.town}`, parent: null }],
    redcross: [{ from: 1864, name: 'Cruz Roja Española', unit: (p) => `Cruz Roja Española — Asamblea Local de ${p.town}` }],
  },
  PT: {
    // Most of Portugal's firefighters are volunteers of a town's humanitarian association (the first, Lisbon 1868).
    fire: [{ from: 1868, name: 'Bombeiros Voluntários', ranks: ['Bombeiro estagiário', 'Bombeiro de 3.ª classe', 'Bombeiro de 2.ª classe', 'Bombeiro de 1.ª classe', 'Subchefe', 'Chefe', 'Comandante'],
      local: { lisbon: 'Associação Humanitária dos Bombeiros Voluntários Lisbonenses', porto: 'Associação Humanitária dos Bombeiros Voluntários do Porto', faro: 'Associação Humanitária dos Bombeiros Voluntários de Faro', pontadelgada: 'Associação Humanitária dos Bombeiros Voluntários de Ponta Delgada' },
      unit: (p) => p.local ?? `Corpo de Bombeiros Voluntários de ${p.town}`, parent: { name: "the association's direção", level: 'municipal', funds: 0.5, grant: 'a câmara municipal subsidy' } }],
    redcross: [{ from: 1865, name: 'Cruz Vermelha Portuguesa', unit: (p) => `Cruz Vermelha Portuguesa — delegação de ${p.town}` }],
  },
};

/* Austria's volunteer brigades by district (Innsbruck, Salzburg) or the communes around Graz. */
function atFF(p) {
  if (p.cityId === 'innsbruck') return `Freiwillige Feuerwehr Innsbruck-${pick(['Hötting', 'Mühlau', 'Amras', 'Igls', 'Arzl', 'Vill'], p.n)}`;
  if (p.cityId === 'salzburg') return `Freiwillige Feuerwehr der Stadt Salzburg — Löschzug ${pick(['Maxglan', 'Gnigl', 'Itzling', 'Liefering', 'Morzg', 'Leopoldskron'], p.n)}`;
  if (p.cityId === 'graz') return `Freiwillige Feuerwehr ${pick(['Seiersberg', 'Gratkorn', 'Raaba', 'Hart bei Graz'], p.n)} (Graz-Umgebung)`;
  return `Freiwillige Feuerwehr ${p.town}`;
}
