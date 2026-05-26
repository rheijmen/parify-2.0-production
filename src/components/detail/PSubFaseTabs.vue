<script setup lang="ts">
/**
 * PSubFaseTabs — sub-status pills onder de fase-rij.
 *
 * Voor de gekozen fase verschijnen hier de bijbehorende sub-statussen
 * als toggle-pills. Eén actief tegelijk; klikken muteert v-model.
 */
import type { SubStatus } from '@/lib/medewerker-lifecycle'

defineProps<{
  subStatuses: SubStatus[]
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [sub: string]
}>()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <button
      v-for="sub in subStatuses"
      :key="sub.id"
      type="button"
      :aria-pressed="modelValue === sub.id"
      :class="[
        'inline-flex items-center px-3 py-1.5 rounded-full border text-sm font-medium transition-colors cursor-pointer',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
        modelValue === sub.id
          ? 'bg-gray-900 text-white border-gray-900'
          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500',
      ]"
      @click="$emit('update:modelValue', sub.id)"
    >
      {{ sub.label }}
    </button>
  </div>
</template>
