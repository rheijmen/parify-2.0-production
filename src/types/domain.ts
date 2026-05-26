import type { UserRole, TenantScope } from './roles'

export type AvpStatus = 'concept' | 'uitvraag-verstuurd' | 'in-behandeling' | 'klaar-voor-ondertekening' | 'getekend' | 'verlopen'
export type MavpStatus = 'concept' | 'wacht-op-bevestiging' | 'actief' | 'getekend' | 'beeindigd'
export type CompanyLabel = 'maintec' | 'tecforce'
export type ComponentCategory = 'basistarief' | 'declaratie' | 'separate-facturatie' | 'overig-notk'
export type NotificationCategory = 'reminder' | 'cao-change' | 'payout-moment' | 'aging'

/**
 * Een Parify-gebruiker. Tenancy wordt gemodelleerd via twee velden:
 *
 *  - `tenantScope` — op welke laag deze user opereert (platform /
 *    holding / label / customer). Volgt uit `roleScopes[role]` en
 *    is hier opgeslagen voor query- en UI-gemak.
 *  - `company` — alleen gevuld voor `label`-gescopte rollen
 *    (team-manager, am) en voor klant-gebruikers (label van hun AM,
 *    bepaalt de huisstijl in het portaal). Holding- en
 *    platform-rollen hebben **geen** `company`.
 */
export interface User {
  id: string
  name: string
  initials: string
  email: string
  role: UserRole
  tenantScope: TenantScope
  company?: CompanyLabel
  /** Optioneel — voor klant-gebruikers de organisatie waar ze toe horen.
   *  Eén klant-organisatie heeft N gebruikers (R7). */
  customerOrgId?: string
  avatar?: string
}

export interface Customer {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  company: CompanyLabel
  status: 'actief' | 'inactief'
  assignedAM: string
  caoId?: string
  caoName?: string
  createdAt: string
}

export interface AVP {
  id: string
  customerId: string
  customerName: string
  version: string
  status: AvpStatus
  caoName: string
  createdBy: string
  createdAt: string
  expiresAt: string
  signedAt?: string
  signedBy?: string
  completeness: number
  components: string[]
}

export interface MAVP {
  id: string
  avpId: string
  customerId: string
  customerName: string
  workerName: string
  workerFunction: string
  placementDate: string
  status: MavpStatus
  version: string
  createdBy: string
  createdAt: string
  signedAt?: string
  hourlyRate?: number
  components: MavpComponentValue[]
}

export interface MavpComponentValue {
  componentId: string
  name: string
  category: ComponentCategory
  value: string
  unit: string
  active: boolean
}

export interface SalaryComponent {
  id: string
  setuCode: string
  name: string
  category: ComponentCategory
  description: string
  calculation: string
  mandatory: boolean
}

export interface Notification {
  id: string
  category: NotificationCategory
  title: string
  description: string
  createdAt: string
  read: boolean
  linkRoute?: string
  linkLabel?: string
}

export interface Tenant {
  id: string
  name: string
  labels: CompanyLabel[]
  userCount: number
  avpCount: number
  status: 'actief' | 'inactief'
}

export interface CheatScenario {
  id: string
  role: UserRole
  label: string
  description: string
  route: string
  queryParams?: Record<string, string>
  icon: string
  /**
   * Optioneel: pin het scenario aan een specifieke user. Wanneer
   * gezet, gebruikt `auth.login()` deze user in plaats van de eerste
   * matchende rol-user. Handig voor demo-scenarios met een vaste
   * persona (bv. Susanna Linker bij ABC Metaal in het Smart Form).
   */
  userId?: string
}

export interface WizardStepDef {
  id: string
  label: string
  description: string
  icon: string
}

/**
 * Sub-rol binnen één klant-organisatie. Mapt 1-op-1 op de
 * customer-* UserRoles in `roles.ts` (zie Roles & Rights §2):
 *   - 'customer-admin'  — Klantcontactpersoon (beheert eigen org)
 *   - 'customer-signer' — Tekenbevoegd
 *   - 'customer-user'   — Vult dossiers in, kan niet tekenen
 */
export type ClientRole = 'customer-admin' | 'customer-signer' | 'customer-user'

export interface ClientContact {
  id: string
  customerId: string
  name: string
  email: string
  phone: string
  role: ClientRole
  isActive: boolean
}

export interface EmployeeDossier {
  id: string
  customerId: string
  workerName: string
  workerFunction: string
  hoursPerWeek?: number
  dateOfBirth: string
  yearsExperience: number
  placementDate: string
  /** M-AVP status: niet-geopend | niet-getekend | getekend | opnieuw-valideren */
  mavpStatus?: 'niet-geopend' | 'niet-getekend' | 'getekend' | 'opnieuw-valideren'
  /** Plaatsingsstatus: in-voorbereiding | bevestigd | actief | beëindigd | geannuleerd | archived */
  placementStatus?: 'in-voorbereiding' | 'bevestigd' | 'actief' | 'beëindigd' | 'geannuleerd' | 'archived'
  /** Startdatum plaatsing (null = onbekend) */
  placementStartDate?: string | null
  /** Einddatum plaatsing (null = open-ended) */
  placementEndDate?: string | null
  cvFileName?: string
  cvFileSize?: string
  cvUploadDate?: string
  personalDocuments: PersonalDocument[]
}

export interface PersonalDocument {
  id: string
  fileName: string
  fileSize: string
  type: string
  uploadDate: string
}

/** Klant-geupload document (voor AM inbox) */
export interface CustomerUpload {
  id: string
  customerId: string
  fileName: string
  fileSize: string
  uploadDate: string
  category: 'arbeidsvoorwaarden' | 'medewerker' | 'anders'
  /** Alleen ingevuld als category = 'medewerker' — kan meerdere medewerkers bevatten */
  employeeIds?: string[]
  /** Alleen ingevuld als category = 'anders' */
  toelichting?: string
  status: 'pending' | 'processed'
}

/** Document-type in Dossiercentrum */
export type DossierDocumentType = 'parify-docs' | 'upload'

/** Status voor Parify Docs (AVP/M-AVP) */
export type ParifyDocStatus = 'niet-geopend' | 'niet-getekend' | 'getekend' | 'opnieuw-valideren'

/** Status voor Uploads */
export type UploadDocStatus = 'wacht-op-beoordeling' | 'beschikbaar' | 'geupload'

/** Gecombineerde document-status */
export type DossierDocumentStatus = ParifyDocStatus | UploadDocStatus

export interface DossierDocument {
  id: string
  customerId: string
  /** Documentnaam zoals getoond in DOCUMENT-kolom */
  fileName: string
  /** Type: Parify Docs of Upload */
  type: DossierDocumentType
  /** Gekoppelde entiteit (klantnaam of medewerker-voornaam) */
  linkedTo: string
  /** Datum toevoeging aan dossier (ISO string) */
  uploadDate: string
  /** Status per vocabulair briefing §4 */
  status: DossierDocumentStatus
  /** Optioneel: medewerker-id voor filtering */
  employeeId?: string
  /** Of document ouder is dan 12 maanden (archief) */
  isArchived: boolean
}

export interface PortalNotification {
  id: string
  type: 'cascade' | 'informational'
  title: string
  description: string
  createdAt: string
  read: boolean
  impactCount?: number
  actionRoute?: string
}

export interface PortalAction {
  id: string
  urgency: 'danger' | 'warning' | 'info'
  title: string
  description: string
  actionLabel: string
  actionRoute: string
}

export type DocumentCategory = 'bron' | 'structuur' | 'regeling' | 'individueel' | 'onbekend'

export type AnalysisStatus = 'uploading' | 'analyzing' | 'classified' | 'needs-classification'

export interface DetectedInfo {
  label: string
  value: string
  source: string
}

export interface AnalyzedDocument {
  id: string
  fileName: string
  fileSize: string
  fileFormat: string
  type: string
  category: DocumentCategory
  analysisStatus: AnalysisStatus
  version?: string
  validFrom?: string
  validUntil?: string
  linkedTo: string
  caoReference?: string
  detectedInfo: DetectedInfo[]
  uploadDate: string
}

// Smart Document Analyse Flow
export type SugbVersion = 'v1-pdf' | 'v2-web' | 'unknown'

export interface SugbAnalysis {
  version: SugbVersion
  detectedCao: string | null
  hasPension: boolean
  missingDocuments: string[]
}

export interface CaoMatch {
  id: string
  name: string
  validFrom: string
  validUntil: string
  source: 'sugb-detected' | 'manual'
}

export interface AnalysisFlowState {
  sugbAnalysis: SugbAnalysis | null
  selectedCao: CaoMatch | null
  caoConfirmed: boolean
  pensionChoice: 'uploaded' | 'selected' | 'none' | null
  selectedPension: string | null
  finalConfirmed: boolean
}

export interface DossierConcept {
  id: string
  customerId: string
  status: 'concept' | 'compleet'
  documents: AnalyzedDocument[]
  createdAt: string
  updatedAt: string
  reminderAt?: string
}
