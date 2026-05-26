<script setup lang="ts">
import PBadge from '@/components/ui/PBadge.vue'

defineProps<{
  title: string
  subtitle?: string
  status?: string
  statusVariant?: 'success' | 'warning' | 'danger' | 'info'
}>()
</script>

<template>
  <div class="flex items-start justify-between">
    <div class="min-w-0">
      <div class="flex items-center gap-3">
        <h1 class="text-page-heading text-gray-900 truncate">{{ title }}</h1>
        <PBadge
          v-if="status && statusVariant"
          :variant="statusVariant"
          :label="status"
        />
      </div>
      <p v-if="subtitle" class="text-sm text-gray-500 mt-1">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2 flex-shrink-0 ml-4">
      <slot name="actions" />
    </div>
  </div>
</template>
