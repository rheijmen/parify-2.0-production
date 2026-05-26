<script setup lang="ts">
/**
 * PRouteChoiceModal — eerste stap van de "Nieuwe AVP"-flow.
 *
 * Twee gelijkwaardige cards (geen primary-bias): de AM kiest of de
 * klant zelf invult of dat hij/zij namens de klant invult. Beide paden
 * lopen daarna verder via aparte vervolg-modals (docs-check, email-
 * template, Smart Form met assistent-banner) — die landen in
 * volgende commits per spec
 * docs/2026-05-03-am-assistent-route-design.md.
 *
 * Voor nu emit deze modal alleen de keuze; de parent (DashboardPage)
 * toont een toast als placeholder voor de vervolg-flow.
 */
import PModal from '@/components/modals/PModal.vue'
import { User, Sparkles, ArrowRight } from 'lucide-vue-next'

defineProps<{
  open: boolean
  customerName: string
}>()

const emit = defineEmits<{
  close: []
  'choose-self': []
  'choose-assistant': []
}>()
</script>

<template>
  <PModal
    :open="open"
    :title="`Nieuwe AVP voor ${customerName}`"
    max-width="lg"
    @close="emit('close')"
  >
    <p class="text-sm text-gray-600 mb-5">Wie vult dit AVP in?</p>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Card 1: klant vult zelf -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-self')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <User :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Klant vult zelf in
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Klant krijgt een mail met magic-link, doorloopt het Smart Form
          in het klantportaal en tekent zelf.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Stuur uitvraag <ArrowRight :size="14" />
        </span>
      </button>

      <!-- Card 2: ik help -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-assistant')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <Sparkles :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Ik help met invullen
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Jij vult het AVP in namens de klant; klant tekent achteraf
          (of via Team-Manager-override). Voor minder-coöperatieve
          klanten.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Start assistent <ArrowRight :size="14" />
        </span>
      </button>
    </div>
  </PModal>
</template>
