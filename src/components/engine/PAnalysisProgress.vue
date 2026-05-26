<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  total: number
  completed: number
  label?: string
}>()

const progressPercent = computed<number>(() => {
  if (props.total === 0) return 0
  return Math.round((props.completed / props.total) * 100)
})

const allDone = computed<boolean>(() => props.total > 0 && props.completed === props.total)
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-semibold text-gray-900">{{ label ?? 'Documentanalyse' }}</span>
      <span class="text-sm font-semibold text-gray-700">{{ completed }} van {{ total }} compleet</span>
    </div>

    <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
      <div
        class="h-full bg-primary rounded-full transition-all duration-300"
        :style="{ width: `${progressPercent}%` }"
      />
    </div>

    <p class="mt-2 text-xs text-gray-500">
      <template v-if="allDone">Alle documenten zijn geclassificeerd</template>
      <template v-else>{{ total - completed }} document{{ total - completed === 1 ? '' : 'en' }} nog te classificeren</template>
    </p>
  </div>
</template>
