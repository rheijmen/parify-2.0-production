/**
 * Toeslagen — seed-data voor Smart Form stap 5.
 *
 * We onderscheiden bewust **vorm** (gevonden/niet-gevonden in de
 * brondocumenten) van **status** (de eindstaat na klant-bevestiging,
 * volgens ons 3-status contract). De `variant` van een toeslag wordt
 * door Parify gezet op basis van wat er wel/niet in de documenten is
 * teruggevonden; de `status` wordt door Susanna ingevuld door te
 * bevestigen, te wijzigen of als niet-van-toepassing te markeren.
 *
 * Het `typeCode`-veld is een SETU/SUGB-code die later bij export
 * naar het loonpakket wordt meegegeven. Hij staat hier al in de
 * seed-data zodat we hem niet later hoeven te mappen.
 *
 * SUGB-detailvelden (bedrag, eenheid, periode, cumulatie, doelgroep,
 * recurrence, grondslag-doorwerking) zijn allemaal optioneel — ze
 * worden pas gevuld zodra de gebruiker op "Wijzig" klikt en de
 * detail-form invult. Voordat dat gebeurt, vertrouwen we op de
 * korte `summary`-tekst die uit de CAO is gedestilleerd.
 */
import type { SourceId } from '@/types/smart-form'

export type AllowanceUnit = 'euro' | 'percentage'
export type AllowanceCumulation = 'additive' | 'compounding' | 'na'
export type AllowanceAppliesTo = 'all' | 'specific'
export type AllowanceRecurrence = 'structural' | 'incidental'

/**
 * Stapelbaarheid met andere toeslagen:
 * - 'not-mentioned' = niet benoemd in bron (default, AI kon niets vinden)
 * - 'yes'           = expliciet ja
 * - 'no'            = expliciet nee
 * - 'conditional'   = voorwaardelijk, met vrij tekstveld
 * - 'other'         = anders, met vrij tekstveld
 */
export type AllowanceStapelbaarheid =
  | 'not-mentioned'
  | 'yes'
  | 'no'
  | 'conditional'
  | 'other'

export interface AllowanceSeed {
  id: string
  title: string
  summary: string
  sourceText?: string // Letterlijke tekst uit brondocument
  stapelbaar?: AllowanceStapelbaarheid
  stapelbaarNote?: string // Vrij tekstveld bij 'conditional' of 'other'
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  /** Initiële variant: heeft Parify deze toeslag in de documenten gezien? */
  initialVariant: 'found' | 'not-found'
}

/**
 * 10 toeslagen — 6 gevonden in CAO M&T 2026, 4 niet gevonden in de
 * aangeleverde documenten van ABC Metaal. Volgorde is bewust:
 * UI rendert sectie A (gevonden) bovenaan en sectie B (niet-gevonden)
 * eronder, conform onze "geconcludeerd niet van toepassing"-framing.
 */
export const allowanceSeeds: AllowanceSeed[] = [
  // ── Sectie A — Gevonden (type-A) ─────────────────────────────────
  {
    id: 'overwerk',
    title: 'Overwerk',
    summary: '125% / 150% / 200% afhankelijk van moment',
    sourceText: 'Werk buiten de normale werktijd wordt vergoed tegen 125% van het uurloon voor de eerste twee uren, 150% voor de daaropvolgende uren en 200% voor werkzaamheden na 22:00 uur en op zondagen. Overwerk dient vooraf schriftelijk geautoriseerd te zijn door de bedrijfsleiding.',
    stapelbaar: 'yes',
    origin: { source: 'cao-mt-2026', ref: 'art. 42' },
    typeCode: 'HT500',
    initialVariant: 'found',
  },
  {
    id: 'ploegendienst',
    title: 'Ploegendienst (2-, 3-, 4-, 5-ploegen)',
    summary: 'Conform CAO-tabel',
    sourceText: 'Medewerkers die in ploegendiensten werken ontvangen een toeslag op het basisloon: 2-ploegendienst 8%, 3-ploegendienst 12%, 4-ploegendienst 15%, 5-ploegendienst (incl. weekeinden) 18%. De toeslag wordt maandelijks berekend op basis van het aantal gewerkte ploegenuren.',
    stapelbaar: 'no',
    origin: { source: 'cao-mt-2026', ref: 'art. 45' },
    typeCode: 'HT320',
    initialVariant: 'found',
  },
  {
    id: 'onregelmatigheid',
    title: 'Onregelmatigheidstoeslag (incl. feestdagen)',
    summary: 'Conform CAO art. 43',
    sourceText: 'Voor werkzaamheden op onregelmatige tijdstippen — waaronder weekendwerk en feestdagen — ontvangt de werknemer een toeslag van 25% op het uurloon. Feestdagen worden vergoed tegen 150% van het dagloon, ongeacht de toeslag voor onregelmatigheid.',
    stapelbaar: 'conditional',
    stapelbaarNote: 'alleen bij structureel rooster',
    origin: { source: 'cao-mt-2026', ref: 'art. 43' },
    typeCode: 'HT320',
    initialVariant: 'found',
  },
  {
    id: 'verschoven-diensten',
    title: 'Verschoven diensten',
    summary: 'Conform CAO',
    sourceText: 'Wanneer diensten op korter dan 48 uur van tevoren worden verschoven, ontvangt de werknemer een verschuivingstoeslag van 10% over de verschoven diensten. Dit geldt niet wanneer de werknemer vrijwillig om verschuiving verzoekt.',
    stapelbaar: 'not-mentioned',
    origin: { source: 'cao-mt-2026', ref: 'art. 43' },
    typeCode: 'HT320',
    initialVariant: 'found',
  },
  {
    id: 'consignatiedienst',
    title: 'Consignatiedienst / stand-by / bereikbaarheid',
    summary: 'Conform CAO',
    sourceText: 'Medewerkers die zich ter beschikking houden voor consignatiediensten (stand-by diensten) ontvangen hiervoor een vergoeding van €8,50 per uur stand-by. In geval van werkelijke inzet tijdens consignatiediensten wordt het uurloon vergoed tegen 150%.',
    stapelbaar: 'not-mentioned',
    origin: { source: 'cao-mt-2026', ref: 'art. 21a' },
    typeCode: 'HT602',
    initialVariant: 'found',
  },
  {
    id: 'bhv',
    title: 'BHV-vergoeding',
    summary: 'Conform CAO art. 35',
    sourceText: 'Bedrijfshulpverleners (BHV-ers) ontvangen een maandelijkse vergoeding van €35,00 voor de vervulling van hun BHV-taak. Indien een BHV-er jaarlijks een BHV-herhalingscursus volgt, wordt deze cursusdag (8 uur) als volwerkdag berekend en extra vergoed.',
    stapelbaar: 'other',
    stapelbaarNote: 'alleen in combinatie met overwerktoeslag, niet met ploegtoeslag',
    origin: { source: 'cao-mt-2026', ref: 'art. 35' },
    typeCode: 'EA300',
    initialVariant: 'found',
  },

  // ── Sectie B — Niet gevonden (type-B) ────────────────────────────
  // Niet aangetroffen in de aangeleverde documenten → pre-conclusie
  // "Niet van toepassing voor ABC Metaal", met de standaard
  // toelichting via een (i)-tooltip in de UI.
  {
    id: 'fysieke-belasting',
    title: 'Fysieke-belasting-toeslag',
    summary: '',
    sourceText: '',
    origin: null,
    typeCode: 'HT320',
    initialVariant: 'not-found',
  },
  {
    id: 'performance',
    title: 'Performancetoeslag',
    summary: '',
    sourceText: '',
    origin: null,
    typeCode: 'HT500',
    initialVariant: 'not-found',
  },
  {
    id: 'waarneming',
    title: 'Waarnemingstoeslag',
    summary: '',
    sourceText: '',
    origin: null,
    typeCode: 'HT320',
    initialVariant: 'not-found',
  },
  {
    id: 'anders',
    title: 'Anders, namelijk…',
    summary: '',
    sourceText: '',
    origin: null,
    typeCode: 'HT999',
    initialVariant: 'not-found',
  },
]

/**
 * Standaard toelichting bij type-B (niet-gevonden) toeslagen, gebruikt
 * als (i)-tooltip-content. Zelfde framing als bij andere "niet
 * aangetroffen"-velden in de wizard, zodat de gebruiker overal
 * dezelfde uitleg ziet.
 */
export const NOT_FOUND_TOOLTIP =
  'We hebben hierover niets gevonden in de aangeleverde documenten. ' +
  'We gaan er daarom van uit dat dit niet van toepassing is voor ' +
  "ABC Metaal. Klopt dat niet? Klik op 'Wijzig' om aan te vullen."
