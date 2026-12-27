/**
 * Every armed force in its own words. Many countries were built from a short spec (packs/Nation.js)
 * and wore a generic, American-English rank table (Private First Class … Command Sergeant Major;
 * Ensign … Fleet Master Chief). Here they get their own: by family where a family of forces shares a
 * system (the Commonwealth's, the Arab armies', the French and Francophone, the Portuguese-speaking,
 * the Spanish-speaking navies, the Malay, the South Asian, the former Yugoslav), and one by one
 * elsewhere (Turkey, Poland, Greece, Iran, Thailand, Vietnam…).
 *
 * Nine enlisted grades (OR-1 to OR-9) and ten officer grades (OF-1 second lieutenant to OF-9 general,
 * with the brigadier between) in every table, so promotion, pay and insignia line up as before.
 * Only a generic table is replaced: a country's hand-written pack is left as it is.
 */
import { ENLISTED, OFFICERS, NAVY_ENLISTED, NAVY_OFFICERS } from './packs/Nation.js';

/* ---------------- Families ---------------- */
const BRITISH = {
  army: { enlisted: ['Private', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Regimental Sergeant Major', 'Force Sergeant Major'],
    officer: ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier', 'Major General', 'Lieutenant General', 'General'] },
  navy: { enlisted: ['Ordinary Seaman', 'Able Seaman', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Fleet Chief Petty Officer', 'Warrant Officer', 'Senior Warrant Officer', 'Command Warrant Officer'],
    officer: ['Midshipman', 'Sub-Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'] },
  airforce: { enlisted: ['Aircraftman', 'Leading Aircraftman', 'Senior Aircraftman', 'Corporal', 'Sergeant', 'Flight Sergeant', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer'],
    officer: ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice-Marshal', 'Air Marshal', 'Air Chief Marshal'] },
};
// Pakistan and Bangladesh keep the Indian Army's junior commissioned officers (JCOs).
const SOUTH_ASIAN = {
  army: { enlisted: ['Sepoy', 'Lance Naik', 'Naik', 'Havildar', 'Naib Subedar', 'Subedar', 'Subedar Major', 'Honorary Lieutenant', 'Honorary Captain'], officer: BRITISH.army.officer },
  navy: { enlisted: ['Sailor', 'Able Seaman', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Fleet Chief Petty Officer', 'Master Chief Petty Officer', 'Honorary Sub-Lieutenant', 'Honorary Lieutenant'], officer: BRITISH.navy.officer },
  airforce: { enlisted: ['Aircraftman', 'Leading Aircraftman', 'Corporal Technician', 'Senior Technician', 'Chief Technician', 'Junior Warrant Officer', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer'], officer: BRITISH.airforce.officer },
};
const NEPAL = { army: { enlisted: ['Sipahi', 'Pyuth', 'Amaldar', 'Hawaldar', 'Jamadar', 'Subedar', 'Subedar Major', 'Honorary Lieutenant', 'Honorary Captain'],
  officer: ['Sahayak Senani (Second Lieutenant)', 'Upa-Senani (Lieutenant)', 'Senani (Captain)', 'Sahayak Senani Pati (Major)', 'Upa-Senani Pati (Lieutenant Colonel)', 'Senani Pati (Colonel)', 'Sahayak Rathi (Brigadier General)', 'Upa-Rathi (Major General)', 'Rathi (Lieutenant General)', 'Maharathi (General)'] } };
const ARAB = {
  army: { enlisted: ['Jundi (Private)', 'Jundi Awwal', 'Areef (Corporal)', 'Raqib (Sergeant)', 'Raqib Awwal', 'Musa\'id (Warrant Officer)', 'Musa\'id Awwal', 'Musa\'id Awwal (senior)', 'Ra\'is Ruqaba (Chief Warrant Officer)'],
    officer: ['Mulazim (Second Lieutenant)', 'Mulazim Awwal (Lieutenant)', 'Naqib (Captain)', 'Ra\'id (Major)', 'Muqaddam (Lieutenant Colonel)', 'Aqid (Colonel)', 'Amid (Brigadier)', 'Liwa (Major General)', 'Fariq (Lieutenant General)', 'Fariq Awwal (General)'] },
  navy: { enlisted: ['Jundi Bahri (Seaman)', 'Jundi Awwal Bahri', 'Areef Bahri', 'Raqib Bahri', 'Raqib Awwal Bahri', 'Musa\'id Bahri', 'Musa\'id Awwal Bahri', 'Musa\'id Awwal Bahri (senior)', 'Ra\'is Ruqaba Bahri'],
    officer: ['Mulazim Bahri (Ensign)', 'Mulazim Awwal Bahri', 'Naqib Bahri', 'Ra\'id Bahri', 'Muqaddam Bahri', 'Aqid Bahri', 'Amid Bahri (Commodore)', 'Liwa Bahri (Rear Admiral)', 'Fariq Bahri (Vice Admiral)', 'Fariq Awwal Bahri (Admiral)'] },
};
const FRENCH = {
  army: { enlisted: ['Soldat de 2e classe', 'Soldat de 1re classe', 'Caporal', 'Caporal-chef', 'Sergent', 'Sergent-chef', 'Adjudant', 'Adjudant-chef', 'Major'],
    officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade', 'Général de division', 'Général de corps d\'armée', 'Général d\'armée'] },
  navy: { enlisted: ['Matelot', 'Matelot breveté', 'Quartier-maître de 2e classe', 'Quartier-maître de 1re classe', 'Second-maître', 'Maître', 'Premier maître', 'Maître principal', 'Major'],
    officer: ['Aspirant', 'Enseigne de vaisseau de 2e classe', 'Enseigne de vaisseau de 1re classe', 'Lieutenant de vaisseau', 'Capitaine de corvette', 'Capitaine de frégate', 'Capitaine de vaisseau', 'Contre-amiral', 'Vice-amiral', 'Amiral'] },
};
const BELGIAN = {
  army: { enlisted: ['Soldat', 'Premier soldat', 'Caporal', 'Caporal-chef', 'Sergent', 'Premier sergent', 'Premier sergent-chef', 'Adjudant', 'Adjudant-chef'],
    officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Capitaine-commandant', 'Major', 'Lieutenant-colonel', 'Colonel', 'Général-major', 'Lieutenant-général', 'Général'] },
  navy: { enlisted: ['Matelot', 'Premier matelot', 'Quartier-maître', 'Quartier-maître-chef', 'Second maître', 'Premier maître', 'Premier maître-chef', 'Maître principal', 'Maître principal-chef'],
    officer: ['Enseigne de vaisseau', 'Enseigne de vaisseau de 1re classe', 'Lieutenant de vaisseau', 'Lieutenant de vaisseau de 1re classe', 'Capitaine de corvette', 'Capitaine de frégate', 'Capitaine de vaisseau', 'Amiral de flottille', 'Vice-amiral', 'Amiral'] },
};
const LUSO = {
  army: { enlisted: ['Soldado', 'Segundo-cabo', 'Primeiro-cabo', 'Furriel', 'Segundo-sargento', 'Primeiro-sargento', 'Sargento-ajudante', 'Sargento-chefe', 'Sargento-mor'],
    officer: ['Alferes', 'Tenente', 'Capitão', 'Major', 'Tenente-coronel', 'Coronel', 'Brigadeiro-general', 'Major-general', 'Tenente-general', 'General'] },
  navy: { enlisted: ['Grumete', 'Marinheiro', 'Cabo', 'Segundo-sargento', 'Primeiro-sargento', 'Sargento-ajudante', 'Sargento-chefe', 'Sargento-mor', 'Sargento-mor (chefe)'],
    officer: ['Guarda-marinha', 'Segundo-tenente', 'Primeiro-tenente', 'Capitão-tenente', 'Capitão-de-fragata', 'Capitão-de-mar-e-guerra', 'Comodoro', 'Contra-almirante', 'Vice-almirante', 'Almirante'] },
};
const HISPANIC_NAVY = { navy: { enlisted: ['Marinero', 'Cabo segundo', 'Cabo primero', 'Sargento segundo', 'Sargento primero', 'Suboficial segundo', 'Suboficial primero', 'Suboficial mayor', 'Suboficial jefe'],
  officer: ['Guardiamarina', 'Teniente de corbeta', 'Teniente de fragata', 'Teniente de navío', 'Capitán de corbeta', 'Capitán de fragata', 'Capitán de navío', 'Contraalmirante', 'Vicealmirante', 'Almirante'] } };
const MALAY = {
  army: { enlisted: ['Prebet', 'Lans Koperal', 'Koperal', 'Sarjan', 'Staf Sarjan', 'Pegawai Waran II', 'Pegawai Waran I', 'Sarjan Mejar Rejimen', 'Sarjan Mejar Tentera Darat'],
    officer: ['Leftenan Muda', 'Leftenan', 'Kapten', 'Mejar', 'Leftenan Kolonel', 'Kolonel', 'Brigedier Jeneral', 'Mejar Jeneral', 'Leftenan Jeneral', 'Jeneral'] },
  navy: { enlisted: ['Kelasi', 'Kelasi Kanan', 'Laskar Kelas I', 'Laskar Kanan', 'Bintara Muda', 'Bintara Kanan', 'Pegawai Waran II', 'Pegawai Waran I', 'Pegawai Waran Kanan'],
    officer: ['Kadet Kanan', 'Leftenan Muda', 'Leftenan', 'Leftenan Komander', 'Komander', 'Kepten', 'Laksamana Pertama', 'Laksamana Muda', 'Laksamana Madya', 'Laksamana'] },
};
const YU = (army, navyOfficer = ['Potporučnik', 'Poručnik korvete', 'Poručnik fregate', 'Poručnik bojnog broda', 'Kapetan korvete', 'Kapetan fregate', 'Kapetan bojnog broda', 'Kontraadmiral', 'Viceadmiral', 'Admiral']) => ({ army, navy: { enlisted: army.enlisted, officer: navyOfficer } });
const SERBIAN = YU({ enlisted: ['Vojnik', 'Razvodnik', 'Desetar', 'Mlađi vodnik', 'Vodnik', 'Vodnik prve klase', 'Stariji vodnik', 'Stariji vodnik prve klase', 'Zastavnik'],
  officer: ['Potporučnik', 'Poručnik', 'Kapetan', 'Major', 'Potpukovnik', 'Pukovnik', 'Brigadni general', 'General-major', 'General-potpukovnik', 'General'] });

/* ---------------- One by one ---------------- */
const NATIONS = {
  TR: {
    army: { enlisted: ['Er', 'Onbaşı', 'Çavuş', 'Uzman Çavuş', 'Astsubay Çavuş', 'Astsubay Kıdemli Çavuş', 'Astsubay Üstçavuş', 'Astsubay Kıdemli Üstçavuş', 'Astsubay Başçavuş'],
      officer: ['Teğmen', 'Üsteğmen', 'Yüzbaşı', 'Binbaşı', 'Yarbay', 'Albay', 'Tuğgeneral', 'Tümgeneral', 'Korgeneral', 'Orgeneral'] },
    navy: { enlisted: ['Er', 'Onbaşı', 'Çavuş', 'Uzman Çavuş', 'Astsubay Çavuş', 'Astsubay Kıdemli Çavuş', 'Astsubay Üstçavuş', 'Astsubay Kıdemli Üstçavuş', 'Astsubay Başçavuş'],
      officer: ['Teğmen', 'Üsteğmen', 'Yüzbaşı', 'Binbaşı', 'Yarbay', 'Albay', 'Tuğamiral', 'Tümamiral', 'Koramiral', 'Oramiral'] },
  },
  PL: {
    army: { enlisted: ['Szeregowy', 'Starszy szeregowy', 'Kapral', 'Starszy kapral', 'Plutonowy', 'Sierżant', 'Starszy sierżant', 'Młodszy chorąży', 'Starszy chorąży sztabowy'],
      officer: ['Podporucznik', 'Porucznik', 'Kapitan', 'Major', 'Podpułkownik', 'Pułkownik', 'Generał brygady', 'Generał dywizji', 'Generał broni', 'Generał'] },
    navy: { enlisted: ['Marynarz', 'Starszy marynarz', 'Mat', 'Starszy mat', 'Bosmanmat', 'Bosman', 'Starszy bosman', 'Młodszy chorąży marynarki', 'Starszy chorąży sztabowy marynarki'],
      officer: ['Podporucznik marynarki', 'Porucznik marynarki', 'Kapitan marynarki', 'Komandor podporucznik', 'Komandor porucznik', 'Komandor', 'Kontradmirał', 'Wiceadmirał', 'Admirał floty', 'Admirał'] },
  },
  CZ: { army: { enlisted: ['Vojín', 'Svobodník', 'Desátník', 'Četař', 'Rotný', 'Rotmistr', 'Nadrotmistr', 'Štábní praporčík', 'Nadpraporčík'],
    officer: ['Poručík', 'Nadporučík', 'Kapitán', 'Major', 'Podplukovník', 'Plukovník', 'Brigádní generál', 'Generálmajor', 'Generálporučík', 'Armádní generál'] } },
  SK: { army: { enlisted: ['Vojak', 'Slobodník', 'Desiatnik', 'Čatár', 'Rotný', 'Rotmajster', 'Nadrotmajster', 'Štábny nadrotmajster', 'Hlavný nadrotmajster'],
    officer: ['Poručík', 'Nadporučík', 'Kapitán', 'Major', 'Podplukovník', 'Plukovník', 'Brigádny generál', 'Generálmajor', 'Generálporučík', 'Generál'] } },
  HU: { army: { enlisted: ['Közkatona', 'Őrvezető', 'Tizedes', 'Szakaszvezető', 'Őrmester', 'Törzsőrmester', 'Főtörzsőrmester', 'Zászlós', 'Főtörzszászlós'],
    officer: ['Hadnagy', 'Főhadnagy', 'Százados', 'Őrnagy', 'Alezredes', 'Ezredes', 'Dandártábornok', 'Vezérőrnagy', 'Altábornagy', 'Vezérezredes'] } },
  RO: {
    army: { enlisted: ['Soldat', 'Fruntaș', 'Caporal', 'Sergent', 'Sergent major', 'Plutonier', 'Plutonier major', 'Plutonier adjutant', 'Plutonier adjutant principal'],
      officer: ['Sublocotenent', 'Locotenent', 'Căpitan', 'Maior', 'Locotenent-colonel', 'Colonel', 'General de brigadă', 'General-maior', 'General-locotenent', 'General'] },
    navy: { enlisted: ['Marinar', 'Fruntaș', 'Caporal', 'Sergent', 'Sergent major', 'Maistru militar clasa a IV-a', 'Maistru militar clasa a III-a', 'Maistru militar clasa a II-a', 'Maistru militar principal'],
      officer: ['Aspirant', 'Locotenent', 'Căpitan-locotenent', 'Locotenent-comandor', 'Căpitan-comandor', 'Comandor', 'Contraamiral de flotilă', 'Contraamiral', 'Viceamiral', 'Amiral'] },
  },
  BG: {
    army: { enlisted: ['Redník', 'Efreytor', 'Mladshi serzhant', 'Serzhant', 'Starshi serzhant', 'Starshina', 'Ofitserski kandidat', 'Starshi ofitserski kandidat', 'Glaven starshina'],
      officer: ['Leytenant', 'Starshi leytenant', 'Kapitan', 'Mayor', 'Podpolkovnik', 'Polkovnik', 'Brigaden general', 'General-mayor', 'General-leytenant', 'General'] },
    navy: { enlisted: ['Matros', 'Starshi matros', 'Mladshi serzhant', 'Serzhant', 'Starshi serzhant', 'Starshina', 'Ofitserski kandidat', 'Starshi ofitserski kandidat', 'Glaven starshina'],
      officer: ['Leytenant', 'Starshi leytenant', 'Kapitan-leytenant', 'Kapitan III rang', 'Kapitan II rang', 'Kapitan I rang', 'Flotilen admiral', 'Kontraadmiral', 'Vitseadmiral', 'Admiral'] },
  },
  GR: {
    army: { enlisted: ['Stratiotis', 'Ypodekaneas', 'Dekaneas', 'Lochias', 'Epilochias', 'Archilochias', 'Anthypaspistis', 'Anthypaspistis (senior)', 'Anthypaspistis (chief)'],
      officer: ['Anthypolochagos', 'Ypolochagos', 'Lochagos', 'Tagmatarchis', 'Antisyntagmatarchis', 'Syntagmatarchis', 'Taxiarchos', 'Ypostratigos', 'Antistratigos', 'Stratigos'] },
    navy: { enlisted: ['Naftis', 'Diopos', 'Kelefstis (third class)', 'Kelefstis', 'Archikelefstis', 'Anthypaspistis', 'Anthypaspistis (senior)', 'Anthypaspistis (chief)', 'Anthypaspistis (fleet)'],
      officer: ['Simaioforos', 'Anthypoploiarchos', 'Ypoploiarchos', 'Plotarchis', 'Antiploiarchos', 'Ploiarchos', 'Archiploiarchos', 'Yponavarchos', 'Antinavarchos', 'Navarchos'] },
  },
  IR: {
    army: { enlisted: ['Sarbaz', 'Sarbaz-e Yekom', 'Sarjukheh', 'Gruhban-e Sevvom', 'Gruhban-e Dovvom', 'Gruhban-e Yekom', 'Ostovar-e Dovvom', 'Ostovar-e Yekom', 'Ostovar-e Yekom (senior)'],
      officer: ['Sotvan-e Sevvom', 'Sotvan-e Dovvom', 'Sotvan-e Yekom', 'Sargord', 'Sarhang-e Dovvom', 'Sarhang', 'Sartip-e Dovvom', 'Sartip', 'Sarlashkar', 'Sepahbod'] },
    navy: { enlisted: ['Navi', 'Navi-ye Yekom', 'Sarjukheh', 'Mahnavi-ye Sevvom', 'Mahnavi-ye Dovvom', 'Mahnavi-ye Yekom', 'Ostovar-e Dovvom', 'Ostovar-e Yekom', 'Ostovar-e Yekom (senior)'],
      officer: ['Navban-e Sevvom', 'Navban-e Dovvom', 'Navban-e Yekom', 'Navsarvan', 'Nakhoda-ye Dovvom', 'Nakhoda-ye Yekom', 'Daryadar-e Dovvom', 'Daryadar', 'Daryaban', 'Daryasalar'] },
  },
  TH: {
    army: { enlisted: ['Phon Thahan', 'Sip Tri', 'Sip Tho', 'Sip Ek', 'Chasip Tri', 'Chasip Tho', 'Chasip Ek', 'Chasip Ek (Phiset)', 'Chasip Ek (senior)'],
      officer: ['Roi Tri', 'Roi Tho', 'Roi Ek', 'Phan Tri', 'Phan Tho', 'Phan Ek', 'Phan Ek (Phiset)', 'Phon Tri', 'Phon Tho', 'Phon Ek'] },
    navy: { enlisted: ['Phon Thahan', 'Ja Tri', 'Ja Tho', 'Ja Ek', 'Phanja Tri', 'Phanja Tho', 'Phanja Ek', 'Phanja Ek (Phiset)', 'Phanja Ek (senior)'],
      officer: ['Ruea Tri', 'Ruea Tho', 'Ruea Ek', 'Nawa Tri', 'Nawa Tho', 'Nawa Ek', 'Nawa Ek (Phiset)', 'Phon Ruea Tri', 'Phon Ruea Tho', 'Phon Ruea Ek'] },
  },
  VN: {
    army: { enlisted: ['Binh nhì', 'Binh nhất', 'Hạ sĩ', 'Trung sĩ', 'Thượng sĩ', 'Thượng sĩ (chuyên nghiệp)', 'Thiếu úy chuyên nghiệp', 'Trung úy chuyên nghiệp', 'Thượng úy chuyên nghiệp'],
      officer: ['Thiếu úy', 'Trung úy', 'Đại úy', 'Thiếu tá', 'Trung tá', 'Thượng tá', 'Đại tá', 'Thiếu tướng', 'Trung tướng', 'Đại tướng'] },
    navy: { enlisted: ['Binh nhì', 'Binh nhất', 'Hạ sĩ', 'Trung sĩ', 'Thượng sĩ', 'Thượng sĩ (chuyên nghiệp)', 'Thiếu úy chuyên nghiệp', 'Trung úy chuyên nghiệp', 'Thượng úy chuyên nghiệp'],
      officer: ['Thiếu úy', 'Trung úy', 'Đại úy', 'Thiếu tá', 'Trung tá', 'Thượng tá', 'Đại tá', 'Chuẩn đô đốc', 'Phó đô đốc', 'Đô đốc'] },
  },
  KP: {
    army: { enlisted: ['Chŏnsa', 'Sangdŭngbyŏng', 'Hasa', 'Jungsa', 'Sangsa', 'Tŭkmusangsa', 'Tŭkmusangsa (senior)', 'Tŭkmusangsa (chief)', 'Tŭkmusangsa (master)'],
      officer: ['Sowi', 'Jungwi', 'Taewi', 'Sojwa', 'Jungjwa', 'Sangjwa', 'Taejwa', 'Sojang', 'Jungjang', 'Taejang'] },
  },
  TW: {
    army: { enlisted: ['Erdengbing (Private)', 'Yidengbing (Private First Class)', 'Shangdengbing (Lance Corporal)', 'Xiashi (Corporal)', 'Zhongshi (Sergeant)', 'Shangshi (Staff Sergeant)', 'Sandeng Shizhang', 'Erdeng Shizhang', 'Yideng Shizhang'],
      officer: ['Shaowei', 'Zhongwei', 'Shangwei', 'Shaoxiao', 'Zhongxiao', 'Shangxiao', 'Shaojiang', 'Zhongjiang', 'Erji Shangjiang', 'Yiji Shangjiang'] },
  },
  UA: {
    army: { enlisted: ['Soldat', 'Starshyi soldat', 'Molodshyi serzhant', 'Serzhant', 'Starshyi serzhant', 'Holovnyi serzhant', 'Shtab-serzhant', 'Maister-serzhant', 'Holovnyi maister-serzhant'],
      officer: ['Leitenant', 'Starshyi leitenant', 'Kapitan', 'Maior', 'Pidpolkovnyk', 'Polkovnyk', 'Brygadnyi general', 'General-maior', 'General-leitenant', 'General'] },
    navy: { enlisted: ['Matros', 'Starshyi matros', 'Molodshyi serzhant', 'Serzhant', 'Starshyi serzhant', 'Holovnyi serzhant', 'Shtab-serzhant', 'Maister-serzhant', 'Holovnyi maister-serzhant'],
      officer: ['Leitenant', 'Starshyi leitenant', 'Kapitan-leitenant', 'Kapitan 3-ho ranhu', 'Kapitan 2-ho ranhu', 'Kapitan 1-ho ranhu', 'Kommodor', 'Kontr-admiral', 'Vitse-admiral', 'Admiral'] },
  },
  EE: { army: { enlisted: ['Reamees', 'Kapral', 'Nooremseersant', 'Seersant', 'Vanemseersant', 'Staabiseersant', 'Ülemseersant', 'Staabiveebel', 'Ülemveebel'],
    officer: ['Nooremleitnant', 'Leitnant', 'Kapten', 'Major', 'Kolonelleitnant', 'Kolonel', 'Brigaadikindral', 'Kindralmajor', 'Kindralleitnant', 'Kindral'] },
  navy: { enlisted: ['Madrus', 'Vanemmadrus', 'Nooremseersant', 'Seersant', 'Vanemseersant', 'Staabiseersant', 'Ülemseersant', 'Staabiveebel', 'Ülemveebel'],
    officer: ['Nooremleitnant', 'Leitnant', 'Kaptenleitnant', 'Kaptenmajor', 'Fregattkapten', 'Mereväekapten', 'Kommodoor', 'Kontradmiral', 'Viitseadmiral', 'Admiral'] } },
  LV: { army: { enlisted: ['Kareivis', 'Dižkareivis', 'Kaprālis', 'Seržants', 'Virsseržants', 'Štāba seržants', 'Štāba virsseržants', 'Galvenais seržants', 'Augstākais virsseržants'],
    officer: ['Leitnants', 'Virsleitnants', 'Kapteinis', 'Majors', 'Pulkvežleitnants', 'Pulkvedis', 'Brigādes ģenerālis', 'Ģenerālmajors', 'Ģenerālleitnants', 'Ģenerālis'] },
  navy: { enlisted: ['Matrozis', 'Dižmatrozis', 'Kaprālis', 'Seržants', 'Virsseržants', 'Štāba seržants', 'Štāba virsseržants', 'Galvenais seržants', 'Augstākais virsseržants'],
    officer: ['Leitnants', 'Virsleitnants', 'Kapteinleitnants', 'Komandleitnants', 'Komandkapteinis', 'Jūras kapteinis', 'Flotiles admirālis', 'Kontradmirālis', 'Viceadmirālis', 'Admirālis'] } },
  LT: { army: { enlisted: ['Eilinis', 'Vyresnysis eilinis', 'Grandinis', 'Seržantas', 'Štabo seržantas', 'Viršila', 'Štabo viršila', 'Seržantas majoras', 'Komandos seržantas majoras'],
    officer: ['Leitenantas', 'Vyresnysis leitenantas', 'Kapitonas', 'Majoras', 'Pulkininkas leitenantas', 'Pulkininkas', 'Brigados generolas', 'Generolas majoras', 'Generolas leitenantas', 'Generolas'] },
  navy: { enlisted: ['Jūreivis', 'Vyresnysis jūreivis', 'Laivūnas', 'Seržantas', 'Štabo seržantas', 'Viršila', 'Štabo viršila', 'Seržantas majoras', 'Komandos seržantas majoras'],
    officer: ['Leitenantas', 'Vyresnysis leitenantas', 'Kapitonas leitenantas', 'Komandoras leitenantas', 'Komandoras', 'Jūrų kapitonas', 'Flotilės admirolas', 'Kontradmirolas', 'Viceadmirolas', 'Admirolas'] } },
  AT: { army: { enlisted: ['Rekrut', 'Gefreiter', 'Korporal', 'Zugsführer', 'Wachtmeister', 'Oberwachtmeister', 'Stabswachtmeister', 'Oberstabswachtmeister', 'Vizeleutnant'],
    officer: ['Leutnant', 'Oberleutnant', 'Hauptmann', 'Major', 'Oberstleutnant', 'Oberst', 'Brigadier', 'Generalmajor', 'Generalleutnant', 'General'] } },
  CH: { army: { enlisted: ['Soldat', 'Gefreiter', 'Korporal', 'Wachtmeister', 'Oberwachtmeister', 'Feldweibel', 'Hauptfeldweibel', 'Adjutant Unteroffizier', 'Stabsadjutant'],
    officer: ['Leutnant', 'Oberleutnant', 'Hauptmann', 'Major', 'Oberstleutnant', 'Oberst', 'Brigadier', 'Divisionär', 'Korpskommandant', 'General'] } },
  DK: { army: { enlisted: ['Menig', 'Konstabel', 'Overkonstabel', 'Korporal', 'Sergent', 'Oversergent', 'Seniorsergent', 'Chefsergent', 'Chefsergent (senior)'],
    officer: ['Sekondløjtnant', 'Premierløjtnant', 'Kaptajn', 'Major', 'Oberstløjtnant', 'Oberst', 'Brigadegeneral', 'Generalmajor', 'Generalløjtnant', 'General'] },
  navy: { enlisted: ['Menig', 'Konstabel', 'Overkonstabel', 'Korporal', 'Sergent', 'Oversergent', 'Seniorsergent', 'Chefsergent', 'Chefsergent (senior)'],
    officer: ['Søløjtnant', 'Premierløjtnant', 'Kaptajnløjtnant', 'Orlogskaptajn', 'Kommandørkaptajn', 'Kommandør', 'Flotilleadmiral', 'Kontreadmiral', 'Viceadmiral', 'Admiral'] } },
  NO: { army: { enlisted: ['Menig', 'Visekorporal', 'Korporal', 'Sersjant', 'Oversersjant', 'Stabssersjant', 'Kommandersersjant', 'Sjefsersjant', 'Sjefsersjant (senior)'],
    officer: ['Fenrik', 'Løytnant', 'Kaptein', 'Major', 'Oberstløytnant', 'Oberst', 'Brigader', 'Generalmajor', 'Generalløytnant', 'General'] },
  navy: { enlisted: ['Menig', 'Visekorporal', 'Korporal', 'Sersjant', 'Kvartermester', 'Stabskvartermester', 'Kommanderkvartermester', 'Sjefskvartermester', 'Sjefskvartermester (senior)'],
    officer: ['Fenrik', 'Løytnant', 'Kapteinløytnant', 'Orlogskaptein', 'Kommandørkaptein', 'Kommandør', 'Flaggkommandør', 'Kontreadmiral', 'Viseadmiral', 'Admiral'] } },
  FI: { army: { enlisted: ['Sotamies', 'Korpraali', 'Alikersantti', 'Kersantti', 'Ylikersantti', 'Vääpeli', 'Ylivääpeli', 'Sotilasmestari', 'Sotilasmestari (senior)'],
    officer: ['Luutnantti', 'Yliluutnantti', 'Kapteeni', 'Majuri', 'Everstiluutnantti', 'Eversti', 'Prikaatikenraali', 'Kenraalimajuri', 'Kenraaliluutnantti', 'Kenraali'] },
  navy: { enlisted: ['Matruusi', 'Korpraali', 'Alikersantti', 'Kersantti', 'Ylikersantti', 'Pursimies', 'Ylipursimies', 'Sotilasmestari', 'Sotilasmestari (senior)'],
    officer: ['Luutnantti', 'Yliluutnantti', 'Kapteeniluutnantti', 'Komentajakapteeni', 'Komentaja', 'Kommodori', 'Lippueamiraali', 'Kontra-amiraali', 'Vara-amiraali', 'Amiraali'] } },
  HR: YU({ enlisted: ['Vojnik', 'Razvodnik', 'Desetnik', 'Narednik', 'Nadnarednik', 'Stožerni narednik', 'Časnički namjesnik', 'Stožerni časnički namjesnik', 'Glavni časnički namjesnik'],
    officer: ['Poručnik', 'Natporučnik', 'Satnik', 'Bojnik', 'Pukovnik', 'Brigadir', 'Brigadni general', 'General-bojnik', 'General-pukovnik', 'General zbora'] }),
  SI: YU({ enlisted: ['Vojak', 'Poddesetnik', 'Desetnik', 'Naddesetnik', 'Vodnik', 'Višji vodnik', 'Štabni vodnik', 'Višji štabni vodnik', 'Praporščak'],
    officer: ['Poročnik', 'Nadporočnik', 'Stotnik', 'Major', 'Podpolkovnik', 'Polkovnik', 'Brigadir', 'Generalmajor', 'Generalpodpolkovnik', 'General'] }),
  MK: YU({ enlisted: ['Vojnik', 'Razvodnik', 'Desetar', 'Pomlad vodnik', 'Vodnik', 'Postar vodnik', 'Zastavnik', 'Postar zastavnik', 'Glaven zastavnik'],
    officer: ['Potporučnik', 'Poručnik', 'Kapetan', 'Major', 'Potpolkovnik', 'Polkovnik', 'Brigaden general', 'General-major', 'General-potpolkovnik', 'General'] }),
  RS: SERBIAN, ME: SERBIAN, BA: SERBIAN,
  AL: { army: { enlisted: ['Ushtar', 'Tetar', 'Rreshter', 'Rreshter i parë', 'Kryerreshter', 'Kryerreshter i parë', 'Nënoficer', 'Kryenënoficer', 'Nënoficer major'],
    officer: ['Nëntoger', 'Toger', 'Kapiten', 'Major', 'Nënkolonel', 'Kolonel', 'Gjeneral brigade', 'Gjeneral major', 'Gjeneral lejtnant', 'Gjeneral'] } },
};
// Navies whose officers use the army's rank words (Korean and Chinese naval officers are sowi, shaowei…).
for (const cc of ['KP', 'TW', 'AL', 'CZ']) NATIONS[cc].navy = NATIONS[cc].army;
NATIONS.AF = { army: { enlisted: ['Sarbaz', 'Sarbaz-e Awal', 'Drayam Bridmal', 'Dowyam Bridmal', 'Lomri Bridmal', 'Sar Bridmal', 'Sar Bridmal (senior)', 'Sar Bridmal (chief)', 'Sar Bridmal of the Army'],
  officer: ['Dowyam Bridman', 'Lomri Bridman', 'Turan', 'Jagran', 'Dagarwal', 'Dagarman', 'Brid Jenral', 'Turan Jenral', 'Dagar Jenral', 'Sturjenral'] } };
NATIONS.CY = NATIONS.GR;
NATIONS.XK = NATIONS.AL;
// The Somali National Army's officer ranks (in Somali since the 1972 script); enlisted ranks stay generic.
NATIONS.SO = { army: { officer: ['Xiddigle (Second Lieutenant)', 'Laba Xiddigle (Lieutenant)', 'Dhamme (Captain)', 'Gaashaanle (Major)', 'Gaashaanle Dhexe (Lieutenant Colonel)', 'Gaashaanle Sare (Colonel)', 'Sareeye Guuto (Brigadier General)', 'Sareeye Gaas (Major General)', 'Sareeye Guud (Lieutenant General)', 'Jeneraal (General)'] } };

/* ---------------- Who wears which ---------------- */
const FAMILY_OF = {
  ...Object.fromEntries(['MT', 'GM', 'MW', 'PG', 'VU', 'FJ', 'SS', 'SB', 'KI', 'TV', 'NR', 'GH', 'JM', 'LK', 'BS', 'TT', 'BB', 'AG', 'KN', 'LC', 'VC', 'GD', 'DM', 'BZ', 'GY', 'SL', 'TZ', 'MU', 'SC', 'NA', 'TO', 'MV', 'WS', 'UG', 'ZM', 'ZW', 'BW', 'LS', 'SZ'].map((c) => [c, BRITISH])),
  // Pakistan and Bangladesh are full packs (packs/PK.js, BD.js) with their own ranks; Bangladesh's Brigadier General would otherwise read as generic.
  PK: SOUTH_ASIAN,
  NP: NEPAL, BT: SOUTH_ASIAN, NG: BRITISH, ZA: BRITISH,
  ...Object.fromEntries(['AE', 'BH', 'EG', 'IQ', 'JO', 'KW', 'LB', 'QA', 'SA', 'SY', 'YE', 'LY', 'SD', 'OM', 'PS'].map((c) => [c, ARAB])),
  ...Object.fromEntries(['CD', 'CI', 'DJ', 'CG', 'GA', 'GN', 'TG', 'MG', 'KM', 'SN', 'BJ', 'BF', 'ML', 'NE', 'TD', 'CF', 'BI', 'HT', 'MR', 'MA', 'DZ', 'TN', 'MC', 'LU', 'CM'].map((c) => [c, FRENCH])),
  BE: BELGIAN,
  ...Object.fromEntries(['PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL'].map((c) => [c, LUSO])),
  ...Object.fromEntries(['AR', 'CO', 'GT', 'HN', 'PE', 'VE', 'BO', 'EC', 'CL', 'SV', 'NI', 'UY', 'DO', 'CU', 'GQ', 'PY', 'MX'].map((c) => [c, HISPANIC_NAVY])),
  ...Object.fromEntries(['MY', 'BN'].map((c) => [c, MALAY])),
  ...NATIONS,
};

const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i]);
const generic = (t, enl, off) => same(t?.enlisted, enl) || same(t?.officer, off);

/** Lay each country's own ranks over a generic table (left alone where a pack wrote its own). */
export function applyRankFamilies(FORCES) {
  for (const [cc, fam] of Object.entries(FAMILY_OF)) {
    const b = FORCES[cc]?.branches;
    if (!b) continue;
    const put = (branch, table, enl, off) => {
      const t = b[branch];
      if (!t || !table) return;
      if (same(t.enlisted, enl) && table.enlisted?.length === 9) t.enlisted = [...table.enlisted];
      if (same(t.officer, off) && table.officer?.length === 10) t.officer = [...table.officer];
    };
    put('army', fam.army, ENLISTED, OFFICERS);
    put('guard', fam.army, ENLISTED, OFFICERS);
    put('navy', fam.navy, NAVY_ENLISTED, NAVY_OFFICERS);
    // Marines wear the navy's officer ranks in some forces and the army's in others: the army's, here.
    put('marines', fam.army, ENLISTED, OFFICERS);
    put('marines', fam.navy, NAVY_ENLISTED, NAVY_OFFICERS);
    // Air forces: the RAF's pattern in the Commonwealth, the army's ranks elsewhere.
    if (b.airforce && generic(b.airforce, ENLISTED, OFFICERS)) put('airforce', fam.airforce ?? fam.army, ENLISTED, OFFICERS);
  }
}

/** For tests: which countries still wear a generic table. */
export const genericForces = (FORCES) => Object.entries(FORCES).filter(([, f]) => generic(f.branches?.army, ENLISTED, OFFICERS) || generic(f.branches?.navy, NAVY_ENLISTED, NAVY_OFFICERS)).map(([cc]) => cc);
