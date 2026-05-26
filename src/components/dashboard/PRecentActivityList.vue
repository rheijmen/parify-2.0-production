<script setup lang="ts">
export interface ActivityItem {
  title: string
  description: string
  time: string
  icon?: string
}

defineProps<{
  items: ActivityItem[]
}>()
</script>

<template>
  <div class="space-y-0">
    <div
      v-for="(item, index) in items"
      :key="index"
      class="relative pl-6 pb-6 last:pb-0"
    >
      <!-- Connecting line -->
      <div
        v-if="index < items.length - 1"
        class="absolute left-[5px] top-3 bottom-0 w-px bg-gray-200"
      />
      <!-- Dot -->
      <div class="absolute left-0 top-1.5 w-[11px] h-[11px] rounded-full border-2 border-primary bg-white" />

      <div class="min-w-0">
        <p class="text-sm font-medium text-gray-900">{{ item.title }}</p>
        <p class="text-sm text-gray-500 mt-0.5">{{ item.description }}</p>
        <p class="text-xs text-gray-400 mt-1">{{ item.time }}</p>
      </div>
    </div>
  </div>
</template>
