<script setup lang="ts">
/**
 * PSearchInput — Herbruikbare zoekbalk met autocomplete ondersteuning.
 *
 * Design System regels:
 * - Kan standalone of als onderdeel van table filters gebruikt worden
 * - Direct filteren tijdens typen
 * - Consistent met het design system
 */
import { Search } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    class?: string
  }>(),
  {
    placeholder: 'Zoeken...',
    class: '',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div :class="['relative', props.class]">
    <Search
      class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      :size="16"
    />
    <input
      type="text"
      :value="modelValue"
      :placeholder="placeholder"
      class="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
      @input="onInput"
    />
  </div>
</template>
