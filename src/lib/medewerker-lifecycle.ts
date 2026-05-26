/**
 * Medewerker lifecycle — types & fase-definities.
 *
 * Vijf fases (0-4) met sub-statussen die elk een ander snapshot van
 * de Medewerker-springboard tonen. Geïnspireerd op het TecqGroep-
 * praatstuk (`docs/tecqgroep-demo-medewerker-lifecycle.html` — niet
 * in de repo, alleen als referentie).
 *
 * URL-state: ?fase=N&sub=substatus-id
 *   - Default: fase=3, sub=dossier-vindbaar (huidige situatie Karim)
 *   - Onbekende waarden vallen terug op de defaults van de gekozen fase
 */

export type FaseId = 0 | 1 | 2 | 3 | 4

export interface SubStatus {
  /** Slug, gebruikt in ?sub=... */
  id: string
  /** Label op de pill */
  label: string
  /** Korte uitleg onder/naast de pill */
  description: string
}

export interface Fase {
  id: FaseId
  /** Display-nummer ('0' t/m '4') */
  number: string
  /** Hoofdtitel ('Actief geplaatst') */
  label: string
  /** Eyebrow boven de tegel ('Fase 3') */
  eyebrow: string
  /** Tweede regel in de compact-tegel */
  short: string
  /** Sub-statussen — minstens één per fase */
  subStatuses: SubStatus[]
  /** Speciale styling: AVP-basis (foundation) of gesloten (closed) */
  variant?: 'foundation' | 'closed'
}

export const lifecyclePhases: Fase[] = [
  {
    id: 0,
    number: '0',
    eyebrow: 'Fase 0',
    label: 'AVP-basis',
    short: 'AVP-basis op klantniveau',
    variant: 'foundation',
    subStatuses: [
      {
        id: 'klantbreed',
        label: 'Klantbreed vastgesteld',
        description: 'AVP geldt voor de hele klant; nog geen medewerker-specifieke vertaling.',
      },
      {
        id: 'basis-voor-mavp',
        label: 'Basis voor M-AVP',
        description: 'AVP staat klaar om voor Karim te worden vertaald naar M-AVP.',
      },
    ],
  },
  {
    id: 1,
    number: '1',
    eyebrow: 'Fase 1',
    label: 'M-AVP + CW vastgesteld',
    short: 'M-AVP + CW vastgesteld',
    subStatuses: [
      {
        id: 'mavp-getekend',
        label: 'M-AVP getekend',
        description: 'M-AVP is getekend door de tekenbevoegde van ABC Metaal.',
      },
      {
        id: 'cw-gereed',
        label: 'Componentenwijzer gereed',
        description: 'De Componentenwijzer is gegenereerd en gereed voor commerciële opvolging.',
      },
    ],
  },
  {
    id: 2,
    number: '2',
    eyebrow: 'Fase 2',
    label: 'Plaatsing verwerkt',
    short: 'Plaatsingsbevestiging in Parify',
    subStatuses: [
      {
        id: 'bevestiging-geupload',
        label: 'Bevestiging geüpload',
        description: 'AM heeft de plaatsingsbevestiging als PDF aan Parify toegevoegd.',
      },
      {
        id: 'startdatum-herkend',
        label: 'Startdatum herkend',
        description: 'Parify heeft de ingangsdatum uit het document herkend; plaatsing staat klaar.',
      },
    ],
  },
  {
    id: 3,
    number: '3',
    eyebrow: 'Fase 3 — nu',
    label: 'Actief geplaatst',
    short: 'Actief geplaatst sinds 1-2-2026',
    subStatuses: [
      {
        id: 'dossier-vindbaar',
        label: 'Dossier vindbaar',
        description: 'Alle stukken zijn terugvindbaar in het Dossiercentrum.',
      },
      {
        id: 'tap-beschikbaar',
        label: 'TAP beschikbaar',
        description: 'TAP is gegenereerd of op verzoek opvraagbaar bij Team Manager.',
      },
    ],
  },
  {
    id: 4,
    number: '4',
    eyebrow: 'Fase 4',
    label: 'Uitdienst / gesloten',
    short: 'Plaatsing afgesloten',
    variant: 'closed',
    subStatuses: [
      {
        id: 'uitdienst-extern',
        label: 'Uitdienst extern geregistreerd',
        description: 'Uitdienstmelding is verwerkt in het externe HR-systeem; plaatsing nog actief in Parify.',
      },
      {
        id: 'plaatsing-uit',
        label: 'Plaatsing uitgezet in Parify',
        description: 'Plaatsing is afgesloten in Parify; dossier blijft beschikbaar voor naslag.',
      },
    ],
  },
]

export const DEFAULT_FASE: FaseId = 3
export const DEFAULT_SUB = 'dossier-vindbaar'

export function getFase(id: FaseId): Fase {
  return lifecyclePhases.find(p => p.id === id) ?? lifecyclePhases[DEFAULT_FASE]
}

/**
 * Parseert ?fase=...&sub=... uit een query, met fallback op defaults
 * en validatie tegen de bekende fases/subs.
 */
export function parsePhaseQuery(
  query: Record<string, unknown>
): { fase: FaseId; sub: string } {
  const raw = Number(query.fase)
  const valid = Number.isInteger(raw) && raw >= 0 && raw <= 4
  const fase = (valid ? raw : DEFAULT_FASE) as FaseId

  const phase = getFase(fase)
  const subRaw = typeof query.sub === 'string' ? query.sub : ''
  const sub = phase.subStatuses.find(s => s.id === subRaw)?.id
    ?? phase.subStatuses[0].id

  return { fase, sub }
}

/** Geeft 'huidige' fase op de tijdlijn — Karim staat in Fase 3. */
export const NU_FASE: FaseId = 3
