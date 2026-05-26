import { defineStore } from 'pinia'
import type { AvpSigner, PageState, SmartFormField } from '@/types/smart-form'
import {
  buildInitialFields,
  buildInitialPages,
  pageDefinitions,
} from '@/mock/page-definitions'
import {
  salaryTables,
  emptySnapshot,
  type SalaryTableType,
  type SalaryPeriodKey,
  type SalaryTableSnapshot,
} from '@/mock/salary-tables'
import { FUNCTION_MAPPING_SUGGESTIONS } from '@/mock/function-mapping'
import {
  allowanceSeeds,
  type AllowanceUnit,
  type AllowanceCumulation,
  type AllowanceAppliesTo,
  type AllowanceRecurrence,
  type AllowanceStapelbaarheid,
} from '@/mock/allowances'
import { grondslagSeeds, type GrondslagId } from '@/mock/grondslagen'
import {
  compensationSeeds,
  type CompensationUnit,
  type CompensationAppliesTo,
  type CompensationVariation,
} from '@/mock/compensations'
import {
  bonusSeeds,
  type BonusUnit,
  type BonusAppliesTo,
} from '@/mock/bonuses'
import { leaveSeeds, type LeaveUnit } from '@/mock/leaves'
import {
  sustainabilitySeeds,
  type SustainabilityUnit,
  type SustainabilityAppliesTo,
  type SustainabilityCategory,
} from '@/mock/sustainability'
import {
  additionalSchemeSeeds,
  type AdditionalSchemeUnit,
} from '@/mock/additional-schemes'
import type { SourceId } from '@/types/smart-form'

// ─── p5 — Beloning & salaristabellen ────────────────────────────────

/**
 * Status per salaris-tabel.
 *
 *   pending    → nog niet beoordeeld door de klant
 *   confirmed  → klant heeft expliciet "Wel van toepassing" geklikt
 *   na         → klant heeft de tabel uitgesloten
 *
 * Tabellen kennen twee herkomsten:
 *
 *   - **CAO-template**: één van de 12 vooraf gegenereerde tabellen
 *     uit `salary-tables.ts`. De seed bepaalt initiële inhoud;
 *     `snapshot` wordt pas gevuld wanneer de klant de structuur
 *     (rijen, kolommen, geldigheid, naam) of cel-waardes wijzigt.
 *   - **Eigen tabel** (`isCustom: true`): door de klant zelf
 *     toegevoegd via "Eigen tabel maken". `snapshot` is altijd
 *     gevuld (er is geen seed) en `typeId`/`periodId` zijn `null`.
 *
 * Voor SETU/SUGB-export maakt het onderscheid niet uit; alle
 * tabellen worden als platte lijst van entries uitgewisseld. Het
 * `isCustom`-veld is puur intern voor UI-onderscheid.
 */
export interface SalaryTableEntry {
  typeId: SalaryTableType | null
  periodId: SalaryPeriodKey | null
  status: 'pending' | 'confirmed' | 'na'
  edited: boolean
  /** Volledige tabel-snapshot — overschrijft de seed wanneer aanwezig. */
  snapshot?: SalaryTableSnapshot
  /** `true` voor klant-toegevoegde tabellen die geen seed hebben. */
  isCustom?: boolean
}

/**
 * Toeslag-state op p5 ("Toeslagen").
 *
 * `variant` blijft de bron-classificatie van Parify (gevonden vs niet
 * gevonden in de documenten). `status` is de eindstaat na klant-
 * actie volgens ons 3-status contract:
 *
 *   pending    → nog niet beoordeeld
 *   confirmed  → klant bevestigt de suggestie zoals voorgesteld
 *   edited     → klant heeft de detail-form ingevuld of waardes
 *                aangepast (impliciete bevestiging)
 *   na         → klant heeft "Niet van toepassing" geklikt (geldt
 *                voor type-B is dit de impliciete pre-conclusie die
 *                wordt bevestigd)
 *
 * Voor type-B toeslagen geldt: bij "Bevestigen" → status wordt `na`,
 * niet `confirmed`. Bij "Wijzigen" → variant flipt naar `'found'` en
 * de detail-form opent voor invullen.
 *
 * `recurrence` en `includesInGrondslag` zijn bewust apart: SETU/SUGB
 * onderscheidt terugkerendheid (vast/eenmalig) van grondslag-
 * doorwerking (telt mee voor pensioen/VG/ZG). Een eenmalige bonus
 * kan toch in de pensioengrondslag tellen, en omgekeerd. Stap 6
 * (Grondslagen) gebruikt `includesInGrondslag` om de checkbox-groep
 * te vullen met alleen de grondslag-relevante toeslagen.
 */
export interface AllowanceState {
  id: string
  title: string
  summary: string
  sourceText?: string // Letterlijke tekst uit brondocument (voor PCitaatItem)
  stapelbaar?: AllowanceStapelbaarheid
  stapelbaarNote?: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  // SUGB-detailvelden — gevuld bij `edited`
  amount?: number
  unit?: AllowanceUnit
  period?: string
  cumulationRule?: AllowanceCumulation
  appliesTo?: AllowanceAppliesTo
  appliesToFunctions?: string[]
  recurrence?: AllowanceRecurrence
  includesInGrondslag?: boolean
}

/**
 * Grondslag-state op p6 ("Grondslagen").
 *
 * Voor elk van de drie grondslag-types (Pensioen / Vakantiegeld /
 * Ziektegeld) houden we bij:
 *
 *   - `includedComponentIds`: welke loon-componenten meetellen.
 *     Bevat altijd minstens `base.bruto-basisloon` (alwaysIncluded).
 *   - `peildatum`: ISO-datum waarop de grondslag wordt vastgesteld.
 *     Default = AVP-startdatum (1 augustus 2026).
 *   - `peildatumOverridden`: heeft de klant de default-peildatum
 *     expliciet aangepast? Bepaalt of de UI het read-only kaartje
 *     toont of de datepicker uitklapt.
 *   - `status`: 3-status contract — `confirmed` bij bevestiging
 *     zonder wijziging, `edited` zodra een component is aan- of
 *     uitgevinkt of de peildatum is aangepast, `na` als de hele
 *     grondslag niet van toepassing is voor ABC.
 *
 * `na` is vooral relevant voor Ziektegeld — sommige bedrijven
 * volgen daar geen aparte grondslag voor (CAO-default 100%/70% over
 * bruto). Voor Pensioen en Vakantiegeld is `na` zeldzaam.
 */
export interface GrondslagState {
  id: GrondslagId
  includedComponentIds: string[]
  peildatum: string
  peildatumOverridden: boolean
  status: 'pending' | 'confirmed' | 'edited' | 'na'
}

/**
 * Vergoeding-state op p8 ("Vergoedingen").
 *
 * Bewust een eigen interface naast `AllowanceState` ondanks de visuele
 * gelijkenis: vergoedingen en toeslagen hebben verschillende
 * detail-velden (geen `cumulationRule` of `recurrence` voor vergoedingen,
 * wél `proRataParttime` / `proRataDienstverband` / `variations`).
 * Eén gedeelde interface zou betekenen dat we voor elk veld een
 * "alleen-voor-toeslagen" of "alleen-voor-vergoedingen"-comment moeten
 * schrijven; dat verzwaart het mentale model van de codebase. De
 * `variant`/`status`-machine is identiek omdat het 3-status contract
 * dat is — symmetrische UX met andere semantiek.
 *
 * Voor type-B vergoedingen geldt: bij "Bevestigen" → status wordt `na`,
 * niet `confirmed`. Bij "Wijzigen" → variant flipt naar `'found'` en
 * de detail-form opent.
 */
export interface CompensationState {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  /** True voor regelingen die de gebruiker via "+ Regeling toevoegen"
   *  zelf heeft aangemaakt (vs. seeded). Beschermt seeds tegen delete
   *  en wordt gebruikt voor de "Eigen toevoeging"-styling. */
  userAdded?: boolean
  // SUGB-detailvelden — gevuld bij `edited`
  amount?: number
  unit?: CompensationUnit
  conditions?: string
  proRataParttime?: boolean
  proRataDienstverband?: boolean
  appliesTo?: CompensationAppliesTo
  appliesToFunctions?: string[]
  /** Dynamische lijst van extra tarieven, bv. per vervoersmiddel. */
  variations?: CompensationVariation[]
}

/**
 * Bijzondere uitkering — state op p9.
 *
 * Bewust een eigen interface naast `AllowanceState` en
 * `CompensationState`: bijzondere uitkeringen hebben hun eigen
 * detail-velden (ankerdatum, dienstjaren-/leeftijds-voorwaarden) en
 * géén `cumulationRule`/`recurrence` zoals toeslagen, en géén
 * `variations` zoals vergoedingen. Eén monsterinterface zou meer
 * special-case logica vereisen dan deze korte herhaling.
 *
 * `unit: 'maandsalaris'` is een bewuste extra waarde naast
 * euro/percentage: het jubileum-voorbeeld noemt expliciet "100% van
 * het bruto maandsalaris", wat semantisch iets anders is dan een
 * vrij percentage. We modelleren het als eigen eenheid zodat de
 * loonpakket-export later het juiste SETU-veld kan kiezen.
 *
 * Voor type-B uitkeringen geldt symmetrisch met de andere domeinen:
 * bij "Bevestigen" → status wordt `na`, niet `confirmed`. Bij
 * "Wijzigen" → variant flipt naar `'found'`.
 */
export interface BonusState {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  /** True voor uitkeringen die de gebruiker via "+ Regeling toevoegen"
   *  zelf heeft aangemaakt (vs. seeded). */
  userAdded?: boolean
  // SUGB-detailvelden — gevuld bij `edited`
  amount?: number
  unit?: BonusUnit
  /** Ankerdatum (ISO of leesbare tekst — bv. "maand van jubileum",
   *  "december", "1 mei"). Vrije tekst houdt edge-cases simpel. */
  anchorDate?: string
  conditions?: string
  /** Minimum aantal dienstjaren waarop de uitkering ingaat. */
  minTenureYears?: number
  /** Minimumleeftijd waarop de uitkering ingaat. */
  minAge?: number
  proRataParttime?: boolean
  proRataDienstverband?: boolean
  appliesTo?: BonusAppliesTo
  appliesToFunctions?: string[]
}

/**
 * Verlof-card — state op p11, secties D (Bijzonder verlof) en
 * E (Aanvullend WAZO).
 *
 * Eigen interface naast `BonusState`/`CompensationState` omdat verlof-
 * detailvelden conceptueel anders zijn: `daysAmount` + `unit` dragen
 * een aantal-tijd-eenheid (bv. "2 dagen", "in overleg"), géén
 * eurobedrag of percentage-van-salaris zoals bij uitkeringen. Ook is
 * het rouwverlof-pattern ("vanaf dag van overlijden, in overleg")
 * een specifieke combinatie die we expliciet modelleren via
 * `requiresOverleg` — een `unit: 'overleg'` zou kunnen, maar dan
 * verliezen we de mogelijkheid om óók een richtaantal vast te leggen
 * naast "in overleg".
 *
 * Voor type-B (WAZO) cards gelden dezelfde semantiek als bij andere
 * domeinen: bevestigen → status `na`; wijzigen → variant flipt.
 */
export interface LeaveState {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  /** Letterlijke tekst uit brondocument (voor citaatblok). */
  sourceText?: string
  // Detailvelden — gevuld bij `edited`
  daysAmount?: number
  unit?: LeaveUnit
  /** Doorbetalings-percentage; 100 = volledig doorbetaald. */
  paymentPct?: number
  /** Vlag voor "in overleg met werkgever" — naast richtaantal. */
  requiresOverleg?: boolean
  conditions?: string
}

/**
 * Duurzaam-werken-en-leven-card — state op p14, secties A–C.
 *
 * Eigen interface naast `BonusState`/`LeaveState` omdat duurzaamheid-
 * regelingen budgetten zijn met een max-jaarbedrag en een doelgroep,
 * géén eenmalige uitkering met ankerdatum (zoals bij bonuses) en
 * géén dagen-aantal met overleg-vlag (zoals bij verlof). De
 * `category`-flag op de seed bepaalt in welke sectie de kaart
 * gerenderd wordt; die blijft stabiel ook nadat een type-B kaart
 * naar type-A is geflipt.
 *
 * `frequency` is optioneel omdat veel regelingen één jaarbudget
 * kennen zonder periodieke uitbetaling — dat is conceptueel iets
 * anders dan `unit: 'euro-jaar'`, want dat zegt alleen iets over de
 * grondslag van het bedrag, niet over uitkeer-cadans.
 */
export interface SustainabilityState {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  category: SustainabilityCategory
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  // Detailvelden — gevuld bij `edited`
  amount?: number
  unit?: SustainabilityUnit
  conditions?: string
  appliesTo?: SustainabilityAppliesTo
  proRataParttime?: boolean
}

/**
 * Overige-regeling-card — state op p15.
 *
 * Eigen interface naast de andere card-domains (bonuses, leaves,
 * sustainability) omdat deze regelingen drie velden hebben die
 * elders niet voorkomen:
 *
 * 1. **Twee aparte premie-velden** (werkgever + werknemer). Bij
 *    verzekeringen en RVU is de splitsing inhoudelijk relevant: een
 *    Anw-Hiaat is "premie volledig werknemer", een WGA-Hiaat is
 *    typisch 50/50. Eén `amount`-veld zou die nuance verliezen.
 * 2. **Coverage als value+unit-paar** (bedrag + euro/percentage).
 *    "70% van laatstverdiend loon" en "max € 50.000 p.j." zijn beide
 *    valide vormen voor één regeling.
 * 3. **`userAdded`-flag** zodat het detail-formulier voor zelf-
 *    toegevoegde regelingen ook een titel-veld toont en de delete-
 *    knop kan worden getoond op gebruiker-eigen items (terwijl de
 *    seed-cards onverwijderbaar blijven).
 */
export interface AdditionalSchemeState {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  variant: 'found' | 'not-found'
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  /** True als deze kaart niet uit de seeds komt maar door de
   *  gebruiker is toegevoegd via "+ Regeling toevoegen". */
  userAdded: boolean
  // Detailvelden — gevuld bij `edited`
  employerPremium?: number
  employerPremiumUnit?: AdditionalSchemeUnit
  employeePremium?: number
  employeePremiumUnit?: AdditionalSchemeUnit
  coverageAmount?: number
  coverageUnit?: AdditionalSchemeUnit
  conditions?: string
}

export interface FunctionMappingEntry {
  caoGroup: string
  startStep: string
  confirmed: boolean
  /**
   * Optioneel — door de gebruiker overschreven weergavenaam van de
   * ABC-functie. De originele key blijft de seed-naam zodat we niet
   * met re-keying hoeven te doen; de UI toont `displayName` zodra
   * gezet, anders de oorspronkelijke key.
   */
  displayName?: string
}

/**
 * State-machine voor de auto-save-indicator.
 *
 *   idle    → nooit iets veranderd of nieuwe sessie
 *   dirty   → er is iets gewijzigd dat nog niet is "opgeslagen"
 *   saving  → simulatie van een netwerk-call (debounced)
 *   saved   → laatste schrijf-actie is geslaagd; toont vinkje
 *
 * In de demo is er nog geen echte backend; we gebruiken een korte
 * setTimeout om het persist-gevoel te simuleren. Zodra er een echte
 * persistence-laag komt, blijft de state-flow hetzelfde — alleen de
 * implementatie van `flushSave` verandert.
 */
export type SaveState = 'idle' | 'dirty' | 'saving' | 'saved'

/**
 * AVP-eindstroom — waar zit de uitvraag in zijn lifecycle?
 *
 * Beheerd door de drie nieuwe acties `sendForSignature` /
 * `enterAsSigner` / `signAvp`. De flow is bewust state-driven (één
 * `AvpReportPage` met v-if-takken) in plaats van aparte routes
 * per state — dat houdt deeplinking eenvoudig en voorkomt dat een
 * vroege URL-bookmark naar een afzonderlijke "signer-confirmation"
 * pagina opeens dood eindigt na deze refactor.
 */
export type AvpStatus =
  | 'concept-pending-send'
  | 'awaiting-signature'
  | 'signed'
  // Statussen die alleen voorkomen in de assistent-route (zie spec
  // docs/2026-05-03-am-assistent-route-design.md).
  // De klant-zelf-route gebruikt ze nooit.
  | 'concept-wacht-op-docs'
  | 'assistent-in-progress'
  | 'wacht-op-tekenkeuze'
  | 'geaccordeerd-via-bron'
  | 'wacht-op-tm-goedkeuring'
  | 'ter-kennisgeving-aangenomen'

/**
 * Wie vult dit AVP in? `klant` is de bestaande coöperatieve flow
 * (klant doorloopt portaal en tekent zelf). `assistent` is de AM-
 * route waarin de Account Manager namens de klant invult — geactiveerd
 * vanuit het AM-dashboard via de '+ Nieuwe AVP'-knop. Beide modi
 * gebruiken exact dezelfde Smart Form-pages en store; deze flag
 * stuurt alleen banner, finish-screen en routering.
 */
export type AvpFlowMode = 'klant' | 'assistent'

export interface ActivityLogEntry {
  type:
    | 'concept-created'
    | 'request-sent'
    | 'opened-by-customer'
    | 'signed'
    // Assistent-route-specifiek (zie spec
    // docs/2026-05-03-am-assistent-route-design.md):
    | 'assistent-akkoord-via-bron'
    | 'assistent-tm-override-aangevraagd'
    | 'assistent-tm-override-aangenomen'
  /** ISO timestamp; we slaan strings op zodat Pinia-persistence
   *  via JSON.stringify werkt zonder Date-revival. */
  at: string
  /** Naam van de actor (Susanna voor request-sent, Tonnie voor de
   *  andere twee). Bewust geen rol-id; in de mock-flow is dit
   *  altijd de bekende vaste pair, en het log moet leesbaar
   *  blijven zonder cross-table-join. */
  by: string
}

interface SmartFormState {
  /** Vaste demo-datum waarop "vandaag" ligt; gebruikt voor periode-checks. */
  demoDate: string
  currentPageId: number
  pages: PageState[]
  fields: Record<string, SmartFormField>
  signer: AvpSigner | null
  avpVersion: null | 'v1.0'
  signedAt: null | string
  /** AVP-eindstroom-state. Default `concept-pending-send` zodra de
   *  laatste pagina (p15) ge-confirm'd is. */
  avpStatus: AvpStatus
  /** Wie vult dit AVP in — klant zelf via portaal of AM via assistent-
   *  route. Default `klant` voor backwards-compat met de bestaande
   *  customer-flow; wordt op `assistent` gezet door
   *  `enterAssistentRoute(customerId)` vanuit het AM-dashboard. */
  flowMode: AvpFlowMode
  /** Voor de assistent-route: id van de klant waarvoor de AM invult.
   *  Null wanneer flowMode === 'klant'. */
  clientCompanyId: string | null
  /** Wie heeft daadwerkelijk getekend? Apart van `signer` (de
   *  geplande tekenaar) zodat we audit-trail-eerlijk kunnen
   *  rapporteren wie de bevestiging heeft gegeven. */
  signedBy: { name: string; email: string } | null
  /** True wanneer de gebruiker via de magic-link in Tonnie's mock-
   *  inbox is binnengekomen. Beïnvloedt het zwevend paneel + de
   *  ondertekenings-card op `AvpReportPage`. */
  viewAsSigner: boolean
  /** Tijdgeordende lijst events voor de Activiteitenlog-card. */
  activityLog: ActivityLogEntry[]
  /**
   * Heeft de gebruiker de "Gather & analyse"-pre-fase doorlopen?
   * Pas wanneer dit `true` is mag de wizard (p1..p15) worden geopend.
   */
  gatherCompleted: boolean
  /**
   * Heeft de gebruiker de gather/analyse-flow daadwerkelijk gestart?
   * Wordt bij de eerste auto-save (dus bij eerste interactie) op true
   * gezet en bepaalt of het AVP-item in het linker-menu een groene
   * dot-badge krijgt.
   */
  avpStarted: boolean
  /** p5 — status per salaristabel (12 stuks, geseed bij init). */
  salaryTables: Record<string, SalaryTableEntry>
  /** p5 — status per ABC-functie ↔ CAO-koppeling (7 stuks). */
  functionMapping: Record<string, FunctionMappingEntry>
  /** p5 — heeft de klant de upload-flow doorlopen? Bepaalt of sectie
   *  A de upload-suggestion of de tabel-bevestiging-overzicht toont. */
  salaryTablesUploaded: boolean
  /** p5 (Toeslagen) — status per toeslag, keyed op `id`. */
  allowances: Record<string, AllowanceState>
  /** p6 (Grondslagen) — status per grondslag, keyed op `GrondslagId`. */
  grondslagen: Record<GrondslagId, GrondslagState>
  /** p8 (Vergoedingen) — status per vergoeding, keyed op `id`. */
  compensations: Record<string, CompensationState>
  /** p9 (Bijzondere uitkeringen) — status per uitkering, keyed op `id`. */
  bonuses: Record<string, BonusState>
  /** p11 (Verlof) — status per verlof-card (bijzonder + WAZO), keyed op `id`. */
  leaves: Record<string, LeaveState>
  /** p14 (Duurzaam werken en leven) — status per duurzaamheid-card, keyed op `id`. */
  sustainability: Record<string, SustainabilityState>
  /** p15 (Overige regelingen) — status per regeling-card (seeded + user-added), keyed op `id`. */
  additionalSchemes: Record<string, AdditionalSchemeState>

  // ─── Auto-save indicator state ───────────────���────────────────
  saveState: SaveState
  /** ISO timestamp van de laatste succesvolle "save". Wordt gebruikt
   *  voor de "Opgeslagen X sec geleden"-tekst. */
  lastSavedAt: string | null
}

// ─── Auto-save debounce helper ──────────────────────────────────────
//
// We gebruiken één gedeelde timer per page-load. Elke keer dat
// `markDirty()` wordt aangeroepen reset de timer; pas wanneer de
// gebruiker 600 ms stilzit, gaat `flushSave()` af. Dat geeft een
// natuurlijk "Opslaan…" → "Opgeslagen"-ritme zonder voor elke
// toetsaanslag een save-cycle af te trappen.

let _autoSaveTimer: ReturnType<typeof setTimeout> | null = null

function _scheduleAutoSave(store: { flushSave: () => void }) {
  if (_autoSaveTimer) clearTimeout(_autoSaveTimer)
  _autoSaveTimer = setTimeout(() => {
    _autoSaveTimer = null
    store.flushSave()
  }, 600)
}

/**
 * Pinia-store voor de Smart Form-flow.
 *
 * Centrale plek voor page-/field-status, herkomst en demo-gebeurtenissen
 * (signer instellen, ondertekenen, reset). Acties zijn de enige manier om
 * field- of page-status te muteren — pages reageren via getters.
 */
export const useSmartFormStore = defineStore('smartForm', {
  state: (): SmartFormState => ({
    demoDate: '2026-08-01',
    currentPageId: 1,
    pages: [],
    fields: {},
    signer: null,
    avpVersion: null,
    signedAt: null,
    avpStatus: 'concept-pending-send',
    flowMode: 'klant',
    clientCompanyId: null,
    signedBy: null,
    viewAsSigner: false,
    activityLog: [],
    gatherCompleted: false,
    avpStarted: false,
    salaryTables: {},
    functionMapping: {},
    salaryTablesUploaded: false,
    allowances: {},
    grondslagen: {} as Record<GrondslagId, GrondslagState>,
    compensations: {},
    bonuses: {},
    leaves: {},
    sustainability: {},
    additionalSchemes: {},
    saveState: 'idle',
    lastSavedAt: null,
  }),

  getters: {
    /** Aantal items dat op een page nog actie van de gebruiker vraagt. */
    openItemsCount: (state) => (pageId: number): number => {
      const page = state.pages.find((p) => p.id === pageId)
      return page?.openItemIds.length ?? 0
    },

    /** True wanneer alle 16 pages bevestigd zijn (dus rapport getoond mag worden). */
    allPagesConfirmed: (state): boolean =>
      state.pages.length > 0 && state.pages.every((p) => p.status === 'confirmed'),

    /** Huidige page (op basis van currentPageId). */
    currentPage: (state): PageState | undefined =>
      state.pages.find((p) => p.id === state.currentPageId),

    /** Alle fields die bij een page horen. */
    fieldsForPage: (state) => (pageId: number): SmartFormField[] =>
      Object.values(state.fields).filter((f) => f.pageId === pageId),

    /** Gemak: globaal totaal aantal openstaande items. */
    totalOpenItems: (state): number =>
      state.pages.reduce((sum, p) => sum + p.openItemIds.length, 0),

    /** p4 — aantal salaristabellen dat nog `pending` is. */
    pendingSalaryTablesCount: (state): number =>
      Object.values(state.salaryTables).filter((t) => t.status === 'pending').length,

    /** p4 — aantal salaristabellen dat al actief is afgehandeld
     *  (bevestigd of als niet-van-toepassing gemarkeerd). Wordt
     *  gebruikt om de "Bevestig"-knop pas te enablen zodra de
     *  gebruiker minstens één tabel heeft beoordeeld. */
    resolvedSalaryTablesCount: (state): number =>
      Object.values(state.salaryTables).filter(
        (t) => t.status === 'confirmed' || t.status === 'na',
      ).length,

    /** p4 — alle tabellen klaar (confirmed of na)? */
    allSalaryTablesResolved(): boolean {
      return (
        this.pendingSalaryTablesCount === 0 &&
        Object.keys(this.salaryTables).length > 0
      )
    },

    /** p4 — keys van klant-toegevoegde ("custom") tabellen, in volgorde
     *  van toevoegen. Wordt gebruikt om de eigen-tabellen-sectie van
     *  de CAO-template te scheiden in de UI. */
    customSalaryTableKeys: (state): string[] =>
      Object.entries(state.salaryTables)
        .filter(([, entry]) => entry.isCustom === true)
        .map(([key]) => key),

    /** p5 — aantal functies dat nog niet `confirmed` is. */
    pendingFunctionMappingCount: (state): number =>
      Object.values(state.functionMapping).filter((m) => !m.confirmed).length,

    /** p5 — aantal functies dat actief is bevestigd. Wordt gebruikt
     *  om de "Bevestig"-knop pas te enablen zodra de gebruiker
     *  minstens één koppeling heeft bevestigd. */
    confirmedFunctionMappingCount: (state): number =>
      Object.values(state.functionMapping).filter((m) => m.confirmed).length,

    /** p5 — alle 7 functies bevestigd? */
    allFunctionMappingsConfirmed(): boolean {
      return (
        this.pendingFunctionMappingCount === 0 &&
        Object.keys(this.functionMapping).length > 0
      )
    },

    /** p5 (Toeslagen) — aantal toeslagen dat nog `pending` is. */
    pendingAllowancesCount: (state): number =>
      Object.values(state.allowances).filter((a) => a.status === 'pending').length,

    /** p5 (Toeslagen) — alle toeslagen op een eindstaat? */
    allAllowancesResolved(): boolean {
      return (
        this.pendingAllowancesCount === 0 &&
        Object.keys(this.allowances).length > 0
      )
    },

    /** p6 (Grondslagen) — toeslagen die meetellen voor de grondslag.
     *  Levert een lijst objecten met `id` en `title` zodat p6 zonder
     *  verdere lookup een checkbox-groep kan renderen. */
    grondslagAllowances: (state) =>
      Object.values(state.allowances)
        .filter(
          (a) =>
            (a.status === 'confirmed' || a.status === 'edited') &&
            a.includesInGrondslag === true,
        )
        .map((a) => ({ id: a.id, title: a.title })),

    /**
     * p6 — alle componenten die als kandidaat voor een grondslag
     * kunnen meetellen. Combineert de vaste basis-componenten met
     * alle op p5 geresolveerde toeslagen (incl. die met
     * `includesInGrondslag = false`, want dat is een p5-vraag voor
     * iets anders). De gebruiker beslist hier per grondslag wat
     * meetelt.
     *
     * Volgorde:
     *   1. Vaste basis-componenten (in seed-volgorde)
     *   2. Geconfirmde/geëditte allowances (in seed-volgorde)
     *
     * Allowances met status `na` of `pending` worden uitgesloten —
     * zo voorkom je dat niet-bevestigde toeslagen alvast als
     * checkbox verschijnen.
     */
    grondslagComponents(state): Array<{
      id: string
      title: string
      alwaysIncluded?: boolean
    }> {
      // Vaste componentenlijst gevoed uit p6 Toeslagen + structurele items.
      // Bruto basisloon is altijd verplicht (locked).
      const baseList = [
        {
          id: 'base.bruto-basisloon',
          title: 'Bruto basisloon',
          alwaysIncluded: true,
        },
        { id: 'base.eindejaarsuitkering', title: 'Eindejaarsuitkering' },
        { id: 'base.ploegendienst', title: 'Ploegendienst' },
        { id: 'base.verschoven-diensten', title: 'Verschoven diensten' },
        { id: 'base.bhv-vergoeding', title: 'BHV-vergoeding' },
        { id: 'base.vakantiegeld', title: 'Vakantiegeld (8%)' },
        { id: 'base.overwerk', title: 'Overwerk' },
        { id: 'base.onregelmatigheidstoeslag', title: 'Onregelmatigheidstoeslag' },
        { id: 'base.consignatie', title: 'Consignatie' },
        { id: 'base.fysieke-belasting', title: 'Fysieke belasting' },
      ]
      // Dynamisch: bevestigde toeslagen van p6 (Toeslagen)
      const fromAllowances = Object.values(state.allowances)
        .filter((a) => a.status === 'confirmed' || a.status === 'edited')
        .map((a) => ({ id: a.id, title: a.title }))
      return [...baseList, ...fromAllowances]
    },

    /** p6 — aantal grondslagen dat nog `pending` is. */
    pendingGrondslagenCount: (state): number =>
      Object.values(state.grondslagen).filter((g) => g.status === 'pending')
        .length,

    /** p6 — alle grondslagen op een eindstaat? */
    allGrondslagenResolved(): boolean {
      return (
        this.pendingGrondslagenCount === 0 &&
        Object.keys(this.grondslagen).length > 0
      )
    },

    /** p8 (Vergoedingen) — aantal vergoedingen dat nog `pending` is. */
    pendingCompensationsCount: (state): number =>
      Object.values(state.compensations).filter(
        (c) => c.status === 'pending',
      ).length,

    /** p8 (Vergoedingen) — alle vergoedingen op een eindstaat? */
    allCompensationsResolved(): boolean {
      return (
        this.pendingCompensationsCount === 0 &&
        Object.keys(this.compensations).length > 0
      )
    },

    /** p9 (Bijzondere uitkeringen) — aantal uitkeringen dat nog `pending` is. */
    pendingBonusesCount: (state): number =>
      Object.values(state.bonuses).filter((b) => b.status === 'pending').length,

    /** p9 (Bijzondere uitkeringen) — alle uitkeringen op een eindstaat? */
    allBonusesResolved(): boolean {
      return (
        this.pendingBonusesCount === 0 &&
        Object.keys(this.bonuses).length > 0
      )
    },

    /** p11 (Verlof) — aantal verlof-cards dat nog `pending` is. */
    pendingLeavesCount: (state): number =>
      Object.values(state.leaves).filter((l) => l.status === 'pending').length,

    /** p11 (Verlof) — alle verlof-cards op een eindstaat? */
    allLeavesResolved(): boolean {
      return (
        this.pendingLeavesCount === 0 &&
        Object.keys(this.leaves).length > 0
      )
    },

    /** p14 (Duurzaamheid) — aantal cards dat nog `pending` is. */
    pendingSustainabilityCount: (state): number =>
      Object.values(state.sustainability).filter(
        (s) => s.status === 'pending',
      ).length,

    /** p14 (Duurzaamheid) — alle cards op een eindstaat? */
    allSustainabilityResolved(): boolean {
      return (
        this.pendingSustainabilityCount === 0 &&
        Object.keys(this.sustainability).length > 0
      )
    },

    /** p15 (Overige regelingen) — aantal cards dat nog `pending` is. */
    pendingAdditionalSchemesCount: (state): number =>
      Object.values(state.additionalSchemes).filter(
        (a) => a.status === 'pending',
      ).length,

    /** p15 — alle cards op een eindstaat?
     *
     *  Subtiele afwijking van de andere `all…Resolved`-getters: hier
     *  vereisen we niet dat er minstens één kaart bestaat, omdat een
     *  gebruiker theoretisch alle eigen toegevoegde regelingen kan
     *  verwijderen. Door alleen op `pending === 0` te checken blijft
     *  de page-bevestig-knop bruikbaar zolang de seeds er zijn (die
     *  zijn niet verwijderbaar). */
    allAdditionalSchemesResolved(): boolean {
      return this.pendingAdditionalSchemesCount === 0
    },

    /** p15 — splitsing voor de progress-counter ("X van 9 + Y eigen"). */
    seededAdditionalSchemesCount(): number {
      return Object.values(this.additionalSchemes).filter(
        (a) => !a.userAdded,
      ).length
    },
    customAdditionalSchemesCount(): number {
      return Object.values(this.additionalSchemes).filter((a) => a.userAdded)
        .length
    },

    /**
     * p7 — leesbare samenvatting van de vakantiegeldgrondslag uit p6.
     *
     * Wordt op p7 in een read-only veld getoond zodat de gebruiker
     * ziet waarover het percentage wordt berekend, met een link
     * terug naar p6 om hem aan te passen. Combineert de titles van
     * alle aangevinkte componenten tot één tekstuele samenvatting,
     * met een fallback wanneer p6 nog niet is geseed of leeg is.
     *
     * Volgorde: vaste basis-componenten eerst, daarna allowances —
     * symmetrisch met `grondslagComponents` getter zodat de
     * samenvatting altijd dezelfde leesvolgorde heeft.
     */
    vakantiegeldGrondslagSummary(state): string {
      const g = state.grondslagen.vacation
      if (!g || g.includedComponentIds.length === 0) {
        return 'Nog niet vastgesteld op stap 6'
      }
      const allComponents = this.grondslagComponents
      const titles = g.includedComponentIds
        .map((id) => allComponents.find((c) => c.id === id)?.title)
        .filter((t): t is string => Boolean(t))
      if (titles.length === 0) return 'Nog niet vastgesteld op stap 6'
      return titles.join(' + ')
    },

    /**
     * p13 — leesbare samenvatting van de pensioengrondslag uit p6.
     *
     * Wordt op p13 in een read-only veld getoond met een link terug
     * naar p6 om hem aan te passen. Symmetrisch met
     * `vakantiegeldGrondslagSummary` qua opbouw.
     */
    pensioenGrondslagSummary(state): string {
      const g = state.grondslagen.pension
      if (!g || g.includedComponentIds.length === 0) {
        return 'Nog niet vastgesteld op stap 6'
      }
      const allComponents = this.grondslagComponents
      const titles = g.includedComponentIds
        .map((id) => allComponents.find((c) => c.id === id)?.title)
        .filter((t): t is string => Boolean(t))
      if (titles.length === 0) return 'Nog niet vastgesteld op stap 6'
      return titles.join(' + ')
    },
  },

  actions: {
    /** Initialiseert pages + fields uit de mock-definities. Idempotent. */
    seedPages() {
      if (this.pages.length === 0) {
        this.pages = buildInitialPages()
        this.fields = buildInitialFields()
      }
      if (Object.keys(this.salaryTables).length === 0) {
        for (const t of salaryTables) {
          this.salaryTables[t.key] = {
            typeId: t.type,
            periodId: t.period,
            status: 'pending',
            edited: false,
          }
        }
      }
      if (Object.keys(this.functionMapping).length === 0) {
        for (const s of FUNCTION_MAPPING_SUGGESTIONS) {
          this.functionMapping[s.abcFunction] = {
            caoGroup: s.caoGroup,
            startStep: s.startStep,
            confirmed: false,
          }
        }
      }
      if (Object.keys(this.allowances).length === 0) {
        for (const seed of allowanceSeeds) {
          this.allowances[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            sourceText: seed.sourceText,
            stapelbaar: seed.stapelbaar,
            stapelbaarNote: seed.stapelbaarNote,
            origin: seed.origin,
            typeCode: seed.typeCode,
            variant: seed.initialVariant,
            status: 'pending',
          }
        }
      }
      if (Object.keys(this.grondslagen).length === 0) {
        for (const seed of grondslagSeeds) {
          this.grondslagen[seed.id] = {
            id: seed.id,
            includedComponentIds: [...seed.defaultIncluded],
            // Default peildatum = AVP-startdatum, conform de afspraak
            // op p1 (sectie A — geldigheid van de regeling).
            peildatum: '2026-08-01',
            peildatumOverridden: false,
            status: 'pending',
          }
        }
      }
      if (Object.keys(this.compensations).length === 0) {
        for (const seed of compensationSeeds) {
          // `defaults` (amount/unit/conditions/etc.) worden hier
          // direct mee-geladen zodat de detail-form bij eerste open
          // van "Wijzig" meteen de gevonden waarden vooringevuld
          // toont in plaats van lege velden.
          this.compensations[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            origin: seed.origin,
            typeCode: seed.typeCode,
            variant: seed.initialVariant,
            status: 'pending',
            ...(seed.defaults ?? {}),
          }
        }
      }
      if (Object.keys(this.bonuses).length === 0) {
        for (const seed of bonusSeeds) {
          this.bonuses[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            origin: seed.origin,
            typeCode: seed.typeCode,
            variant: seed.initialVariant,
            status: 'pending',
          }
        }
      }
      if (Object.keys(this.leaves).length === 0) {
        for (const seed of leaveSeeds) {
          this.leaves[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            origin: seed.origin,
            typeCode: seed.typeCode,
            variant: seed.initialVariant,
            status: 'pending',
            sourceText: seed.sourceText,
          }
        }
      }
      if (Object.keys(this.sustainability).length === 0) {
        for (const seed of sustainabilitySeeds) {
          this.sustainability[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            origin: seed.origin,
            typeCode: seed.typeCode,
            category: seed.category,
            variant: seed.initialVariant,
            status: 'pending',
          }
        }
      }
      if (Object.keys(this.additionalSchemes).length === 0) {
        for (const seed of additionalSchemeSeeds) {
          this.additionalSchemes[seed.id] = {
            id: seed.id,
            title: seed.title,
            summary: seed.summary,
            origin: seed.origin,
            typeCode: seed.typeCode,
            variant: seed.initialVariant,
            status: 'pending',
            userAdded: false,
          }
        }
      }
    },

    /** Bevestig een veld zoals het er stond (status = 'confirmed'). */
    confirmField(id: string) {
      const field = this.fields[id]
      if (!field) return
      field.status = 'confirmed'
      this._removeFromOpen(field.pageId, id)
      this._markPageInProgress(field.pageId)
      this.markDirty()
    },

    /** Wijzig een veld + waarde — status = 'edited'. */
    editField(id: string, value: unknown) {
      const field = this.fields[id]
      if (!field) return
      field.status = 'edited'
      field.value = value
      this._removeFromOpen(field.pageId, id)
      this._markPageInProgress(field.pageId)
      this.markDirty()
    },

    /** Markeer een veld als niet van toepassing. */
    markFieldNotApplicable(id: string) {
      const field = this.fields[id]
      if (!field) return
      field.status = 'na'
      this._removeFromOpen(field.pageId, id)
      this._markPageInProgress(field.pageId)
      this.markDirty()
    },

    /**
     * Bevestig een page als geheel. Alleen mogelijk wanneer er geen
     * open items meer zijn. Springt automatisch naar de volgende page.
     */
    confirmPage(pageId: number) {
      const page = this.pages.find((p) => p.id === pageId)
      if (!page) return
      if (page.openItemIds.length > 0) return
      page.status = 'confirmed'
      const next = this.pages.find((p) => p.id === pageId + 1)
      if (next) {
        this.currentPageId = next.id
      }
      this.markDirty()
    },

    setSigner(signer: AvpSigner) {
      this.signer = signer
    },

    // ─── Assistent-route (AM vult namens klant) ────────────────────
    //
    // Beide acties zijn idempotent en hebben geen side-effects buiten
    // de twee flag-velden + status. De vervolg-flow (banner, finish-
    // screen, dashboard-badges) leest van `flowMode` en past zich
    // aan zonder dat de Smart Form-pages zelf iets weten van de
    // assistent-modus.

    enterAssistentRoute(clientCompanyId: string) {
      this.flowMode = 'assistent'
      this.clientCompanyId = clientCompanyId
      this.avpStatus = 'assistent-in-progress'
      this.markDirty()
    },

    enterKlantRoute() {
      this.flowMode = 'klant'
      this.clientCompanyId = null
      // Status wordt door sendForSignature/signAvp verder gestuurd —
      // hier alleen de flag terugzetten.
      this.markDirty()
    },

    setAvpStatus(status: AvpStatus) {
      this.avpStatus = status
      this.markDirty()
    },

    // ─── AVP-eindstroom (zie prompt 17) ───────────────────────────

    /**
     * Susanna verstuurt het concept ter ondertekening. Zet de status
     * op `awaiting-signature` en logt het verzoek.
     *
     * Idempotent voor de logging: als de gebruiker per ongeluk
     * tweemaal klikt voegen we niet twee request-sent-events toe —
     * dat zou de Activiteitenlog-card vervuilen met duplicaten die
     * geen extra informatie dragen.
     */
    sendForSignature() {
      this.avpStatus = 'awaiting-signature'
      const alreadyLogged = this.activityLog.some(
        (e) => e.type === 'request-sent',
      )
      if (!alreadyLogged) {
        this.activityLog.push({
          type: 'request-sent',
          at: new Date().toISOString(),
          by: 'Susanna Linker',
        })
      }
      this.markDirty()
    },

    /**
     * Idempotent — voegt een 'concept-created'-entry aan de
     * activiteitenlog toe als die er nog niet is. Bedoeld om bij
     * eerste bezoek aan AvpReportPage een audit-trail te starten,
     * zodat het log nooit leeg oogt en de gebruiker direct ziet
     * wanneer het concept is opgeslagen.
     *
     * We gebruiken voor de timestamp niet `Date.now()` maar een
     * vaste demo-datum (1 aug 2026, 14:32) zodat het rapport
     * deterministisch oogt over screenshots en presentaties heen.
     * In productie zou dit `firstSavedAt` of de page-confirm-tijd
     * van page 15 zijn.
     */
    ensureConceptCreatedLogged() {
      const alreadyLogged = this.activityLog.some(
        (e) => e.type === 'concept-created',
      )
      if (alreadyLogged) return
      // Vaste demo-tijdstempel — komt overeen met de "Report date"
      // die op het rapport wordt getoond.
      const conceptCreatedAt = '2026-08-01T14:32:00.000Z'
      // Prepend, zodat de creatie-entry chronologisch bovenaan
      // verschijnt ook als latere events al gelogd zouden zijn
      // (bv. door een ge-restorede demo-state).
      this.activityLog.unshift({
        type: 'concept-created',
        at: conceptCreatedAt,
        by: 'Susanna Linker',
      })
      this.markDirty()
    },

    /**
     * Tonnie heeft de magic-link in zijn inbox geopend. We loggen dit
     * één keer; meerdere bezoeken aan het rapport tellen niet als
     * extra events. Het signer-naamveld komt uit `this.signer` of
     * een vaste fallback voor de demo-flow.
     */
    markOpenedByCustomer() {
      const alreadyLogged = this.activityLog.some(
        (e) => e.type === 'opened-by-customer',
      )
      if (alreadyLogged) return
      this.activityLog.push({
        type: 'opened-by-customer',
        at: new Date().toISOString(),
        by: this.signer?.name ?? 'Tonnie van Dalen',
      })
      this.markDirty()
    },

    /**
     * Onderteken het AVP. `name` is optioneel zodat de oudere
     * `SignerReportPage`-flow (die zonder argument aanroept) niet
     * breekt — daar valt de naam terug op de geplande signer.
     */
    signAvp(name?: string) {
      const finalName = name ?? this.signer?.name ?? 'Tonnie van Dalen'
      const finalEmail = this.signer?.email ?? 't.van.dalen@abcmetaalbv.nl'

      this.avpVersion = 'v1.0'
      this.signedAt = new Date().toISOString()
      this.signedBy = { name: finalName, email: finalEmail }
      this.avpStatus = 'signed'

      // Append-only — als er ergens al een 'signed'-entry zou staan
      // (zou niet moeten), laat die met rust en voeg deze toe; dat
      // levert een eerlijker audit-spoor dan de eerste overschrijven.
      this.activityLog.push({
        type: 'signed',
        at: new Date().toISOString(),
        by: finalName,
      })
      this.markDirty()
    },

    /**
     * De magic-link uit Tonnie's mock-inbox is geklikt. Zet de
     * signer-view-flag aan en logt de eerste open-event.
     */
    enterAsSigner() {
      this.viewAsSigner = true
      this.markOpenedByCustomer()
    },

    /** Navigeer naar een page (gebruikt door de wizard-progress). */
    goToPage(pageId: number) {
      if (this.pages.some((p) => p.id === pageId)) {
        this.currentPageId = pageId
      }
    },

    /** Markeer de "Gather & analyse"-fase als afgerond. De
     *  welkomstpagina is nu de success-state van PAnalysisScreen
     *  (zie SmartFormGatherPage stap 7), dus we hoeven hier geen
     *  banner-flag meer te zetten. */
    completeGather() {
      this.gatherCompleted = true
      this.markDirty()
    },

    /** Reset naar een schone demo-state. */
    resetDemo() {
      this.pages = []
      this.fields = {}
      this.signer = null
      this.avpVersion = null
      this.signedAt = null
      this.avpStatus = 'concept-pending-send'
      this.flowMode = 'klant'
      this.clientCompanyId = null
      this.signedBy = null
      this.viewAsSigner = false
      this.activityLog = []
      this.currentPageId = 1
      this.gatherCompleted = false
      this.avpStarted = false
      this.salaryTables = {}
      this.functionMapping = {}
      this.salaryTablesUploaded = false
      this.allowances = {}
      this.grondslagen = {} as Record<GrondslagId, GrondslagState>
      this.compensations = {}
      this.bonuses = {}
      this.leaves = {}
      this.sustainability = {}
      this.additionalSchemes = {}
      this.saveState = 'idle'
      this.lastSavedAt = null
      this.seedPages()
    },

    // ─── Auto-save ────────────────────────────────────────────────
    //
    // De wizard- en gather-acties roepen `markDirty()` aan zodra er
    // iets wijzigt. Daarna wordt `flushSave()` debounced uitgevoerd
    // (zie helper hieronder). De opslaan-knop in de header roept
    // `flushSave()` direct aan — handig als de gebruiker zekerheid
    // wil zonder op de timer te wachten.

    /**
     * Markeer de huidige state als "vies": er is iets gewijzigd dat
     * nog niet is opgeslagen. Tegelijk markeren we de AVP als
     * gestart, zodat het linker-menu een dot-badge kan tonen.
     */
    markDirty() {
      this.avpStarted = true
      this.saveState = 'dirty'
      _scheduleAutoSave(this)
    },

    /**
     * Forceer een save nu. Verplaatst de state naar `saving`, en na
     * een korte simulatie naar `saved`. Wordt gebruikt door de
     * sticky "Opslaan"-knop én door de auto-save-timer.
     */
    flushSave() {
      if (this.saveState === 'saving') return
      this.saveState = 'saving'
      // Demo-simulatie van een netwerk-roundtrip; vervangen door echte
      // call zodra er een persistence-API is.
      window.setTimeout(() => {
        this.saveState = 'saved'
        this.lastSavedAt = new Date().toISOString()
      }, 350)
    },

    // ─── p5 — Beloning & salaristabellen ──────────────────────────

    /** Markeer dat de upload-flow is afgerond. Hierdoor schakelt
     *  sectie A van de upload-suggestion naar het overzicht-card. */
    markSalaryTablesUploaded() {
      this.salaryTablesUploaded = true
      this.markDirty()
    },

    /** Bevestig een salaristabel zoals hij is. */
    confirmSalaryTable(key: string) {
      const entry = this.salaryTables[key]
      if (!entry) return
      entry.status = 'confirmed'
      this.markDirty()
    },

    /** Markeer een tabel als niet van toepassing voor ABC. */
    markSalaryTableNotApplicable(key: string) {
      const entry = this.salaryTables[key]
      if (!entry) return
      entry.status = 'na'
      this.markDirty()
    },

    /** Reset een tabel naar `pending` (gebruikt door de samenvatting-
     *  matrix als de gebruiker een cel aanklikt om hem opnieuw te
     *  beoordelen). */
    resetSalaryTable(key: string) {
      const entry = this.salaryTables[key]
      if (!entry) return
      entry.status = 'pending'
      this.markDirty()
    },

    /**
     * Sla een volledige tabel-snapshot op. Wordt aangeroepen door de
     * salary-table-editor wanneer de gebruiker op "Opslaan" klikt.
     * De snapshot vervangt de seed-inhoud volledig (naam, geldigheid,
     * rijen, kolommen, cellen). De status (`pending`/`confirmed`/
     * `na`) blijft ongewijzigd zodat opslaan en bevestigen los staan.
     */
    saveSalaryTableSnapshot(key: string, snapshot: SalaryTableSnapshot) {
      const entry = this.salaryTables[key]
      if (!entry) return
      // Diepe kopie zodat de editor zijn eigen buffer kan houden
      // zonder reactivity-bleed.
      entry.snapshot = JSON.parse(JSON.stringify(snapshot))
      entry.edited = true
      this.markDirty()
    },

    /**
     * Voeg een nieuwe, klant-eigen tabel toe. Retourneert de
     * gegenereerde key zodat de caller direct de editor kan openen
     * op de nieuwe tabel.
     */
    addCustomSalaryTable(): string {
      const key = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      this.salaryTables[key] = {
        typeId: null,
        periodId: null,
        status: 'pending',
        edited: false,
        isCustom: true,
        snapshot: emptySnapshot(),
      }
      this.markDirty()
      return key
    },

    /**
     * Verwijder een klant-eigen tabel. Doet niets voor CAO-tabellen
     * (die mogen niet verdwijnen — alleen op `na` worden gezet).
     */
    removeCustomSalaryTable(key: string) {
      const entry = this.salaryTables[key]
      if (!entry || entry.isCustom !== true) return
      delete this.salaryTables[key]
      this.markDirty()
    },

    /**
     * Stel de CAO-groep + start-trede in voor een ABC-functie.
     *
     * 3-status contract: een actieve wijziging telt als impliciete
     * bevestiging ("edited" = eindstatus). De gebruiker hoeft na een
     * aanpassing niet apart op "Bevestigen" te klikken — dat zou
     * dubbele moeite zijn voor een actie die al een expliciete keuze
     * is. Voorwaarde: zowel `caoGroup` als `startStep` moeten een
     * niet-lege waarde hebben; anders blijft de rij `pending` zodat
     * hij in de footer-teller blijft opvallen.
     */
    setFunctionMapping(
      abcFunction: string,
      payload: { caoGroup: string; startStep: string }
    ) {
      const entry = this.functionMapping[abcFunction]
      if (!entry) return
      entry.caoGroup = payload.caoGroup
      entry.startStep = payload.startStep
      entry.confirmed =
        payload.caoGroup.trim().length > 0 &&
        payload.startStep.trim().length > 0
      this.markDirty()
    },

    /** Bevestig de huidige mapping voor een functie. */
    confirmFunctionMapping(abcFunction: string) {
      const entry = this.functionMapping[abcFunction]
      if (!entry) return
      entry.confirmed = true
      this.markDirty()
    },

    /** Hef de bevestiging weer op. Gebruikt door de checkbox-toggle
     *  in p5 zodat de gebruiker een eerder gezette bevestiging kan
     *  terugnemen zonder elders een mutatie te doen. */
    unconfirmFunctionMapping(abcFunction: string) {
      const entry = this.functionMapping[abcFunction]
      if (!entry) return
      entry.confirmed = false
      this.markDirty()
    },

    // ─── p5 — Toeslagen ───────────────────────────────────────────

    /**
     * Bevestig een toeslag zoals voorgesteld.
     *
     * Voor type-A (gevonden) toeslagen → status wordt `confirmed`.
     * Voor type-B (niet-gevonden) toeslagen → status wordt `na`,
     * want de pre-conclusie die we presenteren is "Niet van
     * toepassing voor ABC Metaal" — een bevestiging is dus akkoord
     * met die conclusie, niet een opname als wel-van-toepassing
     * toeslag.
     */
    confirmAllowance(id: string) {
      const a = this.allowances[id]
      if (!a) return
      a.status = a.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /**
     * Markeer een toeslag expliciet als niet van toepassing — alleen
     * relevant voor type-A toeslagen die de gebruiker actief wil
     * uitsluiten ondanks dat ze in de CAO staan. Voor type-B is
     * `confirmAllowance` al voldoende.
     */
    markAllowanceNotApplicable(id: string) {
      const a = this.allowances[id]
      if (!a) return
      a.status = 'na'
      this.markDirty()
    },

    /**
     * Open een toeslag voor wijzigen. Voor type-B betekent dit dat de
     * gebruiker zegt: "Toch wel van toepassing, ik vul de details
     * aan". We flippen de variant naar `'found'` zodat de detail-
     * form opent en bij `editAllowance` straks status `edited` wordt
     * gezet. Voor type-A blijft de variant `'found'` en wordt alleen
     * de form open gezet (UI-state, geen store-mutatie nodig).
     */
    flipAllowanceToFound(id: string) {
      const a = this.allowances[id]
      if (!a) return
      if (a.variant === 'not-found') {
        a.variant = 'found'
        a.status = 'pending'
        this.markDirty()
      }
    },

    /**
     * Sla de wijzigingen op een toeslag-detail-form op. Status wordt
     * `edited` (impliciete bevestiging conform 3-status contract).
     * Alleen verstrekte velden worden gemerged; `undefined`-waardes
     * blijven onaangetast zodat partial updates mogelijk zijn.
     */
    editAllowance(
      id: string,
      patch: Partial<Pick<
        AllowanceState,
        | 'title'
        | 'summary'
        | 'amount'
        | 'unit'
        | 'period'
        | 'cumulationRule'
        | 'appliesTo'
        | 'appliesToFunctions'
        | 'recurrence'
        | 'includesInGrondslag'
      >>,
    ) {
      const a = this.allowances[id]
      if (!a) return
      Object.assign(a, patch)
      a.status = 'edited'
      this.markDirty()
    },

    // ─── p6 — Grondslagen ────────────────��────────────────────────

    /**
     * Bevestig een grondslag zonder wijziging — status wordt
     * `confirmed` en de defaults blijven staan.
     */
    confirmGrondslag(id: GrondslagId) {
      const g = this.grondslagen[id]
      if (!g) return
      g.status = 'confirmed'
      this.markDirty()
    },

    /**
     * Markeer een grondslag als niet van toepassing — relevant bij
     * Ziektegeld waar sommige bedrijven geen aparte grondslag voor
     * voeren.
     */
    markGrondslagNotApplicable(id: GrondslagId) {
      const g = this.grondslagen[id]
      if (!g) return
      g.status = 'na'
      this.markDirty()
    },

    /**
     * Wissel een component-id in/uit voor een grondslag. Een component
     * met `alwaysIncluded = true` (bv. bruto basisloon) kan niet
     * worden uitgevinkt — die check leeft in de UI; de store hoeft
     * dat niet te bewaken.
     *
     * Wijziging zet de status op `edited` (impliciete bevestiging).
     */
    toggleGrondslagComponent(id: GrondslagId, componentId: string) {
      const g = this.grondslagen[id]
      if (!g) return
      const idx = g.includedComponentIds.indexOf(componentId)
      if (idx === -1) {
        g.includedComponentIds.push(componentId)
      } else {
        g.includedComponentIds.splice(idx, 1)
      }
      g.status = 'edited'
      this.markDirty()
    },

    /**
     * Pas de peildatum voor een grondslag aan. Zet `peildatumOverridden`
     * op true zodat de UI de datum-card open laat staan i.p.v. de
     * read-only weergave. Wijziging telt als impliciete bevestiging.
     */
    setGrondslagPeildatum(id: GrondslagId, peildatum: string) {
      const g = this.grondslagen[id]
      if (!g) return
      g.peildatum = peildatum
      g.peildatumOverridden = true
      g.status = 'edited'
      this.markDirty()
    },

    /**
     * Reset peildatum naar de default (AVP-startdatum). Klapt de
     * datum-card weer dicht in de UI.
     */
    resetGrondslagPeildatum(id: GrondslagId) {
      const g = this.grondslagen[id]
      if (!g) return
      g.peildatum = '2026-08-01'
      g.peildatumOverridden = false
      this.markDirty()
    },

    // ─── p8 — Vergoedingen ─────────────────────────────────────���──

    /**
     * Bevestig een vergoeding zoals voorgesteld.
     *
     * Symmetrisch met `confirmAllowance`: voor type-A → status
     * wordt `confirmed`, voor type-B → status wordt `na` (de
     * pre-conclusie "Niet van toepassing voor ABC Metaal" is dan
     * geaccepteerd).
     */
    confirmCompensation(id: string) {
      const c = this.compensations[id]
      if (!c) return
      c.status = c.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /**
     * Markeer een vergoeding als niet van toepassing — alleen
     * relevant voor type-A die de gebruiker actief wil uitsluiten
     * ondanks dat de regeling in de bron staat.
     */
    markCompensationNotApplicable(id: string) {
      const c = this.compensations[id]
      if (!c) return
      c.status = 'na'
      this.markDirty()
    },

    /**
     * Open een type-B vergoeding voor wijzigen — flipt de variant
     * naar `'found'` zodat de detail-form opent en de eerstvolgende
     * `editCompensation` status `edited` kan zetten.
     */
    flipCompensationToFound(id: string) {
      const c = this.compensations[id]
      if (!c) return
      if (c.variant === 'not-found') {
        c.variant = 'found'
        c.status = 'pending'
        this.markDirty()
      }
    },

    /**
     * Sla wijzigingen op een vergoeding-detail-form op. Status wordt
     * `edited` (impliciete bevestiging). Alleen verstrekte velden
     * worden gemerged; `undefined` blijft onaangetast zodat partial
     * updates mogelijk zijn.
     */
    editCompensation(
      id: string,
      patch: Partial<Pick<
        CompensationState,
        | 'title'
        | 'summary'
        | 'amount'
        | 'unit'
        | 'conditions'
        | 'proRataParttime'
        | 'proRataDienstverband'
        | 'appliesTo'
        | 'appliesToFunctions'
        | 'variations'
      >>,
    ) {
      const c = this.compensations[id]
      if (!c) return
      Object.assign(c, patch)
      c.status = 'edited'
      this.markDirty()
    },

    // ─── p9 — Bijzondere uitkeringen ──────────────────────────────

    /**
     * Bevestig een bijzondere uitkering zoals voorgesteld.
     *
     * Symmetrisch met `confirmAllowance`/`confirmCompensation`:
     * type-A → status `confirmed`; type-B → status `na` (de
     * pre-conclusie "Niet van toepassing voor ABC Metaal" wordt
     * geaccepteerd).
     */
    confirmBonus(id: string) {
      const b = this.bonuses[id]
      if (!b) return
      b.status = b.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /**
     * Markeer een uitkering als niet van toepassing — alleen relevant
     * voor type-A die de gebruiker actief wil uitsluiten ondanks dat
     * de regeling in de bron staat.
     */
    markBonusNotApplicable(id: string) {
      const b = this.bonuses[id]
      if (!b) return
      b.status = 'na'
      this.markDirty()
    },

    /**
     * Open een type-B uitkering voor wijzigen — flipt variant naar
     * `'found'` zodat de detail-form opent en de eerstvolgende
     * `editBonus` status `edited` kan zetten.
     */
    flipBonusToFound(id: string) {
      const b = this.bonuses[id]
      if (!b) return
      if (b.variant === 'not-found') {
        b.variant = 'found'
        b.status = 'pending'
        this.markDirty()
      }
    },

    /**
     * Sla wijzigingen op een uitkering-detail-form op. Status wordt
     * `edited` (impliciete bevestiging). Alleen verstrekte velden
     * worden gemerged; `undefined` blijft onaangetast voor partial
     * updates.
     */
    editBonus(
      id: string,
      patch: Partial<Pick<
        BonusState,
        | 'title'
        | 'summary'
        | 'amount'
        | 'unit'
        | 'anchorDate'
        | 'conditions'
        | 'minTenureYears'
        | 'minAge'
        | 'proRataParttime'
        | 'proRataDienstverband'
        | 'appliesTo'
        | 'appliesToFunctions'
      >>,
    ) {
      const b = this.bonuses[id]
      if (!b) return
      Object.assign(b, patch)
      b.status = 'edited'
      this.markDirty()
    },

    // ─── p11 — Verlof ─────────────────────────────────────────────

    /**
     * Bevestig een verlof-card zoals voorgesteld. Symmetrisch met
     * `confirmBonus`/`confirmCompensation`: type-A → `confirmed`,
     * type-B → `na` (pre-conclusie geaccepteerd).
     */
    confirmLeave(id: string) {
      const l = this.leaves[id]
      if (!l) return
      l.status = l.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /** Markeer verlof-card als niet van toepassing. */
    markLeaveNotApplicable(id: string) {
      const l = this.leaves[id]
      if (!l) return
      l.status = 'na'
      this.markDirty()
    },

    /** Type-B → type-A flip. Identiek pattern als bonuses/compensations. */
    flipLeaveToFound(id: string) {
      const l = this.leaves[id]
      if (!l) return
      if (l.variant === 'not-found') {
        l.variant = 'found'
        l.status = 'pending'
        this.markDirty()
      }
    },

    /** Sla detail-form-wijzigingen op; status → `edited`. */
    editLeave(
      id: string,
      patch: Partial<Pick<
        LeaveState,
        | 'title'
        | 'summary'
        | 'daysAmount'
        | 'unit'
        | 'paymentPct'
        | 'requiresOverleg'
        | 'conditions'
      >>,
    ) {
      const l = this.leaves[id]
      if (!l) return
      Object.assign(l, patch)
      l.status = 'edited'
      this.markDirty()
    },

    // ─── p14 — Duurzaam werken en leven ───────────────────────────

    /**
     * Bevestig een duurzaamheid-card zoals voorgesteld. Symmetrisch
     * met `confirmBonus`/`confirmLeave`: type-A → `confirmed`,
     * type-B → `na` (pre-conclusie geaccepteerd).
     */
    confirmSustainability(id: string) {
      const s = this.sustainability[id]
      if (!s) return
      s.status = s.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /** Markeer duurzaamheid-card als niet van toepassing. */
    markSustainabilityNotApplicable(id: string) {
      const s = this.sustainability[id]
      if (!s) return
      s.status = 'na'
      this.markDirty()
    },

    /** Type-B → type-A flip. Identiek pattern als bonuses/leaves. */
    flipSustainabilityToFound(id: string) {
      const s = this.sustainability[id]
      if (!s) return
      if (s.variant === 'not-found') {
        s.variant = 'found'
        s.status = 'pending'
        this.markDirty()
      }
    },

    /** Sla detail-form-wijzigingen op; status → `edited`. */
    editSustainability(
      id: string,
      patch: Partial<Pick<
        SustainabilityState,
        | 'title'
        | 'summary'
        | 'amount'
        | 'unit'
        | 'conditions'
        | 'appliesTo'
        | 'proRataParttime'
      >>,
    ) {
      const s = this.sustainability[id]
      if (!s) return
      Object.assign(s, patch)
      s.status = 'edited'
      this.markDirty()
    },

    // ─── p15 — Overige regelingen ─────────────────────────────────

    /**
     * Bevestig een regeling-card zoals voorgesteld. Symmetrisch met
     * de andere `confirm…`-acties: type-A → `confirmed`, type-B →
     * `na` (pre-conclusie geaccepteerd).
     */
    confirmAdditionalScheme(id: string) {
      const a = this.additionalSchemes[id]
      if (!a) return
      a.status = a.variant === 'not-found' ? 'na' : 'confirmed'
      this.markDirty()
    },

    /** Markeer regeling als niet van toepassing. */
    markAdditionalSchemeNotApplicable(id: string) {
      const a = this.additionalSchemes[id]
      if (!a) return
      a.status = 'na'
      this.markDirty()
    },

    /** Type-B → type-A flip. */
    flipAdditionalSchemeToFound(id: string) {
      const a = this.additionalSchemes[id]
      if (!a) return
      if (a.variant === 'not-found') {
        a.variant = 'found'
        a.status = 'pending'
        this.markDirty()
      }
    },

    /** Sla detail-form-wijzigingen op; status ��� `edited`. */
    editAdditionalScheme(
      id: string,
      patch: Partial<Pick<
        AdditionalSchemeState,
        | 'title'
        | 'summary'
        | 'employerPremium'
        | 'employerPremiumUnit'
        | 'employeePremium'
        | 'employeePremiumUnit'
        | 'coverageAmount'
        | 'coverageUnit'
        | 'conditions'
      >>,
    ) {
      const a = this.additionalSchemes[id]
      if (!a) return
      Object.assign(a, patch)
      // User-added items zonder titel zijn nog "in opbouw" — niet
      // direct als `edited` markeren tot er een naam staat. Anders
      // toont de progress-counter ze als "afgehandeld" terwijl ze
      // visueel nog leeg zijn.
      const hasTitle =
        typeof a.title === 'string' && a.title.trim().length > 0
      a.status = hasTitle ? 'edited' : 'pending'
      this.markDirty()
    },

    /**
     * Voeg een lege gebruiker-eigen regeling-card toe. Geeft de
     * nieuwe id terug zodat de page-component hem direct in zijn
     * lokale `editingIds` kan registreren en het detail-form opent.
     *
     * Id-pattern: `custom-${timestamp}-${random}` om collisions te
     * voorkomen ook als de gebruiker razendsnel meerdere klikt.
     */
    addCustomAdditionalScheme(): string {
      const id = `custom-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`
      this.additionalSchemes[id] = {
        id,
        title: '',
        summary: '',
        origin: null,
        typeCode: '',
        variant: 'found',
        status: 'pending',
        userAdded: true,
      }
      this.markDirty()
      return id
    },

    /** Verwijder een eigen-toegevoegde regeling. Seed-cards
     *  (userAdded=false) zijn beschermd; de UI toont voor hen geen
     *  delete-knop, maar deze guard is verdedigend. */
    removeCustomAdditionalScheme(id: string) {
      const a = this.additionalSchemes[id]
      if (!a || !a.userAdded) return
      delete this.additionalSchemes[id]
      this.markDirty()
    },

    /**
     * Voeg een eigen vergoeding toe op p8. Symmetrisch met
     * `addCustomAdditionalScheme`: lege card als variant='found' zodat
     * de "Wijzigen"-flip niet hoeft, status='pending', userAdded=true.
     */
    addCustomCompensation(): string {
      const id = `custom-comp-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`
      this.compensations[id] = {
        id,
        title: '',
        summary: '',
        origin: null,
        typeCode: '',
        variant: 'found',
        status: 'pending',
        userAdded: true,
      }
      this.markDirty()
      return id
    },

    removeCustomCompensation(id: string) {
      const c = this.compensations[id]
      if (!c || !c.userAdded) return
      delete this.compensations[id]
      this.markDirty()
    },

    /**
     * Voeg een eigen bijzondere uitkering toe op p9. Zelfde patroon
     * als `addCustomCompensation`.
     */
    addCustomBonus(): string {
      const id = `custom-bonus-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`
      this.bonuses[id] = {
        id,
        title: '',
        summary: '',
        origin: null,
        typeCode: '',
        variant: 'found',
        status: 'pending',
        userAdded: true,
      }
      this.markDirty()
      return id
    },

    removeCustomBonus(id: string) {
      const b = this.bonuses[id]
      if (!b || !b.userAdded) return
      delete this.bonuses[id]
      this.markDirty()
    },

    /** Wijzig de weergavenaam van een ABC-functie. Lege/whitespace-
     *  only invoer valt terug op de oorspronkelijke key. Naam-
     *  aanpassing reset de bevestiging — gebruiker moet opnieuw
     *  bevestigen. */
    setFunctionDisplayName(abcFunction: string, displayName: string) {
      const entry = this.functionMapping[abcFunction]
      if (!entry) return
      const trimmed = displayName.trim()
      entry.displayName = trimmed.length > 0 ? trimmed : undefined
      entry.confirmed = false
      this.markDirty()
    },

    /**
     * Voeg een nieuwe ABC-functie toe aan de functionMapping. Gebruikt
     * door p2 ("Functies & dienstverbanden") wanneer Susanna een
     * functie toevoegt die niet in het personeelshandboek stond.
     *
     * De functie krijgt een lege CAO-koppeling (`caoGroup: ''`,
     * `startStep: ''`) en `confirmed: false` — op p4 ("Functie-
     * toewijzing") moet ze nog een CAO-groep + trede kiezen, dat
     * blijft ongewijzigd onderdeel van die stap.
     *
     * `name` is de canonieke key. Wanneer dezelfde naam al bestaat,
     * doet de functie niets — voorkomt accidentele overschrijving.
     * Retourneert de gebruikte key zodat de caller eventueel direct
     * de modal voor naamaanpassing kan openen.
     */
    addFunction(name: string): string | null {
      const trimmed = name.trim()
      if (trimmed.length === 0) return null
      if (this.functionMapping[trimmed]) return trimmed
      this.functionMapping[trimmed] = {
        caoGroup: '',
        startStep: '',
        confirmed: false,
      }
      this.markDirty()
      return trimmed
    },

    /**
     * Verwijder een ABC-functie. Geen confirmatie-protectie in de
     * store zelf — de UI moet bevestiging vragen voordat dit wordt
     * aangeroepen. Daarna kan de functie nooit meer als "gemist"
     * verschijnen op p4; opnieuw toevoegen geeft een schone entry.
     */
    removeFunction(name: string) {
      if (!this.functionMapping[name]) return
      delete this.functionMapping[name]
      this.markDirty()
    },

    // ─── Open-items beheer ────────────────────────────────────────

    /**
     * Voeg een veld toe aan `openItemIds` van zijn page. Idempotent —
     * dubbele aanroepen leiden niet tot dubbele entries. Gebruikt door
     * pages met conditionele velden (p12, p13) die hun sectie-B-velden
     * runtime in de wizard-sidebar-badge willen laten verschijnen
     * zodra de bool-vraag op "Ja" gaat.
     */
    addOpenItem(pageId: number, fieldId: string) {
      const page = this.pages.find((p) => p.id === pageId)
      if (!page) return
      if (!page.openItemIds.includes(fieldId)) {
        page.openItemIds.push(fieldId)
      }
    },

    /** Tegenhanger van `addOpenItem`. Public alias rond de oude
     *  private `_removeFromOpen` voor direct gebruik vanuit pages. */
    removeOpenItem(pageId: number, fieldId: string) {
      this._removeFromOpen(pageId, fieldId)
    },

    // ---- helpers (private) ----

    _removeFromOpen(pageId: number, fieldId: string) {
      const page = this.pages.find((p) => p.id === pageId)
      if (!page) return
      page.openItemIds = page.openItemIds.filter((id) => id !== fieldId)
    },

    _markPageInProgress(pageId: number) {
      const page = this.pages.find((p) => p.id === pageId)
      if (!page) return
      if (page.status === 'unseen') page.status = 'inProgress'
    },
  },
})

/** Lookup van page-titels (voor breadcrumb / progress-labels). */
export function getPageTitle(pageId: number): string {
  return pageDefinitions.find((p) => p.id === pageId)?.title ?? `Page ${pageId}`
}
