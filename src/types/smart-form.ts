/**
 * Types voor de cooperatieve AVP Smart Form-flow.
 *
 * Bron van waarheid voor naamgeving: prompt 00 (foundation).
 * Volgt Roles & Rights v0.2.0 voor klantrol-namen.
 */

export type FieldStatus =
  | 'unset'      // veld is nog niet ingevuld én geen bron beschikbaar
  | 'prefilled'  // pre-filled vanuit bron (handboek/CAO/upload)
  | 'gap'        // ontbrak in v1.1 upload of in de bron
  | 'edited'     // door gebruiker gewijzigd t.o.v. de bronwaarde
  | 'confirmed'  // door gebruiker bevestigd zoals het was
  | 'na'         // gemarkeerd als niet van toepassing

export type SourceId =
  | 'cao-mt-2026'
  | 'handboek-abc-2025'
  | 'mobiel-abc-2025'
  | 'pmt-reglement-2026'
  | 'sugb-v11-upload'
  | 'kvk-extract'

export interface FieldOrigin {
  source: SourceId
  /** Verwijzing naar de plek in de bron, bv. 'art. 33a', '§2.4.3'. */
  ref: string
  /** Letterlijke brontekst voor de PSlideOver. */
  snippet?: string
}

export interface SmartFormField {
  /** Unieke key, bv. `p1.companyName`. */
  id: string
  pageId: number
  status: FieldStatus
  value: unknown
  origin?: FieldOrigin
  /** True als dit veld ontbrak in de v1.1 upload (gap-detectie). */
  isGap?: boolean
  notes?: string
}

export interface PageState {
  id: number
  title: string
  status: 'unseen' | 'inProgress' | 'confirmed'
  /** Veld-ids die nog een keuze nodig hebben (gap of unset). */
  openItemIds: string[]
}

export interface AvpSigner {
  name: string
  email: string
  role: 'Eigenaar' | 'Algemeen Directeur' | 'HR-manager' | string
}
