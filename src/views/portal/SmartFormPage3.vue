<script setup lang="ts">
/**
 * Smart Form — Page 3: Salaris.
 *
 * Drie secties:
 *
 *   A. Beloningsfrequentie — multi-select. ABC kan tegelijk maand-
 *      en 4-weken-loon hanteren (kantoor vs. uitvoerend personeel),
 *      vandaar checkboxes ipv radio. Bepaalt welke tabel-typen
 *      relevant zijn voor sectie B.
 *
 *   B. Salaristabellen — CAO-tabellen + eigen tabellen als kaarten.
 *      Klik opent de full-screen `PSalaryTableEditor` modal. Dit is
 *      de bestaande, werkende flow (12 CAO-tabellen + onbeperkt
 *      eigen tabellen, status pending/confirmed/na/edited).
 *
 *   C. Verhogingen — drie tabel-mechanieken die het salaris over
 *      tijd doen meebewegen: periodieke verhoging, CAO-loons-
 *      verhoging en beoordelingsverhoging. Eenmalige uitkeringen
 *      en initiële verhogingen bij indiensttreding horen NIET hier
 *      maar bij Toeslagen+EJU (stap 5).
 *
 * Footer volgt het inmiddels bekende patroon van p1 en p2:
 * "Alle bevestigen" (bulk) + primary "Bevestig
 * 'Salaristabellen'" met disabled-state zodra niet alle 12
 * CAO-tabellen + eigen tabellen beoordeeld zijn.
 */
import { computed, inject, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { ChevronDown, Plus, Pencil, Upload, Sparkles, FileText, Trash2 } from 'lucide-vue-next'

import PDetailSection from '@/components/detail/PDetailSection.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PTooltip from '@/components/ui/PTooltip.vue'
import PAnalysisProgress from '@/components/engine/PAnalysisProgress.vue'
import PConfirmDialog from '@/components/modals/PConfirmDialog.vue'
import PSalaryTableEditor from '@/components/wizard/PSalaryTableEditor.vue'
import PRekenmethodiekBlock from '@/components/wizard/PRekenmethodiekBlock.vue'

import { useSmartFormStore } from '@/stores/smart-form'
import type { SourceId } from '@/types/smart-form'
import {
  SALARY_TABLE_TYPES,
  SALARY_TABLE_PERIODS,
  salaryTableKey,
  salaryTableTypeDef,
} from '@/mock/salary-tables'

const store = useSmartFormStore()
const nav = useSmartFormNav()

const openSource = inject<(p: { sourceId: SourceId; reference: string }) => void>(
  'openSource',
  () => {},
)

// ─── Veld-helpers (Sectie A & C) ────────────────────────────────────

function fieldString(id: string): string {
  const v = store.fields[id]?.value
  return typeof v === 'string' ? v : ''
}

function fieldStatus(id: string): 'prefilled' | 'confirmed' | 'edited' | 'gap' | 'unset' | 'na' {
  return store.fields[id]?.status ?? 'unset'
}

function setField(id: string, value: unknown) {
  store.editField(id, value)
}

function confirmField(id: string) {
  store.confirmField(id)
}

// ─── Sectie C — Verhogingen ─────────────────────────────────────────

interface VerhogingVeld {
  id: string
  label: string
  hint: string
  /** Naam van het brondocument, getoond boven de letterlijke tekst. */
  sourceDocument: string
  /** Letterlijke tekst uit het brondocument. */
  sourceText: string
}

const verhogingVelden: VerhogingVeld[] = [
  {
    id: 'p3.periodiekeVerhoging',
    label: 'Periodieke verhoging',
    hint: 'Op welke datum verschuiven medewerkers een trede binnen hun functiegroep?',
    sourceDocument: 'CAO Metaal & Techniek 2026 — art. 14 lid 3',
    sourceText:
      'Medewerkers ontvangen jaarlijks per 1 januari een periodieke verhoging van één trede in de van toepassing zijnde salarisschaal, mits zij minimaal zes maanden in dienst zijn en naar behoren functioneren.',
  },
  {
    id: 'p3.caoLoonsverhoging',
    label: 'CAO-loonsverhoging',
    hint: 'Hoe en wanneer worden de salaristabellen geïndexeerd?',
    sourceDocument: 'CAO Metaal & Techniek 2026 — art. 22 lid 1',
    sourceText:
      'Per 1 april 2026 worden de salarisschalen verhoogd met 3,25%. De nieuwe salaristabellen treden in werking op de eerste dag van de maand volgend op ondertekening van dit protocol.',
  },
  {
    id: 'p3.beoordelingsverhoging',
    label: 'Beoordelingsverhoging',
    hint: 'Krijgt iemand een extra trede op basis van prestatiebeoordeling?',
    sourceDocument: 'CAO Metaal & Techniek 2026 — art. 14 lid 5',
    sourceText:
      'Bij een beoordeling "uitstekend" (score 5) of "bovengemiddeld" (score 4) kan de leidinggevende een extra periodieken toekennen. Dit wordt vastgelegd in het beoordelingsformulier en mededeling gedaan aan HR.',
  },
]

/** Per verhogingsveld bijhouden of de user in bewerkingsmodus zit. */
const verhogingEditing = ref<Record<string, boolean>>({})

/** In-place editing van citaatteksten voor verhogingsvelden. */
const verhogingSourceTextEdits = ref<Record<string, string>>({})

/** Bijhouden welke velden zijn bewerkt door de user, inclusief datum. */
const verhogingEditedBy = ref<Record<string, string>>({})

function toggleVerhogingEdit(id: string, currentText: string) {
  if (verhogingEditing.value[id]) {
    // Annuleren — wijzigingen weggooien
    verhogingEditing.value[id] = false
    delete verhogingSourceTextEdits.value[id]
  } else {
    // Start editing
    verhogingEditing.value[id] = true
    verhogingSourceTextEdits.value[id] = currentText
  }
}

function bevestigVerhoging(id: string) {
  const wasEdited =
    verhogingEditing.value[id] &&
    verhogingSourceTextEdits.value[id] !== undefined

  if (wasEdited) {
    // Markeer als bewerkt door gebruiker met datum
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    verhogingEditedBy.value[id] = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  confirmField(id)
  verhogingEditing.value[id] = false
  delete verhogingSourceTextEdits.value[id]
}

// Delete confirmation modal
const showDeleteVerhogingModal = ref(false)
const verhogingToDelete = ref<string | null>(null)

function requestDeleteVerhoging(id: string) {
  verhogingToDelete.value = id
  showDeleteVerhogingModal.value = true
}

function confirmDeleteVerhoging() {
  if (verhogingToDelete.value) {
    // In productie: store.deleteVerhoging(verhogingToDelete.value)
    verhogingEditing.value[verhogingToDelete.value] = false
  }
  showDeleteVerhogingModal.value = false
  verhogingToDelete.value = null
}

// ─── Sectie B — Salaristabellen (overgenomen uit oude p4) ───────────

type SectionState = 'idle' | 'analysing' | 'working'

// Auto-toon 'working' staat als de AI al tabellen heeft gevonden,
// zelfs zonder expliciete upload-actie door de gebruiker.
const sectionState = ref<SectionState>(
  store.salaryTablesUploaded ? 'working' : 'idle',
)

const analysingProgress = ref(0)

function startUploadMock() {
  sectionState.value = 'analysing'
  analysingProgress.value = 0
  const step = setInterval(() => {
    analysingProgress.value += 1
    if (analysingProgress.value >= 4) {
      clearInterval(step)
      store.markSalaryTablesUploaded()
      sectionState.value = 'working'
    }
  }, 375)
}

const editorOpen = ref(false)
const editorKey = ref<string | null>(null)
const editorMode = ref<'view' | 'edit'>('view')

const caoTableKeys = computed<string[]>(() => {
  const keys: string[] = []
  for (const t of SALARY_TABLE_TYPES) {
    for (const p of SALARY_TABLE_PERIODS) {
      keys.push(salaryTableKey(t.id, p.id))
    }
  }
  return keys
})

const orderedKeys = computed<string[]>(() => [
  ...caoTableKeys.value,
  ...store.customSalaryTableKeys,
])

function openEditor(key: string, mode: 'view' | 'edit' = 'view') {
  editorKey.value = key
  editorMode.value = mode
  editorOpen.value = true
}

function onEditorNavigate(key: string) {
  editorKey.value = key
  editorMode.value = 'view'
}

function closeEditor() {
  editorOpen.value = false
}

function addCustomTableFromIdle() {
  store.markSalaryTablesUploaded()
  const key = store.addCustomSalaryTable()
  sectionState.value = 'working'
  openEditor(key, 'edit')
}

function addCustomTable() {
  const key = store.addCustomSalaryTable()
  openEditor(key, 'edit')
}

interface AnalyzedSalaryDoc {
  id: string
  fileName: string
  detectedType: string
  tablesCount: number
}

const analyzedDocuments: AnalyzedSalaryDoc[] = [
  {
    id: 'maand-regulier',
    fileName: 'Salaristabellen Maand · Regulier 2025-2026.pdf',
    detectedType: 'Maand · regulier — archief, huidig, toekomst',
    tablesCount: 3,
  },
  {
    id: '4weken-regulier',
    fileName: 'Salaristabellen 4 Weken · Regulier 2025-2026.pdf',
    detectedType: '4 weken · regulier — archief, huidig, toekomst',
    tablesCount: 3,
  },
  {
    id: 'maand-bbl',
    fileName: 'Salaristabellen Maand · BBL 2025-2026.pdf',
    detectedType: 'Maand · BBL — archief, huidig, toekomst',
    tablesCount: 3,
  },
  {
    id: '4weken-bbl',
    fileName: 'Salaristabellen 4 Weken · BBL 2025-2026.pdf',
    detectedType: '4 weken · BBL — archief, huidig, toekomst',
    tablesCount: 3,
  },
]

interface TableCard {
  key: string
  title: string
  subtitle: string
  status: 'pending' | 'confirmed' | 'na'
  edited: boolean
  isCustom: boolean
  /** Periode valt vóór 1 augustus 2026 — tabel is historisch. */
  isArchived: boolean
}

function statusOf(key: string): 'pending' | 'confirmed' | 'na' {
  return (store.salaryTables[key]?.status as TableCard['status']) ?? 'pending'
}

const caoCards = computed<TableCard[]>(() =>
  caoTableKeys.value.map((key) => {
    const entry = store.salaryTables[key]
    const [typeId, periodId] = key.split('_')
    const def = salaryTableTypeDef(
      typeId as ReturnType<typeof salaryTableTypeDef>['id'],
    )
    const period = SALARY_TABLE_PERIODS.find((p) => p.id === periodId)
    // Een tabel is historisch als de periode eindigt vóór de
    // demo-startdatum 1 augustus 2026. In productie vergelijken we
    // met de huidige datum.
    const AVP_CUTOFF = '2026-08-01'
    const isArchived = Boolean(
      period?.validUntil && period.validUntil < AVP_CUTOFF,
    )
    return {
      key,
      title: def.shortLabel,
      subtitle: isArchived
        ? `Archief — geldig t/m ${period?.validUntil ?? '?'}`
        : period?.id === 'huidig'
          ? 'Huidige periode'
          : 'Toekomstige periode',
      status: statusOf(key),
      edited: Boolean(entry?.edited),
      isCustom: false,
      isArchived,
    }
  }),
)

const customCards = computed<TableCard[]>(() =>
  store.customSalaryTableKeys.map((key) => {
    const entry = store.salaryTables[key]
    return {
      key,
      title: entry?.snapshot?.name ?? 'Eigen tabel',
      subtitle:
        entry?.snapshot?.validFrom && entry?.snapshot?.validUntil
          ? `Geldig ${entry.snapshot.validFrom} – ${entry.snapshot.validUntil}`
          : 'Geldigheid nog niet ingevuld',
      status: statusOf(key),
      edited: Boolean(entry?.edited),
      isCustom: true,
      isArchived: false,
    }
  }),
)

/** Salaristabellen gesplitst op archief/actief zodat de template
 *  de twee groepen onafhankelijk kan tonen. */
const activeCaoCards = computed(() =>
  caoCards.value.filter((c) => !c.isArchived),
)
const archivedCaoCards = computed(() =>
  caoCards.value.filter((c) => c.isArchived),
)
const showArchived = ref(false)

// ─── Bulk-confirm + page-confirm ────────────────────────────────────
//
// Het 3-status contract: alle Sectie A & C velden moeten confirmed
// of edited zijn, én alle salaristabellen moeten resolved zijn.

const sectionFieldIds = [
  'p3.rekenmethodiek',
  'p3.periodiekeVerhoging',
  'p3.caoLoonsverhoging',
  'p3.beoordelingsverhoging',
]

const pendingFieldCount = computed(
  () =>
    sectionFieldIds.filter(
      (id) => fieldStatus(id) !== 'confirmed' && fieldStatus(id) !== 'edited',
    ).length,
)

const allFieldsResolved = computed(() => pendingFieldCount.value === 0)
const allTablesResolved = computed(() => store.allSalaryTablesResolved)

const allResolved = computed(
  () => allFieldsResolved.value && allTablesResolved.value,
)

/**
 * Bulk-bevestiging: bevestigt alleen velden die al een waarde hebben
 * (consistent met onze afspraak — we mogen geen lege velden door de
 * achterdeur als "confirmed" markeren). Salaristabellen die op
 * `pending` staan worden niet automatisch op `confirmed` gezet via
 * deze knop; daar moet de gebruiker bewust per tabel een keuze
 * maken (wel/niet van toepassing).
 */
function confirmAllPendingFields() {
  for (const id of sectionFieldIds) {
    const status = fieldStatus(id)
    if (status === 'confirmed' || status === 'edited') continue
    const value = store.fields[id]?.value
    const hasValue = Array.isArray(value)
      ? value.length > 0
      : typeof value === 'string'
        ? value.trim().length > 0
        : value !== null && value !== undefined
    if (hasValue) confirmField(id)
  }
}

const confirmDialogOpen = ref(false)

const confirmDialogMessage = computed(() => {
  const parts: string[] = []
  if (!allFieldsResolved.value) {
    parts.push(
      `${pendingFieldCount.value} veld${
        pendingFieldCount.value === 1 ? '' : 'en'
      } in sectie A of C nog niet bevestigd`,
    )
  }
  if (!allTablesResolved.value) {
    parts.push(
      `${store.pendingSalaryTablesCount} salaristabel${
        store.pendingSalaryTablesCount === 1 ? '' : 'len'
      } nog niet beoordeeld`,
    )
  }
  return `Er zijn nog openstaande punten: ${parts.join(' en ')}. Wil je toch doorgaan naar de volgende stap?`
})

function onConfirmClick() {
  if (allResolved.value) {
    store.confirmPage(3)
    nav.goToPage(4)
  } else {
    confirmDialogOpen.value = true
  }
}

function dismissDialog() {
  confirmDialogOpen.value = false
}

function forceConfirmAndProceed() {
  // Velden met een waarde worden bevestigd; lege velden blijven
  // pending (en worden in de page-status meegenomen).
  confirmAllPendingFields()
  // Tabellen die de gebruiker bewust niet heeft beoordeeld
  // markeren we als pending — geen stille auto-confirm.
  confirmDialogOpen.value = false
  store.confirmPage(3)
  nav.goToPage(4)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Salaris</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Bevestig de salaristabellen, de rekenmethodiek voor het bruto uurloon en
        hoe het salaris zich over tijd ontwikkelt.
      </p>
    </div>

    <!-- Perry-melding (vaste plek onder titel/subtitel) -->
    <PStepMessage
      tone="info"
      align="start"
      title="Salarisgegevens uit de CAO"
      description="Parify vult de salaristabellen automatisch in op basis van de CAO Metaal &amp; Techniek. Eigen tabellen? Upload ze hieronder of voeg ze handmatig toe."
      :dismissable="false"
    />

    <!-- ── Sectie B — Salaristabellen ─────────────────────────────── -->
    <PDetailSection title="Salaristabellen">
      <!-- Idle: upload + zelf toevoegen. Twee gelijkwaardige opties. -->
      <div v-if="sectionState === 'idle'" class="space-y-4 pt-2">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            class="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center gap-3 text-center cursor-pointer"
            @click="startUploadMock"
          >
            <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload :size="22" class="text-primary" />
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">Upload salaristabellen</p>
              <p class="text-xs text-gray-500 mt-0.5 max-w-xs">
                PDF, Excel of Word. Parify detecteert type, periode en functiegroepen automatisch.
              </p>
            </div>
          </button>

          <button
            type="button"
            class="border border-gray-300 rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center gap-3 text-center cursor-pointer bg-white"
            @click="addCustomTableFromIdle"
          >
            <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
              <Pencil :size="20" class="text-gray-600" />
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">Zelf een tabel invoeren</p>
              <p class="text-xs text-gray-500 mt-0.5 max-w-xs">
                Begin met een lege tabel. Voeg rijen, kolommen en bedragen toe in de editor.
              </p>
            </div>
          </button>
        </div>
      </div>

      <!-- Analysing -->
      <div v-else-if="sectionState === 'analysing'" class="space-y-3 pt-2">
        <PAnalysisProgress
          :total="4"
          :completed="analysingProgress"
          label="Mistral Document AI analyseert (4 documenten)"
        />
        <p class="text-xs text-gray-500 flex items-center gap-1.5">
          <Sparkles :size="12" class="text-primary" />
          Per document worden type, periode, geldigheidsdatums en functiegroep-rijen ge&euml;xtraheerd.
        </p>
      </div>

      <!-- Working: alle tabellen als kaarten -->
      <div v-else class="space-y-6 pt-2">
        <div v-if="store.salaryTablesUploaded" class="space-y-3">
          <p class="text-sm font-semibold text-gray-700">Bron-documenten</p>
          <div class="flex flex-col gap-2">
            <div
              v-for="doc in analyzedDocuments"
              :key="doc.id"
              class="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-2.5"
            >
              <FileText :size="16" class="text-gray-400 flex-shrink-0" />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ doc.fileName }}
                </p>
                <p class="text-xs text-gray-500">{{ doc.detectedType }}</p>
              </div>
              <PBadge variant="info" :label="`${doc.tablesCount} tabellen`" />
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-gray-700">
                Salaristabellen ({{ caoCards.length + customCards.length }})
              </p>
              <p class="text-xs text-gray-500 mt-0.5">
                Klik op een tabel om hem te bekijken en bevestig of die binnen ABC van toepassing is.
              </p>
            </div>
            <PButton variant="secondary" size="standard" class="shrink-0" @click="addCustomTable">
              <span class="inline-flex items-center gap-1.5">
                <Plus :size="14" />
                Eigen tabel toevoegen
              </span>
            </PButton>
          </div>

          <!-- Actieve tabellen (huidig + toekomst) -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              v-for="card in [...activeCaoCards, ...customCards]"
              :key="card.key"
              type="button"
              class="text-left bg-white border rounded-lg p-4 hover:border-primary hover:shadow-sm transition-all cursor-pointer flex flex-col gap-2"
              :class="
                card.status === 'confirmed'
                  ? 'border-emerald-200'
                  : card.status === 'na'
                    ? 'border-gray-200 opacity-60'
                    : 'border-gray-200'
              "
              @click="openEditor(card.key, 'view')"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-gray-900 truncate">
                    {{ card.title }}
                  </p>
                  <p class="text-xs text-gray-500 mt-0.5 truncate">
                    {{ card.subtitle }}
                  </p>
                </div>
                <span
                  v-if="card.status === 'confirmed'"
                  class="text-emerald-600 flex-shrink-0"
                  aria-label="Bevestigd"
                >
                  &#10003;
                </span>
                <span
                  v-else-if="card.status === 'na'"
                  class="text-gray-400 flex-shrink-0"
                  aria-label="Niet van toepassing"
                >
                  &ndash;
                </span>
                <span
                  v-else
                  class="w-2 h-2 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"
                  aria-label="Nog te beoordelen"
                />
              </div>
              <div class="flex flex-wrap items-center gap-1.5 pt-1">
                <PBadge
                  v-if="card.status === 'pending'"
                  variant="warning"
                  label="Beoordelen"
                />
                <PBadge v-if="card.edited" variant="info" label="Aangepast" />
              </div>
            </button>
          </div>

          <!-- Gearchiveerde tabellen — standaard ingeklapt -->
          <div v-if="archivedCaoCards.length > 0" class="pt-2">
            <button
              type="button"
              class="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700 transition-colors"
              @click="showArchived = !showArchived"
            >
              <ChevronDown
                :size="14"
                class="transition-transform"
                :class="showArchived ? 'rotate-180' : ''"
              />
              {{ showArchived ? 'Verberg' : 'Toon' }} gearchiveerde tabellen
              ({{ archivedCaoCards.length }})
            </button>

            <div v-if="showArchived" class="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <button
                v-for="card in archivedCaoCards"
                :key="card.key"
                type="button"
                class="text-left bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-all cursor-pointer flex flex-col gap-2 opacity-70"
                @click="openEditor(card.key, 'view')"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <p class="text-sm font-semibold text-gray-700 truncate">
                        {{ card.title }}
                      </p>
                      <PBadge variant="neutral" label="Archief" />
                    </div>
                    <p class="text-xs text-gray-400 mt-0.5 truncate">
                      {{ card.subtitle }}
                    </p>
                  </div>
                  <span
                    v-if="card.status === 'confirmed'"
                    class="text-emerald-500 flex-shrink-0 text-xs"
                  >
                    &#10003;
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie C — Toekomstige salarisverhogingen ──────────────── -->
    <PDetailSection title="Toekomstige salarisverhogingen">
      <div class="space-y-4 pt-2">
        <div
          v-for="veld in verhogingVelden"
          :key="veld.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header: label + hint + delete icon -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">{{ veld.label }}</p>
              <p class="text-xs text-gray-500 mt-0.5">{{ veld.hint }}</p>
            </div>
            <!-- Delete icon (alleen in edit-modus) -->
            <button
              v-if="verhogingEditing[veld.id]"
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Verwijderen"
              @click="requestDeleteVerhoging(veld.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar afhankelijk van edit-modus -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="verhogingEditing[veld.id]"
              v-model="verhogingSourceTextEdits[veld.id]"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ veld.sourceText }}"
            </p>
          </div>

          <!-- Actieknoppen links + bronvermelding rechts -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton
                variant="secondary"
                size="standard"
                @click="toggleVerhogingEdit(veld.id, veld.sourceText)"
              >
                {{ verhogingEditing[veld.id] ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                variant="primary"
                size="standard"
                @click="bevestigVerhoging(veld.id)"
              >
                Bevestig
              </PButton>
            </div>

            <!-- Bronvermelding rechts -->
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ verhogingEditedBy[veld.id] || `Gevonden in ${veld.sourceDocument}` }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie D — Rekenmethodiek bruto uurloon ───────────────────── -->
    <PRekenmethodiekBlock
      :value="fieldString('p3.rekenmethodiek')"
      :status="fieldStatus('p3.rekenmethodiek')"
      @update="(v: string) => setField('p3.rekenmethodiek', v)"
      @confirm="confirmField('p3.rekenmethodiek')"
    />

    <!-- ── Footer — bulk-confirm + primary-bevestig ────────────────── -->
    <div
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <div class="text-xs text-gray-500">
        <template v-if="allResolved">Alles bevestigd</template>
        <template v-else>
          <span v-if="pendingFieldCount > 0">
            {{ pendingFieldCount }} veld{{ pendingFieldCount === 1 ? '' : 'en' }}</span
          ><span v-if="pendingFieldCount > 0 && !allTablesResolved"> + </span
          ><span v-if="!allTablesResolved">
            {{ store.pendingSalaryTablesCount }} tabel{{
              store.pendingSalaryTablesCount === 1 ? '' : 'len'
            }}</span>
          open
        </template>
      </div>

      <div class="flex items-center gap-2">
        <PButton
          v-if="pendingFieldCount > 0"
          variant="secondary"
          @click="confirmAllPendingFields"
        >
          Alle bevestigen
        </PButton>
        <PTooltip
          v-if="!allResolved"
          text="Bevestig eerst alle velden en beoordeel alle tabellen"
          position="top"
        >
          <PButton variant="primary" @click="onConfirmClick">
            Bevestig Salaris
          </PButton>
        </PTooltip>
        <PButton v-else variant="primary" @click="onConfirmClick">
          Bevestig Salaris
        </PButton>
      </div>
    </div>

    <PSalaryTableEditor
      :open="editorOpen"
      :table-key="editorKey"
      :initial-mode="editorMode"
      :ordered-keys="orderedKeys"
      @close="closeEditor"
      @navigate="onEditorNavigate"
      @open-source="openSource"
    />

    <PConfirmDialog
      :open="confirmDialogOpen"
      title="'Salaristabellen' nog niet compleet"
      :message="confirmDialogMessage"
      cancel-label="Terug naar pagina"
      confirm-label="Toch doorgaan"
      variant="primary"
      @cancel="dismissDialog"
      @confirm="forceConfirmAndProceed"
    />

    <!-- ── Modal: Verwijder verhoging bevestiging ────────────────── -->
    <PConfirmDialog
      :open="showDeleteVerhogingModal"
      title="Verhoging verwijderen"
      message="Weet je zeker dat je deze verhoging wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
      cancel-label="Annuleren"
      confirm-label="Verwijderen"
      variant="primary"
      @cancel="showDeleteVerhogingModal = false"
      @confirm="confirmDeleteVerhoging"
    />
  </div>
</template>
