<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMockDataStore } from '@/stores/mock-data'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PUnderlineTabs from '@/components/ui/PUnderlineTabs.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PTag from '@/components/ui/PTag.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import PKpiCard from '@/components/dashboard/PKpiCard.vue'
import PSearchInput from '@/components/forms/PSearchInput.vue'
import { Download, Shield, FileText, AlertTriangle } from 'lucide-vue-next'

const data = useMockDataStore()

const searchQuery = ref('')
const activeAvpFilter = ref<'all' | 'active' | 'signed'>('all')

const insuranceComponents = computed(() =>
  data.components.filter(
    c => c.category === 'overig-notk' &&
      (c.name.toLowerCase().includes('verzekering') || c.name.toLowerCase().includes('pensioen'))
  )
)

const insuranceComponentIds = computed(() => new Set(insuranceComponents.value.map(c => c.id)))

const avpsWithInsurance = computed(() => {
  let avps = data.avps.filter(a =>
    a.components.some(compId => insuranceComponentIds.value.has(compId))
  )

  if (activeAvpFilter.value === 'active') {
    avps = avps.filter(a => a.status !== 'verlopen' && a.status !== 'concept')
  } else if (activeAvpFilter.value === 'signed') {
    avps = avps.filter(a => a.status === 'getekend')
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    avps = avps.filter(a => a.customerName.toLowerCase().includes(q))
  }

  return avps
})

const tableRows = computed(() =>
  avpsWithInsurance.value.map(avp => {
    const insuranceComps = avp.components
      .filter(id => insuranceComponentIds.value.has(id))
      .map(id => data.componentById(id))
      .filter(Boolean)

    const hasRisk = avp.status === 'verlopen' || avp.status === 'uitvraag-verstuurd'

    return {
      ...avp,
      insuranceNames: insuranceComps.map(c => c!.name),
      hasRisk,
    }
  })
)

const totalInsurance = computed(() => tableRows.value.reduce((sum, r) => sum + r.insuranceNames.length, 0))
const activeAvpsWithInsurance = computed(() => tableRows.value.filter(r => r.status !== 'verlopen' && r.status !== 'concept').length)
const riskItems = computed(() => tableRows.value.filter(r => r.hasRisk).length)

const tabs = computed(() => [
  { key: 'all', label: 'Alle', count: tableRows.value.length },
  { key: 'active', label: 'Actieve AVPs', count: activeAvpsWithInsurance.value },
  { key: 'signed', label: 'Getekend' },
])

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; label: string }> = {
  'concept': { variant: 'neutral', label: 'Concept' },
  'uitvraag-verstuurd': { variant: 'info', label: 'Uitvraag verstuurd' },
  'in-behandeling': { variant: 'info', label: 'In behandeling' },
  'getekend': { variant: 'success', label: 'Getekend' },
  'verlopen': { variant: 'danger', label: 'Verlopen' },
}

const columns: Column[] = [
  { key: 'customerName', label: 'Klantnaam', sortable: true },
  { key: 'version', label: 'AVP versie', sortable: true, width: '120px' },
  { key: 'insuranceNames', label: 'Verzekeringstype', sortable: false },
  { key: 'status', label: 'Status', sortable: true, width: '180px' },
  { key: 'hasRisk', label: 'Risico', sortable: true, width: '100px' },
]
</script>

<template>
  <div class="space-y-6">
    <PPageHeader
      title="Verzekeringsmonitor"
      subtitle="Verzekeringen en pensioenregelingen geciteerd in actieve AVPs"
    >
      <template #actions>
        <PButton variant="secondary">
          <Download :size="16" />
          Export
        </PButton>
      </template>
    </PPageHeader>

    <!-- Summary cards -->
    <div class="grid grid-cols-3 gap-4">
      <PKpiCard title="Totaal verzekeringen" :value="totalInsurance" :icon="Shield" color="primary" />
      <PKpiCard title="Actieve AVPs met verzekeringen" :value="activeAvpsWithInsurance" :icon="FileText" color="success" />
      <PKpiCard title="Risico items" :value="riskItems" :icon="AlertTriangle" color="danger" />
    </div>

    <!-- Search + tabs -->
    <div class="space-y-3">
      <PSearchInput
        v-model="searchQuery"
        placeholder="Zoek op klantnaam..."
        class="max-w-sm"
      />
      <PUnderlineTabs
        :tabs="tabs"
        :model-value="activeAvpFilter"
        @update:model-value="(k: string) => (activeAvpFilter = k as any)"
      />
    </div>

    <PDataTable
      :columns="columns"
      :rows="tableRows"
      empty-message="Geen verzekeringen gevonden"
    >
      <template #cell-customerName="{ row }">
        <span class="font-medium text-gray-900">{{ row.customerName }}</span>
      </template>
      <template #cell-version="{ row }">
        <PTag :label="`v${row.version}`" />
      </template>
      <template #cell-insuranceNames="{ row }">
        <div class="flex flex-wrap gap-1">
          <PTag v-for="name in row.insuranceNames" :key="name" :label="name" />
        </div>
      </template>
      <template #cell-status="{ row }">
        <PBadge
          :variant="statusConfig[row.status]?.variant ?? 'info'"
          :label="statusConfig[row.status]?.label ?? row.status"
        />
      </template>
      <template #cell-hasRisk="{ row }">
        <span
          v-if="row.hasRisk"
          class="inline-flex items-center gap-1 text-xs font-medium text-danger"
        >
          <AlertTriangle :size="14" />
          Risico
        </span>
        <span v-else class="text-xs text-gray-400">—</span>
      </template>
    </PDataTable>
  </div>
</template>
