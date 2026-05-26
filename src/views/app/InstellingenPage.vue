<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMockDataStore } from '@/stores/mock-data'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PUnderlineTabs from '@/components/ui/PUnderlineTabs.vue'
import PDataTable from '@/components/tables/PDataTable.vue'
import PTableFilters from '@/components/tables/PTableFilters.vue'
import PTag from '@/components/ui/PTag.vue'
import { Bell, AlertTriangle, Clock, TrendingUp } from 'lucide-vue-next'

const data = useMockDataStore()

const activeTab = ref('cao')
const tabs = [
  { key: 'cao', label: 'CAO Mappings' },
  { key: 'componenten', label: 'Componenten' },
  { key: 'notificaties', label: 'Notificaties' },
]

// -- Tab 1: CAO Mappings -----------------------------------------
const caoMappings = [
  { id: 'metaal', cao: 'Metaal & Techniek', components: 'BT-001, BT-002, BT-003, BT-005, BT-006, BT-008, OV-001, OV-002' },
  { id: 'bouw', cao: 'Bouw & Infra', components: 'BT-001, BT-002, BT-003, BT-005, BT-011, BT-012, OV-001, OV-009' },
  { id: 'ict', cao: 'ICT', components: 'BT-001, BT-002, BT-003, DC-003, DC-007, OV-001' },
  { id: 'voeding', cao: 'Voedingsindustrie', components: 'BT-001, BT-002, BT-003, BT-004, BT-005, OV-001, OV-007' },
  { id: 'telecom', cao: 'Telecom', components: 'BT-001, BT-002, BT-003, BT-005, BT-006, DC-007, OV-001' },
  { id: 'chemie', cao: 'Chemische Industrie', components: 'BT-001, BT-002, BT-003, BT-005, BT-007, BT-013, OV-001, OV-005' },
  { id: 'verzekering', cao: 'Verzekeringen', components: 'BT-001, BT-002, BT-003, DC-003, OV-001, OV-009, OV-012' },
  { id: 'transport', cao: 'Transport & Logistiek', components: 'BT-001, BT-002, BT-003, BT-014, DC-001, OV-001' },
]

const caoColumns = [
  { key: 'cao', label: 'CAO', sortable: true },
  { key: 'components', label: 'Standaard componenten (SETU codes)' },
] as const

// -- Tab 2: Componenten ------------------------------------------
const componentSearch = ref('')
const categoryFilter = ref('all')

const categoryFilterOptions = [
  { value: 'all', label: 'Alle categorieën' },
  { value: 'basistarief', label: 'Basistarief' },
  { value: 'declaratie', label: 'Declaratie' },
  { value: 'separate-facturatie', label: 'Sep. Facturatie' },
  { value: 'overig-notk', label: 'Overig NOTK' },
]

const categoryLabel: Record<string, string> = {
  'basistarief': 'Basistarief',
  'declaratie': 'Declaratie',
  'separate-facturatie': 'Sep. Facturatie',
  'overig-notk': 'Overig NOTK',
}

const filteredComponents = computed(() => {
  let comps = data.components
  if (categoryFilter.value !== 'all') {
    comps = comps.filter(c => c.category === categoryFilter.value)
  }
  if (componentSearch.value) {
    const q = componentSearch.value.toLowerCase()
    comps = comps.filter(c => c.name.toLowerCase().includes(q) || c.setuCode.toLowerCase().includes(q))
  }
  return comps
})

const componentColumns = [
  { key: 'setuCode', label: 'SETU Code', sortable: true },
  { key: 'name', label: 'Naam', sortable: true },
  { key: 'category', label: 'Categorie', sortable: true },
  { key: 'mandatory', label: 'Verplicht', sortable: true },
] as const

// -- Tab 3: Notificaties -----------------------------------------
const notificationCategories = ref([
  {
    key: 'reminder',
    label: 'Herinneringen',
    description: 'Automatische herinneringen wanneer AVP uitvragen te lang onbeantwoord blijven.',
    icon: Clock,
    enabled: true,
  },
  {
    key: 'cao-change',
    label: 'CAO Wijzigingen',
    description: 'Meldingen bij loonsverhoging, nieuwe toeslagen of andere CAO-updates die actieve AVPs raken.',
    icon: TrendingUp,
    enabled: true,
  },
  {
    key: 'payout-moment',
    label: 'Uitbetalingsmomenten',
    description: 'Waarschuwingen voorafgaand aan periodieke uitbetalingen zoals vakantietoeslag en eindejaarsuitkering.',
    icon: Bell,
    enabled: false,
  },
  {
    key: 'aging',
    label: 'Veroudering',
    description: 'Signalen wanneer AVPs verlopen of al langere tijd niet zijn herzien.',
    icon: AlertTriangle,
    enabled: true,
  },
])
</script>

<template>
  <div>
    <PPageHeader
      title="Instellingen"
      subtitle="Systeemconfiguratie en mappings"
    />

    <PUnderlineTabs v-model="activeTab" :tabs="tabs" class="mb-6" />

    <!-- Tab 1: CAO Mappings -->
    <div v-if="activeTab === 'cao'">
      <p class="text-sm text-gray-500 mb-4">
        Standaard componenten per CAO die automatisch worden geselecteerd bij het aanmaken van een AVP.
      </p>
      <PDataTable :columns="caoColumns" :rows="caoMappings">
        <template #cell-cao="{ row }">
          <span class="text-sm font-medium text-gray-900">{{ row.cao }}</span>
        </template>
        <template #cell-components="{ row }">
          <span class="text-sm text-gray-600 font-mono">{{ row.components }}</span>
        </template>
      </PDataTable>
    </div>

    <!-- Tab 2: Componenten -->
    <div v-if="activeTab === 'componenten'">
      <PTableFilters
        v-model:search="componentSearch"
        v-model:filter-value="categoryFilter"
        search-placeholder="Zoek op naam of SETU code..."
        :filter-options="categoryFilterOptions"
        filter-label="Categorie"
      />

      <PDataTable
        :columns="componentColumns"
        :rows="filteredComponents"
        empty-message="Geen componenten gevonden"
      >
        <template #cell-setuCode="{ row }">
          <span class="text-sm font-mono text-gray-900">{{ row.setuCode }}</span>
        </template>
        <template #cell-name="{ row }">
          <span class="text-sm font-medium text-gray-900">{{ row.name }}</span>
        </template>
        <template #cell-category="{ row }">
          <PTag :label="categoryLabel[row.category] ?? row.category" />
        </template>
        <template #cell-mandatory="{ row }">
          <span :class="row.mandatory ? 'text-sm font-medium text-success' : 'text-sm text-gray-400'">
            {{ row.mandatory ? 'Ja' : 'Nee' }}
          </span>
        </template>
      </PDataTable>

      <p class="mt-3 text-xs text-gray-500">
        {{ filteredComponents.length }} van {{ data.components.length }} componenten
      </p>
    </div>

    <!-- Tab 3: Notificaties -->
    <div v-if="activeTab === 'notificaties'" class="grid grid-cols-2 gap-4">
      <div
        v-for="cat in notificationCategories"
        :key="cat.key"
        class="bg-white rounded-lg border border-gray-200 p-5"
      >
        <div class="flex items-start justify-between">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
              <component :is="cat.icon" :size="20" class="text-primary" />
            </div>
            <div>
              <h3 class="text-sm font-semibold text-gray-900">{{ cat.label }}</h3>
              <p class="text-xs text-gray-500 mt-1 leading-relaxed">{{ cat.description }}</p>
            </div>
          </div>
          <button
            :class="[
              'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/30',
              cat.enabled ? 'bg-primary' : 'bg-gray-300',
            ]"
            @click="cat.enabled = !cat.enabled"
          >
            <span
              :class="[
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out',
                cat.enabled ? 'translate-x-5' : 'translate-x-0',
              ]"
            />
          </button>
        </div>
        <div class="mt-3 ml-13">
          <span :class="['text-xs font-medium', cat.enabled ? 'text-success' : 'text-gray-400']">
            {{ cat.enabled ? 'Ingeschakeld' : 'Uitgeschakeld' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
