import type { SourceId } from '@/types/smart-form'

export type SourceKind =
  | 'cao'
  | 'handboek'
  | 'reglement'
  | 'upload'
  | 'extern'
  | 'kvk'

export interface SmartFormSource {
  id: SourceId
  /** Korte label voor in de POriginChip. */
  labelKort: string
  /** Volledige naam voor in de slide-over header. */
  labelLang: string
  kind: SourceKind
  /** Datum waarop de bron geldend is. */
  geldendOp?: string
  /** URL naar het origineel — placeholder in demo. */
  url?: string
}

export const smartFormSources: Record<SourceId, SmartFormSource> = {
  'cao-mt-2026': {
    id: 'cao-mt-2026',
    labelKort: 'CAO M&T',
    labelLang: 'CAO Metaal & Techniek 2026',
    kind: 'cao',
    geldendOp: '2026-01-01',
  },
  'handboek-abc-2025': {
    id: 'handboek-abc-2025',
    labelKort: 'Handboek ABC',
    labelLang: 'ABC Metaal B.V. — Personeelshandboek 2025',
    kind: 'handboek',
    geldendOp: '2025-04-01',
  },
  'mobiel-abc-2025': {
    id: 'mobiel-abc-2025',
    labelKort: 'Mobiliteit ABC',
    labelLang: 'ABC Metaal B.V. — Mobiliteitsregeling 2025',
    kind: 'reglement',
    geldendOp: '2025-04-01',
  },
  'pmt-reglement-2026': {
    id: 'pmt-reglement-2026',
    labelKort: 'PMT-reglement',
    labelLang: 'Pensioenfonds Metaal & Techniek — Reglement 2026',
    kind: 'reglement',
    geldendOp: '2026-01-01',
  },
  'sugb-v11-upload': {
    id: 'sugb-v11-upload',
    labelKort: 'AVP v1.1 (upload)',
    labelLang: 'Bestaande AVP v1.1 — geüpload door klant',
    kind: 'upload',
    geldendOp: '2024-01-01',
  },
  // Auto-extract van het KvK-handelsregister tijdens de Gather &
  // Analyze-fase. Gebruikt door velden in stap 1 (Algemeen) die
  // bedrijfsidentificatie bevestigen — bedrijfsnaam, KvK-nummer,
  // sector. De gebruiker heeft deze gegevens al gezien in de gather
  // en kan ze hier opnieuw inspecteren via de origin-chip.
  'kvk-extract': {
    id: 'kvk-extract',
    labelKort: 'KvK-uittreksel',
    labelLang: 'Kamer van Koophandel — handelsregister-uittreksel',
    kind: 'kvk',
    geldendOp: '2026-08-01',
  },
}

export function sourceLabel(id: SourceId): string {
  return smartFormSources[id]?.labelKort ?? id
}
