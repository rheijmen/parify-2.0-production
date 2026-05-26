<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDocumentEngineStore } from '@/stores/document-engine'
import { useMockDataStore } from '@/stores/mock-data'
import { mockEmployeeDossiers } from '@/mock/client-portal'
import PButton from '@/components/ui/PButton.vue'
import PFileUpload from '@/components/forms/PFileUpload.vue'
import PUploadSuggestion from '@/components/engine/PUploadSuggestion.vue'
import type { AnalyzedDocument } from '@/types'

const router = useRouter()
const store = useDocumentEngineStore()
const mockDataStore = useMockDataStore()

// --- Context detection ---
const hasActiveAvp = computed(() =>
  mockDataStore.avpsByCustomer('c-001').some(
    a => a.status === 'concept' || a.status === 'in-behandeling'
  )
)

const hasSignedAvp = computed(() =>
  mockDataStore.avpsByCustomer('c-001').some(a => a.status === 'getekend')
)

// --- Banner ---
const bannerDismissed = ref(false)

// --- Employee options ---
const employeeOptions = mockEmployeeDossiers.map(e => ({
  value: e.workerName,
  label: `${e.workerName} — ${e.workerFunction}`,
}))

// --- Upload ---
function handleUpload(files: FileList) {
  if (!store.currentDossier) {
    store.initDossier('c-001')
  }
  for (let i = 0; i < files.length; i++) {
    store.addDocument(files[i].name)
  }
}

// --- Suggestions ---
interface SuggestionEntry {
  doc: AnalyzedDocument
  suggestion: ReturnType<typeof store.getContextSuggestion>
}

const suggestions = computed<SuggestionEntry[]>(() =>
  store.documents.map(doc => ({
    doc,
    suggestion: store.getContextSuggestion(doc, hasActiveAvp.value, hasSignedAvp.value),
  }))
)

// --- Handled tracking ---
const handledIds = ref<Set<string>>(new Set())

function markHandled(docId: string) {
  handledIds.value = new Set([...handledIds.value, docId])
}

// --- Actions ---
function handlePrimaryAction(entry: SuggestionEntry) {
  const label = entry.suggestion.primaryAction.label
  if (label === 'Start uitvraag' || label === 'Toevoegen aan uitvraag') {
    router.push('/portal/avp/uitvraag')
  } else if (label === 'Start hertoetsing AVP') {
    router.push('/portal/avp/uitvraag')
  } else {
    markHandled(entry.doc.id)
  }
}

function handleSecondaryAction(entry: SuggestionEntry) {
  markHandled(entry.doc.id)
}

function handleSaveToDossier(entry: SuggestionEntry) {
  markHandled(entry.doc.id)
}

function handleUpdateType(entry: SuggestionEntry, type: string) {
  store.updateDocument(entry.doc.id, { type })
}

function handleLinkEmployee(entry: SuggestionEntry, value: string) {
  store.updateDocument(entry.doc.id, { linkedTo: value })
  markHandled(entry.doc.id)
}

// --- Init ---
onMounted(() => {
  if (!store.currentDossier) {
    store.initDossier('c-001')
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-lg font-semibold text-gray-900">Document uploaden</h1>
      <p class="text-sm text-gray-500 mt-1">
        Upload documenten — Parify analyseert ze en stelt de juiste acties voor
      </p>
    </div>

    <!-- Context banner -->
    <div
      v-if="hasActiveAvp && !bannerDismissed"
      class="bg-white rounded-lg border border-primary/20 p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
    >
      <p class="text-sm text-gray-700">
        Je hebt een lopende arbeidsvoorwaarden uitvraag. Documenten die je hier uploadt kunnen daaraan worden toegevoegd.
      </p>
      <div class="flex items-center gap-2 shrink-0">
        <PButton variant="primary" size="standard" @click="router.push('/portal/avp/uitvraag')">
          Ga naar uitvraag
        </PButton>
        <PButton variant="ghost" size="standard" @click="bannerDismissed = true">
          Toch hier uploaden
        </PButton>
      </div>
    </div>

    <!-- Upload zone -->
    <div class="bg-white rounded-lg border border-gray-200 p-6">
      <PFileUpload
        label="Sleep bestanden hierheen of klik om te uploaden"
        accept="*"
        @upload="handleUpload"
      />
    </div>

    <!-- Upload results / suggestions -->
    <div v-if="suggestions.length > 0" class="space-y-4">
      <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        Geanalyseerde documenten
      </p>

      <template v-for="entry in suggestions" :key="entry.doc.id">
        <!-- Handled state -->
        <div
          v-if="handledIds.has(entry.doc.id)"
          class="bg-white rounded-lg border border-gray-200 px-5 py-4 flex items-center justify-between"
        >
          <p class="text-sm text-gray-700 truncate">{{ entry.doc.fileName }}</p>
          <span class="text-xs text-success font-medium">Opgeslagen</span>
        </div>

        <!-- Suggestion card -->
        <PUploadSuggestion
          v-else
          :file-name="entry.doc.fileName"
          :file-size="entry.doc.fileSize"
          :detected-type="entry.doc.type"
          :suggestion="entry.suggestion.suggestion"
          :primary-action="entry.suggestion.primaryAction"
          :secondary-action="entry.suggestion.secondaryAction"
          :impact-level="entry.suggestion.impactLevel"
          :show-employee-select="entry.suggestion.showEmployeeSelect"
          :employees="employeeOptions"
          @primary-action="handlePrimaryAction(entry)"
          @secondary-action="handleSecondaryAction(entry)"
          @save-to-dossier="handleSaveToDossier(entry)"
          @update-type="(type) => handleUpdateType(entry, type)"
          @link-employee="(value) => handleLinkEmployee(entry, value)"
        />
      </template>
    </div>
  </div>
</template>
