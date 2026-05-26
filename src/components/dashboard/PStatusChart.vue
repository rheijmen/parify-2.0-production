<script setup lang="ts">
import { computed } from 'vue'

export interface ChartSegment {
  label: string
  value: number
  color: string
}

const props = defineProps<{
  segments: ChartSegment[]
}>()

const total = computed(() => props.segments.reduce((sum, s) => sum + s.value, 0))

const segmentWidths = computed(() =>
  props.segments.map((s) => ({
    ...s,
    percent: total.value > 0 ? (s.value / total.value) * 100 : 0,
  }))
)
</script>

<template>
  <div>
    <div class="h-4 rounded-full overflow-hidden flex bg-gray-100">
      <div
        v-for="(seg, i) in segmentWidths"
        :key="i"
        class="h-full transition-all duration-300"
        :style="{ width: seg.percent + '%', backgroundColor: seg.color }"
      />
    </div>
    <div class="flex flex-wrap gap-x-6 gap-y-1 mt-3">
      <div
        v-for="(seg, i) in segmentWidths"
        :key="i"
        class="flex items-center gap-2 text-sm text-gray-600"
      >
        <span
          class="w-2.5 h-2.5 rounded-full flex-shrink-0"
          :style="{ backgroundColor: seg.color }"
        />
        <span>{{ seg.label }}</span>
        <span class="font-medium text-gray-900">{{ seg.value }}</span>
      </div>
    </div>
  </div>
</template>
