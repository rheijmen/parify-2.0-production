<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useClientDemoStore } from '@/stores/client-demo'
import { useRouter, useRoute } from 'vue-router'
import { ChevronRight, Check, Archive } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'

const demoStore = useClientDemoStore()
const router = useRouter()
const route = useRoute()

// Show archived items toggle
const showArchived = ref(false)

// Check if demo mode is active from query param
onMounted(() => {
  const demoParam = route.query.demo as string
  if (demoParam && ['concept', 'pending-send', 'signed'].includes(demoParam)) {
    demoStore.setState(demoParam as 'concept' | 'pending-send' | 'signed')
  }
})

// Inbox items from store
const inboxItems = computed(() => demoStore.inboxItems)
const mostUrgentItem = computed(() => demoStore.mostUrgentItem)

function gotoAvp() {
  router.push('/portal/avp')
}

// Visible inbox: filter archived if toggle is off
const visibleInbox = computed(() => {
  if (showArchived.value) return inboxItems.value
  return inboxItems.value.filter(i => !i.done)
})

const archivedCount = computed(() => 
  inboxItems.value.filter(i => i.done).length
)

function toggleItem(id: string) {
  demoStore.toggleInboxItem(id)
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Inbox" />

    <!-- Parry: meest urgente item -->
    <PStepMessage
      v-if="mostUrgentItem"
      variant="info"
      :title="mostUrgentItem.title"
      :cta-label="mostUrgentItem.actionLabel"
      @cta-click="router.push(mostUrgentItem.actionRoute)"
    />

    <!-- ── Inbox met afvink-functionaliteit ── -->
    <section class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <header class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 class="text-base font-semibold text-gray-900">Meldingen</h2>
        <label v-if="archivedCount > 0" class="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
          <input v-model="showArchived" type="checkbox" class="w-4 h-4 text-primary rounded" />
          Toon ook afgehandeld
        </label>
      </header>

      <!-- Kolomheaders -->
      <div class="grid grid-cols-[40px_100px_1fr_auto] px-6 py-2 border-b border-gray-100">
        <span></span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Datum</span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Onderwerp</span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Actie</span>
      </div>

      <ul class="divide-y divide-gray-100">
        <li
          v-for="item in visibleInbox"
          :key="item.id"
          class="grid grid-cols-[40px_100px_1fr_auto] items-center px-6 py-4 hover:bg-gray-50 transition-colors"
          :class="item.done ? 'opacity-60' : ''"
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
          
          <!-- Datum -->
          <span class="text-xs text-gray-400 tabular-nums">
            {{ formatDate(item.date) }}
          </span>
          
          <!-- Titel -->
          <span 
            class="text-sm cursor-pointer" 
            :class="item.done ? 'text-gray-500 line-through' : 'text-gray-900'"
            @click="router.push(item.actionRoute)"
          >
            {{ item.title }}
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
        <li v-if="visibleInbox.length === 0" class="px-6 py-10 text-sm text-gray-400 text-center col-span-3">
          Geen openstaande meldingen
        </li>
      </ul>
    </section>

    <!-- ── 4 Jump panels ── -->
    <div class="grid grid-cols-4 gap-4">
      <!-- Huidige AVP -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="gotoAvp"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">Huidige AVP</p>
          <p class="text-xs text-gray-500 mt-1">ABC Metaal B.V. - AVP v2.0</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="gotoAvp">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>

      <!-- Medewerkers -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/medewerkers')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">Medewerkers</p>
          <p class="text-xs text-gray-500 mt-1">Plaatsingen en M-AVP&apos;s</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/medewerkers')">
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
          <p class="text-xs text-gray-500 mt-1">&nbsp;</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/dossiercentrum')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>

      <!-- Help & Contact -->
      <div
        class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        @click="router.push('/portal/help')"
      >
        <div>
          <p class="text-sm font-semibold text-gray-900">Help &amp; Contact</p>
          <p class="text-xs text-gray-500 mt-1">&nbsp;</p>
        </div>
        <PButton variant="secondary" class="self-start mt-auto" @click.stop="router.push('/portal/help')">
          Openen <ChevronRight :size="14" />
        </PButton>
      </div>
    </div>

  </div>
</template>
