import type { Scenario } from '@/stores/demo-control'
import type { AVP } from '@/types'

/**
 * Demo Scenarios — Complete mock data configurations per customer scenario
 * Per spec: docs/2026-05-26-inlener-demo-scenarios.md
 * 
 * Each scenario includes:
 * - inboxItems: Inbox acties/meldingen per scenario
 * - dossierItems: Documenten voor dossiercentrum
 * - employees/mavpList/plaatsingList: Medewerker data
 * - searchResults: Zoekresultaten hints per scope
 */

// ── Types ─────────────────────────────────────────────────────────────

export interface InboxItem {
  id: string
  title: string
  subtitle?: string
  type: 'action' | 'status' | 'notification'
  actionLabel: string
  actionRoute: string
  forRoles?: ('customer-user' | 'customer-admin' | 'customer-signer')[]
  urgent?: boolean
}

export interface DossierItem {
  id: string
  fileName: string
  type: 'avp' | 'm-avp' | 'cv' | 'upload'
  linkedTo: string
  uploadDate: string
  status: 'Getekend' | 'Niet getekend' | 'Beschikbaar' | 'In behandeling' | 'Gearchiveerd'
  isArchived?: boolean
}

export interface Employee {
  id: string
  name: string
  dateOfBirth: string
  function: string
  hours?: string
  mavpStatus?: 'getekend' | 'niet-getekend' | 'niet-geopend'
  mavpVersion?: string
  placementStatus?: 'Start plaatsing' | 'Plaatsing actief' | 'Einde plaatsing'
  startDate?: string
  endDate?: string
}

// ── Base employees (shared across scenarios) ──────────────────────────

const baseEmployees: Employee[] = [
  { id: 'ed-001', name: 'Karim', dateOfBirth: '12-07-1989', function: 'Elektromonteur', hours: '38 uur/week' },
  { id: 'ed-002', name: 'Anouk', dateOfBirth: '03-04-1994', function: 'Operator', hours: '32 uur/week' },
  { id: 'ed-003', name: 'Bram', dateOfBirth: '21-09-1981', function: 'Monteur', hours: '40 uur/week' },
  { id: 'ed-004', name: 'Nolian', dateOfBirth: '18-02-2001', function: 'Logistiek', hours: '36 uur/week' },
  { id: 'ed-005', name: 'Yasmine', dateOfBirth: '05-11-1997', function: 'Administratief medewerker', hours: '32 uur/week' },
]

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 1: AVP Request Open
// ══════════════════════════════════════════════════════════════════════
export const avpRequestOpenData = {
  avpStatus: 'concept' as AVP['status'],
  avpIsSigned: false,
  mavpsAvailable: false,
  
  inboxItems: [
    {
      id: 'inbox-avp-invullen',
      title: 'AVP invullen',
      subtitle: 'Vul het arbeidsvoorwaardenprofiel in om te starten',
      type: 'action' as const,
      actionLabel: 'Open AVP',
      actionRoute: '/portal/avp',
      forRoles: ['customer-user', 'customer-admin'] as const,
      urgent: true,
    },
  ] as InboxItem[],
  
  dossierItems: [
    // No AVP document yet, only possible uploads
  ] as DossierItem[],
  
  employees: baseEmployees.map(e => ({
    ...e,
    mavpStatus: 'niet-geopend' as const,
  })),
  
  mavpEmptyStateMessage: 'M-AVPs zijn beschikbaar zodra het AVP is getekend.',
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 2: AVP Ready For Signing
// ══════════════════════════════════════════════════════════════════════
export const avpReadyForSigningData = {
  avpStatus: 'klaar-voor-ondertekening' as AVP['status'],
  avpIsSigned: false,
  mavpsAvailable: false,
  
  inboxItems: [
    {
      id: 'inbox-avp-wacht',
      title: 'AVP wacht op ondertekening door Tonnie van Dijk',
      subtitle: 'Het AVP is klaar en wacht op ondertekening',
      type: 'status' as const,
      actionLabel: 'Bekijk AVP',
      actionRoute: '/portal/avp',
      forRoles: ['customer-user', 'customer-admin'] as const,
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-20',
      status: 'Niet getekend',
    },
  ] as DossierItem[],
  
  employees: baseEmployees.map(e => ({
    ...e,
    mavpStatus: 'niet-geopend' as const,
  })),
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 3: Signer Action (Tonnie)
// ══════════════════════════════════════════════════════════════════════
export const signerActionData = {
  avpStatus: 'klaar-voor-ondertekening' as AVP['status'],
  avpIsSigned: false,
  signerRole: 'signing-authority',
  canSign: true,
  
  inboxItems: [
    {
      id: 'inbox-avp-ondertekenen',
      title: 'AVP ondertekenen',
      subtitle: 'Het AVP is klaar voor ondertekening',
      type: 'action' as const,
      actionLabel: 'Ondertekenen',
      actionRoute: '/portal/avp',
      forRoles: ['customer-signer'] as const,
      urgent: true,
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-20',
      status: 'Niet getekend',
    },
  ] as DossierItem[],
  
  employees: [],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 4: AVP Signed
// ══════════════════════════════════════════════════════════════════════
export const avpSignedData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  avpVersion: 'v2.0',
  avpArchiveVersion: 'v1.0',
  mavpsAvailable: true,
  
  inboxItems: [
    {
      id: 'inbox-avp-getekend',
      title: 'AVP getekend',
      subtitle: 'Het AVP is ondertekend en actief',
      type: 'notification' as const,
      actionLabel: 'Bekijk AVP',
      actionRoute: '/portal/avp',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-avp-v1',
      fileName: 'ABC Metaal B.V. - AVP v1.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2025-06-15',
      status: 'Gearchiveerd',
      isArchived: true,
    },
  ] as DossierItem[],
  
  mavpList: baseEmployees.map(e => ({
    ...e,
    mavpStatus: 'niet-geopend' as const,
    mavpVersion: 'v1.1',
  })),
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 5: M-AVPs Open
// ══════════════════════════════════════════════════════════════════════
export const mavpsOpenData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [
    {
      id: 'inbox-mavp-karim',
      title: 'M-AVP Karim staat klaar',
      subtitle: 'Controleer en onderteken de M-AVP',
      type: 'action' as const,
      actionLabel: 'Open M-AVP',
      actionRoute: '/portal/medewerker/ed-001',
      urgent: true,
    },
    {
      id: 'inbox-mavp-anouk',
      title: 'M-AVP Anouk nog niet geopend',
      subtitle: 'Open de M-AVP om te starten',
      type: 'action' as const,
      actionLabel: 'Open M-AVP',
      actionRoute: '/portal/medewerker/ed-002',
    },
    {
      id: 'inbox-mavp-yasmine',
      title: 'M-AVP Yasmine nog niet geopend',
      subtitle: 'Open de M-AVP om te starten',
      type: 'action' as const,
      actionLabel: 'Open M-AVP',
      actionRoute: '/portal/medewerker/ed-005',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-24',
      status: 'Niet getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
    {
      id: 'dossier-mavp-bram',
      fileName: 'M-AVP Bram v1.0',
      type: 'm-avp',
      linkedTo: 'Bram',
      uploadDate: '2025-08-10',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-nolian',
      fileName: 'M-AVP Nolian v1.0',
      type: 'm-avp',
      linkedTo: 'Nolian',
      uploadDate: '2025-09-01',
      status: 'Getekend',
    },
  ] as DossierItem[],
  
  mavpList: [
    { ...baseEmployees[0], mavpStatus: 'niet-getekend' as const, mavpVersion: 'v1.1' },
    { ...baseEmployees[1], mavpStatus: 'niet-geopend' as const, mavpVersion: 'v1.1' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[3], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[4], mavpStatus: 'niet-geopend' as const, mavpVersion: 'v1.0' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 6: Karim M-AVP Signed
// ══════════════════════════════════════════════════════════════════════
export const karimMavpSignedData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [
    {
      id: 'inbox-mavp-karim-getekend',
      title: 'M-AVP Karim getekend',
      subtitle: 'De M-AVP is ondertekend',
      type: 'notification' as const,
      actionLabel: 'Bekijk M-AVP',
      actionRoute: '/portal/medewerker/ed-001',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
  ] as DossierItem[],
  
  mavpList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, mavpVersion: 'v1.1' },
    { ...baseEmployees[1], mavpStatus: 'niet-geopend' as const, mavpVersion: 'v1.1' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[3], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[4], mavpStatus: 'niet-geopend' as const, mavpVersion: 'v1.0' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 7: Karim Start Placement
// ══════════════════════════════════════════════════════════════════════
export const karimStartPlacementData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [
    {
      id: 'inbox-karim-start',
      title: 'Karim start plaatsing',
      subtitle: 'Plaatsing start op 01-02-2026',
      type: 'notification' as const,
      actionLabel: 'Bekijk plaatsing',
      actionRoute: '/portal/medewerker/ed-001',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
  ] as DossierItem[],
  
  plaatsingList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, placementStatus: 'Start plaatsing' as const, startDate: '2026-02-01' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-09-01' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-07-01' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 8: Karim Placement Active
// ══════════════════════════════════════════════════════════════════════
export const karimPlacementActiveData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [] as InboxItem[], // Geen actie nodig
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
  ] as DossierItem[],
  
  plaatsingList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2026-02-01' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-09-01' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-07-01' },
  ] as Employee[],
  
  karimPlacementDetails: {
    status: 'Plaatsing actief',
    hours: '38 uur/week',
    startDate: '2026-02-01',
  },
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 9: Karim End Placement
// ══════════════════════════════════════════════════════════════════════
export const karimEndPlacementData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [
    {
      id: 'inbox-karim-einde',
      title: 'Karim einde plaatsing',
      subtitle: 'Plaatsing eindigt op 31-05-2026',
      type: 'notification' as const,
      actionLabel: 'Bekijk plaatsing',
      actionRoute: '/portal/medewerker/ed-001',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
  ] as DossierItem[],
  
  plaatsingList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, placementStatus: 'Einde plaatsing' as const, startDate: '2026-02-01', endDate: '2026-05-31' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-09-01' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-07-01' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 10: Document Under Review
// ══════════════════════════════════════════════════════════════════════
export const documentUnderReviewData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [
    {
      id: 'inbox-doc-review',
      title: 'Personeelshandboek aangeleverd',
      subtitle: 'Document is in behandeling bij TecqGroep',
      type: 'status' as const,
      actionLabel: 'Bekijk melding',
      actionRoute: '/portal/dossiercentrum',
    },
  ] as InboxItem[],
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-handboek',
      fileName: 'Personeelshandboek ABC Metaal',
      type: 'upload',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-26',
      status: 'In behandeling',
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
  ] as DossierItem[],
  
  recentUpload: {
    name: 'Personeelshandboek ABC Metaal',
    uploadDate: '2026-05-26',
    status: 'In behandeling',
  },
  
  plaatsingList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2026-02-01' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-09-01' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-07-01' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// SCENARIO 11: All Clear
// ══════════════════════════════════════════════════════════════════════
export const allClearData = {
  avpStatus: 'getekend' as AVP['status'],
  avpIsSigned: true,
  
  inboxItems: [] as InboxItem[], // Leeg = geen open acties
  inboxEmptyState: true,
  inboxEmptyMessage: 'Geen open acties. Je kunt documenten bekijken of iets aanleveren aan TecqGroep.',
  
  dossierItems: [
    {
      id: 'dossier-avp-v2',
      fileName: 'ABC Metaal B.V. - AVP v2.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2026-05-22',
      status: 'Getekend',
    },
    {
      id: 'dossier-avp-v1',
      fileName: 'ABC Metaal B.V. - AVP v1.0',
      type: 'avp',
      linkedTo: 'ABC Metaal B.V.',
      uploadDate: '2025-06-15',
      status: 'Gearchiveerd',
      isArchived: true,
    },
    {
      id: 'dossier-mavp-karim',
      fileName: 'M-AVP Karim v1.1',
      type: 'm-avp',
      linkedTo: 'Karim',
      uploadDate: '2026-05-26',
      status: 'Getekend',
    },
    {
      id: 'dossier-cv-karim',
      fileName: 'CV Karim',
      type: 'cv',
      linkedTo: 'Karim',
      uploadDate: '2026-05-20',
      status: 'Beschikbaar',
    },
    {
      id: 'dossier-mavp-anouk',
      fileName: 'M-AVP Anouk v1.0',
      type: 'm-avp',
      linkedTo: 'Anouk',
      uploadDate: '2025-10-01',
      status: 'Getekend',
    },
    {
      id: 'dossier-mavp-bram',
      fileName: 'M-AVP Bram v1.0',
      type: 'm-avp',
      linkedTo: 'Bram',
      uploadDate: '2025-08-10',
      status: 'Getekend',
    },
  ] as DossierItem[],
  
  plaatsingList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2026-02-01' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-09-01' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, placementStatus: 'Plaatsing actief' as const, startDate: '2025-07-01' },
  ] as Employee[],
  
  mavpList: [
    { ...baseEmployees[0], mavpStatus: 'getekend' as const, mavpVersion: 'v1.1' },
    { ...baseEmployees[1], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[2], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[3], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
    { ...baseEmployees[4], mavpStatus: 'getekend' as const, mavpVersion: 'v1.0' },
  ] as Employee[],
}

// ══════════════════════════════════════════════════════════════════════
// GET SCENARIO DATA
// ══════════════════════════════════════════════════════════════════════

export type ScenarioData = typeof avpRequestOpenData | typeof avpReadyForSigningData | typeof signerActionData | 
  typeof avpSignedData | typeof mavpsOpenData | typeof karimMavpSignedData | 
  typeof karimStartPlacementData | typeof karimPlacementActiveData | typeof karimEndPlacementData |
  typeof documentUnderReviewData | typeof allClearData

const scenarioMap: Record<Scenario, ScenarioData | Record<string, never>> = {
  'avp-request-open': avpRequestOpenData,
  'avp-ready-for-signing': avpReadyForSigningData,
  'signer-action': signerActionData,
  'avp-signed': avpSignedData,
  'mavps-open': mavpsOpenData,
  'karim-mavp-signed': karimMavpSignedData,
  'karim-start-placement': karimStartPlacementData,
  'karim-placement-active': karimPlacementActiveData,
  'karim-end-placement': karimEndPlacementData,
  'document-under-review': documentUnderReviewData,
  'all-clear': allClearData,
  // Internal scenarios (not yet implemented)
  'am-assisted': {},
  'cao-change': {},
  'hr-review': {},
  'tm-fiat': {},
  'cw-mapping': {},
}

export function getScenarioData(scenario: Scenario): ScenarioData | Record<string, never> {
  return scenarioMap[scenario] || {}
}

/**
 * Get inbox items for a scenario, optionally filtered by role
 */
export function getInboxItems(scenario: Scenario, role?: string): InboxItem[] {
  const data = getScenarioData(scenario)
  if (!('inboxItems' in data) || !data.inboxItems) return []
  
  if (!role) return data.inboxItems
  
  return data.inboxItems.filter(item => 
    !item.forRoles || item.forRoles.includes(role as any)
  )
}

/**
 * Get dossier items for a scenario
 */
export function getDossierItems(scenario: Scenario, includeArchived = false): DossierItem[] {
  const data = getScenarioData(scenario)
  if (!('dossierItems' in data) || !data.dossierItems) return []
  
  if (includeArchived) return data.dossierItems
  return data.dossierItems.filter(item => !item.isArchived)
}

/**
 * Get employees/mavpList/plaatsingList for a scenario
 */
export function getEmployees(scenario: Scenario): Employee[] {
  const data = getScenarioData(scenario)
  if ('plaatsingList' in data && data.plaatsingList) return data.plaatsingList
  if ('mavpList' in data && data.mavpList) return data.mavpList
  if ('employees' in data && data.employees) return data.employees
  return []
}
