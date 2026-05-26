/**
 * Duurzaam werken en leven — seed-data voor Smart Form stap 14.
 *
 * Volledig nieuw vanaf SUGB v2.1.0. Drie sub-categorieën:
 *
 *   - `inzetbaarheid` — opleidingen, scholing, ontwikkelbudget, coaching
 *   - `vitaliteit`    — fysieke / mentale / financiële gezondheid
 *   - `samenleving`   — klimaatbudget, vrijwilligerswerk
 *
 * Bewust gescheiden van `bonuses` (eenmalige uitkeringen) en
 * `compensations` (kosten-vergoedingen): duurzaamheid-regelingen
 * zijn meestal *budgetten* met een (max) jaarbedrag, een doelgroep,
 * en eventueel pro-rata-modaliteit. Een aparte mock houdt p14 los
 * van het bonus-domein en voorkomt dat de bonus-detail-form
 * (ankerdatum, dienstjaren) per ongeluk leakt naar duurzaamheid.
 *
 * `category` is een seed-eigenschap, géén mutatie van de live
 * variant. Reden: de UI rendert 3 secties op categorie. Als we op
 * `variant` zouden filteren, zou een type-B kaart na "Wijzigen"
 * uit zijn semantische sectie springen — exact het probleem dat we
 * eerder op p8 gefixt hebben (commit-bericht: "Filtering on
 * initial variant in p8"). De pre-conclusie en de pill-status
 * geven al voldoende feedback over de variant-flip.
 */
import type { SourceId } from '@/types/smart-form'

export type SustainabilityUnit = 'euro-jaar' | 'euro-maand' | 'percentage' | 'dagen-jaar'
export type SustainabilityAppliesTo = 'all' | 'specific'
export type SustainabilityCategory =
  | 'inzetbaarheid'
  | 'vitaliteit'
  | 'samenleving'

export interface SustainabilitySeed {
  id: string
  category: SustainabilityCategory
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  sourceDescription?: string
  typeCode: string
  initialVariant: 'found' | 'not-found'
}

/**
 * 10 cards verdeeld over 3 secties.
 *
 * Sectie A (inzetbaarheid): 2 type-A (opleidingen + verplichte scholing)
 *                           + 2 type-B (ontwikkelbudget + coaching).
 * Sectie B (vitaliteit):    4 type-B.
 * Sectie C (samenleving):   2 type-B.
 *
 * Volgorde binnen elke categorie volgt de prompt-tabel.
 */
export const sustainabilitySeeds: SustainabilitySeed[] = [
  // ── Sectie A — Duurzame inzetbaarheid ────────────────────────────
  {
    id: 'studiekosten',
    category: 'inzetbaarheid',
    title: 'Studiekostenregeling / opleidingen',
    summary: 'ABC Metaal vergoedt scholings- en trainingskosten volledig. Dit kan zowel op initiatief van werkgever als werknemer plaatsvinden. Geldige trainingen moeten aansluiten bij bedrijfsdoelen en carrièregroei.',
    origin: { source: 'handboek-abc-2025', ref: '§4.4' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 4.4\n\nStudiekosten en scholing worden volledig door ABC Metaal vergoed. Werknemers kunnen scholing volgen op initiatief van de werkgever of op eigen initiatief, mits deze aansluit bij de bedrijfsdoelen en bijdraagt aan persoonlijke en professionele groei.',
    typeCode: 'DI100',
    initialVariant: 'found',
  },
  {
    id: 'verplichte-scholing',
    category: 'inzetbaarheid',
    title: 'Verplichte scholing',
    summary: 'Alle werknemers volgen jaarlijks verplichte scholingsprogramma\'s voor veiligheid, kwaliteit en vakontwikkeling. Deze trainingen vinden plaats tijdens werktijd en zijn volledig door de werkgever gefinancierd.',
    origin: { source: 'cao-mt-2026', ref: 'art. 72a' },
    sourceDescription: 'CAO Metaal & Techniek 2026, artikel 72a\n\nOndernemingen zijn verplicht werknemers jaarlijks scholing aan te bieden op het gebied van veiligheid, kwaliteit en technische vakontwikkeling. Deze scholing vindt plaats gedurende werktijd en wordt volledig door de werkgever gefinancierd.',
    typeCode: 'DI110',
    initialVariant: 'found',
  },
  {
    id: 'ontwikkelbudget',
    category: 'inzetbaarheid',
    title: 'Persoonlijk ontwikkelbudget',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'DI120',
    initialVariant: 'not-found',
  },
  {
    id: 'coaching',
    category: 'inzetbaarheid',
    title: 'Coaching / outplacement',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'DI130',
    initialVariant: 'not-found',
  },

  // ── Sectie B — Vitaliteit en gezondheid ──────────────────────────
  {
    id: 'fysieke-gezondheid',
    category: 'vitaliteit',
    title: 'Fysieke gezondheid (sport, fysio)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'VG200',
    initialVariant: 'not-found',
  },
  {
    id: 'mentale-gezondheid',
    category: 'vitaliteit',
    title: 'Mentale gezondheid (coach, psycholoog)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'VG210',
    initialVariant: 'not-found',
  },
  {
    id: 'financiele-gezondheid',
    category: 'vitaliteit',
    title: 'Financiële gezondheid (advies, training)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'VG220',
    initialVariant: 'not-found',
  },
  {
    id: 'vitaliteitsbudget',
    category: 'vitaliteit',
    title: 'Vitaliteitsbudget (algemeen)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'VG230',
    initialVariant: 'not-found',
  },

  // ── Sectie C — Duurzame samenleving ──────────────────────────────
  {
    id: 'klimaatbudget',
    category: 'samenleving',
    title: 'Klimaatbudget',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'DS300',
    initialVariant: 'not-found',
  },
  {
    id: 'vrijwilligerswerk',
    category: 'samenleving',
    title: 'Dagen voor vrijwilligerswerk',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'DS310',
    initialVariant: 'not-found',
  },
]

/**
 * Standaard tooltip-tekst voor de (i)-icon op type-B-cards. Wordt
 * doorgegeven aan `<PRegelingCard not-found-tooltip>`. Bewust
 * letterlijk gelijk aan `COMPENSATION_NOT_FOUND_TOOLTIP` /
 * `NOT_FOUND_TOOLTIP` op p5/p8 zodat de gebruiker over alle pages
 * heen dezelfde uitleg ziet — een afwijkende toon hier zou
 * suggereren dat duurzaamheid een andere status-semantiek heeft,
 * en dat is niet zo.
 */
export const SUSTAINABILITY_NOT_FOUND_TOOLTIP =
  'We hebben hierover niets gevonden in de aangeleverde documenten. ' +
  'We gaan er daarom van uit dat dit niet van toepassing is voor ' +
  "ABC Metaal. Klopt dat niet? Klik op 'Wijzig' om aan te vullen."
