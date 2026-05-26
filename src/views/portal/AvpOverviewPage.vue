<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMockDataStore } from '@/stores/mock-data'
import { useUiStore } from '@/stores/ui'
import { ChevronRight } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import DocumentPreviewModal from '@/components/modals/DocumentPreviewModal.vue'
import type { AVP } from '@/types'

const router = useRouter()
const store = useMockDataStore()
const ui = useUiStore()

// ─── AVP Data ─────────────────────────────────────────────────────────────────
const customerAvps = computed(() =>
  store.avps.filter(a => a.customerId === 'c-001')
)

const currentAvp = computed<AVP | undefined>(() =>
  customerAvps.value
    .filter(a => a.status !== 'verlopen')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
)

const archiveAvps = computed<AVP[]>(() =>
  customerAvps.value.filter(a => a !== currentAvp.value)
)

// ─── Scenario bepaling ────────────────────────────────────────────────────────
type AvpScenario = 'A1' | 'A2' | 'A3' | 'A4' | 'B3'

const scenario = computed<AvpScenario>(() => {
  if (!currentAvp.value) return 'A1'
  
  const hasRevalidation = store.employeeDossiers.some(e => e.mavpStatus === 'opnieuw-valideren')
  if (hasRevalidation) return 'B3'
  
  const status = currentAvp.value.status
  if (status === 'uitvraag-verstuurd') return 'A2'
  if (status === 'in-behandeling') return 'A3'
  return 'A4'
})

// ─── Parry Melding config ─────────────────────────────────────────────────────
const parryConfig = computed(() => {
  switch (scenario.value) {
    case 'A1':
      return {
        tone: 'info' as const,
        title: 'Welkom bij Parify',
        description: 'Je hebt nog geen arbeidsvoorwaardenprofiel. Start de uitvraag om jouw AVP samen te stellen.',
        action: { label: 'Start uitvraag', route: '/portal/avp/uitvraag' },
      }
    case 'A2':
      return {
        tone: 'info' as const,
        title: 'Uitvraag klaarstaan',
        description: 'Er staat een AVP-uitvraag voor je klaar. Open deze om jouw arbeidsvoorwaarden in te vullen.',
        action: { label: 'Open uitvraag', route: '/portal/avp/uitvraag' },
      }
    case 'A3':
      return {
        tone: 'warning' as const,
        title: 'Uitvraag in behandeling',
        description: 'Je bent bezig met het invullen van de AVP-uitvraag. Rond deze af om verder te gaan.',
        action: { label: 'Ga verder', route: '/portal/avp/uitvraag' },
      }
    case 'A4':
      return {
        tone: 'success' as const,
        title: 'AVP actief',
        description: `Jouw arbeidsvoorwaardenprofiel versie ${currentAvp.value?.version} is getekend en actief.`,
        action: null,
      }
    case 'B3':
      return {
        tone: 'warning' as const,
        title: 'Actie vereist',
        description: 'Het AVP is gewijzigd. Sommige medewerker-profielen moeten opnieuw worden gevalideerd.',
        action: null,
      }
  }
})

// ─── AVP Tabel ────────────────────────────────────────────────────────────────
interface AvpTableRow {
  id: string
  naam: string
  versie: string
  status: 'getekend' | 'niet-getekend'
  isArchived: boolean
  avp: AVP
}

const avpTableRows = computed<AvpTableRow[]>(() => {
  const rows: AvpTableRow[] = []
  
  // Huidige AVP eerst
  if (currentAvp.value) {
    rows.push({
      id: currentAvp.value.id,
      naam: `${currentAvp.value.customerName} - AVP`,
      versie: `v${currentAvp.value.version}`,
      status: currentAvp.value.signedAt ? 'getekend' : 'niet-getekend',
      isArchived: false,
      avp: currentAvp.value,
    })
  }
  
  // Gearchiveerde AVPs
  archiveAvps.value.forEach(avp => {
    rows.push({
      id: avp.id,
      naam: `${avp.customerName} - AVP`,
      versie: `v${avp.version}`,
      status: avp.signedAt ? 'getekend' : 'niet-getekend',
      isArchived: true,
      avp,
    })
  })
  
  return rows
})

const showArchief = ref(false)

const visibleAvpRows = computed(() =>
  showArchief.value ? avpTableRows.value : avpTableRows.value.filter(r => !r.isArchived)
)

const hiddenArchiefCount = computed(() =>
  avpTableRows.value.filter(r => r.isArchived).length
)

const avpColumns: Column[] = [
  { key: 'naam', label: 'Naam', sortable: true },
  { key: 'versie', label: 'Versie', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Acties', align: 'right' },
]

function openAvp(row: AvpTableRow) {
  ui.openModal('document-preview', {
    id: row.avp.id,
    fileName: `${row.naam} - ${row.versie}`,
    type: 'parify-docs',
    linkedTo: row.avp.customerName,
    uploadDate: row.avp.signedAt || row.avp.createdAt,
    status: row.status,
    isArchived: row.isArchived,
  } as unknown as Record<string, unknown>)
}

// ─── Activiteiten Tijdlijn ────────────────────────────────────────────────────
interface AvpEvent {
  id: string
  date: string
  description: string
  actor: string
}

const avpEvents = computed<AvpEvent[]>(() => {
  const events: AvpEvent[] = []
  
  // Huidige AVP v2.0 getekend
  if (currentAvp.value?.signedAt) {
    events.push({
      id: 'e-001',
      date: currentAvp.value.signedAt,
      description: `ABC Metaal B.V. - AVP v${currentAvp.value.version} getekend`,
      actor: currentAvp.value.signedBy || 'Klant',
    })
  }
  
  // Huidige AVP v2.0 aangemaakt (wijziging a year later: 1 mei 2026)
  if (currentAvp.value) {
    events.push({
      id: 'e-002',
      date: '2026-05-01',
      description: `ABC Metaal B.V. - AVP v${currentAvp.value.version} aangemaakt`,
      actor: 'Accountmanager',
    })
  }
  
  // AVP v1.0 historie (getekend 20 mei 2025)
  events.push({
    id: 'e-003',
    date: '2025-05-20',
    description: 'ABC Metaal B.V. - AVP v1.0 getekend',
    actor: 'Susanna Linker',
  })
  
  // AVP v1.0 aangemaakt (mei 2025)
  events.push({
    id: 'e-004',
    date: '2025-05-01',
    description: 'ABC Metaal B.V. - AVP v1.0 aangemaakt',
    actor: 'Accountmanager',
  })
  
  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
})

const showAllEvents = ref(false)
const visibleEvents = computed(() => 
  showAllEvents.value ? avpEvents.value : avpEvents.value.slice(0, 3)
)

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Titel zonder ondertitel -->
    <PPageHeader title="Arbeidsvoorwaardenprofiel" />

    <!-- Parry melding bovenaan -->
    <PStepMessage
      :tone="parryConfig.tone"
      align="start"
      :title="parryConfig.title"
      :description="parryConfig.description"
      :dismissable="false"
    >
      <template v-if="parryConfig.action" #footer>
        <PButton 
          variant="primary" 
          size="sm"
          @click="router.push(parryConfig.action.route)"
        >
          {{ parryConfig.action.label }}
        </PButton>
      </template>
    </PStepMessage>

    <!-- AVP Tabel -->
    <section class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-100">
        <h3 class="text-base font-semibold text-gray-900">Overzicht AVPs</h3>
      </div>

      <PDataTable
        :rows="visibleAvpRows"
        :columns="avpColumns"
        empty-message="Geen AVPs beschikbaar"
      >
        <template #naam="{ row }">
          <span class="font-medium text-gray-900">{{ row.naam }}</span>
        </template>

        <template #versie="{ row }">
          <span class="text-gray-600">{{ row.versie }}</span>
        </template>

        <template #status="{ row }">
          <PBadge 
            :variant="row.status === 'getekend' ? 'success' : 'warning'"
            :label="row.status === 'getekend' ? 'Getekend' : 'Niet getekend'"
          />
        </template>

        <template #actions="{ row }">
          <PButton
            variant="primary"
            size="sm"
            @click="openAvp(row)"
          >
            Open
          </PButton>
        </template>
      </PDataTable>

      <!-- Archief footer -->
      <div
        v-if="!showArchief && hiddenArchiefCount > 0"
        class="border-t border-gray-100 px-4 py-3 text-sm text-gray-500"
      >
        <span>{{ hiddenArchiefCount }} gearchiveerde {{ hiddenArchiefCount === 1 ? 'versie' : 'versies' }} verborgen ·</span>
        <button
          type="button"
          class="ml-1 text-primary font-medium hover:underline transition-colors"
          @click="showArchief = true"
        >
          Toon archief
        </button>
      </div>
    </section>

    <!-- Activiteiten direct onder AVP -->
    <section 
      v-if="avpEvents.length > 0"
      class="bg-white rounded-lg border border-gray-200 overflow-hidden"
    >
      <div class="px-6 py-4 border-b border-gray-100">
        <h3 class="text-base font-semibold text-gray-900">Activiteiten</h3>
      </div>

      <ul class="divide-y divide-gray-100">
        <li 
          v-for="event in visibleEvents" 
          :key="event.id"
          class="flex items-center justify-between px-6 py-3 text-sm"
        >
          <div class="flex items-center gap-3">
            <span class="text-gray-500 w-24 shrink-0">{{ formatDate(event.date) }}</span>
            <span class="text-gray-900">{{ event.description }}</span>
          </div>
          <span class="text-gray-500 text-xs">{{ event.actor }}</span>
        </li>
      </ul>

      <div 
        v-if="avpEvents.length > 3"
        class="border-t border-gray-100 px-6 py-3"
      >
        <button
          type="button"
          class="text-sm text-primary hover:underline"
          @click="showAllEvents = !showAllEvents"
        >
          {{ showAllEvents ? 'Toon minder' : `Toon alle (${avpEvents.length})` }}
        </button>
      </div>
    </section>

    <!-- Link-cards: Medewerkers + Dossiercentrum -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Medewerkers -->
      <div class="bg-white rounded-xl border border-gray-200 p-5">
        <h4 class="text-base font-semibold text-gray-900">Medewerkers</h4>
        <p class="text-sm text-gray-500 mt-0.5">Plaatsingen en M-AVP&apos;s</p>
        <button
          type="button"
          class="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          @click="router.push('/portal/medewerkers')"
        >
          Openen
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>

      <!-- Dossiercentrum -->
      <div class="bg-white rounded-xl border border-gray-200 p-5">
        <h4 class="text-base font-semibold text-gray-900">Dossiercentrum</h4>
        <button
          type="button"
          class="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          @click="router.push('/portal/dossiercentrum')"
        >
          Openen
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Document Preview Modal -->
    <DocumentPreviewModal />
  </div>
</template>
