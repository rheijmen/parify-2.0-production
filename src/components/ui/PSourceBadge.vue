<script setup lang="ts">
import PTooltip from './PTooltip.vue'

interface Props {
  /**
   * Korte bronvermelding (bijv. "PMT-reglement 2026 — art. 11")
   */
  label: string
  /**
   * Uitgebreidere brontekst die in de tooltip verschijnt.
   * Kan meerdere regels zijn (met \n).
   */
  description?: string
}

withDefaults(defineProps<Props>(), {
  description: undefined,
})
</script>

<template>
  <PTooltip
    v-if="description"
    :text="description"
    position="top"
    :max-width="400"
  >
    <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1 cursor-help hover:border-gray-400 hover:text-gray-500 transition-colors">
      {{ label }}
    </span>
  </PTooltip>
  <!-- Fallback zonder tooltip als er geen description is -->
  <span
    v-else
    class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1"
  >
    {{ label }}
  </span>
</template>
