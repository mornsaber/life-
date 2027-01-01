/**
 * Every domain module the engine runs, in one place. Tick order is set by
 * each module's `order` field, not by its position here:
 *
 *   economy 1 · life 0 · region 4 · activities 5 · lifeEvents 7 · people 8 · npcLives 8.5 · k12 9 · education 10 · campus 11 · credentials 12 · friends 13 · community 14 · elderCare 15 · estate 16 · dynasty 17 ·
 *   military 20 · federal 24 · publicservice 25 · municipal 26 · orgs 29.5 · career 30 · unions 30.4 · emsLife 30.85 · clinical 30.86 · ses 30.87 · police 30.88 · fireLife 30.89 · gear 30.9 · deptEquip 30.95 · business 31 · emeritus 31.5 · jobMarket 32 · gig 32.5 · claims 33.5 ·
 *   politics 33 · legislature 33.5 · judiciary 34 · legal 35 · civil 36 · emergency 40 · service 41 · volunteering 41.5 · health 42 · mental 43 · ssdi 43.5 · housing 45 · vehicles 46 · retirement 85 · taxes 88 · cards 89 · investing 86 · finances 90
 */
import { Lifecycle } from './life/Lifecycle.js';
// The pay schedules' own grade names (GS-13, HEO, P-3) for every ladder and payslip.
import './career/PaySchedules.js';
import { EconomyEngine } from './economy/EconomyEngine.js';
import { IndustryModule } from './industry/IndustryModule.js';
import { SafetyModule } from './publicsafety/SafetyModel.js';
import { CivilPowerModule } from './publicsafety/CivilPower.js';
import { CrewModule } from './publicsafety/Crew.js';
import { ServiceBudgetModule } from './publicsafety/ServiceBudget.js';
import { DetectiveCasesModule } from './publicsafety/DetectiveCases.js';
import { DoctrineModule } from './military/Doctrine.js';
import { AfterServiceModule } from './military/AfterService.js';
import { LocalRanksModule } from './publicsafety/LocalRanks.js';
import { TopPostsModule } from './publicservice/TopPosts.js';
import { ProtectionDutyModule } from './publicsafety/ProtectionDuty.js';
import { ChiefPoliticsModule } from './publicsafety/ChiefPolitics.js';
import { ServiceYearModule } from './publicsafety/ServiceYear.js';
import { VolunteerHonoursModule } from './emergency/VolunteerHonours.js';
import { IndustrialLifeModule } from './industry/IndustrialLife.js';
import { ConcernsModule } from './industry/Concerns.js';
import { Relocation } from './life/Regions.js';
import { Disasters } from './life/Disasters.js';
import { Activities } from './life/Activities.js';
import { LifeEvents } from './life/LifeEvents.js';
import { Finances } from './life/Finances.js';
import { Taxes } from './life/Taxes.js';
import { Judiciary } from './legal/Judiciary.js';
import { CareerBenchModule } from './legal/CareerBench.js';
import { PurgesModule } from './military/Purges.js';
import { CivilCourts } from './legal/CivilCourts.js';
import { CivicModule } from './civic/index.js';
import { TransitModule } from './transit/Transit.js';
import { FarmModule } from './farm/Farm.js';
import { WarModule } from './world/War.js';
import { MentalHealth } from './health/MentalHealth.js';
import { SSDI } from './health/SSDI.js';
import { CreditCards } from './life/CreditCards.js';
import { EducationEngine } from './education/EducationEngine.js';
import { K12Engine } from './education/K12.js';
import { CredentialsModule } from './credentials/index.js';
import { CareerModule } from './career/index.js';
import { LaborUnions, UnionSync } from './career/LaborUnions.js';
import { OrgModule } from './org/index.js';
import { MilitaryModule } from './military/index.js';
import { WartimeModule } from './military/Wartime.js';
import { OrderOfBattleModule } from './military/OrderOfBattle.js';
import { CityAgencyModule } from './world/CityAgencyYear.js';
import { GovDepartmentsModule } from './world/GovDepartments.js';
import { FirmsModule } from './world/NamedFirms.js';
import { CharitiesModule } from './world/Charities.js';
import { LifeStagesModule } from './life/LifeStages.js';
import { CivilServiceModule } from './publicservice/CivilServiceLife.js';
import { DepartmentsModule } from './publicservice/Departments.js';
import { UnionLifeModule } from './career/UnionLife.js';
import { PublicScandalsModule } from './publicservice/PublicScandals.js';
import { StateEnterprisesModule } from './world/StateEnterprises.js';
import { NamedSeatsModule } from './org/Vacancies.js';
import { ForeignForcesModule } from './world/ForeignForces.js';
import { EmergencyModule } from './emergency/index.js';
import { PublicServiceEngine, MunicipalGov, StateAgencies, FederalAgencies } from './publicservice/index.js';
import { LegalModule } from './legal/index.js';
import { LawOfTheDayModule } from './legal/LawOfTheDay.js';
import { RetirementEngine } from './retirement/RetirementEngine.js';
import { HousingEngine } from './realestate/index.js';
import { PoliticsEngine } from './politics/index.js';
import { Legislature } from './politics/Legislature.js';
import { BudgetsModule } from './politics/Budgets.js';
import { ExecutiveModule } from './politics/Executive.js';
import { CommunistPartyModule } from './politics/CommunistParty.js';
import { PopulationModule } from './world/Population.js';
import { MilitaryCommandsModule } from './military/Commands.js';
import { StockMarketModule } from './investing/StockMarket.js';
import { HedgeFundModule } from './investing/HedgeFund.js';
import { ClubOwnershipModule } from './business/ClubOwnership.js';
import { HighSocietyModule } from './life/HighSociety.js';
import { ResultCardsModule } from './life/ResultCards.js';
import { RoyalMarriageModule } from './world/RoyalMarriage.js';
import { EntertainmentModule } from './business/Entertainment.js';
import { SecretSocietiesModule } from './civic/SecretSocieties.js';
import { LittleThingsModule } from './life/LittleThings.js';
import { ScenariosModule } from './life/Scenarios.js';
import { CareerPlayModule } from './career/CareerPlay.js';
import { CareerStoryModule } from './career/CareerStory.js';
import { CompanyLifeModule } from './career/CompanyLife.js';
import { AdvancementModule } from './career/Advancement.js';
import { MobilityModule } from './career/Mobility.js';
import { MinistriesModule } from './career/Ministries.js';
import { BoardroomModule } from './career/Boardroom.js';
import { WorkByEraModule } from './career/WorkByEra.js';
import { CastAtWorkModule } from './people/CastAtWork.js';
import { FounderExitsModule } from './business/FounderExits.js';
import { CompanyUnionsModule } from './career/CompanyUnions.js';
import { ServiceWearModule } from './publicsafety/ServiceWear.js';
import { CommandModule } from './career/Command.js';
import { ServiceErasModule } from './publicsafety/ServiceEras.js';
import { ChiefsOfficeModule } from './publicsafety/ChiefsOffice.js';
import { ChiefsCommandModule } from './publicsafety/ChiefsCommand.js';
import { ServiceMedalsModule } from './publicsafety/ServiceMedals.js';
import { UniformFamilyModule } from './people/UniformFamily.js';
import { LateLifeModule } from './people/LateLife.js';
import { GrudgesModule } from './people/Grudges.js';
import { AssignmentsModule } from './career/Assignments.js';
import { PostingLifeModule } from './career/PostingLife.js';
import { NobilityLawModule } from './world/NobilityLaw.js';
import { ColonialSoldiersModule } from './military/ColonialSoldiers.js';
import { NobleWaysModule } from './world/NobleWays.js';
import { HealthcareMomentsModule } from './health/HealthcareMoments.js';
import { HousingOfTheDayModule } from './realestate/HousingOfTheDay.js';
import { SchoolDaysModule } from './education/SchoolDays.js';
import { ChildhoodAtHomeModule } from './people/ChildhoodAtHome.js';
import { WorkOfTheDayModule } from './career/WorkOfTheDay.js';
import { OldAgeOfTheDayModule } from './people/OldAgeOfTheDay.js';
import { CourtsOfTheDayModule } from './legal/CourtsOfTheDay.js';
import { WomenOfTheDayModule } from './people/WomenOfTheDay.js';
import { DebtOfTheDayModule } from './life/DebtOfTheDay.js';
import { WorkLifeModule } from './career/WorkLife.js';
import { FirmLifeModule } from './business/FirmLife.js';
import { RealInventionsModule } from './business/RealInventions.js';
import { TownStoryModule } from './life/TownStory.js';
import { LettersModule } from './people/Letters.js';
import { PropertyModule } from './life/Property.js';
import { HouseholdModule } from './life/Household.js';
import { FarmOfTheDayModule } from './farm/FarmOfTheDay.js';
import { HomeGadgetsModule } from './life/HomeGadgets.js';
import { FandomModule } from './life/Fandom.js';
import { EpilogueModule } from './people/Epilogue.js';
import { EstateModule } from './life/Estate.js';
import { TitlesModule } from './world/Titles.js';
import { BoughtTitlesModule } from './world/BoughtTitles.js';
import { PropertyEmpireModule } from './realestate/PropertyEmpire.js';
import { InventionsModule } from './business/Inventions.js';
import { BrokerageEngine } from './investing/index.js';
import { HealthEngine } from './health/index.js';
import { UniversityLife } from './campus/index.js';
import { PeopleEngine } from './people/index.js';
import { BusinessEngine } from './business/BusinessEngine.js';
import { BusinessLifeModule } from './business/BusinessLife.js';
import { JobMarket } from './career/JobMarket.js';
import { GigWork } from './career/GigWork.js';
import { WorkplaceClaims } from './career/WorkplaceClaims.js';
import { Emeritus } from './career/Emeritus.js';
import { AcademiaModule, AcademiaPhdModule } from './academia/Academia.js';
import { HigherEdModule } from './academia/HigherEd.js';
import { PublishingModule } from './academia/Publishing.js';
import { LabModule } from './academia/Lab.js';
import { MedSchoolModule, MedLifeModule } from './medicine/MedicalLife.js';
import { CaseFilesModule } from './medicine/CaseFiles.js';
import { LawSchoolModule, LawLifeModule } from './law/LegalPractice.js';
import { EmsLifeModule } from './ems/EmsLife.js';
import { ClinicalModule } from './clinical/ClinicalLife.js';
import { SeniorExecutiveModule } from './publicservice/SeniorExecutive.js';
import { WorkGearModule } from './career/WorkGear.js';
import { PoliceLifeModule } from './publicsafety/PoliceLife.js';
import { FireLifeModule } from './publicsafety/FireLife.js';
import { EquipmentModule } from './equipment/Equipment.js';
import { SpecialistCallsModule } from './equipment/SpecialistCalls.js';
import { PostingModule } from './world/Posting.js';
import { LanguagesModule } from './world/Languages.js';
import { IntlServiceModule } from './career/IntlService.js';
import { ShiftWorkModule } from './career/engines/ShiftIncident.js';
import { CaseloadModule } from './career/engines/Caseload.js';
import { ClientBookModule } from './career/engines/ClientBook.js';
import { ProjectWorkModule } from './career/engines/Projects.js';
import { InvestigationsModule } from './career/engines/Investigations.js';
import { RouteWorkModule } from './career/engines/Routes.js';
import { DiplomacyModule } from './career/engines/Diplomacy.js';
import { MissionsModule } from './career/engines/Missions.js';
import { ClassroomModule } from './career/engines/Classroom.js';
import { OfficePoliticsModule } from './career/engines/OfficePolitics.js';
import { DealsModule } from './career/engines/Deals.js';
import './career/engines/MoreCareers.js';
import { TradeWorkModule } from './career/engines/TradeJobs.js';
import { MajorIncidentsModule } from './career/engines/MajorIncidents.js';
import { ScenesModule } from './career/Scenes.js';
import { HistoryModule } from './world/History.js';
import { BondageModule } from './world/Bondage.js';
import { UnfreedomModule } from './world/Unfreedom.js';
import { CivilianStaffModule } from './career/CivilianStaff.js';
import { ServiceLifeModule } from './publicsafety/ServiceLife.js';
import { DemobilizationModule } from './military/Demobilization.js';
import { PacingModule } from './life/Pacing.js';
import { PolicedModule } from './legal/Policed.js';
import { StandingModule } from './world/Standing.js';
import { ColonialSocietyModule } from './world/ColonialSociety.js';
import { PeoplesModule } from './world/Peoples.js';
import { ShoahModule } from './world/Shoah.js';
import { AsylumsModule } from './health/Institutions.js';
import { PrivateLivesModule } from './people/PrivateLives.js';
import { HardTimesModule } from './world/HardTimes.js';
import { PromotionSystemsModule } from './career/PromotionSystems.js';
import { AftermathsModule } from './world/Aftermaths.js';
import { KinInHistoryModule } from './people/KinInHistory.js';
import { ContractLabourModule } from './world/ContractLabour.js';
import { ResistanceModule } from './world/Resistance.js';
import { LawsByCountryModule } from './politics/LawsByCountry.js';
import { ColonialLifeModule } from './world/ColonialLife.js';
import { ColonialGovernorModule } from './world/ColonialGovernor.js';
import { SheriffOfficeModule } from './politics/SheriffOffice.js';
import { FamilyLegacyModule } from './people/FamilyLegacy.js';
import { ReformsModule } from './world/Reforms.js';
import { RelationshipsModule } from './people/Relationships.js';
import { PrivyCouncilModule } from './world/PrivyCouncil.js';
import { RememberedModule } from './people/Remembered.js';
import { LivingHistoryModule } from './world/LivingHistory.js';
import { FeatsModule } from './career/Feats.js';
import { LeisureModule } from './life/LeisureOfTheDay.js';
import { PublicLifeModule } from './world/Institutions.js';
import { EmergencyMgmtModule } from './career/engines/EmergencyMgmt.js';
import { RuralLifeModule } from './life/RuralLife.js';
import { SeasonWorkModule } from './career/engines/Seasons.js';
import { AudienceModule } from './career/engines/Audience.js';
import { VolunteerModule } from './service/Volunteering.js';
import { ConscriptionModule } from './world/Conscription.js';
import { MigrationModule } from './world/Migration.js';
import { ExpatModule } from './world/Expat.js';
import { ExpatLifeModule } from './world/ExpatLife.js';
import { ExpatCareerModule } from './world/ExpatCareer.js';
import { ForeignFirmsModule } from './world/ForeignFirms.js';
import { NationalityModule } from './world/Nationality.js';
import { PartyModule } from './politics/Parties.js';
import { PresidencyModule } from './politics/Presidency.js';
import { ColonialPoliticsModule } from './politics/ColonialPolitics.js';
import { OfficeLifeModule } from './politics/OfficeLife.js';
import { FamilyAbroadModule } from './people/FamilyAbroad.js';
import { TravelOfTheDayModule } from './world/TravelOfTheDay.js';
import { HonoursModule } from './world/Honours.js';
import { CrownModule } from './world/Crown.js';
import { RoyalLineModule } from './world/RoyalLine.js';
import { NamesModule } from './people/Names.js';
import { IntlOrgsModule } from './world/IntlOrgs.js';
import { HolySeeModule } from './world/HolySee.js';
import { HousesModule } from './world/Houses.js';
import { StJohnModule } from './world/StJohn.js';
import { SovereignModule } from './world/Sovereign.js';
import { CoupsModule } from './world/Coups.js';
import { RoyalLifeModule } from './world/RoyalLife.js';
import { RoyalDiaryModule } from './world/RoyalDiary.js';
import { ThroneModule } from './world/Throne.js';
import { CourtLifeModule } from './world/CourtLife.js';
import { RecordAbroadModule } from './legal/RecordAbroad.js';
import { StatecraftModule } from './politics/Statecraft.js';
import { PeacekeepingModule } from './military/Peacekeeping.js';
import { SeafaringModule } from './career/Seafaring.js';
import { SportModule } from './career/Sport.js';
import { HousekeepingModule } from './life/Housekeeping.js';
import { UnderworldModule } from './legal/Underworld.js';
import { CrimeModule } from './crime/index.js';
import { SecondCareerModule } from './military/SecondCareer.js';
import { CeremonialModule } from './world/Ceremonial.js';
import { HolyOrdersModule } from './community/HolyOrders.js';
import { ReligiousOrdersModule } from './community/ReligiousOrders.js';
import { FaithInstitutionsModule } from './community/FaithInstitutions.js';
import { FameModule } from './life/Fame.js';
import { ProtectionModule } from './life/Protection.js';
import { MarksModule } from './life/Marks.js';
import { WorksModule } from './life/Works.js';
import { FameUseModule } from './life/FameUse.js';
import { FameAfterModule } from './life/FameAfter.js';
import { WorldLegaciesModule } from './life/WorldLegacies.js';
import { PoliticsOfTheDayModule } from './politics/PoliticsOfTheDay.js';
import { WorkingConditionsModule } from './career/WorkingConditions.js';
import { ClassOfTheDayModule } from './life/ClassOfTheDay.js';
import { OwnershipModule } from './world/Ownership.js';
import { CondominiumModule } from './world/Condominium.js';
import { MandatesModule } from './world/Mandates.js';
import { StateChangesModule } from './world/StateChanges.js';
import { ReferendumsModule } from './politics/Referendums.js';
import { MinistersModule } from './politics/Ministers.js';
import { StateVisitsModule } from './politics/StateVisits.js';
import { EuropeanParliamentModule } from './politics/EuropeanParliament.js';
import { FertilityModule } from './people/Fertility.js';
import { CoalitionsModule } from './politics/Coalitions.js';
import { KingmakersModule } from './military/Kingmakers.js';
import { OverseasPostsModule } from './world/OverseasPosts.js';
import { MerchantReserveModule } from './military/MerchantReserve.js';
import { PmcContractsModule } from './career/PmcContracts.js';
import { WarRolesModule } from './military/WarRoles.js';
import { PetsModule } from './people/Pets.js';
import { RetirementLifeModule } from './retirement/RetirementLife.js';
import { DynasticTitlesModule } from './world/DynasticTitles.js';
import { RoyalGuardsModule } from './military/RoyalGuards.js';
import { CorrespondentModule } from './career/Correspondent.js';
import { ForeignAwardsModule } from './world/ForeignAwards.js';
import { RegimesModule } from './world/Regimes.js';
import { TravelModule } from './world/Travel.js';
import { AppointeesModule } from './politics/Appointees.js';
import { NobilityModule } from './world/Nobility.js';
import { RoyalHouseholdModule, HonoraryModule } from './world/RoyalHousehold.js';
import { ViceRegalModule } from './politics/ViceRegal.js';
import { PassportsModule } from './world/Passports.js';
import { StaffersModule } from './politics/Staffers.js';
import { PatronageModule } from './politics/Patronage.js';
import { PeerageModule } from './world/Peerage.js';
import { PublicServicesModule } from './politics/PublicServices.js';
import { ServiceMergersModule } from './politics/ServiceMergers.js';
import { DirectEntryModule } from './career/DirectEntry.js';
import { MoveAftermathModule } from './world/MoveAftermath.js';
import { SchoolPathsModule } from './world/SchoolPaths.js';
import { TransportModule } from './career/Transport.js';
import { JusticeJobs } from './career/JusticeCareers.js';
import { MedicineModule } from './career/Medicine.js';
import { PeriodHealthModule } from './health/PeriodHealth.js';
import { VocationModule } from './career/Vocations.js';
import { TeachingModule } from './career/Teaching.js';
import { HealthScienceModule } from './career/HealthScience.js';
import { TradesModule } from './career/TradeCareers.js';
import { Vehicles } from './vehicles/Vehicles.js';
import { Friends } from './people/Friends.js';
import { BondsModule } from './people/Bonds.js';
import { OpenMarriageModule } from './people/OpenMarriage.js';
import { ConversationsModule } from './people/Conversations.js';
import { ElderCare } from './people/ElderCare.js';
import { EstatePlanning } from './people/EstatePlanning.js';
import { SuccessionModule } from './people/Succession.js';
import { HomesOfTheDayModule } from './realestate/HomesOfTheDay.js';
import { SelfBuiltModule } from './realestate/SelfBuilt.js';
import { SchoolingModule } from './education/SchoolingOfTheDay.js';
import { TitleActions } from './realestate/Title.js';
const TitleModule = { id: 'title', order: 16.6, actions: TitleActions };
import { Dynasty } from './people/Dynasty.js';
import { NpcLives } from './people/NpcLives.js';
import { Community } from './community/Community.js';
import { FaithOfTheDayModule } from './community/FaithOfTheDay.js';
import { ServiceModule } from './service/index.js';
import { ContractorModule } from './career/Contractors.js';
import { ClearedModule } from './career/ClearedModule.js';
import { IntelCommunityModule } from './career/IntelCommunity.js';
import { AchievementsModule } from './life/Achievements.js';
import { AspirationsModule } from './life/Aspirations.js';
import { HeraldryModule } from './world/Heraldry.js';
import { ParentingModule } from './people/Parenting.js';
import { LaterLifeModule } from './people/LaterLife.js';
import { FriendGroupsModule } from './people/FriendGroups.js';
import { RelativeServiceModule } from './people/RelativeService.js';
import { FamilyInHistoryModule } from './people/FamilyInHistory.js';
import { ImmigrantFamilyModule } from './people/ImmigrantFamily.js';
import { NeighbourhoodModule } from './life/Neighbourhood.js';
import { CelebrityModule } from './life/Celebrity.js';
import { FamilyCourtModule } from './people/FamilyCourt.js';
import { ClimateMigrationModule } from './life/ClimateMigration.js';
import { InstitutionsModule } from './career/Institutions.js';
import { FounderModule } from './business/FounderLife.js';
import { SportClubsModule } from './career/SportClubs.js';
import { ShowbizModule } from './career/Showbiz.js';
import { RevolutionModule } from './world/Revolution.js';
import { MovementsModule } from './civic/Movements.js';
import { SectsModule } from './community/Sects.js';
import { RivalsModule } from './people/Rivals.js';
import { CitiesModule } from './life/Cities.js';
import { GovernmentDeskModule } from './politics/GovernmentDesk.js';
import { EmpireModule } from './legal/Empire.js';
import { SkillsModule } from './life/Skills.js';
import { TimeBudgetModule } from './life/TimeBudget.js';
import { RoutineModule } from './health/Routine.js';
import { NewsModule } from './life/News.js';
import { FamilyFeudsModule } from './people/FamilyFeuds.js';
import { ReputationModule } from './life/Reputation.js';
import { ChildEducationModule } from './people/ChildEducation.js';
import { HobbiesModule } from './life/Hobbies.js';
import { DisasterSeasonModule } from './life/DisasterSeason.js';
import { ShocksModule } from './economy/Shocks.js';
import { MoneyOfTheDayModule } from './economy/MoneyOfTheDay.js';
import { NobleLifeModule } from './world/NobleLife.js';
import { JobLicensingModule } from './career/JobLicensing.js';
import { PenModule } from './media/Pen.js';
import { AtelierModule } from './media/AvantGarde.js';
import { BroadcastModule } from './media/Broadcast.js';
import { FoodOfTheDayModule } from './life/FoodOfTheDay.js';
import { DressOfTheDayModule } from './life/DressOfTheDay.js';
import { ProtestMovementsModule } from './civic/ProtestMovements.js';
import { ExileModule } from './world/Exile.js';
import { RevolutionArcsModule } from './world/RevolutionArcs.js';
import { CampaignErasModule } from './politics/CampaignEras.js';
import { DiscoveriesModule } from './science/Discoveries.js';
import { SpaceRaceModule } from './science/SpaceRace.js';
import { AtomicModule } from './science/AtomicProject.js';
import { PollutionModule } from './health/Pollution.js';
import { GreenMovementModule } from './civic/GreenMovement.js';
import { DisabilityLivesModule } from './health/DisabilityLives.js';
import { MoneyShocksModule } from './economy/MoneyShocks.js';
import { GamblingModule } from './life/Gambling.js';
import { AdopteesModule } from './people/Adoptees.js';
import { DivorceWaysModule } from './people/DivorceWays.js';
import { LoveAndLossModule } from './people/LoveAndLoss.js';
import { SchoolLifeModule } from './education/SchoolLife.js';
import { BeliefLifeModule } from './community/BeliefLife.js';
import { FamousTrialsModule } from './legal/FamousTrials.js';
import { DeathRowModule } from './legal/DeathRow.js';
import { SpyLifeModule } from './career/SpyLife.js';
import { HolidaysModule } from './community/Holidays.js';
import { FundraisingModule } from './civic/Fundraising.js';
import { LanguageLifeModule } from './world/LanguageLife.js';
import { SiblinghoodModule } from './people/Siblinghood.js';
import { PetsByEraModule } from './people/PetsByEra.js';
import { GatheringsModule } from './people/Gatherings.js';
import { FamilyFirmModule } from './business/FamilyFirm.js';
import { ProSportModule } from './career/sport/ProCareers.js';
import { ColonialSubjectsModule } from './world/ColonialSubjects.js';
import { RemoteLifeModule } from './world/RemoteLife.js';
import { SmallStatesModule } from './world/SmallStates.js';
import { ScreensModule } from './life/hometech/Screens.js';
import { AviationErasModule } from './career/eras/Aviation.js';
import { TechErasModule } from './career/eras/TechEras.js';
import { SyndicatesModule } from './crime/Syndicates.js';
import { DryYearsModule } from './crime/DryYears.js';
import { HomeFrontModule } from './world/HomeFront.js';
import { FrontierModule } from './world/Frontier.js';
import { RoadsOfTheDayModule } from './vehicles/RoadsOfTheDay.js';
import { TransitHistoryModule } from './transit/TransitHistory.js';
import { CollectingModule } from './life/Collecting.js';
import { PensionHistoryModule } from './retirement/PensionHistory.js';
import { OutbreaksModule } from './health/Outbreaks.js';
import { MedicineArrivesModule } from './health/MedicineArrives.js';
import { PsychiatryModule } from './health/Psychiatry.js';
import { AddictionErasModule } from './health/AddictionEras.js';
import { LocalPaperModule } from './life/LocalPaper.js';
import { LandReformModule } from './farm/LandReform.js';
import { CrossingsModule } from './world/Crossings.js';
import { PerformingArtsModule } from './career/performing/PerformingArts.js';
import { StudioLifeModule } from './career/studio/StudioLife.js';
import { SportHistoryModule } from './sport/SportHistory.js';
import { FraudYearsModule } from './crime/FraudYears.js';
import { BigCasesModule } from './law/BigCases.js';
import { FarmBusinessModule } from './farm/FarmBusiness.js';
import { PitAndLineModule } from './industry/PitAndLine.js';
import { SeaErasModule } from './career/eras/SeaEras.js';
import { ServiceWorkModule } from './career/ServiceWork.js';
import { AuPairModule } from './world/AuPair.js';
import { AcademicLifeModule } from './academia/AcademicLife.js';
import { NewsroomModule } from './media/Newsroom.js';
import { CybercrimeModule } from './crime/Cybercrime.js';
import { ClergyLifeModule } from './community/ClergyLife.js';
import { PrisonErasModule } from './legal/PrisonEras.js';
import { PolicingScandalsModule } from './world/PolicingScandals.js';
import { SpouseWorkModule } from './people/SpouseWork.js';
import { AgeingErasModule } from './people/AgeingEras.js';
import { RemembranceModule } from './people/Remembrance.js';
import { SubcultureModule } from './life/Subcultures.js';
import { GenderLivesModule } from './people/GenderLives.js';
import { RaceRelationsModule } from './world/RaceRelations.js';
import { ChildhoodByEraModule } from './people/ChildhoodByEra.js';
import { HousingHistoryModule } from './realestate/HousingHistory.js';
import { ReproductiveLawModule } from './people/ReproductiveLaw.js';
import { ColdWarFearsModule } from './world/ColdWarFears.js';
import { LocalisationModule } from './world/Localisation.js';
import { TerrorYearsModule } from './world/TerrorYears.js';
import { CoupDaysModule } from './world/CoupDays.js';
import { AssassinationsModule } from './world/Assassinations.js';
import { VoterModule } from './politics/VoterLife.js';
import { ViceRegalDutiesModule } from './politics/viceregal/Duties.js';
import { ForeignCommissionModule } from './military/ForeignCommission.js';
import { USVolunteerLifeModule } from './emergency/USVolunteerLife.js';
import { VolunteersAbroadModule } from './emergency/AbroadYears.js';
import { TeethModule } from './health/Teeth.js';
import { WarMindsModule } from './military/WarMinds.js';
import { ParaSportModule } from './sport/ParaSport.js';
import { CosmeticSurgeryModule } from './health/CosmeticSurgery.js';
import { ChildbirthModule } from './people/Childbirth.js';
import { ShoppingModule } from './life/shopping/Shopping.js';
import { BorrowingModule } from './life/Borrowing.js';
import { InheritanceLawModule } from './people/InheritanceLaw.js';
import { HousingMarketsModule } from './realestate/HousingMarkets.js';
import { TaxEraModule } from './life/TaxEra.js';
import { TheLocalModule } from './life/TheLocal.js';
import { HolidaysOfTheDayModule } from './life/HolidaysOfTheDay.js';
import { AnimalPursuitsModule } from './life/animals/AnimalPursuits.js';
import { ReadingModule } from './life/reading/Reading.js';
import { MusicFandomModule } from './life/music/MusicFandom.js';
import { VillageLifeModule } from './farm/VillageLife.js';
import { HistoricCityModule } from './life/historiccity/HistoricCity.js';
import { SponsoredDegreesModule } from './education/SponsoredDegrees.js';
import { OverseasTourModule } from './world/OverseasTour.js';
import { UnderOneRoofModule } from './people/UnderOneRoof.js';
import { FamilySecretsModule } from './people/FamilySecrets.js';
import { GuardianshipModule } from './people/Guardianship.js';
import { FootprintsModule } from './life/achievements/Footprints.js';
import { ChallengeLivesModule } from './life/achievements/ChallengeLives.js';
import { CourtshipModule } from './people/Courtship.js';
import { WomenAtWorkModule } from './career/WomenAtWork.js';
import { CelibacyModule } from './community/Celibacy.js';
import { YoungOffendersModule } from './legal/YoungOffenders.js';
import { PrisonDaysModule } from './legal/PrisonDays.js';
import { OccupationModule } from './world/Occupation.js';
import { NationalServiceModule } from './world/NationalServiceChoice.js';
import { InternalMigrationModule } from './life/migration/InternalMigration.js';
import { EarlyYearsModule } from './people/EarlyYears.js';
import { SchoolYearsModule } from './education/SchoolYears.js';
import { TeenYearsModule } from './life/TeenYears.js';
import { LaterYearsModule } from './people/LaterYears.js';
import { FaithLifeModule } from './community/FaithLife.js';
import { AfricanLivesModule } from './world/africa/AfricanLives.js';
import { NineteenthCenturyModule } from './life/NineteenthCentury.js';
import { YearsAheadModule } from './life/YearsAhead.js';
import { EarnedWingsModule } from './military/EarnedWings.js';
import { LivedModule } from './world/lived/Lived.js';
import { MarketHistoryModule } from './investing/MarketHistory.js';
import { OpeningsModule } from './life/Openings.js';
import { StreetLifeModule } from './life/StreetLife.js';
import { JobDaysModule } from './career/JobDays.js';
import { InvasionModule } from './military/Invasion.js';
import { HonoursForfeitureModule } from './world/HonoursForfeiture.js';
import { PapersModule } from './life/Papers.js';

import { todayScale as eraMoneyScale } from './economy/EraEconomy.js';
/** ctx.today(n): sums written in today's dollars, priced for the era and country. */
const EraMoneyModule = { id: 'eraMoney', order: 0, setup(engine) { engine.moneyScale = eraMoneyScale; } };

export const MODULES = [
  EraMoneyModule,
  IndustryModule, ServiceBudgetModule, SafetyModule, CivilPowerModule, CrewModule, DetectiveCasesModule, DoctrineModule, AfterServiceModule, LocalRanksModule, TopPostsModule, ProtectionDutyModule, VolunteerHonoursModule, ChiefPoliticsModule, ServiceYearModule, IndustrialLifeModule, ConcernsModule, EconomyEngine, MoneyOfTheDayModule, ShocksModule, Lifecycle, Disasters, DisasterSeasonModule, ClimateMigrationModule, Relocation, Activities, HobbiesModule, LifeEvents, PeopleEngine, ParentingModule, FamilyCourtModule, ChildEducationModule, RivalsModule, FamilyFeudsModule, ReputationModule, CitiesModule, NewsModule, SkillsModule, TimeBudgetModule, RoutineModule, GovernmentDeskModule, EmpireModule, NationalityModule, FamilyAbroadModule, TravelOfTheDayModule, Friends, FriendGroupsModule, RelativeServiceModule, FamilyInHistoryModule, ImmigrantFamilyModule, BondsModule, OpenMarriageModule, ConversationsModule, Community, FaithOfTheDayModule, ElderCare, LaterLifeModule, EstatePlanning, SuccessionModule, TitleModule, HomesOfTheDayModule, SelfBuiltModule, Dynasty, NpcLives, SchoolingModule, K12Engine, AcademiaPhdModule, MedSchoolModule, HigherEdModule, EducationEngine, UniversityLife, CredentialsModule, WarModule, MilitaryModule, PurgesModule, WartimeModule, OrderOfBattleModule, NamedSeatsModule, CityAgencyModule, GovDepartmentsModule, FirmsModule, CharitiesModule, LifeStagesModule, CivilServiceModule, DepartmentsModule, UnionLifeModule, PublicScandalsModule, StateEnterprisesModule, PeacekeepingModule, ForeignForcesModule, RoyalGuardsModule,
  FederalAgencies, PublicServiceEngine, MunicipalGov, StateAgencies, OrgModule, CareerModule, LaborUnions, JusticeJobs, MedicineModule, VocationModule, PeriodHealthModule, TeachingModule, HealthScienceModule, TradesModule, ContractorModule, ClearedModule, IntelCommunityModule, AcademiaModule, LabModule, PublishingModule, MedLifeModule, CaseFilesModule, LawSchoolModule, LawLifeModule, EmsLifeModule, ClinicalModule, SeniorExecutiveModule, PoliceLifeModule, FireLifeModule, EquipmentModule, SpecialistCallsModule, PostingModule, LanguagesModule, IntlServiceModule, ShiftWorkModule, InvestigationsModule, CaseloadModule, ClientBookModule, ProjectWorkModule, SeasonWorkModule, AudienceModule, RouteWorkModule, DiplomacyModule, InstitutionsModule, MissionsModule, SecondCareerModule, ClassroomModule, OfficePoliticsModule, DealsModule, TradeWorkModule, MajorIncidentsModule, ScenesModule, HistoryModule, BondageModule, UnfreedomModule, CivilianStaffModule, ServiceLifeModule, DemobilizationModule, PacingModule, PolicedModule, StandingModule, ColonialSocietyModule, PeoplesModule, ResistanceModule, ShoahModule, ContractLabourModule, AsylumsModule, PrivateLivesModule, HardTimesModule, PromotionSystemsModule, AftermathsModule, KinInHistoryModule, LawsByCountryModule, ColonialLifeModule, ColonialGovernorModule, SheriffOfficeModule, FamilyLegacyModule, ReformsModule, RelationshipsModule, PrivyCouncilModule, RememberedModule, LivingHistoryModule, FeatsModule, LeisureModule, PublicLifeModule, EmergencyMgmtModule, RuralLifeModule, WorkGearModule, Emeritus, JobMarket, TransportModule, GigWork, BusinessEngine, FounderModule, BusinessLifeModule, WorkplaceClaims, PoliticsEngine, PartyModule, ColonialPoliticsModule, PresidencyModule, OfficeLifeModule, Legislature, BudgetsModule, ExecutiveModule, CommunistPartyModule, PopulationModule, MilitaryCommandsModule, Judiciary, CareerBenchModule, LegalModule, LawOfTheDayModule, UnderworldModule, CrimeModule, CivilCourts, CivicModule, MovementsModule, SectsModule,
  EmergencyModule, ServiceModule, VolunteerModule, ConscriptionModule, MigrationModule, ExpatModule, ExpatCareerModule, ForeignFirmsModule, ExpatLifeModule, SchoolPathsModule, HealthEngine, MentalHealth, SSDI, HousingEngine, PropertyEmpireModule, NeighbourhoodModule, Vehicles, TransitModule, FarmModule, RetirementEngine, RetirementLifeModule, Taxes, CreditCards, BrokerageEngine, StockMarketModule, HedgeFundModule, ClubOwnershipModule, HighSocietyModule, ResultCardsModule, RoyalMarriageModule, EntertainmentModule, SecretSocietiesModule, LittleThingsModule, InventionsModule, Finances, UnionSync, HonoursModule, CrownModule, RoyalLineModule, HousesModule, DynasticTitlesModule, NamesModule, IntlOrgsModule, SeafaringModule, SportModule, SportClubsModule, ShowbizModule, CorrespondentModule, StJohnModule, HolyOrdersModule, ReligiousOrdersModule, FaithInstitutionsModule, HolySeeModule, ForeignAwardsModule, RegimesModule, CoupsModule, RevolutionModule, KingmakersModule, PmcContractsModule, MerchantReserveModule, TravelModule, AppointeesModule, NobilityModule, NobleLifeModule, RoyalHouseholdModule, SovereignModule, RoyalLifeModule, RoyalDiaryModule, ThroneModule, CourtLifeModule, RecordAbroadModule, HonoraryModule, CeremonialModule, ViceRegalModule, PassportsModule, StaffersModule, PatronageModule, StatecraftModule, PeerageModule, PublicServicesModule, ServiceMergersModule, DirectEntryModule, MoveAftermathModule, JobLicensingModule, FameModule, FameUseModule, FameAfterModule, WorksModule, ProtectionModule, MarksModule, WorldLegaciesModule, PoliticsOfTheDayModule, WorkingConditionsModule, ClassOfTheDayModule, OwnershipModule, CondominiumModule, MandatesModule, ReferendumsModule, StateChangesModule, CelebrityModule, PetsModule, FertilityModule, MinistersModule, OverseasPostsModule, EuropeanParliamentModule, CoalitionsModule, StateVisitsModule, WarRolesModule, HeraldryModule, AspirationsModule, AchievementsModule, HousekeepingModule, ScenariosModule, CareerPlayModule, CareerStoryModule, CompanyLifeModule, AdvancementModule, MobilityModule, MinistriesModule, BoardroomModule, WorkByEraModule, CastAtWorkModule, FounderExitsModule, CompanyUnionsModule, ServiceWearModule, CommandModule, ServiceErasModule, ChiefsOfficeModule, ChiefsCommandModule, ServiceMedalsModule, UniformFamilyModule, LateLifeModule, GrudgesModule, AssignmentsModule, PostingLifeModule, NobilityLawModule, ColonialSoldiersModule, NobleWaysModule, HealthcareMomentsModule, HousingOfTheDayModule, SchoolDaysModule, ChildhoodAtHomeModule, WorkOfTheDayModule, OldAgeOfTheDayModule, CourtsOfTheDayModule, WomenOfTheDayModule, DebtOfTheDayModule, WorkLifeModule, FirmLifeModule, RealInventionsModule, TownStoryModule, LettersModule, PropertyModule, HouseholdModule, FarmOfTheDayModule, HomeGadgetsModule, FandomModule, EpilogueModule, EstateModule, TitlesModule, BoughtTitlesModule,
  PenModule,
  AtelierModule,
  BroadcastModule,
  FoodOfTheDayModule,
  DressOfTheDayModule,
  ProtestMovementsModule,
  ExileModule,
  RevolutionArcsModule,
  CampaignErasModule,
  DiscoveriesModule,
  SpaceRaceModule,
  AtomicModule,
  PollutionModule,
  GreenMovementModule,
  DisabilityLivesModule,
  MoneyShocksModule,
  GamblingModule,
  AdopteesModule,
  DivorceWaysModule,
  LoveAndLossModule,
  SchoolLifeModule,
  BeliefLifeModule,
  FamousTrialsModule,
  DeathRowModule,
  SpyLifeModule,
  HolidaysModule,
  FundraisingModule,
  LanguageLifeModule,
  SiblinghoodModule,
  PetsByEraModule,
  GatheringsModule,
  FamilyFirmModule,
  ProSportModule,
  ColonialSubjectsModule,
  RemoteLifeModule,
  SmallStatesModule,
  ScreensModule,
  AviationErasModule,
  TechErasModule,
  SyndicatesModule,
  DryYearsModule,
  HomeFrontModule,
  FrontierModule,
  RoadsOfTheDayModule,
  TransitHistoryModule,
  CollectingModule,
  PensionHistoryModule,
  OutbreaksModule,
  MedicineArrivesModule,
  PsychiatryModule,
  AddictionErasModule,
  LocalPaperModule,
  LandReformModule,
  CrossingsModule,
  PerformingArtsModule,
  StudioLifeModule,
  SportHistoryModule,
  FraudYearsModule,
  BigCasesModule,
  FarmBusinessModule,
  PitAndLineModule,
  SeaErasModule,
  ServiceWorkModule,
  AuPairModule,
  AcademicLifeModule,
  NewsroomModule,
  CybercrimeModule,
  ClergyLifeModule,
  PrisonErasModule,
  PolicingScandalsModule,
  SpouseWorkModule,
  AgeingErasModule,
  RemembranceModule,
  SubcultureModule,
  GenderLivesModule,
  RaceRelationsModule,
  ChildhoodByEraModule,
  HousingHistoryModule,
  ReproductiveLawModule,
  ColdWarFearsModule,
  LocalisationModule,
  TerrorYearsModule,
  CoupDaysModule,
  AssassinationsModule,
  VoterModule,
  ViceRegalDutiesModule,
  ForeignCommissionModule,
  USVolunteerLifeModule,
  VolunteersAbroadModule,
  TeethModule,
  WarMindsModule,
  ParaSportModule,
  CosmeticSurgeryModule,
  ChildbirthModule,
  ShoppingModule,
  BorrowingModule,
  InheritanceLawModule,
  HousingMarketsModule,
  TaxEraModule,
  TheLocalModule,
  HolidaysOfTheDayModule,
  AnimalPursuitsModule,
  ReadingModule,
  MusicFandomModule,
  VillageLifeModule,
  HistoricCityModule,
  SponsoredDegreesModule,
  OverseasTourModule,
  UnderOneRoofModule,
  FamilySecretsModule,
  GuardianshipModule,
  FootprintsModule,
  ChallengeLivesModule,
  CourtshipModule,
  WomenAtWorkModule,
  CelibacyModule,
  YoungOffendersModule,
  PrisonDaysModule,
  OccupationModule,
  NationalServiceModule,
  InternalMigrationModule,
  EarlyYearsModule,
  SchoolYearsModule,
  TeenYearsModule,
  LaterYearsModule,
  FaithLifeModule,
  AfricanLivesModule,
  NineteenthCenturyModule,
  YearsAheadModule,
  EarnedWingsModule,
  LivedModule,
  MarketHistoryModule,
  OpeningsModule,
  StreetLifeModule,
  JobDaysModule,
  InvasionModule,
  HonoursForfeitureModule,
  PapersModule,
];
