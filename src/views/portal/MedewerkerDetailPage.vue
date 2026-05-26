<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDemoControlStore } from '@/stores/demo-control'
import { getEmployees, getScenarioData } from '@/mock/demo-scenarios'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PDocumentViewerModal from '@/components/modals/PDocumentViewerModal.vue'
import { ArrowLeft } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const demoStore = useDemoControlStore()

// Get employee ID from route param
const employeeId = computed(() => route.params.id as string)

// Get scenario data
const scenarioData = computed(() => getScenarioData(demoStore.scenario))

// Get employees from scenario (uses getEmployees helper which checks all lists)
const scenarioEmployees = computed(() => getEmployees(demoStore.scenario))

// Find employee from scenario data
const employee = computed(() => {
  return scenarioEmployees.value.find(e => e.id === employeeId.value) || null
})

// AVP signed check - M-AVP only available after AVP is signed
const isAvpSigned = computed(() => {
  return 'avpIsSigned' in scenarioData.value && scenarioData.value.avpIsSigned === true
})

// M-AVP data
const hasMavp = computed(() => {
  if (!isAvpSigned.value) return false
  if (!employee.value) return false
  return employee.value.mavpStatus !== undefined
})

const mavpVersion = computed(() => employee.value?.mavpVersion || 'v1.1')
const mavpStatus = computed(() => {
  const status = employee.value?.mavpStatus
  if (status === 'getekend') return 'Getekend'
  if (status === 'niet-getekend') return 'Niet getekend'
  if (status === 'niet-geopend') return 'Niet geopend'
  return status || 'N/A'
})

const mavpStatusVariant = computed(() => {
  const status = employee.value?.mavpStatus
  if (status === 'getekend') return 'success'
  if (status === 'niet-getekend') return 'warning'
  return 'neutral'
})

// Placement data
const hasPlacement = computed(() => {
  if (!employee.value) return false
  return employee.value.placementStatus !== undefined
})

const placementStatus = computed(() => employee.value?.placementStatus || 'N/A')
const placementStatusVariant = computed(() => {
  const status = employee.value?.placementStatus
  if (status === 'Plaatsing actief') return 'success'
  if (status === 'Start plaatsing') return 'info'
  if (status === 'Einde plaatsing') return 'warning'
  return 'neutral'
})

const placementStart = computed(() => {
  const date = employee.value?.startDate
  if (!date) return '-'
  // Format as DD-MM-YYYY
  const parts = date.split('-')
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`
  }
  return date
})

const placementEnd = computed(() => {
  // For demo, only show end date if ending
  if (employee.value?.placementStatus === 'Einde plaatsing') {
    return '31-01-2027'
  }
  return '-'
})

// Documents
const documents = computed(() => {
  if (!employee.value) return []
  
  const docs = []
  
  // Always add M-AVP as document if available
  if (hasMavp.value) {
    docs.push({
      id: 'mavp-doc',
      name: `M-AVP ${employee.value.name}`,
      status: mavpStatus.value,
      statusVariant: mavpStatusVariant.value,
      action: 'Open M-AVP',
    })
  }
  
  // Add CV if employee has one (demo data)
  docs.push({
    id: 'cv-doc',
    name: `CV ${employee.value.name}`,
    status: 'Geüpload',
    statusVariant: 'neutral',
    action: 'Open',
  })
  
  return docs
})

function goBack() {
  router.back()
}

// Document viewer modal state
const documentModalOpen = ref(false)
const currentDocument = ref<{
  name: string
  type: 'avp' | 'mavp' | 'cv' | 'document'
  status?: string
  statusVariant?: 'success' | 'warning' | 'info' | 'neutral'
} | null>(null)

function openMavp() {
  currentDocument.value = {
    name: `M-AVP ${employee.value?.name}`,
    type: 'mavp',
    status: mavpStatus.value,
    statusVariant: mavpStatusVariant.value as any,
  }
  documentModalOpen.value = true
}

function openDocument(doc: any) {
  if (doc.id === 'mavp-doc') {
    openMavp()
  } else if (doc.id === 'cv-doc') {
    currentDocument.value = {
      name: doc.name,
      type: 'cv',
      status: doc.status,
      statusVariant: doc.statusVariant,
    }
    documentModalOpen.value = true
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header with back button -->
    <div class="flex items-center gap-3">
      <PButton variant="secondary" size="sm" @click="goBack" class="inline-flex items-center gap-2">
        <ArrowLeft :size="16" />
        Terug
      </PButton>
      <h1 class="text-2xl font-bold text-gray-900">{{ employee?.name || 'Medewerker' }}</h1>
    </div>

    <!-- Employee not found -->
    <section v-if="!employee" class="bg-white rounded-lg border border-gray-200 p-12 text-center">
      <p class="text-gray-600">Medewerker niet gevonden</p>
    </section>

    <!-- Employee details -->
    <template v-else>
      <!-- Basic info -->
      <section class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 class="text-lg font-semibold text-gray-900">Persoonlijke gegevens</h2>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <p class="text-sm text-gray-500 uppercase tracking-wide">Naam</p>
            <p class="text-base font-medium text-gray-900 mt-1">{{ employee.name }}</p>
          </div>
          
          <div v-if="employee.dateOfBirth">
            <p class="text-sm text-gray-500 uppercase tracking-wide">Geboortedatum</p>
            <p class="text-base font-medium text-gray-900 mt-1">{{ employee.dateOfBirth }}</p>
          </div>
          
          <div v-if="employee.function">
            <p class="text-sm text-gray-500 uppercase tracking-wide">Functie</p>
            <p class="text-base font-medium text-gray-900 mt-1">{{ employee.function }}</p>
          </div>
        </div>
      </section>

      <!-- M-AVP Section (only if AVP is signed) -->
      <section v-if="hasMavp" class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 class="text-lg font-semibold text-gray-900">M-AVP staat klaar</h2>
        
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3 w-1/4">Versie</th>
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3 w-1/2">Status</th>
              <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3 w-1/4">Actie</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="py-4 text-sm text-gray-900">{{ mavpVersion }}</td>
              <td class="py-4">
                <PBadge :variant="mavpStatusVariant" :label="mavpStatus" />
              </td>
              <td class="py-4 text-right">
                <PButton variant="secondary" size="sm" @click="openMavp">
                  Open M-AVP
                </PButton>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- AVP not signed notice -->
      <section v-else-if="!isAvpSigned" class="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <p class="text-sm text-blue-800">
          <strong>M-AVP nog niet beschikbaar.</strong> Het Arbeidsvoorwaardenprofiel (AVP) moet eerst worden getekend voordat M-AVPs voor individuele medewerkers beschikbaar zijn.
        </p>
      </section>

      <!-- Placement Section -->
      <section v-if="hasPlacement" class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 class="text-lg font-semibold text-gray-900">Plaatsing</h2>
        
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Start</th>
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Einde</th>
              <th class="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="py-4 text-sm text-gray-900">{{ placementStart }}</td>
              <td class="py-4 text-sm text-gray-900">{{ placementEnd }}</td>
              <td class="py-4 text-center">
                <PBadge :variant="placementStatusVariant" :label="placementStatus" />
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Documents Section -->
      <section v-if="documents.length > 0" class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 class="text-lg font-semibold text-gray-900">Documenten</h2>
        
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Document</th>
              <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Status</th>
              <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide pb-3">Actie</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in documents" :key="doc.id" class="border-b border-gray-100 last:border-0">
              <td class="py-4 text-sm text-gray-900">{{ doc.name }}</td>
              <td class="py-4">
                <PBadge :variant="(doc.statusVariant as any)" :label="doc.status" />
              </td>
              <td class="py-4 text-right">
                <PButton variant="secondary" size="sm" @click="openDocument(doc)">
                  {{ doc.action }}
                </PButton>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
    
    <!-- Document Viewer Modal -->
    <PDocumentViewerModal
      v-if="currentDocument"
      :open="documentModalOpen"
      :document-name="currentDocument.name"
      :document-type="currentDocument.type"
      :document-status="currentDocument.status"
      :status-variant="currentDocument.statusVariant"
      :hide-download="currentDocument.type === 'mavp'"
      @update:open="documentModalOpen = $event"
    />
  </div>
</template>
