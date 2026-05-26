<script setup lang="ts">
export interface TimelineItem {
  title: string
  description: string
  date: string
  icon?: string
  color?: string
}

defineProps<{
  items: TimelineItem[]
}>()

function dotColor(color?: string): string {
  const colorMap: Record<string, string> = {
    primary: 'border-primary',
    success: 'border-success',
    warning: 'border-warning',
    danger: 'border-danger',
    info: 'border-info',
  }
  return colorMap[color ?? 'primary'] ?? 'border-primary'
}

function dotBg(color?: string): string {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
  }
  return colorMap[color ?? 'primary'] ?? 'bg-primary'
}
</script>

<template>
  <div class="space-y-0">
    <div
      v-for="(item, index) in items"
      :key="index"
      class="relative pl-8 pb-6 last:pb-0"
    >
      <!-- Connecting line -->
      <div
        v-if="index < items.length - 1"
        class="absolute left-[7px] top-3 bottom-0 w-px bg-gray-200"
      />

      <!-- Dot -->
      <div
        class="absolute left-0 top-1 w-[15px] h-[15px] rounded-full border-2 bg-white"
        :class="dotColor(item.color)"
      >
        <div
          class="absolute inset-[3px] rounded-full"
          :class="dotBg(item.color)"
        />
      </div>

      <!-- Content. Default rendering blijft titel + datum + beschrijving;
           consumers met edit-functionaliteit (bv. p10) overschrijven via
           het `#item` scoped-slot waarin ze hun eigen layout kunnen renderen.
           Het scoped-slot geeft het hele item én de index mee zodat de
           consumer ook positionele logica (eerste/laatste) kan toepassen. -->
      <div class="min-w-0">
        <slot name="item" :item="item" :index="index">
          <div class="flex items-baseline justify-between gap-4">
            <p class="text-sm font-medium text-gray-900">{{ item.title }}</p>
            <time class="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{{ item.date }}</time>
          </div>
          <p class="text-sm text-gray-500 mt-0.5">{{ item.description }}</p>
        </slot>
      </div>
    </div>
  </div>
</template>
