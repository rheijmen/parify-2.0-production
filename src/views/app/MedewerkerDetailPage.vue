<script setup lang="ts">
/**
 * MedewerkerDetailPage — fase-aware springboard voor één medewerker.
 *
 * Demo-pagina (Karim @ ABC Metaal). Toont per (fase × sub-status) een
 * andere snapshot van plaatsing, documenten, activiteit en dossier.
 *
 * URL-state: ?fase=N&sub=substatus-id
 *
 * Niet-werkende acties (TAP-verzoek, document toevoegen, individuele
 * document-links, mail/notitie) tonen een demo-toast die uitlegt wat
 * er normaal zou gebeuren — zo blijft de demo helder zonder dat we
 * elke flow al hoeven te bouwen.
 */
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft } from 'lucide-vue-next'

import {
  lifecyclePhases,
  parsePhaseQuery,
  getFase,
  NU_FASE,
  type FaseId,
} from '@/lib/medewerker-lifecycle'
import { karim, karimSnapshots } from '@/mock/medewerker-karim'
import { useUiStore } from '@/stores/ui'

import PFasePicker from '@/components/detail/PFasePicker.vue'
import PSubFaseTabs from '@/components/detail/PSubFaseTabs.vue'
import PUnderlineTabs from '@/components/ui/PUnderlineTabs.vue'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

// ─── URL-state ────────────────────────────────────────────────────

const phaseSelection = computed(() => parsePhaseQuery(route.query))
const currentFase = computed(() => phaseSelection.value.fase)
const currentSub = computed(() => phaseSelection.value.sub)

const currentPhase = computed(() => getFase(currentFase.value))
const snapshot = computed(
  () => karimSnapshots[currentFase.value][currentSub.value]
)

function selectFase(fase: FaseId) {
  // Bij fase-wissel: pak eerste sub van die fase als default.
  const phase = getFase(fase)
  const defaultSub = phase.subStatuses[0].id
  router.replace({
    query: { ...route.query, fase: String(fase), sub: defaultSub },
  })
}

function selectSub(sub: string) {
  router.replace({ query: { ...route.query, sub } })
}

// ─── Activiteit-tabs (lokale UI-state, geen URL) ──────────────────

const activityTab = ref('recent')
const activityTabs = computed(() => [
  { key: 'recent', label: 'Recent', count: snapshot.value.activity.length },
  {
    key: 'aankomend',
    label: 'Aankomend',
    count: snapshot.value.upcoming ? 1 : 0,
  },
])

// ─── Demo-toast helper ────────────────────────────────────────────

function demoToast(message: string) {
  ui.showToast(`Demo: ${message}`, 'info')
}

// ─── Status-pill kleur per plaatsing-status ───────────────────────

const placementPillClasses = computed(() => {
  switch (snapshot.value.placement.status) {
    case 'actief':
      return 'bg-success-light text-success border-success/20'
    case 'verwerkt':
      return 'bg-info-light text-info border-info/20'
    case 'wacht':
      return 'bg-warning-light text-warning border-warning/20'
    case 'afgesloten':
      return 'bg-gray-100 text-gray-700 border-gray-300'
    case 'nog-niet':
    default:
      return 'bg-gray-50 text-gray-500 border-gray-200'
  }
})

// ─── Doc-pill kleur ───────────────────────────────────────────────

function docPillClass(label: string): string {
  switch (label) {
    case 'Getekend':
    case 'Gereed':
    case 'Beschikbaar':
      return 'bg-gray-900 text-white'
    case 'Geüpload':
    case 'Herkend':
      return 'bg-info-light text-info'
    case 'Vastgesteld':
      return 'bg-success-light text-success'
    case 'In voorbereiding':
      return 'bg-warning-light text-warning'
    case 'Niet van toepassing':
    default:
      return 'bg-gray-100 text-gray-500'
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8 space-y-6">
    <!-- Crumb + back -->
    <div class="flex items-center gap-2 text-sm">
      <RouterLink
        to="/app/klanten/abc-metaal"
        class="inline-flex items-center gap-1 text-primary hover:underline font-medium"
      >
        <ChevronLeft :size="16" />
        ABC Metaal
      </RouterLink>
      <span class="text-gray-400">/</span>
      <span class="text-gray-500">Medewerkers</span>
      <span class="text-gray-400">/</span>
      <span class="text-gray-900 font-medium">Karim</span>
    </div>

    <!-- Header -->
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 leading-tight">
          {{ karim.voornaam }}
        </h1>
        <p class="text-sm text-gray-600 mt-1">{{ snapshot.identityLine }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een TAP-verzoek naar de Team Manager worden gestuurd.')"
        >
          TAP verzoek
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een document-uploadflow openen.')"
        >
          Document toevoegen
        </button>
      </div>
    </header>

    <!-- Fase-rij -->
    <section
      class="bg-white border border-gray-200 rounded-lg p-4 space-y-3"
      aria-label="Lifecycle fase"
    >
      <PFasePicker
        :phases="lifecyclePhases"
        :model-value="currentFase"
        :current-fase="NU_FASE"
        @update:model-value="selectFase"
      />
      <div class="pt-3 border-t border-gray-100">
        <p class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
          {{ currentPhase.eyebrow }} — sub-status
        </p>
        <PSubFaseTabs
          :sub-statuses="currentPhase.subStatuses"
          :model-value="currentSub"
          @update:model-value="selectSub"
        />
        <p class="text-sm text-gray-600 mt-3 leading-relaxed">
          {{ snapshot.summary }}
        </p>
      </div>
    </section>

    <!-- Plaatsing-card -->
    <section class="bg-white border border-gray-200 rounded-lg p-5">
      <div class="flex items-start justify-between gap-4 mb-4">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-gray-500">
            Plaatsing
          </p>
          <p class="text-lg font-bold text-gray-900 mt-0.5">
            {{ karim.klant }}
          </p>
          <p class="text-sm text-gray-600 mt-1">{{ snapshot.placement.meta }}</p>
        </div>
        <span
          :class="[
            'inline-flex items-center px-3 py-1 rounded-full border text-sm font-bold whitespace-nowrap',
            placementPillClasses,
          ]"
        >
          {{ snapshot.placement.pill }}
        </span>
      </div>

      <!-- Doc-status grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="doc in snapshot.docs"
          :key="doc.type"
          class="bg-gray-50 border border-gray-200 rounded-lg p-3"
        >
          <p class="text-xs text-gray-500 font-medium">{{ doc.type }}</p>
          <p
            v-if="doc.versie"
            class="text-base font-bold text-gray-900 mt-1"
          >
            {{ doc.versie }} · {{ doc.datum }}
          </p>
          <p v-else class="text-sm text-gray-400 mt-1 italic">
            nog geen versie
          </p>
          <span
            :class="[
              'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold mt-2',
              docPillClass(doc.pillLabel),
            ]"
          >
            {{ doc.pillLabel }}
          </span>
        </div>
      </div>

      <p
        v-if="currentFase >= 2"
        class="text-sm mt-4"
      >
        <button
          type="button"
          class="text-primary hover:underline font-medium cursor-pointer"
          @click="demoToast('hier zou de plaatsingsbevestiging in PDF openen.')"
        >
          Plaatsingsbevestiging (PDF)
        </button>
      </p>
    </section>

    <!-- Activiteit-module -->
    <section class="bg-white border border-gray-200 rounded-lg p-5">
      <div class="flex items-center justify-between gap-3 mb-3">
        <h2 class="text-lg font-bold text-gray-900">Activiteit</h2>
      </div>
      <PUnderlineTabs v-model="activityTab" :tabs="activityTabs" />

      <div class="mt-4 space-y-2">
        <!-- Aankomend banner -->
        <div
          v-if="snapshot.upcoming && activityTab === 'aankomend'"
          class="grid grid-cols-[80px_1fr_auto] gap-3 items-center px-3 py-2 rounded-lg bg-info-light border border-info/20"
        >
          <span class="text-xs font-bold text-info">{{ snapshot.upcoming.date }}</span>
          <span class="text-sm font-medium text-gray-900">
            {{ snapshot.upcoming.text }}
          </span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-900 text-white text-xs font-bold">
            Notificatie
          </span>
        </div>
        <p
          v-else-if="activityTab === 'aankomend' && !snapshot.upcoming"
          class="text-sm text-gray-500 italic"
        >
          Geen aankomende acties.
        </p>

        <!-- Recent items -->
        <ul v-if="activityTab === 'recent'" class="divide-y divide-gray-100">
          <li
            v-for="(item, idx) in snapshot.activity"
            :key="idx"
            class="grid grid-cols-[110px_1fr] gap-3 py-2.5 text-sm"
          >
            <span class="text-gray-500">{{ item.date }}</span>
            <span class="text-gray-900">{{ item.text }}</span>
          </li>
        </ul>
      </div>

      <p class="mt-4 flex flex-wrap gap-4 text-sm">
        <button
          type="button"
          class="text-primary hover:underline font-medium cursor-pointer"
          @click="demoToast('hier zou de volledige tijdlijn opengaan.')"
        >
          Volledige tijdlijn
        </button>
        <button
          type="button"
          class="text-primary hover:underline font-medium cursor-pointer"
          @click="demoToast('hier zou een PDF-export van de tijdlijn worden gegenereerd.')"
        >
          Tijdlijn als PDF
        </button>
      </p>
    </section>

    <!-- Dossiercentrum-module -->
    <section class="bg-white border border-gray-200 rounded-lg p-5">
      <h2 class="text-lg font-bold text-gray-900 mb-3">Dossiercentrum</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          v-for="group in snapshot.dossier"
          :key="group.heading"
          class="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden"
        >
          <div class="px-3 py-2 bg-gray-100 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-600">
            {{ group.heading }}
          </div>
          <ul>
            <li
              v-for="file in group.files"
              :key="file"
              class="border-b border-gray-100 last:border-b-0"
            >
              <button
                type="button"
                class="w-full text-left px-3 py-2.5 text-sm text-primary hover:bg-white hover:underline cursor-pointer truncate"
                @click="demoToast(`hier zou \`${file}\` worden geopend in de viewer.`)"
              >
                {{ file }}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>
