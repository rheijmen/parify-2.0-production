import type { ClientContact, EmployeeDossier, DossierDocument, PortalNotification, PortalAction } from '@/types'

export const mockClientContacts: ClientContact[] = [
  { id: 'cc-001', customerId: 'c-001', name: 'Susanna Linker', email: 's.linker@abcmetaal.com', phone: '030-2345678', role: 'customer-admin', isActive: true },
  { id: 'cc-002', customerId: 'c-001', name: 'Jan Willem de Boer', email: 'jw.deboer@abcmetaal.com', phone: '030-2345679', role: 'customer-signer', isActive: true },
  { id: 'cc-003', customerId: 'c-001', name: 'Petra Smit', email: 'p.smit@abcmetaal.com', phone: '030-2345680', role: 'customer-user', isActive: true },
]

export const mockEmployeeDossiers: EmployeeDossier[] = [
  {
    id: 'ed-001', customerId: 'c-001', workerName: 'Karim', workerFunction: 'Elektromonteur',
    hoursPerWeek: 38,
    dateOfBirth: '1989-07-12', yearsExperience: 8, placementDate: '2025-07-01',
    mavpStatus: 'niet-getekend',
    placementStatus: 'actief',
    placementStartDate: '2025-07-01',
    placementEndDate: null,
    cvFileName: 'CV-Karim-Elektromonteur.pdf', cvFileSize: '2.8 KB', cvUploadDate: '2025-06-25',
    personalDocuments: [],
  },
  {
    id: 'ed-002', customerId: 'c-001', workerName: 'Anouk', workerFunction: 'Operator',
    hoursPerWeek: 32,
    dateOfBirth: '1994-04-03', yearsExperience: 4, placementDate: '2025-09-01',
    mavpStatus: 'niet-geopend',
    placementStatus: 'actief',
    placementStartDate: '2025-09-01',
    placementEndDate: '2026-08-31',
    cvFileName: 'CV-Anouk-Operator.pdf', cvFileSize: '3.1 KB', cvUploadDate: '2025-08-28',
    personalDocuments: [],
  },
  {
    id: 'ed-003', customerId: 'c-001', workerName: 'Bram', workerFunction: 'Monteur',
    hoursPerWeek: 40,
    dateOfBirth: '1981-09-21', yearsExperience: 12, placementDate: '2026-02-01',
    mavpStatus: 'getekend',
    placementStatus: 'bevestigd',
    placementStartDate: null,
    placementEndDate: null,
    cvFileName: 'CV-Bram-Monteur.pdf', cvFileSize: '1.9 KB', cvUploadDate: '2026-01-28',
    personalDocuments: [],
  },
  {
    id: 'ed-004', customerId: 'c-001', workerName: 'Nolian', workerFunction: 'Logistiek',
    hoursPerWeek: 24,
    dateOfBirth: '2001-02-18', yearsExperience: 2, placementDate: '2026-03-15',
    mavpStatus: 'getekend',
    placementStatus: 'in-voorbereiding',
    placementStartDate: null,
    placementEndDate: null,
    cvFileName: 'CV-Nolian-Logistiek.pdf', cvFileSize: '2.4 KB', cvUploadDate: '2026-03-10',
    personalDocuments: [],
  },
  {
    id: 'ed-005', customerId: 'c-001', workerName: 'Yasmine', workerFunction: 'Administratief medewerker',
    hoursPerWeek: 36,
    dateOfBirth: '1997-11-05', yearsExperience: 5, placementDate: '2026-01-10',
    mavpStatus: 'niet-geopend',
    placementStatus: 'beëindigd',
    placementStartDate: '2025-03-01',
    placementEndDate: '2026-02-28',
    cvFileName: 'CV-Yasmine-Administratief.pdf', cvFileSize: '2.1 KB', cvUploadDate: '2026-01-08',
    personalDocuments: [],
  },
]

export const mockDossierDocuments: DossierDocument[] = [
  // Demo-set per briefing §6 — 8 documenten
  {
    id: 'dd-001',
    customerId: 'c-001',
    fileName: 'ABC Metaal - AVP - v2.0',
    type: 'parify-docs',
    linkedTo: 'ABC Metaal',
    uploadDate: '2026-10-23',
    status: 'getekend',
    isArchived: false,
  },
  {
    id: 'dd-002',
    customerId: 'c-001',
    fileName: 'Beoordelingsrapport Karim Q1',
    type: 'upload',
    linkedTo: 'Karim',
    employeeId: 'ed-001',
    uploadDate: '2026-05-12',
    status: 'wacht-op-beoordeling',
    isArchived: false,
  },
  {
    id: 'dd-003',
    customerId: 'c-001',
    fileName: 'M-AVP Anouk samenvatting',
    type: 'parify-docs',
    linkedTo: 'Anouk',
    employeeId: 'ed-002',
    uploadDate: '2026-04-24',
    status: 'niet-getekend',
    isArchived: false,
  },
  {
    id: 'dd-004',
    customerId: 'c-001',
    fileName: 'M-AVP Nolian',
    type: 'parify-docs',
    linkedTo: 'Nolian',
    employeeId: 'ed-004',
    uploadDate: '2026-04-12',
    status: 'getekend',
    isArchived: false,
  },
  {
    id: 'dd-005',
    customerId: 'c-001',
    fileName: 'Beoordelingsrapport Q1',
    type: 'upload',
    linkedTo: 'Karim',
    employeeId: 'ed-001',
    uploadDate: '2026-04-12',
    status: 'wacht-op-beoordeling',
    isArchived: false,
  },
  {
    id: 'dd-006',
    customerId: 'c-001',
    fileName: 'Arbeidsovereenkomst Karim',
    type: 'upload',
    linkedTo: 'Karim',
    employeeId: 'ed-001',
    uploadDate: '2026-02-02',
    status: 'beschikbaar',
    isArchived: false,
  },
  {
    id: 'dd-007',
    customerId: 'c-001',
    fileName: 'M-AVP Karim concept',
    type: 'parify-docs',
    linkedTo: 'Karim',
    employeeId: 'ed-001',
    uploadDate: '2026-01-30',
    status: 'niet-getekend',
    isArchived: false,
  },
  {
    id: 'dd-008',
    customerId: 'c-001',
    fileName: 'CV Karim',
    type: 'upload',
    linkedTo: 'Karim',
    employeeId: 'ed-001',
    uploadDate: '2026-01-21',
    status: 'beschikbaar',
    isArchived: false,
  },
  // Extra archief-documenten (ouder dan 12 maanden) voor toggle-demo
  {
    id: 'dd-009',
    customerId: 'c-001',
    fileName: 'ABC Metaal - AVP - v1.0',
    type: 'parify-docs',
    linkedTo: 'ABC Metaal',
    uploadDate: '2025-03-15',
    status: 'getekend',
    isArchived: true,
  },
  {
    id: 'dd-010',
    customerId: 'c-001',
    fileName: 'M-AVP Yasmine samenvatting',
    type: 'parify-docs',
    linkedTo: 'Yasmine',
    employeeId: 'ed-005',
    uploadDate: '2025-02-10',
    status: 'getekend',
    isArchived: true,
  },
]

export const mockPortalNotifications: PortalNotification[] = []

export const mockPortalActions: PortalAction[] = []

export interface PortalInboxItem {
  id: string
  title: string
  description: string
  actionLabel: string
  actionRoute: string
  /** Datum van de melding */
  date: string
  /** Afgevinkt door gebruiker */
  done?: boolean
  /** Prioriteit: lager = urgenter */
  priority?: number
}

/**
 * Klant notificaties — concrete voorbeelden
 * Formaat medewerkers: "Naam (DD-MM-'JJ, Functie)"
 */
export const mockPortalInbox: PortalInboxItem[] = [
  // Urgente acties
  { id: 'pi-001', title: 'M-AVP voor Karim (12-07-\'89, Elektromonteur) wacht op ondertekening', description: 'Actie nodig', actionLabel: 'Open M-AVP', actionRoute: '/portal/medewerkers', date: '2026-05-18', done: false, priority: 1 },
  { id: 'pi-002', title: 'AVP v2.0 is klaar om te tekenen', description: 'Actie nodig', actionLabel: 'Open AVP', actionRoute: '/portal/avp', date: '2026-05-15', done: false, priority: 2 },
  // Informatieve meldingen
  { id: 'pi-003', title: 'M-AVP voor Anouk (03-04-\'94, Operator) is getekend', description: 'Ter info', actionLabel: 'Bekijk M-AVP', actionRoute: '/portal/medewerkers', date: '2026-05-12', done: false, priority: 5 },
  { id: 'pi-004', title: 'Document "Arbeidsreglement 2026.pdf" is verwerkt', description: 'Ter info', actionLabel: 'Bekijk document', actionRoute: '/portal/dossiercentrum', date: '2026-05-10', done: true, priority: 6 },
  { id: 'pi-005', title: 'Plaatsing voor Bram (21-09-\'81, Monteur) start over 7 dagen', description: 'Ter info', actionLabel: 'Bekijk plaatsing', actionRoute: '/portal/medewerkers', date: '2026-05-14', done: false, priority: 4 },
  { id: 'pi-006', title: 'AVP v2.0 is succesvol getekend', description: 'Ter info', actionLabel: 'Bekijk AVP', actionRoute: '/portal/avp', date: '2026-05-20', done: true, priority: 7 },
]
