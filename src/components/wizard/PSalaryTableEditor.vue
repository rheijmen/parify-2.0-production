<script setup lang="ts">
/**
 * PSalaryTableEditor — Excel-light direct-manipulation editor.
 *
 * Eén modus: alles is altijd editable. De buffer leeft in component-
 * state en wordt automatisch naar de store geschreven op het moment
 * dat de gebruiker de modal sluit, navigeert naar een andere tabel,
 * of een status-actie ("Wel/Niet van toepassing") doet. Geen
 * expliciete save/discard knoppen.
 *
 * Toevoegen via grijze expand-zones (laatste rij + laatste kolom),
 * verwijderen via hover-trash op rij/kolom-headers met smart confirm
 * (alleen als er gevulde cellen verloren gaan).
 *
 * Beslissingen vastgelegd in:
 *   docs/2026-05-03-salary-table-editor-redesign-design.md
 */
import { computed, nextTick, ref, watch } from 'vue'
import {
  X,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
} from 'lucide-vue-next'

import PButton from '@/components/ui/PButton.vue'
import PInput from '@/components/forms/PInput.vue'
import POriginChip from '@/components/ui/POriginChip.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PTooltip from '@/components/ui/PTooltip.vue'
import PConfirmDialog from '@/components/modals/PConfirmDialog.vue'

import { useSmartFormStore } from '@/stores/smart-form'
import {
  salaryTables as ALL_SEED_TABLES,
  seedToSnapshot,
  type SalaryTableSnapshot,
  type SalaryUnit,
} from '@/mock/salary-tables'
import type { SourceId } from '@/types/smart-form'

const props = defineProps<{
  open: boolean
  /** Key van de tabel — kan een CAO-key (`maand-regulier_huidig`)
   *  zijn of een custom-key (`custom-…`). */
  tableKey: string | null
  /** Volgorde van keys in de pagina, voor < / > navigatie. */
  orderedKeys?: string[]
}>()

const emit = defineEmits<{
  close: []
  navigate: [key: string]
  'open-source': [payload: { sourceId: SourceId; reference: string }]
}>()

/** Geeft aan of dit een gloednieuwe (custom) tabel is die nog niet
 *  in de store zit als confirmed/na. Voor nieuwe tabellen tonen we
 *  "Annuleren" + "Opslaan" ipv "Niet/Wel van toepassing". */
const isNewTable = computed(
  () =>
    isCustom.value &&
    entry.value?.status !== 'confirmed' &&
    entry.value?.status !== 'na',
)

/** "Opslaan" is pas actief als: naam is aangepast (niet leeg/default),
 *  een geldigheidsdatum "vanaf" is ingevuld, en een periode is gekozen. */
const canSaveNewTable = computed(() => {
  if (!buffer.value) return false
  const hasName =
    buffer.value.name.trim().length > 0 && buffer.value.name !== 'Eigen tabel'
  const hasValidFrom = buffer.value.validFrom.trim().length > 0
  const hasUnit = !!buffer.value.unit
  return hasName && hasValidFrom && hasUnit
})

/** Voor bestaande (CAO) tabellen: "Wel van toepassing" pas actief
 *  als de gebruiker expliciet een periode heeft gekozen. */
const canConfirmExistingTable = computed(() => {
  if (!buffer.value) return false
  return !!buffer.value.unit
})

function saveNewTable() {
  if (!props.tableKey || !buffer.value) return
  saveBuffer()
  store.confirmSalaryTable(props.tableKey)
  emit('close')
}

function cancelNewTable() {
  if (!props.tableKey || !isCustom.value) return
  store.removeCustomSalaryTable(props.tableKey)
  emit('close')
}

const store = useSmartFormStore()

// ─── Resolve seed + entry op basis van de key ────────────────────────

const entry = computed(() =>
  props.tableKey ? store.salaryTables[props.tableKey] : undefined,
)

const seed = computed(() =>
  props.tableKey ? ALL_SEED_TABLES.find((t) => t.key === props.tableKey) : undefined,
)

const isCustom = computed(() => entry.value?.isCustom === true)

// ─── Buffer-snapshot (altijd "edit mode") ────────────────────────────

const buffer = ref<SalaryTableSnapshot | null>(null)

function loadBuffer() {
  if (!props.tableKey || !entry.value) {
    buffer.value = null
    return
  }
  if (entry.value.snapshot) {
    buffer.value = JSON.parse(JSON.stringify(entry.value.snapshot))
  } else if (seed.value) {
    buffer.value = seedToSnapshot(seed.value)
  } else {
    buffer.value = null
  }
}

/** Schrijft de huidige buffer naar de store. Wordt aangeroepen voor
 *  elke navigatie-actie (close, prev, next, status-keuze) zodat de
 *  gebruiker nooit hoeft te onthouden om op "opslaan" te klikken. */
function saveBuffer() {
  if (!props.tableKey || !buffer.value) return
  store.saveSalaryTableSnapshot(props.tableKey, buffer.value)
}

watch(
  () => [props.open, props.tableKey],
  () => {
    if (props.open) {
      loadBuffer()
      // Nieuwe tabel = nieuwe sessie = hint-banner weer zichtbaar.
      hintDismissed.value = false
    }
  },
  { immediate: true },
)

// Body-scroll lock + Esc-handler tijdens open.
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeModal()
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown)
    } else {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

function closeModal() {
  saveBuffer()
  emit('close')
}

// ─── Periode-staat (voor archief/toekomst-context) ───────────────────

type PeriodState = 'archief' | 'huidig' | 'toekomst' | null
const periodState = computed<PeriodState>(() => {
  if (!entry.value || isCustom.value) return null
  return (entry.value.periodId as PeriodState) ?? null
})

function formatDate(iso: string): string {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map((s) => Number.parseInt(s, 10))
  if (!y || !m || !d) return iso
  const months = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
  return `${d} ${months[m - 1]} ${y}`
}

const contextMessage = computed(() => {
  if (periodState.value === 'archief') {
    return {
      title: 'Deze tabel was van kracht vóór de AVP-startdatum (1 aug 2026).',
      description:
        'Als ABC nog medewerkers heeft met een salaris dat onder deze tabel is vastgesteld, blijft de tabel relevant. Anders kun je hem uitsluiten.',
    }
  }
  if (periodState.value === 'toekomst' && buffer.value?.validFrom) {
    return {
      title: `Deze tabel wordt geldig op ${formatDate(buffer.value.validFrom)}.`,
      description:
        'Door hem nu te bevestigen hoeft Parify bij de CAO-update straks niets opnieuw uit te vragen.',
    }
  }
  return null
})

// ─── Hint-banner ─────────────────────────────────────────────────────

const hintDismissed = ref(false)

// ─── Cell-helpers ────────────────────────────────────────────────────

function cellKey(rowId: string, colId: string): string {
  return `${rowId}_${colId}`
}

function getCell(rowId: string, colId: string): number | null {
  if (!buffer.value) return null
  const v = buffer.value.cells[cellKey(rowId, colId)]
  return v == null ? null : v
}

function setCell(rowId: string, colId: string, raw: string) {
  if (!buffer.value) return
  // Strip € prefix, spaces en duizendtalpunten voordat we parsen.
  const cleaned = raw.replace(/[€\s.]/g, '').replace(',', '.').trim()
  if (cleaned === '') {
    buffer.value.cells[cellKey(rowId, colId)] = null
    return
  }
  const parsed = Number.parseFloat(cleaned)
  buffer.value.cells[cellKey(rowId, colId)] = Number.isFinite(parsed) ? parsed : null
}

/** Wat de gebruiker tijdens typen ziet (raw bedrag, geen formattering). */
function cellRaw(rowId: string, colId: string): string {
  const v = getCell(rowId, colId)
  return v == null ? '' : String(v)
}

/** Wat de gebruiker ziet als de cel geen focus heeft: € 1.880 */
function cellFormatted(rowId: string, colId: string): string {
  const v = getCell(rowId, colId)
  if (v == null) return ''
  return `€ ${v.toLocaleString('nl-NL', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

// Per-cell focus tracking — wisselt tussen formatted display (blur)
// en raw input (focus). Vue rebind de :value op blur/focus event.
const focusedCellKey = ref<string | null>(null)

function cellDisplay(rowId: string, colId: string): string {
  const key = cellKey(rowId, colId)
  if (focusedCellKey.value === key) {
    return cellRaw(rowId, colId)
  }
  return cellFormatted(rowId, colId)
}

// ─── Structurele mutaties ────────────────────────────────────────────

const newlyAddedRowId = ref<string | null>(null)
const newlyAddedColId = ref<string | null>(null)

function addRow() {
  if (!buffer.value) return
  const id = `row-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  const label = `Schaal ${buffer.value.rows.length + 1}`
  buffer.value.rows.push({ id, label })
  for (const col of buffer.value.cols) {
    buffer.value.cells[cellKey(id, col.id)] = null
  }
  newlyAddedRowId.value = id
  // Focus na render op het nieuwe label-input zodat de gebruiker
  // direct kan hernoemen.
  nextTick(() => {
    const el = document.querySelector<HTMLInputElement>(
      `input[data-row-label="${id}"]`,
    )
    el?.focus()
    el?.select()
  })
}

function addCol() {
  if (!buffer.value) return
  const id = `col-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  const label = `Trede ${buffer.value.cols.length + 1}`
  buffer.value.cols.push({ id, label })
  for (const row of buffer.value.rows) {
    buffer.value.cells[cellKey(row.id, id)] = null
  }
  newlyAddedColId.value = id
  nextTick(() => {
    const el = document.querySelector<HTMLInputElement>(
      `input[data-col-label="${id}"]`,
    )
    el?.focus()
    el?.select()
  })
}

// Smart-confirm: alleen tonen als er gevulde cellen verloren gaan.
function rowHasData(rowId: string): boolean {
  if (!buffer.value) return false
  return buffer.value.cols.some((col) => getCell(rowId, col.id) != null)
}
function colHasData(colId: string): boolean {
  if (!buffer.value) return false
  return buffer.value.rows.some((row) => getCell(row.id, colId) != null)
}

const pendingDelete = ref<
  | { kind: 'row'; id: string; label: string; valueCount: number }
  | { kind: 'col'; id: string; label: string; valueCount: number }
  | null
>(null)

function countValuesInRow(rowId: string): number {
  if (!buffer.value) return 0
  return buffer.value.cols.filter((col) => getCell(rowId, col.id) != null).length
}
function countValuesInCol(colId: string): number {
  if (!buffer.value) return 0
  return buffer.value.rows.filter((row) => getCell(row.id, colId) != null).length
}

function requestRemoveRow(rowId: string) {
  if (!buffer.value || buffer.value.rows.length <= 1) return
  if (rowHasData(rowId)) {
    const row = buffer.value.rows.find((r) => r.id === rowId)
    pendingDelete.value = {
      kind: 'row',
      id: rowId,
      label: row?.label ?? 'rij',
      valueCount: countValuesInRow(rowId),
    }
    return
  }
  doRemoveRow(rowId)
}

function requestRemoveCol(colId: string) {
  if (!buffer.value || buffer.value.cols.length <= 1) return
  if (colHasData(colId)) {
    const col = buffer.value.cols.find((c) => c.id === colId)
    pendingDelete.value = {
      kind: 'col',
      id: colId,
      label: col?.label ?? 'kolom',
      valueCount: countValuesInCol(colId),
    }
    return
  }
  doRemoveCol(colId)
}

function doRemoveRow(rowId: string) {
  if (!buffer.value) return
  buffer.value.rows = buffer.value.rows.filter((r) => r.id !== rowId)
  for (const col of buffer.value.cols) {
    delete buffer.value.cells[cellKey(rowId, col.id)]
  }
}
function doRemoveCol(colId: string) {
  if (!buffer.value) return
  buffer.value.cols = buffer.value.cols.filter((c) => c.id !== colId)
  for (const row of buffer.value.rows) {
    delete buffer.value.cells[cellKey(row.id, colId)]
  }
}

const confirmDeleteMessage = computed(() => {
  if (!pendingDelete.value) return ''
  const { kind, label, valueCount } = pendingDelete.value
  const noun = kind === 'row' ? 'schaal' : 'trede'
  return `Verwijder ${noun} "${label}"? ${valueCount} ingevulde waarde${valueCount === 1 ? '' : 'n'} gaan verloren.`
})

function confirmDeletePending() {
  if (!pendingDelete.value) return
  if (pendingDelete.value.kind === 'row') {
    doRemoveRow(pendingDelete.value.id)
  } else {
    doRemoveCol(pendingDelete.value.id)
  }
  pendingDelete.value = null
}

function cancelDeletePending() {
  pendingDelete.value = null
}

// ─── Status-acties (incl. impliciete save) ──────────────────────────

function confirmTable() {
  if (!props.tableKey) return
  saveBuffer()
  store.confirmSalaryTable(props.tableKey)
  goNext()
}

function naTable() {
  if (!props.tableKey) return
  saveBuffer()
  store.markSalaryTableNotApplicable(props.tableKey)
  goNext()
}

function deleteCustomTable() {
  if (!props.tableKey || !isCustom.value) return
  store.removeCustomSalaryTable(props.tableKey)
  emit('close')
}

// ─── Navigatie ───────────────────────────────────────────────────────

const currentIdx = computed(() => {
  if (!props.tableKey || !props.orderedKeys) return -1
  return props.orderedKeys.indexOf(props.tableKey)
})

const totalCount = computed(() => props.orderedKeys?.length ?? 0)

const canGoPrev = computed(() => currentIdx.value > 0)
const canGoNext = computed(
  () => currentIdx.value >= 0 && currentIdx.value < totalCount.value - 1,
)

function goPrev() {
  if (!canGoPrev.value || !props.orderedKeys) return
  saveBuffer()
  emit('navigate', props.orderedKeys[currentIdx.value - 1])
}

function goNext() {
  saveBuffer()
  if (!canGoNext.value || !props.orderedKeys) {
    emit('close')
    return
  }
  emit('navigate', props.orderedKeys[currentIdx.value + 1])
}

// ─── Origin-bridge ───────────────────────────────────────────────────

function onOpenSource(payload: { sourceId: SourceId; reference: string }) {
  emit('open-source', payload)
}

// ─── Header inputs ───────────────────────────────────────────────────

const unitOptions: { value: SalaryUnit; label: string }[] = [
  { value: 'maand', label: 'Per maand' },
  { value: '4-weken', label: 'Per 4 weken' },
  { value: 'uur', label: 'Per uur' },
]

function setUnit(value: SalaryUnit) {
  if (buffer.value) buffer.value.unit = value
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open && buffer"
        class="fixed inset-0 z-50 flex items-stretch justify-center p-6"
        role="dialog"
        aria-modal="true"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/50" @click="closeModal" />

        <!-- Modal panel -->
        <div
          class="relative bg-white rounded-xl shadow-2xl w-full max-w-[1280px] max-h-full flex flex-col overflow-hidden"
          @click.stop
        >
          <!-- ── Header ──────────────────────────────────────────── -->
          <div class="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-200">
            <div class="flex-1 min-w-0">
              <PInput
                :model-value="buffer.name"
                placeholder="Naam van de tabel"
                @update:model-value="(v) => (buffer!.name = v)"
              />
              <div class="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <label class="inline-flex items-center gap-2">
                  <span class="text-gray-500 text-xs">Geldig van</span>
                  <input
                    type="date"
                    :value="buffer.validFrom"
                    class="h-9 px-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    @input="(e) => (buffer!.validFrom = (e.target as HTMLInputElement).value)"
                  />
                </label>
                <label class="inline-flex items-center gap-2">
                  <span class="text-gray-500 text-xs">tot en met</span>
                  <input
                    type="date"
                    :value="buffer.validUntil"
                    class="h-9 px-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    @input="(e) => (buffer!.validUntil = (e.target as HTMLInputElement).value)"
                  />
                </label>
                <div class="inline-flex items-center gap-1">
                  <span class="text-gray-500 text-xs mr-1">Periode</span>
                  <button
                    v-for="opt in unitOptions"
                    :key="opt.value"
                    type="button"
                    class="px-3 h-9 text-xs font-medium rounded-md border transition-colors"
                    :class="
                      buffer.unit === opt.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    "
                    @click="setUnit(opt.value)"
                  >
                    {{ opt.label }}
                  </button>
                </div>
                <span v-if="seed" class="inline-flex items-center gap-2">
                  <span class="text-gray-400">·</span>
                  <span class="text-gray-500 text-xs">Bron:</span>
                  <POriginChip
                    :source-id="seed.source"
                    :reference="seed.ref"
                    @open-source="onOpenSource"
                  />
                </span>
              </div>
            </div>

            <!-- Navigatie + sluiten -->
            <div class="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                class="w-9 h-9 rounded-md inline-flex items-center justify-center text-gray-500 hover:text-primary hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                :disabled="!canGoPrev"
                aria-label="Vorige tabel"
                @click="goPrev"
              >
                <ChevronLeft :size="18" />
              </button>
              <span
                v-if="totalCount > 0 && currentIdx >= 0"
                class="text-xs text-gray-500 tabular-nums px-1"
              >
                {{ currentIdx + 1 }} / {{ totalCount }}
              </span>
              <button
                type="button"
                class="w-9 h-9 rounded-md inline-flex items-center justify-center text-gray-500 hover:text-primary hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                :disabled="!canGoNext"
                aria-label="Volgende tabel"
                @click="goNext"
              >
                <ChevronRight :size="18" />
              </button>
              <button
                type="button"
                class="w-9 h-9 ml-2 rounded-md inline-flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Sluiten"
                @click="closeModal"
              >
                <X :size="18" />
              </button>
            </div>
          </div>

          <!-- ── Optionele context-melding (archief/toekomst) ──── -->
          <div v-if="contextMessage" class="px-6 pt-4">
            <PStepMessage
              tone="info"
              align="start"
              :title="contextMessage.title"
              :description="contextMessage.description"
              :dismissable="false"
            />
          </div>

          <!-- ── Hint-banner (dismissable) ───────────────────────── -->
          <div
            v-if="!hintDismissed"
            class="mx-6 mt-4 flex items-center gap-3 px-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-xs text-gray-600"
          >
            <Info :size="14" class="text-gray-400 shrink-0" />
            <span class="flex-1">
              Klik op de grijze rij of kolom om uit te breiden.
              Hover op een schaal of trede voor het verwijder-icoon.
            </span>
            <button
              type="button"
              class="text-gray-400 hover:text-gray-700 transition-colors"
              aria-label="Hint verbergen"
              @click="hintDismissed = true"
            >
              <X :size="14" />
            </button>
          </div>

          <!-- ── Body: tabel ─────────────────────────────────────── -->
          <div class="flex-1 overflow-auto px-6 py-4">
            <table class="border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <!-- Hoek-cel: "Schaal" label met tooltip -->
                  <th
                    class="sticky left-0 z-10 bg-gray-50 border border-gray-200 px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-44"
                  >
                    <PTooltip
                      text="Functieniveau binnen de organisatie."
                      position="top"
                      :max-width="220"
                    >
                      <span class="inline-flex items-center gap-1 cursor-help">
                        Schaal
                        <Info :size="12" class="text-gray-400" />
                      </span>
                    </PTooltip>
                  </th>

                  <!-- Trede-headers -->
                  <th
                    v-for="col in buffer.cols"
                    :key="col.id"
                    class="border-t border-b border-r border-gray-200 px-2 py-2 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[140px] group/colhead bg-gray-50 relative"
                  >
                    <!-- Hover-trash boven kolom -->
                    <div
                      v-if="buffer.cols.length > 1"
                      class="absolute -top-2 right-2 opacity-0 group-hover/colhead:opacity-100 transition-opacity"
                    >
                      <button
                        type="button"
                        class="w-6 h-6 rounded inline-flex items-center justify-center bg-white border border-gray-200 text-gray-400 hover:text-danger hover:border-danger/40 hover:bg-danger/5 transition-colors shadow-sm"
                        :title="`Trede &quot;${col.label}&quot; verwijderen`"
                        @click="requestRemoveCol(col.id)"
                      >
                        <Trash2 :size="12" />
                      </button>
                    </div>
                    <input
                      :data-col-label="col.id"
                      :value="col.label"
                      class="w-full h-8 px-2 rounded border border-transparent hover:border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs font-semibold text-gray-700 uppercase tracking-wider text-right bg-transparent"
                      @input="(e) => (col.label = (e.target as HTMLInputElement).value)"
                    />
                  </th>

                  <!-- Expand-zone kolom: + Trede -->
                  <th
                    class="border-t border-b border-r border-dashed border-gray-300 bg-gray-50/40 hover:bg-primary/5 hover:border-primary/30 transition-colors min-w-[100px] cursor-pointer text-center"
                    @click="addCol"
                  >
                    <PTooltip text="Voeg trede toe" position="top">
                      <div class="flex items-center justify-center gap-1 text-xs font-medium text-gray-400 hover:text-primary transition-colors py-2">
                        <Plus :size="14" />
                        <span class="uppercase tracking-wider">Trede</span>
                      </div>
                    </PTooltip>
                  </th>
                </tr>
              </thead>
              <tbody>
                <!-- Body-rijen: per schaal -->
                <tr
                  v-for="row in buffer.rows"
                  :key="row.id"
                  class="group/row"
                >
                  <!-- Schaal-cel (sticky) met hover-trash -->
                  <th
                    class="sticky left-0 z-10 bg-white group-hover/row:bg-gray-50/60 border border-t-0 border-gray-200 px-4 py-2 text-left font-medium text-gray-900 relative"
                  >
                    <div class="flex items-center gap-2">
                      <input
                        :data-row-label="row.id"
                        :value="row.label"
                        class="flex-1 h-8 px-2 rounded border border-transparent hover:border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium text-gray-900 bg-transparent"
                        @input="(e) => (row.label = (e.target as HTMLInputElement).value)"
                      />
                      <button
                        v-if="buffer.rows.length > 1"
                        type="button"
                        class="w-6 h-6 opacity-0 group-hover/row:opacity-100 rounded inline-flex items-center justify-center text-gray-400 hover:text-danger hover:bg-danger/10 transition-all flex-shrink-0"
                        :title="`Schaal &quot;${row.label}&quot; verwijderen`"
                        @click="requestRemoveRow(row.id)"
                      >
                        <Trash2 :size="12" />
                      </button>
                    </div>
                  </th>

                  <!-- Cellen -->
                  <td
                    v-for="col in buffer.cols"
                    :key="col.id"
                    class="border border-t-0 border-l-0 border-gray-200 px-2 py-1.5 text-right tabular-nums"
                  >
                    <input
                      type="text"
                      inputmode="decimal"
                      :value="cellDisplay(row.id, col.id)"
                      placeholder="€"
                      class="w-full h-9 px-2 rounded border border-transparent hover:border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm text-right tabular-nums bg-transparent placeholder:text-gray-300"
                      @focus="focusedCellKey = cellKey(row.id, col.id)"
                      @blur="focusedCellKey = null"
                      @input="(e) => setCell(row.id, col.id, (e.target as HTMLInputElement).value)"
                    />
                  </td>

                  <!-- Lege cel onder de + Trede expand-kolom -->
                  <td class="border-b border-r border-dashed border-gray-300 bg-gray-50/40" />
                </tr>

                <!-- Expand-zone rij: + Schaal -->
                <tr
                  class="cursor-pointer hover:bg-primary/5 transition-colors"
                  @click="addRow"
                >
                  <th
                    class="sticky left-0 z-10 bg-gray-50/40 border border-t-0 border-dashed border-gray-300 px-4 py-2 text-left"
                  >
                    <PTooltip text="Voeg schaal toe" position="top">
                      <div class="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-primary transition-colors">
                        <Plus :size="14" />
                        <span class="uppercase tracking-wider">Schaal</span>
                      </div>
                    </PTooltip>
                  </th>
                  <td
                    v-for="col in buffer.cols"
                    :key="col.id"
                    class="border-b border-r border-dashed border-gray-300 bg-gray-50/40"
                  />
                  <!-- Hoek-cel rechtsonder (kruispunt expand-zones) -->
                  <td class="border-b border-r border-dashed border-gray-300 bg-gray-50/40" />
                </tr>
              </tbody>
            </table>
          </div>

          <!-- ── Footer ──────────────────────────────────────────── -->
          <div class="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div class="flex items-center justify-between gap-3">
              <!-- Nieuwe tabel: Annuleren + Opslaan -->
              <template v-if="isNewTable">
                <PButton variant="secondary" size="standard" @click="cancelNewTable">
                  Annuleren
                </PButton>
                <PTooltip
                  v-if="!canSaveNewTable"
                  text="Vul een naam, een geldig-vanaf datum en een periode in"
                  position="top"
                >
                  <PButton variant="primary" size="standard" :disabled="true">
                    Opslaan
                  </PButton>
                </PTooltip>
                <PButton
                  v-else
                  variant="primary"
                  size="standard"
                  @click="saveNewTable"
                >
                  Opslaan
                </PButton>
              </template>

              <!-- Bestaande tabel: verwijder-link links + Niet/Wel van toepassing -->
              <template v-else>
                <PButton
                  v-if="isCustom"
                  variant="ghost"
                  size="standard"
                  @click="deleteCustomTable"
                >
                  <Trash2 :size="14" class="mr-1.5" />
                  Tabel verwijderen
                </PButton>
                <span v-else />
                <div class="flex items-center gap-2">
                  <PButton variant="secondary" size="standard" @click="naTable">
                    <X :size="14" class="mr-1.5" />
                    Niet van toepassing
                  </PButton>
                  <PTooltip
                    v-if="!canConfirmExistingTable"
                    text="Geef eerst de periode aan (Maand / 4 weken / Uur)"
                    position="top"
                  >
                    <PButton variant="primary" size="standard" :disabled="true">
                      Wel van toepassing
                      <ChevronRight :size="14" class="ml-1.5" />
                    </PButton>
                  </PTooltip>
                  <PButton
                    v-else
                    variant="primary"
                    size="standard"
                    @click="confirmTable"
                  >
                    Wel van toepassing
                    <ChevronRight :size="14" class="ml-1.5" />
                  </PButton>
                </div>
              </template>
            </div>
          </div>

          <!-- Confirm-dialog voor verwijderen-met-data -->
          <PConfirmDialog
            :open="pendingDelete !== null"
            title="Waarden gaan verloren"
            :message="confirmDeleteMessage"
            cancel-label="Annuleren"
            confirm-label="Verwijderen"
            variant="danger"
            @cancel="cancelDeletePending"
            @confirm="confirmDeletePending"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
