<script setup lang="ts">
import { ref, computed } from 'vue'
import { FileSearch, FileText, RefreshCw } from 'lucide-vue-next'
import PButton from '@/components/ui/PButton.vue'
import PCaoSearch from './PCaoSearch.vue'
import type { CaoMatch } from '@/types/domain'

const props = defineProps<{
  detectedCao: CaoMatch
  /**
   * Volledige attributie-tekst die boven de CAO-kaart verschijnt.
   * Bijv. "SUGB-formulier — sugb_v11.pdf" of een sector-gebaseerd
   * standaardvoorstel als er geen SUGB-document is geüpload. We
   * tonen 'm altijd zolang de CAO automatisch is bepaald, zodat de
   * gebruiker ziet waarop de detectie is gebaseerd.
   */
  sourceLabel?: string
}>()

const emit = defineEmits<{
  'confirm': [cao: CaoMatch]
}>()

const showSearch = ref(false)
const selectedCaoName = ref(props.detectedCao.name)

/** True zolang de huidige selectie nog overeenkomt met wat de
 *  analyse heeft gedetecteerd. Wisselt naar false zodra de gebruiker
 *  handmatig een andere CAO kiest. */
const isAutoDetected = computed(
  () => selectedCaoName.value === props.detectedCao.name
)

function onCaoSelected(name: string) {
  selectedCaoName.value = name
  showSearch.value = false
}

/**
 * Aangeroepen vanuit de pagina wanneer de globale "Volgende"-knop
 * geklikt wordt. Bevestigt de huidige selectie en geeft `true` terug
 * zodat de pagina veilig kan doorschakelen. Er zit geen blokkerende
 * staat in dit scherm: er is altijd een geldige CAO geselecteerd
 * (initieel de gedetecteerde, na een wijziging de handmatige).
 */
function tryProceed(): boolean {
  emit('confirm', {
    ...props.detectedCao,
    name: selectedCaoName.value,
    source: isAutoDetected.value ? 'sugb-detected' : 'manual',
  })
  return true
}

defineExpose({ tryProceed })
</script>

<template>
  <div class="w-full">
    <!-- Bron-attributie: waar kwam deze CAO vandaan? Altijd zichtbaar
         zolang de selectie matcht met de auto-detectie; na handmatige
         wijziging is er geen "bron" meer en verbergen we de regel. -->
    <div
      v-if="sourceLabel && isAutoDetected"
      class="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-4"
    >
      <FileSearch :size="16" class="text-gray-400 shrink-0" />
      <span>Gevonden in:</span>
      <span class="font-medium text-gray-700">{{ sourceLabel }}</span>
    </div>

    <!-- Gedetecteerde CAO — neutrale kaart in de Parify-stijl
         (geen success-groen meer). De primary-blauwe accenten en de
         "Automatisch herkend"-tag links boven sluiten aan op de rest
         van de gather-flow. -->
    <div class="border border-gray-200 rounded-lg p-5 bg-white">
      <div class="flex items-start justify-between gap-4 mb-4">
        <div class="flex items-start gap-3 min-w-0">
          <div
            class="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10"
          >
            <FileText :size="20" class="text-primary" />
          </div>
          <div class="min-w-0">
            <p
              v-if="isAutoDetected"
              class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5"
            >
              CAO SELECTIE
            </p>
            <p
              v-else
              class="text-[11px] font-semibold text-primary uppercase tracking-wider mb-0.5"
            >
              Handmatig gewijzigd
            </p>
            <p class="text-base font-bold text-gray-900 truncate">
              {{ selectedCaoName }}
            </p>
            <p class="text-sm text-gray-500">
              Geldig: {{ detectedCao.validFrom }} t/m {{ detectedCao.validUntil }}
            </p>
          </div>
        </div>
      </div>

      <!-- Andere CAO kiezen — inline binnen dezelfde kaart, zodat de
           layout stabiel blijft tijdens het wijzigen. -->
      <div v-if="!showSearch">
        <PButton variant="ghost" size="standard" @click="showSearch = true">
          <RefreshCw :size="14" />
          Andere CAO selecteren
        </PButton>
      </div>
      <div v-else>
        <p class="text-sm text-gray-600 mb-2">
          Zoek en selecteer een andere CAO:
        </p>
        <PCaoSearch
          :model-value="selectedCaoName"
          @update:model-value="onCaoSelected"
        />
        <PButton
          variant="ghost"
          size="standard"
          class="mt-2"
          @click="showSearch = false"
        >
          Annuleren
        </PButton>
      </div>
    </div>
  </div>
</template>
