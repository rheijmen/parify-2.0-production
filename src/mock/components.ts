import type { SalaryComponent } from '@/types'

export const mockComponents: SalaryComponent[] = [
  // Basistarief (bruto componenten per gewerkt uur)
  { id: 'comp-01', setuCode: 'BT-001', name: 'Basisuurloon', category: 'basistarief', description: 'Het overeengekomen bruto uurloon conform salaristabel', calculation: 'Schaalbedrag / uren per periode', mandatory: true },
  { id: 'comp-02', setuCode: 'BT-002', name: 'Inlenersbeloning toeslag', category: 'basistarief', description: 'Toeslag conform inlenersbeloning (ABU/NBBU)', calculation: 'Percentage bovenop basisuurloon', mandatory: true },
  { id: 'comp-03', setuCode: 'BT-003', name: 'Vakantietoeslag', category: 'basistarief', description: 'Wettelijk minimum 8% vakantietoeslag', calculation: '8% van bruto loon (of hoger conform CAO)', mandatory: true },
  { id: 'comp-04', setuCode: 'BT-004', name: 'Eindejaarsuitkering', category: 'basistarief', description: 'Jaarlijkse extra uitkering conform CAO', calculation: 'Percentage van jaarloon', mandatory: false },
  { id: 'comp-05', setuCode: 'BT-005', name: 'Ploegentoeslag', category: 'basistarief', description: 'Toeslag voor werken in ploegendienst', calculation: 'Percentage per ploegtype (2-ploeg, 3-ploeg, volcontinue)', mandatory: false },
  { id: 'comp-06', setuCode: 'BT-006', name: 'Overwerkvergoeding', category: 'basistarief', description: 'Toeslag voor uren boven de contractuele arbeidsduur', calculation: 'Percentage bovenop uurloon (125%, 150%, 200%)', mandatory: false },
  { id: 'comp-07', setuCode: 'BT-007', name: 'Onregelmatigheidstoeslag', category: 'basistarief', description: 'Toeslag voor werken op onregelmatige tijden', calculation: 'Percentage per tijdvak (avond, nacht, weekend)', mandatory: false },
  { id: 'comp-08', setuCode: 'BT-008', name: 'Functietoeslag', category: 'basistarief', description: 'Specifieke toeslag gekoppeld aan functie', calculation: 'Vast bedrag of percentage per functie', mandatory: false },
  { id: 'comp-09', setuCode: 'BT-009', name: 'Ervaringstoeslag', category: 'basistarief', description: 'Periodieke verhoging op basis van ervaring/dienstjaren', calculation: 'Trede in salaristabel', mandatory: false },
  { id: 'comp-10', setuCode: 'BT-010', name: 'Prestatietoeslag', category: 'basistarief', description: 'Resultaatafhankelijke bonus per periode', calculation: 'Variabel bedrag op basis van KPI\'s', mandatory: false },
  { id: 'comp-11', setuCode: 'BT-011', name: 'Bouwplaats toeslag', category: 'basistarief', description: 'Toeslag voor werken op bouwplaats (vuil werk, hoogte)', calculation: 'Vast bedrag per uur', mandatory: false },
  { id: 'comp-12', setuCode: 'BT-012', name: 'Reistijd vergoeding', category: 'basistarief', description: 'Vergoeding voor reistijd van en naar werkplek', calculation: 'Bedrag per km of vast bedrag per dag', mandatory: false },
  { id: 'comp-13', setuCode: 'BT-013', name: 'Wachtdienst vergoeding', category: 'basistarief', description: 'Vergoeding voor beschikbaarheid tijdens wachtdienst', calculation: 'Vast bedrag per wachtdienstperiode', mandatory: false },
  { id: 'comp-14', setuCode: 'BT-014', name: 'Chauffeurstoeslag', category: 'basistarief', description: 'Specifieke toeslag voor rijdend personeel', calculation: 'Vast bedrag per uur of per rit', mandatory: false },
  { id: 'comp-15', setuCode: 'BT-015', name: 'Gereedschapsvergoeding', category: 'basistarief', description: 'Vergoeding voor gebruik eigen gereedschap', calculation: 'Vast bedrag per dag/week', mandatory: false },

  // Declaratie (medewerker declareert met bon/factuur)
  { id: 'comp-16', setuCode: 'DC-001', name: 'Reiskostenvergoeding woon-werk', category: 'declaratie', description: 'Vergoeding voor woon-werkverkeer', calculation: '€0,23 per km (belastingvrij)', mandatory: false },
  { id: 'comp-17', setuCode: 'DC-002', name: 'Reiskostenvergoeding zakelijk', category: 'declaratie', description: 'Vergoeding voor zakelijke kilometers', calculation: '€0,23 per km of werkelijke kosten', mandatory: false },
  { id: 'comp-18', setuCode: 'DC-003', name: 'Thuiswerkvergoeding', category: 'declaratie', description: 'Vergoeding voor thuiswerken', calculation: '€2,35 per thuiswerkdag (2026)', mandatory: false },
  { id: 'comp-19', setuCode: 'DC-004', name: 'Maaltijdvergoeding', category: 'declaratie', description: 'Vergoeding voor maaltijden tijdens werk', calculation: 'Werkelijke kosten tot maximum', mandatory: false },
  { id: 'comp-20', setuCode: 'DC-005', name: 'Verblijfskosten', category: 'declaratie', description: 'Vergoeding voor overnachting bij werk op afstand', calculation: 'Werkelijke kosten hotel/verblijf', mandatory: false },
  { id: 'comp-21', setuCode: 'DC-006', name: 'Studiekosten', category: 'declaratie', description: 'Vergoeding voor opleiding en studie', calculation: 'Werkelijke kosten cursus/opleiding', mandatory: false },
  { id: 'comp-22', setuCode: 'DC-007', name: 'Telefoonvergoeding', category: 'declaratie', description: 'Vergoeding voor zakelijk telefoongebruik', calculation: 'Vast bedrag per maand', mandatory: false },
  { id: 'comp-23', setuCode: 'DC-008', name: 'Kleding/PBM vergoeding', category: 'declaratie', description: 'Vergoeding voor werkkleding en persoonlijke beschermingsmiddelen', calculation: 'Werkelijke kosten of vast budget', mandatory: false },
  { id: 'comp-24', setuCode: 'DC-009', name: 'Fietsvergoeding', category: 'declaratie', description: 'Vergoeding voor fiets van de zaak of fietsregeling', calculation: 'Conform fietsregeling werkgever', mandatory: false },
  { id: 'comp-25', setuCode: 'DC-010', name: 'Parkeerkosten', category: 'declaratie', description: 'Vergoeding voor parkeren bij werklocatie', calculation: 'Werkelijke kosten parkeerkaart', mandatory: false },

  // Separate Facturatie (incidentele componenten, niet per uur)
  { id: 'comp-26', setuCode: 'SF-001', name: 'Jubileumuitkering', category: 'separate-facturatie', description: 'Eenmalige uitkering bij dienstjubileum', calculation: 'Vast bedrag per jubileumjaar (12.5, 25, 40 jaar)', mandatory: false },
  { id: 'comp-27', setuCode: 'SF-002', name: 'Eenmalige uitkering', category: 'separate-facturatie', description: 'Incidentele bonus of gratificatie', calculation: 'Eenmalig vast bedrag', mandatory: false },
  { id: 'comp-28', setuCode: 'SF-003', name: 'Verhuiskostenvergoeding', category: 'separate-facturatie', description: 'Vergoeding bij verhuizing ten behoeve van werk', calculation: 'Eenmalig bedrag conform regeling', mandatory: false },
  { id: 'comp-29', setuCode: 'SF-004', name: 'Uitkering bij overlijden', category: 'separate-facturatie', description: 'Uitkering aan nabestaanden', calculation: 'Conform CAO (veelal 1 maandsalaris)', mandatory: false },
  { id: 'comp-30', setuCode: 'SF-005', name: 'Bindingspremie', category: 'separate-facturatie', description: 'Premie voor langdurig dienstverband', calculation: 'Vast bedrag na bepaalde periode', mandatory: false },
  { id: 'comp-31', setuCode: 'SF-006', name: 'Seizoenstoeslag', category: 'separate-facturatie', description: 'Toeslag voor werk in specifiek seizoen', calculation: 'Eenmalig bedrag per seizoen', mandatory: false },
  { id: 'comp-32', setuCode: 'SF-007', name: 'Winstdeling', category: 'separate-facturatie', description: 'Aandeel in bedrijfswinst', calculation: 'Percentage van winst of vast bedrag', mandatory: false },
  { id: 'comp-33', setuCode: 'SF-008', name: 'Diplomavergoeding', category: 'separate-facturatie', description: 'Eenmalige vergoeding bij behalen diploma/certificaat', calculation: 'Vast bedrag per diploma', mandatory: false },

  // Overig NOTK (contractueel maar past niet in andere categorieën)
  { id: 'comp-34', setuCode: 'OV-001', name: 'Pensioenregeling', category: 'overig-notk', description: 'Werkgeverspremie pensioen (StiPP of bedrijfstakpensioenfonds)', calculation: 'Percentage van pensioengrondslag', mandatory: true },
  { id: 'comp-35', setuCode: 'OV-002', name: 'WGA-verzekering', category: 'overig-notk', description: 'Aanvulling op WGA-uitkering bij arbeidsongeschiktheid', calculation: 'Premie als percentage van loon', mandatory: false },
  { id: 'comp-36', setuCode: 'OV-003', name: 'Aanvullend nabestaandenpensioen', category: 'overig-notk', description: 'Aanvulling op nabestaandenpensioen', calculation: 'Premie conform pensioenregeling', mandatory: false },
  { id: 'comp-37', setuCode: 'OV-004', name: 'Ziekteverzuimverzekering', category: 'overig-notk', description: 'Aanvulling loon bij ziekte boven wettelijk minimum', calculation: 'Conform CAO-aanvulling (bijv. 100% eerste jaar)', mandatory: false },
  { id: 'comp-38', setuCode: 'OV-005', name: 'Levensloopregeling', category: 'overig-notk', description: 'Regeling voor verlofsparen', calculation: 'Percentage van bruto loon naar spaarpot', mandatory: false },
  { id: 'comp-39', setuCode: 'OV-006', name: 'Arbeidsongeschiktheidsverzekering', category: 'overig-notk', description: 'Verzekering tegen arbeidsongeschiktheid (WIA-aanvulling)', calculation: 'Premie als percentage van loon', mandatory: false },
  { id: 'comp-40', setuCode: 'OV-007', name: 'Vakbondscontributie', category: 'overig-notk', description: 'Bijdrage aan vakbondslidmaatschap', calculation: 'Vast bedrag per jaar (fiscaal aftrekbaar)', mandatory: false },
  { id: 'comp-41', setuCode: 'OV-008', name: 'Sociaal fonds bijdrage', category: 'overig-notk', description: 'Werkgeversbijdrage aan O&O-fonds of sociaal fonds', calculation: 'Percentage van loonsom', mandatory: false },
  { id: 'comp-42', setuCode: 'OV-009', name: 'Bovenwettelijke vakantiedagen', category: 'overig-notk', description: 'Extra vakantiedagen bovenop wettelijk minimum (20 dagen)', calculation: 'Aantal dagen x dagwaarde', mandatory: false },
  { id: 'comp-43', setuCode: 'OV-010', name: 'ATV/ADV dagen', category: 'overig-notk', description: 'Arbeidstijdverkorting of arbeidsduurverkorting dagen', calculation: 'Aantal roostervrije dagen per jaar', mandatory: false },
  { id: 'comp-44', setuCode: 'OV-011', name: 'Cao-overgangsregeling', category: 'overig-notk', description: 'Tijdelijke compensatieregeling bij CAO-wijziging', calculation: 'Conform overgangsbepalingen', mandatory: false },
  { id: 'comp-45', setuCode: 'OV-012', name: 'Duurzame inzetbaarheid budget', category: 'overig-notk', description: 'Budget voor duurzame inzetbaarheid (vitaliteit, ontwikkeling)', calculation: 'Vast bedrag per jaar per medewerker', mandatory: false },
]
