<script setup lang="ts">
/**
 * PUnderlineTabs — canonical filter-tab control.
 *
 * Onder-strepige tabs zoals browser-tabs: plain text-buttons met een
 * primary-kleur underline op de actieve tab. Vervangt zowel de
 * pill-tabs (rounded-full bg-primary) als de segmented control
 * (inline-flex border rounded-lg) — één manier voor de hele app.
 *
 * Optioneel telgetal naast het label (bv. "Alle (4)") via `count`.
 *
 * Gebruik:
 *   <PUnderlineTabs
 *     v-model="activeTab"
 *     :tabs="[
 *       { key: 'alle', label: 'Alle', count: 12 },
 *       { key: 'actief', label: 'Actief', count: 8 },
 *     ]"
 *   />
 */
export interface UnderlineTab {
  key: string
  label: string
  count?: number
}

defineProps<{
  tabs: UnderlineTab[]
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [key: string]
}>()
</script>

<template>
  <div class="border-b border-gray-200">
    <nav class="flex items-center gap-6" role="tablist">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="modelValue === tab.key"
        :class="[
          'inline-flex items-center gap-2 pb-3 pt-1 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer',
          modelValue === tab.key
            ? 'text-gray-900 border-primary'
            : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-200',
        ]"
        @click="$emit('update:modelValue', tab.key)"
      >
        {{ tab.label }}
        <span
          v-if="tab.count !== undefined"
          :class="[
            'inline-flex items-center justify-center min-w-[1.25rem] px-1.5 py-0.5 rounded text-xs font-medium',
            modelValue === tab.key
              ? 'bg-primary/10 text-primary'
              : 'bg-gray-100 text-gray-500',
          ]"
        >
          {{ tab.count }}
        </span>
      </button>
    </nav>
  </div>
</template>
