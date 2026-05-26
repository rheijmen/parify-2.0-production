<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoControlStore } from '@/stores/demo-control'
import { useRouter } from 'vue-router'
import { ChevronRight, Check, Archive } from 'lucide-vue-next'
import { getInboxItems, getScenarioData, type InboxItem } from '@/mock/demo-scenarios'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'

const demoStore = useDemoControlStore()
const router = useRouter()

// Show archived items toggle
const showArchived = ref(false)

// Get inbox items from scenario data
const scenarioData = computed(() => getScenarioData(demoStore.scenario))
const rawInboxItems = computed(() => getInboxItems(demoStore.scenario, demoStore.role))

// Track which items are "done" (archived by user during session)
const archivedItemIds = ref<Set<string>>(new Set())

// Enrich inbox items with done state
const inboxItems = computed(() => {
  return rawInboxItems.value.map(item => ({
    ...item,
    done: archivedItemIds.value.has(item.id),
  }))
})

// Empty state message
const emptyStateMessage = computed(() => {
  if ('inboxEmptyMessage' in scenarioData.value) {
    return scenarioData.value.inboxEmptyMessage as string
  }
  return 'Geen open acties. Je kunt documenten bekijken of iets aanleveren aan TecqGroep.'
})

// Most urgent item (first action type, or first item)
const mostUrgentItem = computed(() => {
  const active = inboxItems.value.filter(i => !i.done)
  // Prefer urgent items first
  const urgent = active.find(i => i.urgent)
  if (urgent) return urgent
  // Then action items
  const action = active.find(i => i.type === 'action')
  if (action) return action
  // Otherwise first active
  return active.length > 0 ? active[0] : null
})

// Visible inbox: filter archived if toggle is off
const visibleInbox = computed(() => {
  if (showArchived.value) return inboxItems.value
  return inboxItems.value.filter(i => !i.done)
})

const archivedCount = computed(() => 
  inboxItems.value.filter(i => i.done).length
)

function toggleItem(id: string) {
  if (archivedItemIds.value.has(id)) {
    archivedItemIds.value.delete(id)
  } else {
    archivedItemIds.value.add(id)
  }
}

function formatDate(dateStr?: string): string {
  if (!dateStr) {
    const now = new Date()
    return now.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
  }
  const d = new Date(dateStr)
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
}

// Get item type badge style
function getTypeBadgeClass(type: InboxItem['type']) {
  switch (type) {
    case 'action': return 'bg-primary/10 text-primary'
    case 'status': return 'bg-orange-100 text-orange-700'
    case 'notification': return 'bg-gray-100 text-gray-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}

function getTypeLabel(type: InboxItem['type']) {
  switch (type) {
    case 'action': return 'Actie'
    case 'status': return 'Status'
    case 'notification': return 'Melding'
    default: return ''
  }
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Inbox" />

    <!-- Parry: meest urgente item -->
    <PStepMessage
      v-if="mostUrgentItem"
      :variant="mostUrgentItem.urgent ? 'warning' : 'info'"
      :title="mostUrgentItem.title"
      :description="mostUrgentItem.subtitle"
      :cta-label="mostUrgentItem.actionLabel"
      @cta-click="router.push(mostUrgentItem.actionRoute)"
    />

    <!-- Empty state when no items -->
    <div 
      v-if="rawInboxItems.length === 0" 
      class="bg-white rounded-lg border border-gray-200 p-8 text-center"
    >
      <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
        <Check :size="24" class="text-green-600" />
      </div>
      <p class="text-gray-600 text-sm">{{ emptyStateMessage }}</p>
    </div>

    <!-- Inbox met afvink-functionaliteit -->
    <section v-else class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <header class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 class="text-base font-semibold text-gray-900">Meldingen</h2>
        <label v-if="archivedCount > 0" class="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
          <input v-model="showArchived" type="checkbox" class="w-4 h-4 text-primary rounded" />
          Toon ook afgehandeld
        </label>
      </header>

      <!-- Kolomheaders -->
      <div class="grid grid-cols-[40px_80px_1fr_100px_auto] px-6 py-2 border-b border-gray-100">
        <span></span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Type</span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Onderwerp</span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Datum</span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Actie</span>
      </div>

      <ul class="divide-y divide-gray-100">
        <li
          v-for="item in visibleInbox"
          :key="item.id"
          class="grid grid-cols-[40px_80px_1fr_100px_auto] items-center px-6 py-4 hover:bg-gray-50 transition-colors"
          :class="[
            item.done ? 'opacity-60' : '',
            item.urgent && !item.done ? 'bg-orange-50/50' : '',
          ]"
        >
          <!-- Afvink checkbox -->
          <button
            type="button"
            class="w-5 h-5 rounded border flex items-center justify-center transition-colors"
            :class="item.done 
              ? 'bg-success border-success text-white' 
              : 'border-gray-300 hover:border-primary'"
            @click="toggleItem(item.id)"
          >
            <Check v-if="item.done" :size="14" />
          </button>
          
          <!-- Type badge -->
          <span 
            :class="[
              'text-xs font-medium px-2 py-0.5 rounded-full w-fit',
              getTypeBadgeClass(item.type),
            ]"
          >
            {{ getTypeLabel(item.type) }}
          </span>
          
          <!-- Titel + subtitle -->
          <div 
            class="cursor-pointer min-w-0" 
            @click="router.push(item.actionRoute)"
          >
            <span 
              class="text-sm block truncate" 
              :class="item.done ? 'text-gray-500 line-through' : 'text-gray-900 font-medium'"
            >
              {{ item.title }}
            </span>
            <span v-if="item.subtitle" class="text-xs text-gray-500 block truncate">
              {{ item.subtitle }}
            </span>
          </div>
          
          <!-- Datum -->
          <span class="text-xs text-gray-400 tabular-nums">
            {{ formatDate() }}
          </span>
          
          <!-- Actie knop -->
          <PButton 
            v-if="!item.done"
            variant="link" 
            class="flex-shrink-0 justify-end" 
            @click="router.push(item.actionRoute)"
          >
            {{ item.actionLabel }}
            <ChevronRight :size="14" />
          </PButton>
          <span v-else class="text-xs text-gray-400 flex items-center gap-1">
            <Archive :size="14" />
            Afgehandeld
          </span>
        </li>
        <li v-if="visibleInbox.length === 0 && rawInboxItems.length > 0" class="px-6 py-10 text-sm text-gray-400 text-center col-span-5">
          Alle items zijn afgehandeld
        </li>
      </ul>
    </section>

    <!-- 4 Jump panels -->
    <div class="grid grid-cols-4 gap-4">
      <!-- Arbeidsvoorwaardenprofiel -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/avp')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">AVP</p>
          <p class="text-xs text-gray-500 mt-1">ABC Metaal B.V. - AVP v2.0</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/avp')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>

      <!-- Plaatsingen -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/plaatsingen')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">Plaatsingen</p>
          <p class="text-xs text-gray-500 mt-1">Medewerkers op locatie</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/plaatsingen')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>

      <!-- M-AVP -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/mavp')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">M-AVP</p>
          <p class="text-xs text-gray-500 mt-1">Arbeidsvoorwaarden per medewerker</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/mavp')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>

      <!-- Dossiercentrum -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/dossiercentrum')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">Dossiercentrum</p>
          <p class="text-xs text-gray-500 mt-1">Documenten</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/dossiercentrum')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>
    </div>

  </div>
</template>
