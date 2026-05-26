<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from '@/composables/useToast'
import { useMockDataStore } from '@/stores/mock-data'
import { useUiStore } from '@/stores/ui'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import type { EmployeeDossier } from '@/types'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const mockStore = useMockDataStore()
const ui = useUiStore()

// Sync activeView met route
const activeView = computed(() =>
  route.path.endsWith('/mavps') ? 'mavps' : 'plaatsingen'
)

function setActiveView(view: 'mavps' | 'plaatsingen') {
  router.replace(`/portal/medewerkers/${view}`)
}

const showArchived = ref(false)

// Badge configuratie per status
type MavpStatus = NonNullable<EmployeeDossier['mavpStatus']>

const statusConfig: Record<MavpStatus, { label: string; variant: 'info' | 'warning' | 'success' }> = {
  'niet-geopend': { label: 'Niet geopend', variant: 'warning' },
  'niet-getekend': { label: 'Niet getekend', variant: 'warning' },
  'getekend': { label: 'Getekend', variant: 'info' },
  'opnieuw-valideren': { label: 'Opnieuw valideren', variant: 'warning' },
}

type PlacementStatus = 'in-voorbereiding' | 'bevestigd' | 'actief' | 'beëindigd' | 'geannuleerd' | 'archived'

const placementStatusConfig: Record<PlacementStatus, { label: string; variant: 'info' | 'warning' | 'success' | 'neutral' }> = {
  'in-voorbereiding': { label: 'In voorbereiding', variant: 'neutral' },
  'bevestigd':        { label: 'Bevestigd',       variant: 'info' },
  'actief':           { label: 'Actief',          variant: 'success' },
  'beëindigd':        { label: 'Beëindigd',       variant: 'neutral' },
  'geannuleerd':      { label: 'Geannuleerd',     variant: 'warning' },
  'archived':         { label: 'Gearchiveerd',    variant: 'neutral' },
}

function getStatusBadge(status: MavpStatus | undefined) {
  if (!status) return { label: 'Niet geopend', variant: 'warning' as const }
  return statusConfig[status]
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** Kort formaat voor geboortedatum: "12-07-'89" */
function formatBirthDate(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = String(d.getFullYear()).slice(-2)
  return `${day}-${month}-'${year}`
}


const ARCHIEF_STATUSSEN: PlacementStatus[] = ['beëindigd', 'geannuleerd', 'archived']

const allPlaatsingenRows = computed(() =>
  mockStore.employeeDossiers.map(e => ({
    id: e.id,
    naam: `${e.workerName} (${formatBirthDate(e.dateOfBirth)})`,
    functie: e.workerFunction,
    uren: `${e.hoursPerWeek}u/week`,
    startDatum: e.placementStartDate ? formatDate(e.placementStartDate) : 'onbekend',
    einddatum: e.placementEndDate ? formatDate(e.placementEndDate) : '—',
    status: e.placementStatus ?? 'bevestigd',
    statusLabel: placementStatusConfig[e.placementStatus ?? 'bevestigd'].label,
    statusVariant: placementStatusConfig[e.placementStatus ?? 'bevestigd'].variant,
  }))
)

const plaatsingenData = computed(() =>
  showArchived.value
    ? allPlaatsingenRows.value
    : allPlaatsingenRows.value.filter(e => !ARCHIEF_STATUSSEN.includes(e.status as PlacementStatus))
)

const verborgenArchiefItems = computed(() =>
  allPlaatsingenRows.value.filter(e => ARCHIEF_STATUSSEN.includes(e.status as PlacementStatus))
)

// Toon Parry-melding alleen in B3 scenario (Major wijziging)
const showMajorAlert = computed(() => mockStore.demoScenario === 'B3')

// M-AVPs view data (naam met geboortedatum: "Karim (12-07-'89)")
const mavpsData = computed(() =>
  mockStore.employeeDossiers.map(e => ({
    id: e.id,
    naam: `${e.workerName} (${formatBirthDate(e.dateOfBirth)})`,
    functie: e.workerFunction,
    uren: `${e.hoursPerWeek}u/week`,
    versie: 'v1.0',
    status: e.mavpStatus ?? 'niet-geopend',
    statusLabel: getStatusBadge(e.mavpStatus).label,
    statusVariant: getStatusBadge(e.mavpStatus).variant,
  }))
)

// Kolommen voor M-AVPs
const mavpsColumns: Column[] = [
  { key: 'naam', label: 'Naam', sortable: true },
  { key: 'versie', label: 'Versie', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
]

// Kolommen voor Plaatsingen
const plaatsingenColumns: Column[] = [
  { key: 'naam', label: 'Naam', sortable: true },
  { key: 'startDatum', label: 'Startdatum', sortable: true },
  { key: 'einddatum', label: 'Einddatum', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
]

function openDossier(employeeId: string) {
  const employee = mockStore.employeeDossiers.find(e => e.id === employeeId)
  if (employee) {
    ui.setLastOpenedEmployee({ id: employee.id, name: employee.workerName })
    router.push({ name: 'portal-medewerker-detail', params: { id: employeeId } })
  }
}

function openMavp(employee: EmployeeDossier) {
  toast.info(
    `M-AVP voor ${employee.workerName}`,
    'In de productieversie opent hier de M-AVP waar je kunt controleren of de AVP-wijziging voor deze medewerker van toepassing is.'
  )
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Medewerkers" />

    <!-- Parry melding: AVP-wijziging (alleen in B3 scenario) -->
    <PStepMessage
      v-if="showMajorAlert"
      tone="info"
      align="start"
      title="Het AVP is bijgewerkt naar versie 2.0"
      description="Onderstaande M-AVPs vragen daardoor een nieuwe beoordeling. Open elke M-AVP om te controleren of de wijziging voor die medewerker van toepassing is."
      :dismissable="false"
    />

    <!-- Tabel card met browser-tabs -->
    <div class="bg-white rounded-xl border border-gray-200">
      <!-- Browser-tabs: M-AVPs / Plaatsingen -->
      <div class="flex items-center gap-0 px-6 pt-4 border-b border-gray-200">
        <button
          type="button"
          :class="[
            'px-4 py-3 border-b-2 font-medium text-sm transition-all',
            activeView === 'plaatsingen'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
          @click="setActiveView('plaatsingen')"
        >
          Plaatsingen
        </button>
        <button
          type="button"
          :class="[
            'px-4 py-3 border-b-2 font-medium text-sm transition-all',
            activeView === 'mavps'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900',
          ]"
          @click="setActiveView('mavps')"
        >
          M-AVPs
        </button>
      </div>

      <!-- M-AVPs content -->
      <div v-if="activeView === 'mavps'" class="space-y-4 px-6 pt-4 pb-6">
        <!-- Header -->
        <h3 class="font-medium text-gray-900">Overzicht M-AVPs</h3>

        <!-- M-AVPs table -->
        <div class="border-t border-gray-100 pt-4">
          <PDataTable
            :columns="mavpsColumns"
            :rows="mavpsData"
            empty-message="Geen medewerkers gevonden."
            :row-click="false"
          >
            <!-- Naam cel: clickable naar medewerker-detail -->
            <template #cell-naam="{ row }">
              <button
                type="button"
                class="text-left hover:text-primary transition-colors cursor-pointer"
                @click.stop="openDossier(row.id)"
              >
                <span class="font-medium text-gray-900">{{ row.naam }}</span>
                <p class="text-sm text-gray-500">{{ row.functie }} · {{ row.uren }}</p>
              </button>
            </template>

            <!-- Status badge -->
            <template #cell-status="{ row }">
              <PBadge
                :variant="row.statusVariant"
                :label="row.statusLabel"
              />
            </template>

            <!-- Actie knoppen -->
            <template #actions="{ row }">
              <PButton
                variant="primary"
                size="sm"
                @click.stop="() => {
                  const emp = mockStore.employeeDossiers.find(e => e.id === row.id)
                  if (emp) openMavp(emp)
                }"
              >
                Open M-AVP
              </PButton>
            </template>
          </PDataTable>
        </div>
      </div>

      <!-- Plaatsingen content -->
      <div v-if="activeView === 'plaatsingen'" class="space-y-4">
        <!-- Header met title en "Toon ook archief" toggle -->
        <div class="flex items-center justify-between px-6 pt-4">
          <h3 class="font-medium text-gray-900">Overzicht plaatsingen</h3>
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="showArchived" type="checkbox" class="w-4 h-4 rounded border border-gray-300" />
            <span class="text-xs font-medium text-gray-600">Toon ook archief</span>
          </label>
        </div>

        <!-- Plaatsingen table -->
        <div class="border-t border-gray-100 px-6 pt-4 pb-6">
          <PDataTable
            :columns="plaatsingenColumns"
            :rows="plaatsingenData"
            empty-message="Geen plaatsingen gevonden."
            :row-click="false"
          >
            <!-- Naam cel: clickable naar medewerker-detail -->
            <template #cell-naam="{ row }">
              <button
                type="button"
                class="text-left hover:text-primary transition-colors cursor-pointer"
                @click.stop="openDossier(row.id)"
              >
                <span class="font-medium text-gray-900">{{ row.naam }}</span>
                <p class="text-sm text-gray-500">{{ row.functie }} · {{ row.uren }}</p>
              </button>
            </template>

            <!-- Start datum -->
            <template #cell-startDatum="{ row }">
              <span class="text-gray-600">{{ row.startDatum }}</span>
            </template>

            <!-- Eind datum -->
            <template #cell-einddatum="{ row }">
              <span class="text-gray-600">{{ row.einddatum }}</span>
            </template>

            <!-- Status badge -->
            <template #cell-status="{ row }">
              <PBadge
                :variant="row.statusVariant"
                :label="row.statusLabel"
              />
            </template>

            <!-- Actie knoppen -->
            <template #actions="{ row }">
              <PButton
                variant="primary"
                size="sm"
                @click.stop="openDossier(row.id)"
              >
                Bekijk medewerker
              </PButton>
            </template>
          </PDataTable>

          <!-- Verborgen archief footer -->
          <div
            v-if="!showArchived && verborgenArchiefItems.length > 0"
            class="border-t border-gray-100 px-4 py-3 text-sm text-gray-500"
          >
            <span>{{ verborgenArchiefItems.length }} beëindigde {{ verborgenArchiefItems.length === 1 ? 'plaatsing' : 'plaatsingen' }} verborgen ·</span>
            <button
              type="button"
              class="ml-1 text-primary font-medium hover:underline transition-colors"
              @click="showArchived = true"
            >
              Toon archief
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
