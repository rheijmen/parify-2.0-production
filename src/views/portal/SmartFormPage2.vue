<script setup lang="ts">
/**
 * Smart Form — Stap 2: Functies & dienstverbanden.
 *
 * Twee secties op één pagina:
 *
 *   A. Arbeidsduur — twee `<PFormField>`-blokken:
 *      werkweek-uren (dropdown + vrij veld bij "Anders") en
 *      deeltijd-toelaatbaarheid. Werkweek-invulling en
 *      dienstverband-typen zijn verwijderd.
 *   B. Functielijst — gerendered direct uit `functionMapping` in de
 *      store. Rijen zijn selecteerbaar via een checkbox (bulk-select);
 *      er is geen per-rij edit/delete meer. Een "+ Functie toevoegen"-
 *      knop opent dezelfde modal leeg.
 *
 * Eén `<PStepMessage>` op de hele pagina: een niet-dismissable info-
 * melding die aangeeft dat functies in een latere stap aan schalen
 * worden gekoppeld.
 */
import { computed, inject, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { Plus, Info } from 'lucide-vue-next'

import PDetailSection from '@/components/detail/PDetailSection.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'
import PCheckbox from '@/components/forms/PCheckbox.vue'
import PButton from '@/components/ui/PButton.vue'
import PTooltip from '@/components/ui/PTooltip.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PModal from '@/components/modals/PModal.vue'

import { useSmartFormStore } from '@/stores/smart-form'
import type { SourceId } from '@/types/smart-form'

const store = useSmartFormStore()
const nav = useSmartFormNav()

const openSource = inject<(p: { sourceId: SourceId; reference: string }) => void>(
  'openSource',
  () => {},
)

// ─── Field-helpers ────────────────────────────────────────────────────

function fieldValue(id: string): string {
  const v = store.fields[id]?.value
  return typeof v === 'string' ? v : ''
}

function originOf(id: string): { sourceId: SourceId; reference: string } | null {
  const o = store.fields[id]?.origin
  if (!o) return null
  return { sourceId: o.source, reference: o.ref }
}

function setField(id: string, value: unknown) {
  store.editField(id, value)
}

// ─── Sectie A — werkweek-uren ─────────────────────────────────────────

const WEEKLY_HOURS_PRESET = 'preset'
const WEEKLY_HOURS_OTHER  = 'other'

// Voorgedefinieerde opties + "Anders" sentinel.
const weeklyHoursOptions = [
  { value: '36',   label: '36 uur per week' },
  { value: '37.5', label: '37,5 uur per week' },
  { value: '38',   label: '38 uur per week' },
  { value: '40',   label: '40 uur per week' },
  { value: '42',   label: '42 uur per week' },
  { value: '__other__', label: 'Anders…' },
]

// Bijhouden of de dropdown op "Anders" staat.
const presetValues = weeklyHoursOptions
  .filter(o => o.value !== '__other__')
  .map(o => o.value)

const weeklyHoursMode = computed<'preset' | 'other'>(() => {
  const v = fieldValue('p2.weeklyHours')
  return !v || presetValues.includes(v) ? WEEKLY_HOURS_PRESET : WEEKLY_HOURS_OTHER
})

// Waarde die in de dropdown staat: als de opgeslagen waarde een
// vrij getal is, toon dan "__other__" als dropdown-keuze.
const weeklyHoursSelectValue = computed(() => {
  const v = fieldValue('p2.weeklyHours')
  if (!v) return ''
  return presetValues.includes(v) ? v : '__other__'
})

function onWeeklyHoursSelect(v: string) {
  if (v === '__other__') {
    // Leeg maken zodat het vrije veld direct invulbaar is.
    setField('p2.weeklyHours', '')
  } else {
    setField('p2.weeklyHours', v)
  }
}

const yesNoOptions = [
  { value: 'Ja', label: 'Ja' },
  { value: 'Nee', label: 'Nee' },
  { value: 'Onbekend', label: 'Onbekend' },
]

// ─── Sectie B — functielijst gerendered uit de store ─────────────────

interface FunctionRow {
  key: string
  label: string
}

const functionRows = computed<FunctionRow[]>(() =>
  Object.entries(store.functionMapping).map(([key, entry]) => ({
    key,
    label: entry.displayName ?? key,
  })),
)

// Bulk-selectie — standaard geen functie geselecteerd.
const selectedKeys = ref<Set<string>>(new Set())

function isSelected(key: string): boolean {
  return selectedKeys.value.has(key)
}

function toggleSelect(key: string, checked: boolean) {
  const next = new Set(selectedKeys.value)
  if (checked) next.add(key)
  else next.delete(key)
  selectedKeys.value = next
}

const allSelected = computed(
  () => functionRows.value.length > 0 && functionRows.value.every(r => selectedKeys.value.has(r.key)),
)

function toggleSelectAll(checked: boolean) {
  selectedKeys.value = checked ? new Set(functionRows.value.map(r => r.key)) : new Set()
}

// ─── Functie-modal (toevoegen) ────────────────────────────────────────

const modalOpen = ref(false)
const modalInput = ref('')
const editingKey = ref<string | null>(null)

const modalTitle = computed(() =>
  editingKey.value === null ? 'Functie toevoegen' : 'Functienaam wijzigen',
)

const modalSubmitLabel = computed(() =>
  editingKey.value === null ? 'Toevoegen' : 'Opslaan',
)

const modalCanSubmit = computed(() => modalInput.value.trim().length > 0)

function openAddModal() {
  editingKey.value = null
  modalInput.value = ''
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

function submitModal() {
  if (!modalCanSubmit.value) return
  const trimmed = modalInput.value.trim()
  if (editingKey.value === null) {
    store.addFunction(trimmed)
  } else {
    store.setFunctionDisplayName(editingKey.value, trimmed)
  }
  closeModal()
}

// ─── Bevestigknop & voortgang ────────────────────────────────────────

const sectionAFieldIds = [
  'p2.weeklyHours',
  'p2.partTime',
]

const pendingSectionAFieldIds = computed(() =>
  sectionAFieldIds.filter((id) => store.fields[id]?.status === 'prefilled'),
)

const pendingCount = computed(() => pendingSectionAFieldIds.value.length)

const sectionAComplete = computed(() => {
  for (const id of sectionAFieldIds) {
    const field = store.fields[id]
    if (!field) return false
    const v = field.value
    if (typeof v !== 'string' || v.trim() === '') return false
  }
  return true
})

const sectionBComplete = computed(() => functionRows.value.length > 0)

const canConfirm = computed(
  () => sectionAComplete.value && sectionBComplete.value,
)

const confirmDisabledReason = computed(() => {
  if (!sectionAComplete.value) {
    return 'Vul de openstaande velden in sectie A in voordat je deze pagina kunt bevestigen.'
  }
  if (!sectionBComplete.value) {
    return 'Voeg minimaal één functie toe voordat je deze pagina kunt bevestigen.'
  }
  return ''
})

const progressLabel = computed(() => {
  if (pendingCount.value === 0) return 'Sectie A bevestigd'
  if (pendingCount.value === 1) return '1 openstaand'
  return `${pendingCount.value} openstaand`
})

function confirmAllPending() {
  for (const id of pendingSectionAFieldIds.value) {
    store.confirmField(id)
  }
}

function onConfirm() {
  if (!canConfirm.value) return
  confirmAllPending()
  store.confirmPage(2)
  nav.goToPage(3)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page-header -->
    <header>
      <h1 class="text-2xl font-bold text-gray-900 text-balance">
        Functies &amp; dienstverbanden
      </h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl text-pretty">
        Bevestig hoe ABC zijn arbeidsduur inricht en welke functies
        binnen het bedrijf bestaan. We hebben de velden vooringevuld
        op basis van het personeelshandboek en de CAO Metaal &amp;
        Techniek 2026.
      </p>
    </header>

    <!-- ──────────────────────────────────────────────────────────────
         Sectie A — Arbeidsduur
         ────────────────────────────────────────────────────────────── -->
    <PDetailSection title="Arbeidsduur">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 pt-2">
        <!-- Werkweek-uren: vaste opties + vrij veld bij "Anders" -->
        <PFormField
          label="Standaard fulltime uren per week"
          :origin="originOf('p2.weeklyHours')"
          @open-source="openSource"
        >
          <template #label-suffix>
            <PTooltip
              text="Het aantal uren dat geldt als 100% dienstverband binnen jullie organisatie. Bepaalt onder andere de berekening van deeltijdfactoren."
              position="top"
              :max-width="280"
            >
              <span
                class="inline-flex text-gray-400 hover:text-gray-600 cursor-help"
                tabindex="0"
              >
                <Info :size="14" aria-hidden="true" />
                <span class="sr-only">Toelichting fulltime uren</span>
              </span>
            </PTooltip>
          </template>

          <PSelect
            :model-value="weeklyHoursSelectValue"
            :options="weeklyHoursOptions"
            @update:model-value="(v: string) => onWeeklyHoursSelect(v)"
          />

          <!-- Vrij veld verschijnt alleen bij keuze "Anders" -->
          <div v-if="weeklyHoursMode === 'other'" class="mt-2 flex items-center gap-2">
            <PInput
              :model-value="fieldValue('p2.weeklyHours')"
              type="number"
              min="1"
              max="80"
              placeholder="bv. 39"
              class="w-28"
              @update:model-value="(v: string) => setField('p2.weeklyHours', v)"
            />
            <span class="text-sm text-gray-600 whitespace-nowrap">uur per week</span>
          </div>
        </PFormField>

        <PFormField
          label="Zijn deeltijd-dienstverbanden toegestaan?"
          :origin="originOf('p2.partTime')"
          @open-source="openSource"
        >
          <PSelect
            :model-value="fieldValue('p2.partTime')"
            :options="yesNoOptions"
            @update:model-value="(v: string) => setField('p2.partTime', v)"
          />
        </PFormField>
      </div>
    </PDetailSection>

    <!-- ──────────────────────────────────────────────────────────────
         Sectie B — Functielijst
         ────────────────────────────────────────────────────────────── -->
    <PDetailSection title="Relevante functies binnen ABC Metaal">
      <div class="space-y-4 pt-2">
        <!-- Sectie-ondertitel -->
        <p class="text-sm text-gray-500 -mt-1">
          Selecteer de functies die relevant zijn voor de samenwerking.
        </p>

        <!-- Lijst met bulk-checkboxes -->
        <div
          v-if="functionRows.length > 0"
          class="rounded-lg border border-gray-200 divide-y divide-gray-200 overflow-hidden"
        >
          <!-- Selecteer-alles header -->
          <div class="flex items-center gap-3 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
            <PCheckbox
              :model-value="allSelected"
              label="Alles selecteren"
              @update:model-value="(checked: boolean) => toggleSelectAll(checked)"
            />
          </div>

          <!-- Functie-rijen -->
          <div
            v-for="row in functionRows"
            :key="row.key"
            class="flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            @click="toggleSelect(row.key, !isSelected(row.key))"
          >
            <PCheckbox
              :model-value="isSelected(row.key)"
              :label="row.label"
              @update:model-value="(checked: boolean) => toggleSelect(row.key, checked)"
              @click.stop
            />
            <p
              v-if="row.label !== row.key"
              class="text-xs text-gray-400 truncate ml-auto"
            >
              {{ row.key }}
            </p>
          </div>
        </div>

        <!-- Empty state -->
        <div
          v-else
          class="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center"
        >
          <p class="text-sm text-gray-600">
            Er staan nog geen functies in dit AVP.
          </p>
          <p class="text-xs text-gray-500 mt-1">
            Voeg minimaal één functie toe om verder te kunnen.
          </p>
        </div>

        <!-- Toevoegen-knop -->
        <div>
          <PButton variant="secondary" @click="openAddModal">
            <Plus :size="16" class="mr-1.5" />
            Functie toevoegen
          </PButton>
        </div>

        <!-- Parry-melding: koppeling aan schalen volgt later -->
        <PStepMessage
          v-if="functionRows.length > 0"
          tone="info"
          align="start"
          title="Functies worden in een latere stap gekoppeld aan schalen."
          :dismissable="false"
        />
      </div>
    </PDetailSection>

    <!-- ──────────────────────────────────────────────────────────────
         Page-bevestiging
         ────────────────────────────────────────────────────────────── -->
    <div
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <p class="text-xs text-gray-500">{{ progressLabel }}</p>

      <div class="flex items-center gap-2">
        <PButton
          variant="secondary"
          :disabled="pendingCount === 0"
          @click="confirmAllPending"
        >
          Alle bevestigen
        </PButton>

        <PTooltip
          v-if="!canConfirm"
          :text="confirmDisabledReason"
          position="top"
          :max-width="280"
        >
          <PButton variant="primary" disabled>
            Bevestig Functies &amp; dienstverbanden
          </PButton>
        </PTooltip>
        <PButton v-else variant="primary" @click="onConfirm">
          Bevestig Functies &amp; dienstverbanden
        </PButton>
      </div>
    </div>

    <!-- ──────────────────────────────────────────────────────────────
         Functie-modal (toevoegen)
         ────────────────────────────────────────────────────────────── -->
    <PModal :open="modalOpen" :title="modalTitle" max-width="sm" @close="closeModal">
      <div class="space-y-3">
        <label class="block text-sm font-medium text-gray-700">
          Functienaam
        </label>
        <PInput
          v-model="modalInput"
          placeholder="bv. Service Monteur"
          autofocus
          @keyup.enter="submitModal"
        />
        <p class="text-xs text-gray-500">
          Gebruik een titel zoals die in arbeidsovereenkomsten of
          functiebeschrijvingen voorkomt.
        </p>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <PButton variant="secondary" @click="closeModal">Annuleren</PButton>
          <PButton
            variant="primary"
            :disabled="!modalCanSubmit"
            @click="submitModal"
          >
            {{ modalSubmitLabel }}
          </PButton>
        </div>
      </template>
    </PModal>
  </div>
</template>
