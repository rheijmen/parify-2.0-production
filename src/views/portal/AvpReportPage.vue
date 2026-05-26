<!--
  AvpReportPage — centraal AVP-rapport voor Susanna én Tonnie.

  Eén canvas met state-driven render:
   - `concept-pending-send` → Susanna's ready-to-send view
   - `awaiting-signature`   → Susanna's wachtkaart
   - `awaiting-signature` + viewAsSigner → Tonnie's onderteken-view
   - `signed`               → groen succes-vlak vervangt onderteken-card

  Geen aparte SignerReportPage / SignedConfirmationPage. Geen e-mail-
  modal — preview is collapsible binnen de verzendkaart.

  Bron-string-logica per veld zit in `formatBron()` onderaan dit
  bestand: confirmed/edited/na/origin worden naar één leesbare regel
  vertaald.
-->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useSmartFormStore } from '@/stores/smart-form'
import { useMockDataStore } from '@/stores/mock-data'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useSmartFormNav } from '@/composables/useSmartFormNav'
import PAssistentFinishCards from '@/components/avp-finish/PAssistentFinishCards.vue'
import PAccordViaBronModal from '@/components/avp-finish/PAccordViaBronModal.vue'
import POverrideRequestModal from '@/components/avp-finish/POverrideRequestModal.vue'
import type { SmartFormField } from '@/types/smart-form'
import { smartFormSources } from '@/mock/smart-form-sources'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PButton from '@/components/ui/PButton.vue'

import {
  ChevronDown,
  Check,
  FileText,
  Users,
  Briefcase,
  Wallet,
  CalendarDays,
  Sparkles,
  ShieldCheck,
} from 'lucide-vue-next'

const store = useSmartFormStore()
const data = useMockDataStore()
const ui = useUiStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const nav = useSmartFormNav()

// Klantnaam voor de assistent-finish-cards. Zelfde lookup-pattern
// als in SmartFormPageRouter — leidt af van clientCompanyId. Voor
// de klant-route is store.clientCompanyId null en valt de assistent-
// flow toch al niet aan, dus dan is de fallback ongebruikt.
const assistentClientName = computed(() => {
  const id = store.clientCompanyId
  if (!id) return 'de klant'
  return data.customers.find((c) => c.id === id)?.name ?? 'de klant'
})

// In de nieuwe flow tonen we GEEN tekenkeuze-cards meer in het
// Smart Form-eindscherm. De opties (akkoord via bron, TM-override)
// worden aangeboden in het TecqGroep-dashboard (dossier), niet hier.
// Het eindscherm toont alleen "AVP voltooid, tekenverzoek verstuurd".
const showAssistentFinishCards = computed(() => false)

// Toon het vereenvoudigde "AVP voltooid" blok in assistent-modus.
const showAssistentCompleted = computed(
  () =>
    store.flowMode === 'assistent' &&
    (store.avpStatus === 'assistent-in-progress' ||
      store.avpStatus === 'wacht-op-tekenkeuze' ||
      store.avpStatus === 'awaiting-signature'),
)

// ─── Handlers voor de drie tekenkeuze-cards ───────────────────────
//
// @deprecated Sinds 2026-05-04 (avond): deze handlers worden niet
// meer aangeroepen. De drie tekenkeuze-cards (PAssistentFinishCards)
// zijn vervangen door één automatische goedkeurings-mail op P15-
// confirm + twee routes ("Akkoord vastleggen" / "TM-override") op
// het AM-dossier-detail. Status-namen (`wacht-op-tekenkeuze`,
// `geaccordeerd-via-bron`, `wacht-op-tm-goedkeuring`) en
// activity-log-types worden in de dashboard-cleanup hernoemd naar
// resp. `ter-goedkeuring-bij-klant`, `geaccordeerd-door-klant` (met
// `acceptanceMethod`-attribuut) en `wacht-op-tm-override`.
// Canonieke spec:
// docs/2026-05-04-namens-klant-post-completion.md
//
// Blijft staan tot de AM-dashboard + dossier-detail-pagina is
// gebouwd, waarna deze handlers + bijbehorende imports en render-
// blokken in één samenhangende cleanup verdwijnen.
//
// --- Oorspronkelijke beschrijving (historisch) ---
// Elke card schakelt de AVP-status om en triggert een vervolg-flow:
//  - 'klant tekent'        → klant-route + sendForSignature (bestaand)
//  - 'akkoord via bron'    → opent Akkoord-via-bron modal (volgt)
//  - 'ter kennisgeving'    → opent override-modal (volgt)
// 'Doe ik later' parkeert het AVP in 'wacht-op-tekenkeuze'.

function onAssistentChooseCustomerSigns() {
  // We blijven in flowMode='assistent' (audit-trail moet zien dat de
  // AM het invulde) maar duwen het AVP door naar de bestaande
  // signature-flow zoals de klant-route die ook gebruikt.
  store.sendForSignature()
}

// ─── Akkoord-via-bron + override-modal-state ───────────────────────

const accordModalOpen = ref(false)
const overrideModalOpen = ref(false)

function onAssistentChooseAcknowledgeViaBron() {
  accordModalOpen.value = true
}

function onAssistentChooseTerKennisgeving() {
  overrideModalOpen.value = true
}

function onAccordSubmit(payload: { date: string; method: string; note: string }) {
  accordModalOpen.value = false
  store.setAvpStatus('geaccordeerd-via-bron')
  store.activityLog.push({
    type: 'assistent-akkoord-via-bron',
    at: new Date().toISOString(),
    by: `${auth.displayName} — ${payload.method} (${payload.date})`,
  })
  ui.showToast(
    `Akkoord vastgelegd voor ${assistentClientName.value}.`,
    'success',
  )
}

function onOverrideSubmit(_payload: { rationale: string }) {
  overrideModalOpen.value = false
  store.setAvpStatus('wacht-op-tm-goedkeuring')
  store.activityLog.push({
    type: 'assistent-tm-override-aangevraagd',
    at: new Date().toISOString(),
    by: auth.displayName,
  })
  ui.showToast(
    'Verzoek verzonden naar Team Manager. AVP geblokkeerd tot besluit.',
    'success',
  )
}

function onAssistentDefer() {
  store.setAvpStatus('wacht-op-tekenkeuze')
  router.push('/app/dashboard')
}

/**
 * Bij de allereerste bezichtiging van het rapport zorgen we dat het
 * activiteitenlog niet leeg is — de gebruiker wil zien wanneer het
 * concept is aangemaakt, niet pas vanaf het tekenverzoek.
 *
 * Dit gebeurt op `onMounted` zodat een server-side render of een
 * niet-geactiveerde demo (zonder avpStarted) niet automatisch een
 * audit-entry creëert. De action zelf is idempotent.
 */
onMounted(() => {
  // Deeplink-bewuste flowMode-init: AM die rechtstreeks op
  // /app/avp-assistent/report binnenkomt (springboard / devjump)
  // moet meteen de tekenkeuze-cards zien — zonder dit blijft
  // flowMode='klant' staan en valt de AM-finish-view weg.
  if (
    route.path.startsWith('/app/avp-assistent') &&
    store.flowMode !== 'assistent'
  ) {
    store.enterAssistentRoute('cust-abc-metaal')
  }
  store.ensureConceptCreatedLogged()
})

// ─── Scroll-direction → auto-hide voor het tekenpaneel ────────────
//
// Het zwevende paneel onderaan blijft in beeld zolang de gebruiker
// rust of omhoog scrollt. Naar beneden scrollen (verder lezen)
// schuift het paneel uit beeld zodat het niet over inhoud blijft
// liggen; bij omhoog scrollen komt het terug. Drempel van 5px
// voorkomt jitter door subpixel-scroll-events.

const lastScrollY = ref(0)
const hideOnScroll = ref(false)

function onScroll() {
  const currentY = window.scrollY
  if (currentY <= 0) {
    hideOnScroll.value = false
    lastScrollY.value = 0
    return
  }
  const delta = currentY - lastScrollY.value
  if (delta > 5) hideOnScroll.value = true
  else if (delta < -5) hideOnScroll.value = false
  lastScrollY.value = currentY
}

onMounted(() => {
  lastScrollY.value = window.scrollY
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

// ─── Headers / metadata ───────────────────────────────────────────

const reportDate = '1 aug 2026, 14:32'
const validFrom = '1 augustus 2026'
const validUntil = '31 juli 2027'
const companyName = 'ABC Metaal B.V.'
const companyAddress = 'Industrieweg 12, 7891 AA Almelo'

const signerName = computed(() => store.signer?.name ?? 'Tonnie van Dalen')
const signerEmail = computed(
  () => store.signer?.email ?? 't.van.dalen@abcmetaalbv.nl',
)
const signerRole = computed(
  () => store.signer?.role ?? 'Eigenaar / Algemeen Directeur',
)

// ─── State-derived UI flags ───────────────────────────────────────

const isSigner = computed(() => store.viewAsSigner === true)
const status = computed(() => store.avpStatus)

// ─── Sections / steps configuration ────────────────────────────���──

interface QCard {
  title: string
  subCategory?: string
  /** Antwoord-tekst, voor `not-applicable`-items overschreven door
   *  de "Bevestigd: Niet van toepassing."-regel. */
  answer: string
  bron: string
}

interface StepBlock {
  id: number
  title: string
  cards: QCard[]
}

/** Helper — neem een veld uit de store en lees waarde + bron. */
function fieldCard(
  fieldId: string,
  questionTitle: string,
  fallback = '—',
): QCard {
  const f = store.fields[fieldId]
  if (!f) {
    return {
      title: questionTitle,
      answer: fallback,
      bron: 'Bron: Bevestigd door gebruiker',
    }
  }
  return {
    title: questionTitle,
    answer: formatValue(f) || fallback,
    bron: formatBron(f),
  }
}

/** Render-veilige waarde-string. */
function formatValue(f: SmartFormField): string {
  if (f.value === null || f.value === undefined || f.value === '') return ''
  if (typeof f.value === 'boolean') return f.value ? 'Ja' : 'Nee'
  if (typeof f.value === 'number') return String(f.value)
  return String(f.value)
}

/**
 * Bron-regel-logica volgens prompt 17:
 *  - 'confirmed' zonder origin   → "Bevestigd door gebruiker"
 *  - 'confirmed' mét origin      → "{labelLang}, {ref}"
 *  - 'edited'                    → "Aangepast door gebruiker"
 *  - 'not-applicable' / 'na'     → "Bevestigd door gebruiker"
 *
 * 'prefilled' wordt in dit rapport behandeld als bevestigd-met-origin
 * — als de gebruiker wél prefilled-velden ongewijzigd heeft gelaten,
 * is dat in de praktijk hetzelfde als bevestigd. Dat houdt de bron-
 * regels bruikbaar voor demo-data waar niet alle velden de wizard
 * hebben doorlopen.
 */
function formatBron(f: SmartFormField): string {
  if (f.status === 'edited') return 'Bron: Aangepast door gebruiker'
  if (f.origin) {
    const src = smartFormSources[f.origin.source]
    const label = src?.labelLang ?? f.origin.source
    return `Bron: ${label}, ${f.origin.ref}`
  }
  return 'Bron: Bevestigd door gebruiker'
}

/** Voor cards-pages: produceer een QCard uit een card-state. */
function cardItemToQCard(c: {
  title: string
  summary: string
  status: string
  origin: { source: string; ref: string } | null
}): QCard {
  if (c.status === 'na') {
    return {
      title: c.title,
      answer: 'Bevestigd: Niet van toepassing.',
      bron: 'Bron: Bevestigd door gebruiker',
    }
  }
  if (c.status === 'edited') {
    return {
      title: c.title,
      answer: c.summary || 'Aangepast.',
      bron: 'Bron: Aangepast door gebruiker',
    }
  }
  // confirmed (met of zonder origin)
  if (c.origin) {
    const src = smartFormSources[c.origin.source as keyof typeof smartFormSources]
    const label = src?.labelLang ?? c.origin.source
    return {
      title: c.title,
      answer: c.summary || 'Bevestigd.',
      bron: `Bron: ${label}, ${c.origin.ref}`,
    }
  }
  return {
    title: c.title,
    answer: c.summary || 'Bevestigd.',
    bron: 'Bron: Bevestigd door gebruiker',
  }
}

// Per-stap blokken (gecureerde lijst — niet elk veld is leesbaar
// als losse vraag, dus we kiezen de inhoudelijk dragende velden).

const steps = computed<StepBlock[]>(() => {
  const result: StepBlock[] = []

  // Stap 1 — Algemeen
  result.push({
    id: 1,
    title: 'Algemeen',
    cards: [
      fieldCard('p1.avrName', 'Wat is de naam van deze AVP?'),
      {
        title: 'Wat is de geldigheidsperiode van deze AVP?',
        answer: `${validFrom} – ${validUntil}`,
        bron: 'Bron: Bevestigd door gebruiker',
      },
      fieldCard('p1.companyName', 'Voor welk bedrijf geldt deze AVP?'),
      fieldCard('p1.companyKvk', 'Wat is het KvK-nummer?'),
      fieldCard('p1.contactName', 'Wie is de contactpersoon namens de klant?'),
      {
        title: 'Wie is de tekenbevoegde namens dit bedrijf?',
        answer: `${signerName.value} — ${signerRole.value}`,
        bron: 'Bron: Bevestigd door gebruiker',
      },
    ],
  })

  // Stap 2 — Functies & dienstverbanden
  result.push({
    id: 2,
    title: 'Functies & dienstverbanden',
    cards: [
      fieldCard('p2.functionCount', 'Hoeveel verschillende functies kent ABC metaal?', '7'),
      fieldCard('p2.contractCount', 'Hoeveel typen dienstverbanden gebruikt de organisatie?', '3'),
      fieldCard('p2.employeeCount', 'Hoeveel medewerkers vallen onder deze AVP?', '120'),
    ],
  })

  // Stap 3 — Beloning & salaristabellen (special)
  const tables = Object.values(store.salaryTables)
  const tablesConfirmed = tables.filter((t) => t.status === 'confirmed').length
  const tablesNa = tables.filter((t) => t.status === 'na').length
  result.push({
    id: 3,
    title: 'Beloning & salaristabellen',
    cards: [
      fieldCard('p3.caoName', 'Welke CAO is van toepassing?', 'CAO Metaal & Techniek 2026-2027'),
      {
        title: 'Welke salaristabellen worden gehanteerd?',
        subCategory: 'Per type × periode',
        answer: `4 typen × 3 periodes — ${tablesConfirmed} cellen bevestigd, ${tablesNa} cellen niet van toepassing.`,
        bron: 'Bron: Bevestigd door gebruiker',
      },
    ],
  })

  // Stap 4 — Functie-toewijzing
  result.push({
    id: 4,
    title: 'Functie-toewijzing',
    cards: [
      {
        title: 'Hoe zijn ABC-functies gekoppeld aan CAO-schalen?',
        answer: `${Object.keys(store.functionMapping).length || 7} functie-koppelingen bevestigd op basis van de CAO-functiematrix.`,
        bron: 'Bron: CAO Metaal & Techniek 2026, bijlage A',
      },
    ],
  })

  // Stap 5 — Toeslagen (cards)
  result.push({
    id: 5,
    title: 'Toeslagen',
    cards: Object.values(store.allowances).map(cardItemToQCard),
  })

  // Stap 6 — Grondslagen
  result.push({
    id: 6,
    title: 'Grondslagen',
    cards: [
      {
        title: 'Welke loondelen vormen de pensioengrondslag?',
        answer: store.pensioenGrondslagSummary,
        bron: 'Bron: Bevestigd door gebruiker',
      },
      {
        title: 'Welke loondelen vormen de vakantiegeld-grondslag?',
        answer: store.vakantiegeldGrondslagSummary,
        bron: 'Bron: Bevestigd door gebruiker',
      },
    ],
  })

  // Stap 7 — Vakantiebijslag
  result.push({
    id: 7,
    title: 'Vakantiebijslag',
    cards: [
      fieldCard('p7.percentage', 'Welk percentage vakantiebijslag wordt uitbetaald?', '8'),
      fieldCard('p7.payoutMonth', 'In welke maand wordt de vakantiebijslag uitbetaald?', 'Mei'),
      fieldCard('p7.proRataParttime', 'Geldt pro-rata bij parttime dienstverband?', 'Ja'),
    ],
  })

  // Stap 8 — Vergoedingen (cards)
  result.push({
    id: 8,
    title: 'Vergoedingen',
    cards: Object.values(store.compensations).map(cardItemToQCard),
  })

  // Stap 9 — Bijzondere uitkeringen (cards)
  result.push({
    id: 9,
    title: 'Bijzondere uitkeringen',
    cards: Object.values(store.bonuses).map(cardItemToQCard),
  })

  // Stap 10 — Loondoorbetaling bij ziekte
  result.push({
    id: 10,
    title: 'Loondoorbetaling bij ziekte',
    cards: [
      fieldCard('p10.year1Percentage', 'Welk percentage van het loon wordt in jaar 1 doorbetaald?', '100'),
      fieldCard('p10.year2Percentage', 'En in jaar 2?', '70'),
      fieldCard('p10.waitingDays', 'Hoeveel wachtdagen worden gehanteerd?', '0'),
    ],
  })

  // Stap 11 — Verlof & ATV (cards)
  result.push({
    id: 11,
    title: 'Verlof & ATV',
    cards: Object.values(store.leaves).map(cardItemToQCard),
  })

  // Stap 12 — Individueel keuze budget
  result.push({
    id: 12,
    title: 'Individueel keuze budget',
    cards: [
      fieldCard('p12.heeftIkb', 'Heeft de organisatie een Individueel Keuze Budget (IKB)?', 'Nee, niet van toepassing'),
    ],
  })

  // Stap 13 — Pensioen
  result.push({
    id: 13,
    title: 'Pensioen',
    cards: [
      {
        title: 'Welk pensioenfonds is van toepassing?',
        answer: 'PMT — Pensioenfonds Metaal & Techniek',
        bron: 'Bron: Pensioenfonds Metaal & Techniek — Reglement 2026, §1',
      },
      fieldCard('p13.werkgeverspremie', 'Wat is het werkgeverspremie-percentage?', '21,55'),
      fieldCard('p13.werknemerspremie', 'Wat is het werknemerspremie-percentage?', '7,15'),
      fieldCard('p13.franchise', 'Welke franchise wordt gehanteerd?', '€ 17.545'),
      fieldCard('p13.maxLoon', 'Wat is het maximum pensioengevend loon?', '€ 137.800'),
    ],
  })

  // Stap 14 — Duurzaam werken en leven (cards)
  result.push({
    id: 14,
    title: 'Duurzaam werken en leven',
    cards: Object.values(store.sustainability).map(cardItemToQCard),
  })

  // Stap 15 — Overige regelingen (cards)
  result.push({
    id: 15,
    title: 'Overige regelingen',
    cards: Object.values(store.additionalSchemes).map(cardItemToQCard),
  })

  return result
})

// ─── Samenvatting in cijfers ──────────────────────────────────────

/**
 * Hoogtepunten van het AVP in één oogopslag — bedoeld als
 * leesvoorbereiding boven de gedetailleerde stap-voor-stap-secties.
 *
 * Alle cijfers komen rechtstreeks uit de store; geen hardcoded
 * waarden. We tellen hier liever conservatief (alleen items die
 * niet `not-applicable` zijn) zodat het cijfer "5 toeslagen" ook
 * écht 5 actief geconfigureerde toeslagen weergeeft, niet inclusief
 * de niet-van-toepassing-cards.
 */
function activeCount(items: { status?: string }[]): number {
  return items.filter((i) => i.status !== 'not-applicable').length
}

const summaryMetrics = computed(() => {
  const allowances = Object.values(store.allowances)
  const compensations = Object.values(store.compensations)
  const bonuses = Object.values(store.bonuses)
  const leaves = Object.values(store.leaves)
  const sustainability = Object.values(store.sustainability)
  const additional = Object.values(store.additionalSchemes)

  const employees = String(store.fields['p2.employeeCount']?.value ?? '120')
  const functions = String(store.fields['p2.functionCount']?.value ?? '7')
  const vakantieBijslag = String(store.fields['p7.percentage']?.value ?? '8')

  return [
    { icon: Users, label: 'Medewerkers', value: employees },
    { icon: Briefcase, label: 'Functies', value: functions },
    {
      icon: Wallet,
      label: 'Vakantiebijslag',
      value: `${vakantieBijslag}%`,
    },
    {
      icon: Sparkles,
      label: 'Toeslagen',
      value: String(activeCount(allowances)),
    },
    {
      icon: Wallet,
      label: 'Vergoedingen',
      value: String(activeCount(compensations)),
    },
    {
      icon: ShieldCheck,
      label: 'Bijzondere uitkeringen',
      value: String(activeCount(bonuses)),
    },
    {
      icon: CalendarDays,
      label: 'Verlofregelingen',
      value: String(activeCount(leaves)),
    },
    {
      icon: Sparkles,
      label: 'Duurzaam werken',
      value: String(activeCount(sustainability)),
    },
    {
      icon: Briefcase,
      label: 'Overige regelingen',
      value: String(activeCount(additional)),
    },
  ]
})

// ─── Acties ───────────────────────────────────────────────────────

const showEmailPreview = ref(false)
const signerNameInput = ref('')
const signerConfirm = ref(false)
const sendToast = ref<string | null>(null)

const canSign = computed(
  () =>
    isSigner.value &&
    signerConfirm.value === true &&
    signerNameInput.value.trim() === signerName.value,
)

function smoothScrollToSigning() {
  const el = document.getElementById('signing-element')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function handleSendForSignature() {
  store.sendForSignature()
  sendToast.value = `Verzonden naar ${signerEmail.value} op ${reportDate}`
  // Bewust geen auto-redirect — de gebruiker blijft op de
  // rapport-pagina staan zodat ze de status zelf zien wijzigen
  // (toast + zwevend paneel + activity-log). Een automatische
  // navigatie naar /portal/inbox voelt als "weggetrokken worden"
  // zonder duidelijke aanleiding. De wachtkaart toont een
  // expliciete "Bekijk inbox-preview"-knop voor wie dat wel wil.
}

function handleResend() {
  store.sendForSignature()
  sendToast.value = `Opnieuw verzonden naar ${signerEmail.value}`
}

// ─── Anti-blockers: 'Verander tekenaar' ───────────────────────────
//
// Susanna kan vastlopen wanneer de geplande tekenaar (Tonnie) niet
// beschikbaar is — dan wil ze óf zelf tekenen óf iemand anders
// aanwijzen. Twee link-knoppen op het zwevende paneel halen die druk
// weg zonder helemaal terug te hoeven naar p1.

function signAsSelf() {
  // Susanna neemt de tekenaarsrol over. We zetten haar contact-
  // gegevens als signer, springen door naar 'awaiting-signature'
  // (zonder e-mail-toast — er gaat niets de deur uit) en activeren
  // signer-view zodat de Onderteken digitaal-form direct beschikbaar
  // is. De activity-log volgt via setSigner-side-effects niet; dat
  // mag een latere uitbreiding zijn als we self-sign apart willen
  // tellen.
  store.setSigner({
    name: 'Susanna Linker',
    email: 's.linker@abcmetaalbv.nl',
    role: 'HR-administratie',
  })
  if (store.avpStatus === 'concept-pending-send') {
    store.sendForSignature()
  }
  store.viewAsSigner = true
  smoothScrollToSigning()
}

function reassignSigner() {
  // Tekenaar-velden leven op p1. Doorrouteren is sneller dan de hele
  // signer-edit hier dupliceren. Path-prefix volgt de huidige mount
  // (klant-portal vs assistent-AM), zodat AM en klant elk in hun
  // eigen route blijven.
  store.goToPage(1)
  nav.goToPage(1)
}

function handleConfirmSign() {
  if (!canSign.value) return
  store.signAvp(signerNameInput.value.trim())
}

// JSON/PDF-export-logica is bewust verwijderd uit de klant-view.
// Wanneer de Account Manager een download-actie krijgt op
// /app/getekend, kan de bouw van het AVP-payload-object terug
// landen — bij voorkeur als composable zodat dezelfde shape
// hergebruikt wordt door beide kanten.

// Activity log timestamp formatting
function formatActivityTimestamp(at: string): string {
  try {
    const d = new Date(at)
    return d.toLocaleString('nl-NL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return at
  }
}

const activityLabels: Record<string, (by: string) => string> = {
  'concept-created': (by) => `Concept aangemaakt door ${by}`,
  'request-sent': (by) => `Verzoek verstuurd door ${by}`,
  'opened-by-customer': (by) => `Geopend door de klant (${by})`,
  signed: (by) => `Ondertekend door ${by}`,
}
</script>

<template>
  <div class="max-w-5xl mx-auto pb-24">
    <!-- ── Sectie A — Sticky header ───────────────────────────
         `top-14` om net onder de portal-PTopbar (h-14, fixed) te
         landen, en `z-10` zodat hij ónder de topbar (z-20) blijft
         tijdens scrollen. Eerder stond hij op top-0/z-20 waardoor
         hij over de portal-titel "ABC Metaal B.V." schoof — nu
         staat hij netjes ingeklemd onder de chrome. -->
    <header
      class="sticky top-14 z-10 bg-white border-b border-gray-200 -mx-6 px-6 py-4 mb-4"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <h1 class="text-xl font-bold text-gray-900 truncate">
            AVP — Arbeidsvoorwaardenprofiel {{ companyName }}
          </h1>
          <p class="text-xs text-gray-500 mt-0.5">
            Geldig van {{ validFrom }} tot {{ validUntil }} · Report date:
            {{ reportDate }}
          </p>
        </div>
      </div>
    </header>

    <!-- ── Sectie B — Zwevend paneel (fixed bottom) ─────────────
         Het paneel is `fixed` zodat het altijd onderaan het viewport
         blijft staan, net boven de PFooter (h-12 + 4× h-1.5 ≈ 72px,
         vandaar bottom-[88px] met 16px lucht). Sidebar-aware via
         left-16/left-64. Auto-hide op scroll-down (zie onScroll-
         listener) zodat het paneel niet in de weg zit terwijl
         Susanna of Tonnie het rapport leest. -->
    <div
      :class="[
        'fixed bottom-[88px] right-0 z-30 px-6 transition-transform duration-300 ease-out',
        ui.sidebarCollapsed ? 'left-16' : 'left-64',
        hideOnScroll ? 'translate-y-[200%]' : 'translate-y-0',
      ]"
    >
      <!-- concept-pending-send: Susanna ready to send -->
      <div
        v-if="status === 'concept-pending-send' && !isSigner"
        class="bg-white border border-blue-200 ring-1 ring-black/5 rounded-xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] p-5"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-gray-900">
              Klaar om te versturen ter ondertekening
            </h2>
            <p class="text-xs text-gray-600 mt-1">
              {{ signerName }} ontvangt een e-mail met magic-link om dit AVP
              digitaal te ondertekenen.
            </p>
          </div>
          <PButton variant="primary" @click="smoothScrollToSigning">
            Verstuur tekenverzoek
          </PButton>
        </div>
        <div class="mt-3 flex items-center gap-4 text-xs text-gray-500">
          <span>Of:</span>
          <button
            type="button"
            class="text-primary hover:underline"
            @click="signAsSelf"
          >
            Onderteken zelf
          </button>
          <button
            type="button"
            class="text-primary hover:underline"
            @click="reassignSigner"
          >
            Wijs andere tekenaar aan
          </button>
        </div>
      </div>

      <!-- awaiting-signature: Susanna's wachtkaart -->
      <div
        v-else-if="status === 'awaiting-signature' && !isSigner"
        class="bg-white border border-blue-200 ring-1 ring-black/5 rounded-xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] p-5"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-gray-900">
              Wacht op ondertekening
            </h2>
            <p class="text-xs text-gray-600 mt-1">
              Verzonden naar {{ signerEmail }} op {{ reportDate }}.
            </p>
          </div>
          <PButton variant="secondary" @click="router.push('/portal/inbox')">
            Bekijk inbox-preview
          </PButton>
        </div>
        <div class="mt-3 flex items-center gap-4 text-xs text-gray-500">
          <span>Of:</span>
          <button
            type="button"
            class="text-primary hover:underline"
            @click="signAsSelf"
          >
            Onderteken zelf
          </button>
          <button
            type="button"
            class="text-primary hover:underline"
            @click="reassignSigner"
          >
            Wijs andere tekenaar aan
          </button>
        </div>
      </div>

      <!-- awaiting-signature + signer-view: Tonnie's signing prompt -->
      <div
        v-else-if="status === 'awaiting-signature' && isSigner"
        class="bg-white border border-blue-200 ring-1 ring-black/5 rounded-xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] p-5"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-gray-900">
              Ondertekening gewenst
            </h2>
            <p class="text-xs text-gray-600 mt-1">
              Susanna Linker heeft dit AVP voorbereid namens {{ companyName }}.
              Beoordeel het en onderteken digitaal.
            </p>
          </div>
          <PButton variant="primary" @click="smoothScrollToSigning">
            Nu ondertekenen
          </PButton>
        </div>
        <div class="mt-3 flex items-center gap-4 text-xs text-gray-500">
          <span>Of:</span>
          <button
            type="button"
            class="text-primary hover:underline"
            @click="reassignSigner"
          >
            Wijs andere tekenaar aan
          </button>
        </div>
      </div>

      <!-- signed: zwevend paneel verdwijnt — geen render -->
    </div>

    <!-- Toast voor "Verzonden naar..." melding -->
    <div v-if="sendToast" class="mb-4">
      <PStepMessage
        tone="success"
        :title="sendToast"
        :dismissable="true"
        @close="sendToast = null"
      />
    </div>

    <!-- ── Sectie C — Wat gebeurt er na ondertekening ─────────────── -->
    <PStepMessage
      tone="info"
      title="Wat gebeurt er na ondertekening?"
      description="Na ondertekening wordt deze AVP de basis voor onze onderlinge afspraken. Het AVP hoeft doorgaans maar 1 of 2 keer per jaar te worden herzien."
      :dismissable="false"
      class="mb-6"
    />

    <!-- ── Sectie D — Bedrijfs- en contactinformatie ───────── -->
    <PDetailSection title="Bedrijfs- en contactinformatie" class="mb-4">
      <dl class="grid grid-cols-1 md:grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        <dt class="text-gray-500">Bedrijfsnaam</dt>
        <dd class="text-gray-900">{{ companyName }}</dd>
        <dt class="text-gray-500">Adres</dt>
        <dd class="text-gray-900">{{ companyAddress }}</dd>
        <dt class="text-gray-500">KvK-nummer</dt>
        <dd class="text-gray-900">
          {{ store.fields['p1.companyKvk']?.value ?? '08123456' }}
        </dd>
        <dt class="text-gray-500">Sector / CAO</dt>
        <dd class="text-gray-900">
          Metaalbewerking — CAO Metaal &amp; Techniek 2026-2027
        </dd>
        <dt class="text-gray-500">Contactpersoon</dt>
        <dd class="text-gray-900">
          Susanna Linker — s.linker@abcmetaalbv.nl
        </dd>
        <dt class="text-gray-500">Tekenaar</dt>
        <dd class="text-gray-900">
          {{ signerName }} — {{ signerEmail }}
        </dd>
        <dt class="text-gray-500">Functie tekenaar</dt>
        <dd class="text-gray-900">{{ signerRole }}</dd>
      </dl>
    </PDetailSection>

    <!-- ── Sectie D2 — Voorwoord ───────────────────────────────
         Een korte introductie helpt de tekenaar (Tonnie) en
         externe lezers begrijpen waar dit document over gaat
         zonder eerst door alle stap-secties te scrollen. Niet
         dynamisch — bewuste copywriting voor de demo. -->
    <PDetailSection title="Voorwoord" class="mb-4">
      <p class="text-sm text-gray-700 leading-relaxed mb-3">
        Dit Arbeidsvoorwaardenprofiel (AVP) bundelt het complete
        beloningsbeleid van {{ companyName }} voor de periode
        {{ validFrom }} tot {{ validUntil }}. Het is samengesteld
        op basis van de geldende CAO Metaal &amp; Techniek,
        het personeelshandboek en aanvullende bedrijfsregelingen.
      </p>
      <p class="text-sm text-gray-700 leading-relaxed mb-3">
        Het rapport volgt de SETU-standaard v2.1.0 voor uitwisseling
        van arbeidsvoorwaarden tussen werkgevers, payroll-systemen
        en pensioenuitvoerders. Na ondertekening kan dit AVP
        machine-leesbaar worden uitgewisseld zonder handmatige
        herinvoer.
      </p>
      <p class="text-sm text-gray-700 leading-relaxed">
        Per onderdeel staat aangegeven of de informatie afkomstig is
        uit een brondocument (CAO, handboek of beleidsstuk) of
        bevestigd is door een gemachtigde namens {{ companyName }}.
      </p>
    </PDetailSection>

    <!-- ── Sectie D3 — Samenvatting in cijfers ─────────────────
         Compacte stat-grid bovenaan zodat lezers direct een gevoel
         krijgen van de schaal en breedte van het AVP, zonder eerst
         door 15 detailsecties te scrollen. Cijfers komen uit de
         smart-form-store; "actief" telt zonder `not-applicable`. -->
    <PDetailSection title="Samenvatting in cijfers" class="mb-4">
      <div
        class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3"
      >
        <div
          v-for="metric in summaryMetrics"
          :key="metric.label"
          class="border border-gray-200 rounded-lg p-4 flex items-start gap-3"
        >
          <div
            class="w-9 h-9 rounded-md bg-primary-light flex items-center justify-center flex-shrink-0"
          >
            <component
              :is="metric.icon"
              :size="18"
              class="text-primary"
            />
          </div>
          <div class="min-w-0">
            <p class="text-2xl font-semibold text-gray-900 leading-tight">
              {{ metric.value }}
            </p>
            <p class="text-xs text-gray-500 mt-0.5">
              {{ metric.label }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie E — Documentatie (placeholder) ────────────── -->
    <PDetailSection title="Arbeidsvoorwaarden documentatie" class="mb-4">
      <ul class="space-y-2">
        <li
          class="flex items-center justify-between gap-4 border border-gray-200 rounded-lg px-4 py-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <FileText :size="18" class="text-gray-400 flex-shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-medium text-gray-900">
                CAO Metaal &amp; Techniek 2026-2027.pdf
              </p>
              <p class="text-xs text-gray-500">2,1 MB</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-shrink-0">
            <PBadge variant="neutral" label="CAO" />
            <span class="text-xs text-gray-500">Geldig tot 31 dec 2027</span>
          </div>
        </li>
        <li
          class="flex items-center justify-between gap-4 border border-gray-200 rounded-lg px-4 py-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <FileText :size="18" class="text-gray-400 flex-shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-medium text-gray-900">
                Personeelshandboek ABC Metaal 2025.pdf
              </p>
              <p class="text-xs text-gray-500">1,4 MB</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-shrink-0">
            <PBadge variant="neutral" label="Personeelshandboek" />
            <span class="text-xs text-gray-500">Geldig tot 31 mrt 2027</span>
          </div>
        </li>
        <li
          class="flex items-center justify-between gap-4 border border-gray-200 rounded-lg px-4 py-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <FileText :size="18" class="text-gray-400 flex-shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-medium text-gray-900">
                Mobiliteitsregeling ABC 2025.pdf
              </p>
              <p class="text-xs text-gray-500">320 KB</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-shrink-0">
            <PBadge variant="neutral" label="Mobiel-beleid" />
            <span class="text-xs text-gray-500">Geldig tot 31 dec 2026</span>
          </div>
        </li>
      </ul>
    </PDetailSection>

    <!-- ── Sectie F — Smart Form-secties (1..15) ───────────── -->
    <PDetailSection
      v-for="step in steps"
      :key="step.id"
      :title="`${step.id}. ${step.title}`"
      class="mb-4"
    >
      <div v-if="step.cards.length === 0" class="text-sm text-gray-500 italic">
        Geen geregistreerde antwoorden in deze stap.
      </div>
      <div v-else class="space-y-3">
        <article
          v-for="(card, idx) in step.cards"
          :key="`${step.id}-${idx}`"
          class="border border-gray-200 rounded-lg p-4"
        >
          <h3 class="text-sm font-semibold text-gray-900 mb-1">
            {{ card.title }}
          </h3>
          <p
            v-if="card.subCategory"
            class="text-xs font-semibold text-gray-700 mb-1"
          >
            {{ card.subCategory }}
          </p>
          <p class="text-sm text-gray-700 leading-relaxed mb-2">
            {{ card.answer }}
          </p>
          <p class="text-xs text-gray-500 italic">{{ card.bron }}</p>
        </article>
      </div>
    </PDetailSection>

    <!-- ── Sectie G — Activiteitenlog ──────────────────────── -->
    <PDetailSection title="Activiteitenlog" class="mb-4">
      <div
        v-if="store.activityLog.length === 0"
        class="text-sm text-gray-500 italic"
      >
        Het activiteitenlog vult zich vanaf het moment dat je het tekenverzoek
        verstuurt.
      </div>
      <ul v-else class="divide-y divide-gray-100">
        <li
          v-for="(entry, idx) in store.activityLog"
          :key="idx"
          class="flex items-center justify-between py-3 text-sm"
        >
          <span class="text-gray-900">
            {{ activityLabels[entry.type]?.(entry.by) ?? entry.type }}
          </span>
          <span class="text-gray-500 text-xs">
            {{ formatActivityTimestamp(entry.at) }}
          </span>
        </li>
      </ul>
    </PDetailSection>

    <!-- ── Sectie G2 — Vereenvoudigd eindblok assistent-modus ───
         In de nieuwe flow tonen we geen tekenkeuze-cards hier. Het
         eindscherm bevestigt alleen dat het AVP voltooid is en dat
         het tekenverzoek verstuurd wordt naar de contactpersoon.
         De alternatieve opties (akkoord via bron, TM-override)
         komen in het TecqGroep-dashboard (dossier). -->
    <div
      v-if="showAssistentCompleted"
      class="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center mb-6"
    >
      <div
        class="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-4"
      >
        <Check class="w-6 h-6 text-white" />
      </div>
      <h2 class="text-xl font-semibold text-gray-900 mb-2">
        AVP-uitvraag voltooid
      </h2>
      <p class="text-gray-600 mb-6">
        We versturen automatisch een tekenverzoek naar de contactpersoon van
        <strong>{{ assistentClientName }}</strong>.
        Je kunt de voortgang volgen in het dossier.
      </p>
      <PButton variant="primary" @click="$router.push('/app/dashboard')">
        Terug naar TecqGroep
      </PButton>
    </div>

    <!-- Legacy: PAssistentFinishCards — niet meer getoond (showAssistentFinishCards = false) -->
    <PAssistentFinishCards
      v-if="showAssistentFinishCards"
      :customer-name="assistentClientName"
      @choose-customer-signs="onAssistentChooseCustomerSigns"
      @choose-acknowledge-via-bron="onAssistentChooseAcknowledgeViaBron"
      @choose-ter-kennisgeving="onAssistentChooseTerKennisgeving"
      @defer="onAssistentDefer"
    />

    <!-- Vervolgmodals voor de twee non-tekenflow-paden. Beide
         renderen niets zolang :open false is. -->
    <PAccordViaBronModal
      :open="accordModalOpen"
      :customer-name="assistentClientName"
      @close="accordModalOpen = false"
      @submit="onAccordSubmit"
    />
    <POverrideRequestModal
      :open="overrideModalOpen"
      :customer-name="assistentClientName"
      @close="overrideModalOpen = false"
      @submit="onOverrideSubmit"
    />

    <!-- ── Sectie H — Ondertekenings-element / succes-vlak ─── -->
    <div id="signing-element" class="scroll-mt-24 mb-4">
      <!-- signed: groen succes-vlak vervangt alle andere onderteken-views -->
      <div
        v-if="status === 'signed'"
        class="bg-emerald-50 border border-emerald-300 rounded-xl p-8 text-center"
      >
        <div
          class="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-4"
        >
          <Check :size="24" class="text-white" />
        </div>
        <h2 class="text-lg font-semibold text-emerald-900 mb-1">
          Succesvol ondertekend
        </h2>
        <dl class="text-sm text-emerald-900 mt-4 inline-grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-left">
          <dt class="text-emerald-700">Ondertekenaar:</dt>
          <dd class="font-medium">
            {{ store.signedBy?.name ?? signerName }}
          </dd>
          <dt class="text-emerald-700">E-mail:</dt>
          <dd class="font-medium">
            {{ store.signedBy?.email ?? signerEmail }}
          </dd>
          <dt class="text-emerald-700">Datum &amp; Tijd:</dt>
          <dd class="font-medium">
            {{ store.signedAt ? formatActivityTimestamp(store.signedAt) : reportDate }}
          </dd>
        </dl>

        <!-- Download-acties (JSON/PDF) en JSON-preview zijn bewust
             alleen beschikbaar voor de Account Manager via /app/getekend.
             De klant ziet hier enkel de bevestiging en een terug-link
             naar het dashboard — technische export-formats horen niet
             in de klant-view. -->
        <div class="mt-6">
          <PButton variant="ghost" @click="router.push('/portal/dashboard')">
            Naar ABC dashboard
          </PButton>
        </div>
      </div>

      <!-- concept-pending-send: Susanna's verzendkaart -->
      <PDetailSection
        v-else-if="status === 'concept-pending-send' && !isSigner"
        title="Verstuur ter ondertekening"
      >
        <p class="text-sm text-gray-700 mb-4 leading-relaxed">
          {{ signerName }} ontvangt een e-mail met daarin een magic-link naar
          dit rapport. Daar kan hij digitaal ondertekenen.
        </p>

        <dl class="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm mb-4">
          <dt class="text-gray-500">Naam tekenaar</dt>
          <dd class="text-gray-900 font-medium">{{ signerName }}</dd>
          <dt class="text-gray-500">E-mail</dt>
          <dd class="text-gray-900 font-medium">{{ signerEmail }}</dd>
          <dt class="text-gray-500">Functie</dt>
          <dd class="text-gray-900 font-medium">{{ signerRole }}</dd>
        </dl>

        <button
          type="button"
          class="text-xs text-primary inline-flex items-center gap-1 hover:text-primary-dark mb-3"
          @click="showEmailPreview = !showEmailPreview"
        >
          Bekijk e-mail-preview
          <ChevronDown
            :size="14"
            :class="['transition-transform', showEmailPreview ? 'rotate-180' : '']"
          />
        </button>

        <div
          v-if="showEmailPreview"
          class="border border-gray-200 rounded-lg bg-gray-50 p-4 text-sm text-gray-700 mb-4 space-y-2 leading-relaxed"
        >
          <p>
            <span class="text-gray-500">Onderwerp:</span>
            <span class="font-medium text-gray-900 ml-1">
              Akkoord nodig op AVP {{ companyName }}
            </span>
          </p>
          <p>Beste {{ signerName.split(' ')[0] }},</p>
          <p>
            Susanna Linker heeft het Arbeidsvoorwaardenprofiel (AVP) van
            {{ companyName }} via Parify ingevuld. Als tekenbevoegde van
            {{ companyName }} vragen we je om dit profiel te bekijken en goed
            te keuren.
          </p>
          <p>
            Het AVP is in lijn met de laatste versie van het Standaard Uitvraag
            Gelijkwaardig Belonen (SUGB v2.1.0).
          </p>
          <div class="py-2">
            <PButton variant="primary" disabled>
              Open het AVP-rapport ter ondertekening
            </PButton>
          </div>
          <p class="text-xs text-gray-500">
            Vragen? Neem contact op met Susanna of bekijk de Parify-helpdesk.
          </p>
        </div>

        <div class="flex justify-end">
          <PButton variant="primary" @click="handleSendForSignature">
            Verstuur tekenverzoek
          </PButton>
        </div>
      </PDetailSection>

      <!-- awaiting-signature: Susanna's wachtkaart -->
      <PDetailSection
        v-else-if="status === 'awaiting-signature' && !isSigner"
        title="Wacht op ondertekening"
      >
        <p class="text-sm text-gray-700 mb-4 leading-relaxed">
          Verzoek verstuurd op {{ reportDate }}. {{ signerName.split(' ')[0] }}
          kan ondertekenen via de magic-link in zijn inbox.
        </p>
        <div class="flex items-center gap-2">
          <PButton variant="secondary" @click="router.push('/portal/inbox')">
            Bekijk {{ signerName.split(' ')[0] }}&apos;s inbox (demo)
          </PButton>
          <PButton variant="ghost" @click="handleResend">
            Verstuur opnieuw
          </PButton>
        </div>
      </PDetailSection>

      <!-- awaiting-signature + signer-view: ondertekenkaart Tonnie -->
      <PDetailSection
        v-else-if="status === 'awaiting-signature' && isSigner"
        title="Onderteken digitaal"
      >
        <p class="text-sm text-gray-700 mb-4 leading-relaxed">
          Door je naam te typen en de checkbox aan te vinken, onderteken je dit
          AVP namens {{ companyName }}. Deze ondertekening is rechtsgeldig en
          wordt opgeslagen in jullie ABC-dashboard.
        </p>

        <div class="space-y-3">
          <label class="block">
            <span class="text-sm text-gray-700">Naam ter bevestiging</span>
            <input
              v-model="signerNameInput"
              type="text"
              :placeholder="signerName"
              class="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <span
              v-if="signerNameInput && signerNameInput.trim() !== signerName"
              class="text-xs text-orange-600 mt-1 inline-block"
            >
              De naam moet overeenkomen met &lsquo;{{ signerName }}&rsquo;.
            </span>
          </label>

          <label class="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              v-model="signerConfirm"
              type="checkbox"
              class="mt-0.5"
            />
            <span>
              Ik bevestig dat dit AVP volledig en akkoord is namens
              {{ companyName }}.
            </span>
          </label>
        </div>

        <div class="flex items-center justify-end gap-2 mt-5">
          <PButton variant="ghost" @click="router.push('/portal/inbox')">
            Annuleer
          </PButton>
          <PButton
            variant="primary"
            :disabled="!canSign"
            @click="handleConfirmSign"
          >
            Bevestig ondertekening
          </PButton>
        </div>
      </PDetailSection>
    </div>
  </div>
</template>
