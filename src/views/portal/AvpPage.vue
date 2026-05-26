<script setup lang="ts">
import { computed, ref } from 'vue'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDocumentViewerModal from '@/components/modals/PDocumentViewerModal.vue'
import { ChevronRight, FileText, AlertCircle } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useDemoControlStore } from '@/stores/demo-control'
import { getScenarioData } from '@/mock/demo-scenarios'

const router = useRouter()
const demoStore = useDemoControlStore()

// Get scenario-based AVP data
const scenarioData = computed(() => getScenarioData(demoStore.scenario))

// AVP status from scenario
const avpStatus = computed(() => scenarioData.value.avpStatus || 'concept')
const avpIsSigned = computed(() => scenarioData.value.avpIsSigned || false)

// Status label mapping
const statusLabels: Record<string, string> = {
  'concept': 'Concept',
  'klaar-voor-ondertekening': 'Klaar voor ondertekening',
  'getekend': 'Getekend en actief',
}

const statusLabel = computed(() => statusLabels[avpStatus.value] || avpStatus.value)

// Status styling
const statusStyle = computed(() => {
  if (avpStatus.value === 'getekend') return 'bg-green-50 text-green-700'
  if (avpStatus.value === 'klaar-voor-ondertekening') return 'bg-blue-50 text-blue-700'
  return 'bg-orange-50 text-orange-700'
})

// Action button based on scenario
const actionLabel = computed(() => {
  if (avpStatus.value === 'concept') return 'AVP invullen'
  if (avpStatus.value === 'klaar-voor-ondertekening') return 'Tekenverzoek versturen'
  return 'Bekijken'
})

// Document viewer modal
const documentModalOpen = ref(false)
const viewingArchive = ref(false)

function handleAction() {
  if (avpStatus.value === 'getekend') {
    viewingArchive.value = false
    documentModalOpen.value = true
  } else if (avpStatus.value === 'concept') {
    router.push('/portal/smart-form/gather')
  } else if (avpStatus.value === 'klaar-voor-ondertekening') {
    router.push('/portal/smart-form/gather')
  }
}

function openArchivedAvp() {
  viewingArchive.value = true
  documentModalOpen.value = true
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Arbeidsvoorwaardenprofiel" />

    <!-- Action banner for unsigned AVP -->
    <PStepMessage
      v-if="!avpIsSigned"
      tone="info"
      align="start"
      title="AVP nog niet afgerond"
      :description="avpStatus === 'concept' 
        ? 'Vul het Arbeidsvoorwaardenprofiel in om M-AVPs voor medewerkers beschikbaar te maken.'
        : 'Het AVP is klaar voor ondertekening. Verstuur een tekenverzoek naar de tekenbevoegde.'"
      :dismissable="false"
    >
      <template #actions>
        <PButton variant="primary" size="sm" @click="handleAction">
          {{ actionLabel }}
        </PButton>
      </template>
    </PStepMessage>

    <!-- AVP Card -->
    <section class="bg-white rounded-lg border border-gray-200 p-6">
      <div class="flex items-start justify-between">
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <FileText :size="20" class="text-blue-600" />
          </div>
          <div>
            <h2 class="text-lg font-semibold text-gray-900">ABC Metaal B.V. - AVP v2.0</h2>
            <p class="text-sm text-gray-500 mt-0.5">Huidige versie</p>
            <div class="flex items-center gap-2 mt-1">
              <span :class="['px-2 py-0.5 rounded-full text-xs font-medium', statusStyle]">
                {{ statusLabel }}
              </span>
            </div>
            <p class="text-xs text-gray-400 mt-2">Laatst bijgewerkt: 15 mei 2026</p>
          </div>
        </div>
        <PButton variant="secondary" @click="handleAction">
          {{ actionLabel }} <ChevronRight :size="14" />
        </PButton>
      </div>
    </section>

    <!-- Archive Section (only when AVP is signed) -->
    <section v-if="avpIsSigned" class="bg-white rounded-lg border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-900">Archief</h3>
      </div>
      <div class="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
        <div class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center">
            <FileText :size="16" class="text-gray-500" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-700">ABC Metaal B.V. - AVP v1.0</p>
            <p class="text-xs text-gray-400 mt-0.5">Gearchiveerd op 10 januari 2025</p>
            <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 mt-1">
              Gearchiveerd
            </span>
          </div>
        </div>
        <PButton variant="ghost" size="sm" @click="openArchivedAvp">
          Bekijken
        </PButton>
      </div>
    </section>

    <!-- M-AVP availability notice -->
    <section v-if="!avpIsSigned" class="bg-gray-50 rounded-lg border border-gray-200 p-6">
      <div class="flex items-start gap-3">
        <AlertCircle :size="20" class="text-gray-400 mt-0.5" />
        <div>
          <h3 class="text-sm font-medium text-gray-900">M-AVPs niet beschikbaar</h3>
          <p class="text-sm text-gray-600 mt-1">
            M-AVPs voor medewerkers worden beschikbaar zodra het AVP is getekend.
          </p>
        </div>
      </div>
    </section>
    
    <!-- Document Viewer Modal -->
    <PDocumentViewerModal
      :open="documentModalOpen"
      :document-name="viewingArchive ? 'ABC Metaal B.V. - AVP v1.0' : 'ABC Metaal B.V. - AVP v2.0'"
      document-type="avp"
      :document-status="viewingArchive ? 'Gearchiveerd' : statusLabel"
      :status-variant="viewingArchive ? 'neutral' : (avpIsSigned ? 'success' : 'warning')"
      :hide-download="true"
      @update:open="documentModalOpen = $event"
    />
  </div>
</template>
