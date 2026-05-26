<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDemoControlStore } from '@/stores/demo-control'
import { getDossierItems, getEmployees, type DossierItem } from '@/mock/demo-scenarios'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import DocumentStatusPill from '@/components/portal/DocumentStatusPill.vue'
import DocumentPreviewModal from '@/components/modals/DocumentPreviewModal.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const router = useRouter()
const demoStore = useDemoControlStore()

// ─── Tab state (Alle / Parify Docs / Uploads) ────────────────────────────────
type TabKey = 'alle' | 'parify-docs' | 'uploads'
const activeTab = ref<TabKey>('alle')

// ─── Archief toggle ──────────────────────────────────────────────────────────
const showArchief = ref(false)

// Get scenario-based documents
const scenarioDossierItems = computed(() => getDossierItems(demoStore.scenario, true))

// Transform to expected format and filter by tab
const allDocumentsForTab = computed(() => {
  const employees = getEmployees(demoStore.scenario)
  const employeeMap = new Map(employees.map(e => [e.name, e]))
  
  const docs = scenarioDossierItems.value.map(item => {
    const emp = employeeMap.get(item.linkedTo)
    const linkedToDisplay = emp 
      ? `${item.linkedTo} (${formatBirthDate(emp.dateOfBirth)})`
      : item.linkedTo
    
    return {
      ...item,
      linkedTo: linkedToDisplay,
      // Map type for tab filtering
      type: item.type === 'avp' || item.type === 'm-avp' || item.type === 'cv' 
        ? 'parify-docs' as const
        : 'upload' as const,
      originalType: item.type,
    }
  })
  
  if (activeTab.value === 'parify-docs') {
    return docs.filter(d => d.type === 'parify-docs')
  } else if (activeTab.value === 'uploads') {
    return docs.filter(d => d.type === 'upload')
  }
  return docs
})

const visibleDocuments = computed(() => {
  let docs = allDocumentsForTab.value
  if (!showArchief.value) {
    docs = docs.filter(d => !d.isArchived)
  }
  // Sort descending on date
  return [...docs].sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
})

const verborgenArchiefItems = computed(() =>
  allDocumentsForTab.value.filter(d => d.isArchived)
)

// ─── Tabel kolommen ──────────────────────────────────────────────────────────
const columns: Column[] = [
  { key: 'fileName', label: 'Document', sortable: true },
  { key: 'originalType', label: 'Type', sortable: true },
  { key: 'linkedTo', label: 'Naam', sortable: true },
  { key: 'uploadDate', label: 'Datum', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString().slice(-2)
  return `${day}-${month}-'${year}`
}

// Format dateOfBirth to DD-MM-'YY
function formatBirthDate(dateStr: string): string {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-'${parts[0].slice(-2)}`
    }
    return `${parts[0]}-${parts[1]}-'${parts[2].slice(-2)}`
  }
  return dateStr
}

function formatType(type: DossierItem['type']): string {
  const labels: Record<DossierItem['type'], string> = {
    'avp': 'AVP',
    'm-avp': 'M-AVP',
    'cv': 'CV',
    'upload': 'Upload',
  }
  return labels[type] || type
}

function handleRowClick(row: DossierItem & { originalType: string }) {
  ui.openModal('document-preview', row as unknown as Record<string, unknown>)
}

function handleAction(doc: DossierItem & { originalType: string }) {
  ui.openModal('document-preview', doc as unknown as Record<string, unknown>)
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Dossiercentrum">
      <template #actions>
        <PButton variant="primary" @click="router.push('/portal/aanleveren')">
          Document aanleveren
        </PButton>
      </template>
    </PPageHeader>

    <!-- Tabel card met browser-tabs (zoals Medewerkers) -->
    <div class="bg-white rounded-xl border border-gray-200">
      <!-- Browser-tabs: Alle / Parify Docs / Uploads -->
      <div class="flex items-center gap-0 px-6 pt-4 border-b border-gray-200">
        <button
          type="button"
          :class="[
            'px-4 py-3 border-b-2 font-medium text-sm transition-all',
            activeTab === 'alle'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
          @click="activeTab = 'alle'"
        >
          Alle
        </button>
        <button
          type="button"
          :class="[
            'px-4 py-3 border-b-2 font-medium text-sm transition-all',
            activeTab === 'parify-docs'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
          @click="activeTab = 'parify-docs'"
        >
          Parify Docs
        </button>
        <button
          type="button"
          :class="[
            'px-4 py-3 border-b-2 font-medium text-sm transition-all',
            activeTab === 'uploads'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
          @click="activeTab = 'uploads'"
        >
          Uploads
        </button>
      </div>

      <!-- Content -->
      <div class="space-y-4">
        <!-- Header met title en "Toon ook archief" toggle -->
        <div class="flex items-center justify-between px-6 pt-4">
          <h3 class="font-medium text-gray-900">Overzicht documenten</h3>
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="showArchief" type="checkbox" class="w-4 h-4 rounded border border-gray-300" />
            <span class="text-xs font-medium text-gray-600">Toon ook archief</span>
          </label>
        </div>

        <!-- Documenten tabel -->
        <div class="border-t border-gray-100 px-6 pt-4 pb-6">
          <PDataTable
            :columns="columns"
            :rows="visibleDocuments"
            empty-message="Geen documenten gevonden."
            :row-click="true"
            @row-click="handleRowClick"
          >
            <!-- Document naam (vetgedrukt) -->
            <template #cell-fileName="{ value }">
              <span class="font-medium text-gray-900">{{ value }}</span>
            </template>

            <!-- Type -->
            <template #cell-originalType="{ value }">
              <span class="text-gray-600">{{ formatType(value) }}</span>
            </template>

            <!-- Naam -->
            <template #cell-linkedTo="{ value }">
              <span class="text-gray-600">{{ value }}</span>
            </template>

            <!-- Datum -->
            <template #cell-uploadDate="{ value }">
              <span class="text-gray-500">{{ formatDate(value) }}</span>
            </template>

            <!-- Status pill -->
            <template #cell-status="{ value }">
              <DocumentStatusPill :status="value" />
            </template>

            <!-- Actie knop -->
            <template #actions="{ row }">
              <PButton
                variant="primary"
                size="sm"
                @click.stop="handleAction(row)"
              >
                Open
              </PButton>
            </template>
          </PDataTable>

          <!-- Verborgen archief footer (zoals Medewerkers) -->
          <div
            v-if="!showArchief && verborgenArchiefItems.length > 0"
            class="border-t border-gray-100 px-4 py-3 text-sm text-gray-500 mt-4"
          >
            <span>{{ verborgenArchiefItems.length }} gearchiveerde {{ verborgenArchiefItems.length === 1 ? 'document' : 'documenten' }} verborgen ·</span>
            <button
              type="button"
              class="ml-1 text-primary font-medium hover:underline transition-colors"
              @click="showArchief = true"
            >
              Toon archief
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview modal -->
    <DocumentPreviewModal />
  </div>
</template>
