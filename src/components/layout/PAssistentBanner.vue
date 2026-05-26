<script setup lang="ts">
/**
 * PAssistentBanner — oranje fixed banner bovenaan de viewport die
 * toont dat de AM het AVP namens een klant invult. Verschijnt alleen
 * als `store.flowMode === 'assistent'`.
 *
 * Positionering: `fixed top-0 left-0 right-0` met z-index hoger dan
 * sidebar/topbar (z-50). De PortalLayout schuift via `:deep()` CSS
 * de fixed sidebar (aside.fixed) en topbar (header.fixed) 36px omlaag
 * zodat de banner er bovenuit steekt zonder te overlappen.
 *
 * "Terug naar TecqGroep" verlaat de assistent-modus en navigeert
 * naar het AM-dashboard.
 */
import { useRouter } from 'vue-router'
import { useSmartFormStore } from '@/stores/smart-form'
import { ArrowLeft } from 'lucide-vue-next'

defineProps<{
  customerName: string
}>()

const store = useSmartFormStore()
const router = useRouter()

function returnToTecqGroep() {
  // Verlaat assistent-modus en stuur AM terug naar het AM-dashboard.
  // De Smart Form-store wordt gereset zodat een volgende sessie
  // schoon begint.
  store.enterKlantRoute()
  router.push('/app/dashboard')
}
</script>

<template>
  <div
    v-if="store.flowMode === 'assistent'"
    class="fixed top-0 left-0 right-0 h-9 bg-orange-500 text-white z-50 flex items-center justify-between px-6 text-sm shadow-sm"
  >
    <div class="flex items-center gap-2 min-w-0">
      <span class="truncate font-medium">
        Je vult dit AVP in namens
        <strong class="font-semibold">{{ customerName }}</strong>
      </span>
    </div>
    <button
      type="button"
      class="flex items-center gap-1.5 text-white/95 hover:text-white font-medium whitespace-nowrap transition-colors"
      @click="returnToTecqGroep"
    >
      <ArrowLeft :size="14" />
      Terug naar TecqGroep
    </button>
  </div>
</template>
