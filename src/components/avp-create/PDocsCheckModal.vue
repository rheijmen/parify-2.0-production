<script setup lang="ts">
/**
 * PDocsCheckModal — tweede stap van de assistent-route.
 *
 * Volgt direct op PRouteChoiceModal wanneer de AM 'Ik help met
 * invullen' kiest. Twee paden:
 *  - 'Ik heb ze'     → AM heeft documenten al, ga naar upload + Smart Form
 *  - 'Ik moet opvragen' → opent email-template modal, AVP komt als
 *                          concept-wacht-op-docs in het dashboard
 *
 * Beide vervolg-flows landen in volgende commits per spec
 * docs/2026-05-03-am-assistent-route-design.md.
 */
import PModal from '@/components/modals/PModal.vue'
import { FolderOpen, Mail, ArrowRight } from 'lucide-vue-next'

defineProps<{
  open: boolean
  customerName: string
}>()

const emit = defineEmits<{
  close: []
  'choose-have-docs': []
  'choose-request-docs': []
}>()
</script>

<template>
  <PModal
    :open="open"
    :title="`Documenten van ${customerName}`"
    max-width="lg"
    @close="emit('close')"
  >
    <p class="text-sm text-gray-600 mb-5">
      Heb je de benodigde documenten al, of moet je ze nog opvragen?
    </p>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Card 1: heb ze -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-have-docs')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <FolderOpen :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Ik heb ze
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Upload meteen de CAO, het personeelshandboek en eventuele
          salaristabellen — Parify start direct de analyse.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Upload <ArrowRight :size="14" />
        </span>
      </button>

      <!-- Card 2: moet opvragen -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-request-docs')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <Mail :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Ik moet opvragen
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Parry stelt een mail-template op die je naar de klant kunt
          sturen. De AVP komt als concept met status
          <em>wacht-op-docs</em> in je dashboard.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Email opstellen <ArrowRight :size="14" />
        </span>
      </button>
    </div>
  </PModal>
</template>
