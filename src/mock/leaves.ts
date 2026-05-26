/**
 * Verlof-categorieën — seed-data voor Smart Form stap 11 (Verlof),
 * secties D (Bijzonder verlof) en E (Aanvullend WAZO).
 *
 * Bewust gescheiden van `allowances` / `compensations` / `bonuses`:
 * verlof-cards hebben hun eigen detail-velden — `daysAmount` (aantal
 * dagen of "in overleg"), `paymentPct` (percentage doorbetaling),
 * `requiresOverleg` (vlag voor het rouwverlof-pattern), en géén
 * eurobedragen of ankerdatum.
 *
 * Sectie A (vakantiedagen), B (ADV), C (feestdagen) en F (collectieve
 * sluiting) zijn structuur-vast en leven in `page-definitions.ts` als
 * gewone `SmartFormField`s.
 */
import type { SourceId } from '@/types/smart-form'

/** Eenheid voor een verlof-bedrag. `'overleg'` dekt rouwverlof e.d. */
export type LeaveUnit = 'dagen' | 'uren' | 'weken' | 'overleg'

export interface LeaveSeed {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  /** SETU/SUGB-code — pre-gemapt voor de loonpakket-export. */
  typeCode: string
  initialVariant: 'found' | 'not-found'
  /** Letterlijke tekst uit brondocument (voor citaatblok). */
  sourceText?: string
}

/**
 * 11 verlof-cards: 7 type-A (gevonden in handboek §2.2.5) + 4 type-B
 * (WAZO-aanvullingen — niet aangetroffen in de documenten).
 *
 * Volgorde volgt de prompt: bijzonder verlof eerst, daarna WAZO.
 * UI rendert ze in twee aparte secties (`PDetailSection`).
 */
export const leaveSeeds: LeaveSeed[] = [
  // ── Sectie D — Bijzonder verlof (type-A) ─────────────────────────
  {
    id: 'huwelijk',
    title: 'Huwelijk',
    summary: '2 dagen, 100% doorbetaald',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Bij huwelijk of geregistreerd partnerschap heeft de werknemer recht op 2 dagen bijzonder verlof met behoud van salaris.',
  },
  {
    id: 'jubilea',
    title: 'Jubilea',
    summary: 'Eigen jubileum: zie p9',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Bij een 12,5-, 25- of 40-jarig dienstjubileum ontvangt de werknemer 1 dag bijzonder verlof.',
  },
  {
    id: 'palliatief',
    title: 'Palliatief verlof',
    summary: 'Conform handboek',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Palliatief verlof wordt toegekend voor de verzorging van een terminaal zieke naaste. De duur wordt in overleg met de leidinggevende bepaald.',
  },
  {
    id: 'overlijden',
    title: 'Overlijden / begrafenis',
    summary: 'Conform handboek',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Bij overlijden van een directe familielid (partner, kind, ouder) heeft de werknemer recht op 4 dagen bijzonder verlof. Bij overlijden van overige familie 1 dag.',
  },
  {
    id: 'rouw',
    title: 'Rouwverlof',
    summary: 'Vanaf dag van overlijden, in overleg',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Aanvullend rouwverlof kan in overleg met de leidinggevende worden toegekend, afhankelijk van de persoonlijke situatie.',
  },
  {
    id: 'calamiteiten',
    title: 'Calamiteitenverlof',
    summary: 'Conform handboek',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Bij onvoorziene calamiteiten (bijv. gesprongen waterleiding, acute ziekte kind) heeft de werknemer recht op de noodzakelijke tijd om maatregelen te treffen, met behoud van salaris.',
  },
  {
    id: 'kortdurend-zorg',
    title: 'Kortdurend zorgverlof',
    summary: 'Conform handboek + WAZO',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.5' },
    typeCode: '',
    initialVariant: 'found',
    sourceText: 'Kortdurend zorgverlof conform WAZO met 100% doorbetaling (i.p.v. wettelijk 70%). Maximaal 2 weken per jaar.',
  },

  // ── Sectie E — Aanvullend WAZO (type-B) ──────────────────────────
  // De 4 wettelijke WAZO-categorieën waarop een werkgever boven het
  // wettelijke minimum kan aanvullen. ABC heeft hier niets specifieks
  // over opgenomen — de bron-tekst is in v1.1 "vrije tekst" en wordt
  // hier vervangen door 4 expliciete cards met pre-conclusie.
  {
    id: 'wazo-geboorte',
    title: 'Aanvullend geboorteverlof',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'WZ010',
    initialVariant: 'not-found',
  },
  {
    id: 'wazo-ouderschap',
    title: 'Aanvullend ouderschapsverlof',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'WZ020',
    initialVariant: 'not-found',
  },
  {
    id: 'wazo-zwangerschap',
    title: 'Aanvulling zwangerschapsverlof',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'WZ030',
    initialVariant: 'not-found',
  },
  {
    id: 'wazo-adoptie',
    title: 'Aanvulling adoptie- / pleegzorgverlof',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'WZ040',
    initialVariant: 'not-found',
  },
]
