<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, ChevronRight, ArrowRight } from 'lucide-vue-next'
import { useMockDataStore } from '@/stores/mock-data'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PTag from '@/components/ui/PTag.vue'
import PDataTable from '@/components/tables/PDataTable.vue'
import PWipNotice from '@/components/wip/PWipNotice.vue'
import PTableFilters from '@/components/tables/PTableFilters.vue'
import PTablePagination from '@/components/tables/PTablePagination.vue'
import type { AVP, AvpStatus } from '@/types'

const router = useRouter()
const data = useMockDataStore()

const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 10

const statusOptions = [
  { value: 'concept', label: 'Concept' },
  { value: 'uitvraag-verstuurd', label: 'Uitvraag verstuurd' },
  { value: 'in-behandeling', label: 'In behandeling' },
  { value: 'getekend', label: 'Getekend' },
  { value: 'verlopen', label: 'Verlopen' },
]

const columns = [
  { key: 'customerName', label: 'Klantnaam', sortable: true },
  { key: 'caoName', label: 'CAO', sortable: true },
  { key: 'createdAt', label: 'Datum', sortable: true, width: '120px' },
  { key: 'status', label: 'Status', sortable: true, width: '180px' },
  { key: 'completeness', label: 'Volledigheid', sortable: true, width: '140px' },
  { key: 'version', label: 'Versie', sortable: false, width: '80px', align: 'center' as const },
  { key: 'createdBy', label: 'TecqGroep contact', sortable: true },
]

const userMap: Record<string, string> = {
  'u-am-01': 'Rik Heijmen',
  'u-am-02': 'Jamie Scheffer',
  'u-am-03': 'Eric Ligter',
  'u-am-04': 'Lloyd Ovinge',
}

// Concept = neutral (er is nog niets gebeurd, geen actie nodig).
// Uitvraag-verstuurd / in-behandeling = info (lopend proces).
// Getekend = success. Verlopen = danger.
const statusBadgeMap: Record<AvpStatus, { variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; label: string; icon?: 'check' | 'send' | 'active' | 'inactive' | 'clock' }> = {
  'concept': { variant: 'neutral', label: 'Concept' },
  'uitvraag-verstuurd': { variant: 'info', label: 'Uitvraag verstuurd', icon: 'send' },
  'in-behandeling': { variant: 'info', label: 'In behandeling', icon: 'clock' },
  'klaar-voor-ondertekening': { variant: 'info', label: 'Klaar voor ondertekening', icon: 'check' },
  'getekend': { variant: 'success', label: 'Getekend', icon: 'check' },
  'verlopen': { variant: 'danger', label: 'Verlopen', icon: 'inactive' },
}

const filteredAvps = computed(() => {
  let result = [...data.avps]
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(a =>
      a.customerName.toLowerCase().includes(q) ||
      a.caoName.toLowerCase().includes(q)
    )
  }
  if (statusFilter.value) {
    result = result.filter(a => a.status === statusFilter.value)
  }
  return result
})

const totalItems = computed(() => filteredAvps.value.length)

const paginatedAvps = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredAvps.value.slice(start, start + pageSize)
})

function onSearch(val: string) {
  searchQuery.value = val
  currentPage.value = 1
}
function onStatus(val: string) {
  statusFilter.value = val
  currentPage.value = 1
}

function canContinue(avp: AVP): boolean {
  return avp.status === 'concept' || avp.status === 'in-behandeling'
}

function navigateToWizard(avp: AVP) {
  router.push(`/app/avp-uitvraag/${avp.id}/wizard`)
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
</script>

<template>
  <div class="space-y-6">
    <PWipNotice
      variant="banner"
      title="AVP-overzicht — work in progress"
      message="De status-badges per AVP zijn alvast werkend ingericht (assistent-route eindigt straks hier). Filters, kolomopbouw, bulk-acties en de wizard zelf worden later uitgewerkt — gebruik voor nu '+ Nieuwe AVP' op het dashboard."
    />

    <PPageHeader
      title="Arbeidsvoorwaardenprofiel uitvraag (AVP)"
      subtitle="Beheer en volg de voortgang van alle AVP uitvragen"
    >
      <template #actions>
        <PButton variant="primary" @click="router.push('/app/dashboard')">
          <Plus :size="16" />
          Start AVP uitvraag
        </PButton>
      </template>
    </PPageHeader>

    <PTableFilters
      search-placeholder="Zoek op klantnaam of CAO..."
      :status-options="statusOptions"
      @update:search="onSearch"
      @update:status="onStatus"
    />

    <PDataTable
      :columns="columns"
      :rows="paginatedAvps"
    >
      <template #cell-customerName="{ row }">
        <span class="font-medium text-gray-900">{{ row.customerName }}</span>
      </template>

      <template #cell-createdAt="{ row }">
        <span class="text-gray-500">{{ formatDate(row.createdAt) }}</span>
      </template>

      <template #cell-status="{ row }">
        <PBadge
          :variant="statusBadgeMap[row.status as AvpStatus].variant"
          :label="statusBadgeMap[row.status as AvpStatus].label"
          :icon="statusBadgeMap[row.status as AvpStatus].icon"
        />
      </template>

      <template #cell-completeness="{ row }">
        <div v-if="row.status !== 'getekend'" class="flex items-center gap-2">
          <div class="flex-1 bg-gray-200 rounded-full h-1.5 max-w-[100px]">
            <div
              class="h-1.5 rounded-full transition-all duration-300"
              :class="[
                row.completeness >= 80 ? 'bg-success'
                : row.completeness >= 50 ? 'bg-warning'
                : 'bg-danger'
              ]"
              :style="{ width: row.completeness + '%' }"
            />
          </div>
          <span class="text-xs text-gray-500 font-medium w-8">{{ row.completeness }}%</span>
        </div>
        <span v-else class="text-xs text-gray-400">—</span>
      </template>

      <template #cell-version="{ row }">
        <PTag :label="`v${row.version}`" />
      </template>

      <template #cell-createdBy="{ row }">
        <span class="text-gray-500">{{ userMap[row.createdBy] ?? row.createdBy }}</span>
      </template>

      <template #actions="{ row }">
        <PButton
          v-if="canContinue(row)"
          variant="primary"
          size="standard"
          @click.stop="navigateToWizard(row)"
        >
          Vervolg uitvraag
          <ArrowRight :size="14" />
        </PButton>
        <PButton
          v-else
          variant="link"
          @click.stop="navigateToWizard(row)"
        >
          Bekijk
          <ChevronRight :size="14" />
        </PButton>
      </template>
    </PDataTable>

    <PTablePagination
      :current-page="currentPage"
      :total-items="totalItems"
      :page-size="pageSize"
      @update:current-page="currentPage = $event"
    />
  </div>
</template>
