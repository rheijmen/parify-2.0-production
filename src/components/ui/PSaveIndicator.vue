<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Check, Loader2, Save } from 'lucide-vue-next'
import { useSmartFormStore } from '@/stores/smart-form'

/**
 * PSaveIndicator
 *
 * Compacte UI-component die in elke wizard-/gather-header te
 * gebruiken is. Bevat:
 *
 *   1) Een **status-tekst** ("Opslaan…" / "Opgeslagen … geleden") die
 *      reageert op `useSmartFormStore().saveState` en `lastSavedAt`.
 *   2) Een **"Opslaan"-knop** rechts ervan die `flushSave()` direct
 *      triggert. De knop is altijd zichtbaar zodat de gebruiker
 *      weet dat zijn werk veilig staat — ook als auto-save al heeft
 *      geslaagd.
 *
 * De component is bewust dom: hij leest direct uit de store en heeft
 * geen props nodig. Inbedden = `<PSaveIndicator />`.
 */

const store = useSmartFormStore()

// ─── "X seconden geleden"-ticker ─────────────────────────────────
//
// We hertekenen het label elke 15s zodat "net opgeslagen" → "1 min
// geleden" → "2 min geleden" automatisch updatet zonder dat we voor
// elk veld een re-render forceren.
const now = ref(Date.now())
let tickerId: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  tickerId = setInterval(() => (now.value = Date.now()), 15_000)
})
onUnmounted(() => {
  if (tickerId) clearInterval(tickerId)
})

const relativeSavedLabel = computed(() => {
  if (!store.lastSavedAt) return ''
  const diffSec = Math.max(
    0,
    Math.floor((now.value - new Date(store.lastSavedAt).getTime()) / 1000),
  )
  if (diffSec < 5) return 'zojuist'
  if (diffSec < 60) return `${diffSec} sec geleden`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} min geleden`
  const diffHour = Math.floor(diffMin / 60)
  return `${diffHour} u geleden`
})

const statusLabel = computed(() => {
  switch (store.saveState) {
    case 'saving':
      return 'Opslaan…'
    case 'saved':
      return store.lastSavedAt ? `Opgeslagen ${relativeSavedLabel.value}` : 'Opgeslagen'
    case 'dirty':
      return 'Niet-opgeslagen wijzigingen'
    case 'idle':
    default:
      return ''
  }
})

function onSaveClick() {
  store.flushSave()
}
</script>

<template>
  <div class="flex items-center gap-3">
    <!-- Status-tekst met passende iconograaf. We gebruiken minWidth
         om "spring" te voorkomen wanneer de tekst van lengte
         verandert tussen states. -->
    <div
      v-if="statusLabel"
      class="flex items-center gap-1.5 text-xs text-gray-500"
      role="status"
      aria-live="polite"
    >
      <Loader2
        v-if="store.saveState === 'saving'"
        :size="14"
        class="animate-spin text-gray-400"
      />
      <Check
        v-else-if="store.saveState === 'saved'"
        :size="14"
        class="text-success"
      />
      <span class="whitespace-nowrap">{{ statusLabel }}</span>
    </div>

    <!-- Save-knop: secundaire stijl zodat hij niet concurreert met
         de primaire "Volgende"/"Bevestig"-knoppen op de pagina, maar
         altijd zichtbaar is in de header. -->
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      :disabled="store.saveState === 'saving'"
      @click="onSaveClick"
    >
      <Save :size="14" />
      Opslaan
    </button>
  </div>
</template>
