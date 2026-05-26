<script setup lang="ts">
import { computed, ref } from 'vue'
import PButton from '@/components/ui/PButton.vue'
import PSelect from '@/components/forms/PSelect.vue'
import PInput from '@/components/forms/PInput.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import { allDocumentTypes } from '@/mock/document-analysis'
import type { AnalyzedDocument } from '@/types/domain'

const props = defineProps<{
  documents: AnalyzedDocument[]
}>()

const emit = defineEmits<{
  'update-type': [id: string, type: string]
  'update-date': [id: string, date: string]
  'update-start-date': [id: string, date: string]
  'confirm': [id: string]
  'confirm-all': []
  'remove': [id: string]
  /** Vuurt zodra de gebruiker expliciet doorgaat zonder ontbrekende
   *  datums in te vullen ("Doorgaan zonder datums"-knop). De pagina
   *  hangt hier de stap-overgang aan. */
  'proceed': []
}>()

const documentTypeOptions = allDocumentTypes.map(t => ({ value: t, label: t }))

const confirmedIds = defineModel<string[]>('confirmedIds', { default: () => [] })

const selectedIds = ref<string[]>([])

function isSelected(id: string): boolean {
  return selectedIds.value.includes(id)
}

function toggleSelect(id: string) {
  if (isSelected(id)) {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  } else {
    selectedIds.value = [...selectedIds.value, id]
  }
}

function toggleSelectAll() {
  if (selectedIds.value.length === props.documents.length) {
    selectedIds.value = []
  } else {
    selectedIds.value = props.documents.map(d => d.id)
  }
}

const allSelected = computed(() =>
  props.documents.length > 0 && selectedIds.value.length === props.documents.length
)

const hasSelection = computed(() => selectedIds.value.length > 0)

function isConfirmed(id: string): boolean {
  return confirmedIds.value.includes(id)
}

const confirmedCount = computed(() => confirmedIds.value.filter(id =>
  props.documents.some(d => d.id === id)
).length)

const totalCount = computed(() => props.documents.length)

function handleConfirmSelected() {
  const newIds = [...new Set([...confirmedIds.value, ...selectedIds.value])]
  confirmedIds.value = newIds
  selectedIds.value.forEach(id => emit('confirm', id))
  selectedIds.value = []
}

function handleConfirmAll() {
  confirmedIds.value = props.documents.map(d => d.id)
  emit('confirm-all')
  selectedIds.value = []
}

function handleRemoveSelected() {
  selectedIds.value.forEach(id => emit('remove', id))
  confirmedIds.value = confirmedIds.value.filter(id => !selectedIds.value.includes(id))
  selectedIds.value = []
}

const showDateWarning = ref(false)

const hasEmptyDates = computed(() =>
  props.documents.some(d => !d.validFrom || !d.validUntil)
)

/** Documents that are missing a start date — used to highlight the
 *  exact input so users see WHERE the problem is, not just that one
 *  exists. */
const missingStartIds = computed(() =>
  new Set(
    props.documents
      .filter(d => !d.validFrom)
      .map(d => d.id)
  )
)

/** Documents that are missing an expiry date — highlighted on the
 *  specific expiry input for the same reason as above. */
const missingUntilIds = computed(() =>
  new Set(
    props.documents
      .filter(d => !d.validUntil)
      .map(d => d.id)
  )
)

const missingDateCount = computed(() =>
  missingStartIds.value.size + missingUntilIds.value.size
)

function checkAndConfirmSelected() {
  if (hasEmptyDates.value) {
    showDateWarning.value = true
  } else {
    handleConfirmSelected()
  }
}

function checkAndConfirmAll() {
  if (hasEmptyDates.value) {
    showDateWarning.value = true
  } else {
    handleConfirmAll()
  }
}

function forceConfirm() {
  showDateWarning.value = false
  if (hasSelection.value) {
    handleConfirmSelected()
  } else {
    handleConfirmAll()
  }
  // Doorgaan zonder datums = expliciet stap afronden. De pagina
  // luistert hier op om de wizard naar de volgende stap te bewegen.
  emit('proceed')
}

/**
 * Aangeroepen door de pagina wanneer de gebruiker op de globale
 * "Volgende"-knop klikt. Alle rijen worden impliciet bevestigd
 * (type is door de analyse al pre-filled), tenzij er datums missen —
 * dan tonen we de date-warning en blijft de gebruiker op stap 3 staan.
 *
 * Geeft `true` terug als de pagina veilig kan doorschakelen.
 */
function tryProceed(): boolean {
  if (hasEmptyDates.value) {
    showDateWarning.value = true
    return false
  }
  handleConfirmAll()
  return true
}

defineExpose({ tryProceed })
</script>

<template>
  <!-- Centered step message — anchored by Parry. This is the canonical
       Parify messaging pattern: prominent, empathetic, and always paired
       with a visual highlight on the fields that are blocking progress. -->
  <div v-if="showDateWarning" class="mb-6">
    <PStepMessage
      tone="warning"
      align="start"
      hide-eyebrow
      title="Niet alle datums zijn ingevuld"
      :description="`Zonder ingangs- en vervaldatum kunnen we de geldigheid van documenten niet controleren. We hebben ${missingDateCount} ${missingDateCount === 1 ? 'datumveld' : 'datumvelden'} voor je gemarkeerd.`"
    >
      <template #actions>
        <PButton variant="secondary" size="standard" @click="showDateWarning = false">
          Datums invullen
        </PButton>
        <PButton variant="primary" size="standard" @click="forceConfirm">
          Doorgaan zonder datums
        </PButton>
      </template>
    </PStepMessage>
  </div>

  <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">

    <!-- Toolbar -->
    <div class="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
      <span class="text-sm text-gray-500">
        {{ confirmedCount }} van {{ totalCount }} documenten gevalideerd
      </span>
      <div class="flex items-center gap-2">
        <template v-if="hasSelection">
          <PButton variant="secondary" size="standard" @click="handleRemoveSelected">
            Verwijder ({{ selectedIds.length }})
          </PButton>
          <PButton variant="primary" size="standard" @click="checkAndConfirmSelected">
            Bevestig ({{ selectedIds.length }})
          </PButton>
        </template>
        <PButton v-else variant="primary" size="standard" :disabled="confirmedCount === totalCount" @click="checkAndConfirmAll">
          Bevestig alles
        </PButton>
      </div>
    </div>

    <table class="w-full table-fixed">
      <colgroup>
        <col class="w-[5%]" />
        <col class="w-[35%]" />
        <col class="w-[25%]" />
        <col class="w-[17.5%]" />
        <col class="w-[17.5%]" />
      </colgroup>
      <thead>
        <tr class="bg-gray-50 border-b border-gray-200">
          <th class="px-3 py-3">
            <input
              type="checkbox"
              :checked="allSelected"
              class="rounded border-gray-300 text-primary focus:ring-primary"
              @change="toggleSelectAll"
            />
          </th>
          <th class="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Document
          </th>
          <th class="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Type
          </th>
          <th class="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Ingangsdatum
          </th>
          <th class="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Vervaldatum
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        <tr
          v-for="doc in documents"
          :key="doc.id"
          :class="[
            isConfirmed(doc.id) ? 'bg-success-light/30' : 'bg-white',
            isSelected(doc.id) ? 'bg-primary-extralight/40' : '',
          ]"
          class="transition-colors hover:bg-gray-50/50"
        >
          <!-- Checkbox -->
          <td class="px-3 py-3">
            <input
              type="checkbox"
              :checked="isSelected(doc.id)"
              class="rounded border-gray-300 text-primary focus:ring-primary"
              @change="toggleSelect(doc.id)"
            />
          </td>

          <!-- Document column. Het FileText-icoontje is bewust weggelaten:
               het was puur decoratief, voegde geen informatie toe en
               ruimde nodeloos breedte in de naam-cel op. -->
          <td class="px-3 py-3 overflow-hidden">
            <p
              class="text-sm text-gray-900 truncate"
              :title="doc.fileName"
            >
              {{ doc.fileName }}
              <span class="text-gray-400">({{ doc.fileSize }})</span>
            </p>
          </td>

          <!-- Type column -->
          <td class="px-3 py-3">
            <PSelect
              :model-value="doc.type"
              :options="documentTypeOptions"
              @update:model-value="emit('update-type', doc.id, $event)"
            />
          </td>

          <!-- Ingangsdatum column -->
          <td class="px-3 py-3">
            <PInput
              :model-value="doc.validFrom ?? ''"
              type="date"
              :blocking-warning="showDateWarning && missingStartIds.has(doc.id)"
              @update:model-value="emit('update-start-date', doc.id, $event)"
            />
          </td>

          <!-- Vervaldatum column -->
          <td class="px-3 py-3">
            <PInput
              :model-value="doc.validUntil ?? ''"
              type="date"
              :blocking-warning="showDateWarning && missingUntilIds.has(doc.id)"
              @update:model-value="emit('update-date', doc.id, $event)"
            />
          </td>
        </tr>

        <!-- Empty state -->
        <tr v-if="documents.length === 0">
          <td colspan="5" class="px-4 py-8 text-center text-sm text-gray-400">
            Geen documenten gevonden
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
