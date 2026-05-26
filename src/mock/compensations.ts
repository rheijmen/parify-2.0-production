/**
 * Vergoedingen — seed-data voor Smart Form stap 8.
 *
 * Symmetrisch met `allowances.ts` (p5), maar inhoudelijk een ander
 * domein: vergoedingen zijn netto-/onbelaste-kostenvergoedingen
 * (reiskosten, zorg, mobiliteit, kleding) en hebben dus andere
 * detailvelden dan toeslagen op het loon.
 *
 * Twee belangrijke verschillen met toeslagen:
 *
 *   1. Geen `cumulationRule` of `recurrence` — vergoedingen stapelen
 *      niet op elkaar in dezelfde zin als loontoeslagen.
 *   2. Wel **pro-rata-modaliteiten**: de meeste vergoedingen worden
 *      pro-rata berekend bij parttime of bij in/uitdiensttreding
 *      gedurende het jaar. We kunnen dit per vergoeding apart vastleggen.
 *   3. **Variaties**: bij reiskosten kan een werkgever per vervoersmiddel
 *      een ander tarief hanteren (bv. € 0,23/km auto vs. € 0,30/km
 *      fiets). De detail-form ondersteunt een dynamische lijst hiervan.
 *
 * `typeCode` blijft de SETU/SUGB-code zodat we straks bij export
 * één-op-één kunnen mappen.
 */
import type { SourceId } from '@/types/smart-form'

export type CompensationUnit =
  | 'per-km'
  | 'per-dag'
  | 'per-maand'
  | 'per-jaar'
  | 'percentage'
  | 'eenmalig'

export type CompensationAppliesTo = 'all' | 'specific'

export interface CompensationVariation {
  id: string
  label: string
  amount: number
  unit: CompensationUnit
}

/**
 * Optionele pre-fill-waarden die in `seedPages` direct in de store-
 * compensation worden geladen. Reden: de detail-form in de UI leest
 * `c.amount`, `c.unit`, `c.conditions` etc. — als die `undefined`
 * blijven moet de gebruiker alle gevonden waarden opnieuw intikken,
 * terwijl ze al in de `summary` staan. Deze `defaults` mappen de
 * vrije summary-tekst expliciet naar de structured velden zodat
 * "Wijzig" meteen vooringevulde inputs toont.
 *
 * Niet alle vergoedingen krijgen pre-fill: type-B (niet gevonden)
 * heeft per definitie geen waarden, en type-A waarvan de summary
 * alleen naar de CAO verwijst (bv. "Conform CAO art. 46") krijgt
 * alleen `conditions` — want we kennen niet het exacte bedrag uit
 * de eigen documenten.
 */
export interface CompensationDefaults {
  amount?: number
  unit?: CompensationUnit
  conditions?: string
  proRataParttime?: boolean
  proRataDienstverband?: boolean
  appliesTo?: CompensationAppliesTo
  appliesToFunctions?: string[]
  variations?: CompensationVariation[]
}

export interface CompensationSeed {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  sourceDescription?: string
  typeCode: string
  /** Initiële variant: heeft Parify deze regeling in de documenten gezien? */
  initialVariant: 'found' | 'not-found'
  /** Pre-fill-waarden voor de detail-form bij eerste open van "Wijzig". */
  defaults?: CompensationDefaults
}

/**
 * 13 vergoedingen — 6 gevonden in CAO M&T 2026 + ABC-handboek,
 * 7 niet gevonden in de aangeleverde documenten. Volgorde:
 * UI rendert sectie A (gevonden) bovenaan en sectie B (niet-gevonden)
 * eronder, conform onze "geconcludeerd niet van toepassing"-framing.
 */
export const compensationSeeds: CompensationSeed[] = [
  // ── Sectie A — Gevonden (type-A) ─────────────────────────────────
  {
    id: 'reiskosten-eigen-vervoer',
    title: 'Reiskostenvergoeding woon-werk eigen vervoer',
    summary:
      '€ 0,23 per kilometer, maximaal 46 km enkele reis. Vaste vergoeding op basis van 214 dagen per jaar.',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.3' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.3\n\nReiskostenvergoeding voor woon-werkverkeer met eigen vervoer bedraagt € 0,23 per kilometer, met een maximale dagentarief van 46 km enkele reis. De vergoeding wordt jaarlijks berekend op basis van 214 werkdagen.',
    typeCode: 'EA103',
    initialVariant: 'found',
    defaults: {
      amount: 0.23,
      unit: 'per-km',
      conditions:
        'Maximaal 46 km enkele reis. Vaste vergoeding op basis van 214 dagen per jaar.',
    },
  },
  {
    id: 'werk-werk-zakelijk',
    title: 'Werk-werk-vergoeding (zakelijke kilometers)',
    summary: 'Bij dienstreizen worden de werkelijk gereden zakelijke kilometers vergoed à € 0,23 per kilometer voor eigen vervoer. Voor woon-werk-verkeer naar wisselende projectlocaties wordt de standplaats als startpunt aangehouden.',
    origin: { source: 'cao-mt-2026', ref: 'art. 46' },
    sourceDescription: 'CAO Metaal & Techniek 2026, artikel 46\n\nBij dienstreizen worden werkelijk gereden zakelijke kilometers vergoed à € 0,23 per kilometer voor eigen vervoer. Voor woon-werk-verkeer naar wisselende projectlocaties geldt de standplaats als startpunt.',
    typeCode: 'EA103',
    initialVariant: 'found',
    defaults: {
      unit: 'per-km',
      conditions: 'Bij dienstreizen worden de werkelijk gereden zakelijke kilometers vergoed à € 0,23 per kilometer voor eigen vervoer.',
    },
  },
  {
    id: 'reistijdvergoeding',
    title: 'Reistijdvergoeding (buitendienst)',
    summary:
      '100% van reistijd, eerste 60 minuten per dag uitgezonderd',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.5' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.5\n\nReistijdvergoeding bedraagt 100% van de reistijd, met uitzondering van de eerste 60 minuten per dag. Dit geldt voor werknemers in buitendiensten en projectwerkzaamheden.',
    typeCode: 'EA100',
    initialVariant: 'found',
    defaults: {
      amount: 100,
      unit: 'percentage',
      conditions:
        'Van reistijd. Eerste 60 minuten per dag uitgezonderd.',
    },
  },
  {
    id: 'aanvullende-zorgverzekering',
    title: 'Aanvullende zorgverzekering',
    summary:
      '50% van premie aanvullend pakket CZ, maandelijks uitbetaald',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.6' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.6\n\nABC Metaal betaalt 50% van de premie voor het aanvullend verzekeringspakket bij CZ. Dit bedrag wordt maandelijks met de salaris uitbetaald.',
    typeCode: 'EA604',
    initialVariant: 'found',
    defaults: {
      amount: 50,
      unit: 'percentage',
      conditions:
        'Van premie aanvullend pakket CZ. Maandelijks uitbetaald.',
    },
  },
  {
    id: 'thuiswerkvergoeding',
    title: 'Thuiswerkvergoeding',
    summary:
      'Conform CAO, maximaal 1 dag per week voor fulltime medewerkers',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.7' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.7\n\nWerknemers die thuis werken ontvangen een thuiswerkvergoeding conform de CAO-afspraken. Voor fulltime medewerkers geldt een maximum van 1 dag per week.',
    typeCode: 'EA607',
    initialVariant: 'found',
    defaults: {
      amount: 2.4,
      unit: 'per-dag',
      conditions:
        'Conform CAO, maximaal 1 dag per week voor fulltime medewerkers.',
    },
  },
  {
    id: 'byod-telefoon',
    title: 'BYOD telefoon',
    summary: 'Voor monteurs, projectleiders en leidinggevenden',
    origin: { source: 'mobiel-abc-2025', ref: '§1.b' },
    sourceDescription: 'Mobiliteitscode ABC Metaal 2025, sectie 1.b\n\nWerknemers in specifieke rollen (monteurs, projectleiders, leidinggevenden) kunnen kiezen voor Bring Your Own Device (BYOD) en ontvangen daarvoor een maandelijkse vergoeding.',
    typeCode: 'EA100',
    initialVariant: 'found',
    defaults: {
      unit: 'per-maand',
      appliesTo: 'specific',
      conditions: 'Voor monteurs, projectleiders en leidinggevenden.',
    },
  },

  // ── Sectie B — Niet gevonden (type-B) ────────────────────────────
  // Niet aangetroffen in de aangeleverde documenten → pre-conclusie
  // "Niet van toepassing voor ABC Metaal", met (i)-tooltip.
  {
    id: 'reiskosten-ov',
    title: 'Reiskostenvergoeding woon-werk OV',
    summary: '',
    origin: null,
    typeCode: 'EA103',
    initialVariant: 'not-found',
  },
  {
    id: 'werk-werk-ov',
    title: 'Werk-werk-vergoeding OV',
    summary: '',
    origin: null,
    typeCode: 'EA103',
    initialVariant: 'not-found',
  },
  {
    id: 'mobiliteitsregeling',
    title: 'Mobiliteitsregeling of leasebudget',
    summary: '',
    origin: null,
    typeCode: 'EA105',
    initialVariant: 'not-found',
  },
  {
    id: 'lease-poolauto',
    title: 'Lease- of poolauto',
    summary: '',
    origin: null,
    typeCode: 'EA105',
    initialVariant: 'not-found',
  },
  {
    id: 'vaste-mobiliteit',
    title: 'Vaste mobiliteitsvergoeding bij afwezigheid lease',
    summary: '',
    origin: null,
    typeCode: 'EA105',
    initialVariant: 'not-found',
  },
  {
    id: 'standby-bereikbaarheid',
    title: 'Stand-by / bereikbaarheid (vergoeding)',
    summary: '',
    origin: null,
    typeCode: 'EA300',
    initialVariant: 'not-found',
  },
  {
    id: 'overige-onkosten',
    title: 'Onkosten (kleding, maaltijd, Arbo, koffie)',
    summary: '',
    origin: null,
    typeCode: 'EA200',
    initialVariant: 'not-found',
  },
]

/**
 * Standaard toelichting voor type-B (niet-gevonden) vergoedingen.
 * Identiek aan de toeslagen-versie zodat de gebruiker overal dezelfde
 * framing ziet — DRY zou een import uit `allowances.ts` zijn, maar
 * de twee domeinen kunnen in de toekomst inhoudelijk uit elkaar
 * groeien (bv. juridische nuances voor netto-vergoedingen vs. bruto-
 * toeslagen). Daarom houden we de string per domein zodat ze los van
 * elkaar te tunen zijn zonder breaking change.
 */
export const COMPENSATION_NOT_FOUND_TOOLTIP =
  'We hebben hierover niets gevonden in de aangeleverde documenten. ' +
  'We gaan er daarom van uit dat dit niet van toepassing is voor ' +
  "ABC Metaal. Klopt dat niet? Klik op 'Wijzig' om aan te vullen."
