<script setup lang="ts">
/**
 * PFasePicker — klikbare fase-rij voor de Medewerker-springboard.
 *
 * Toont 5 numbered tegels (Fase 0 t/m 4). De huidige fase ('NU') krijgt
 * een accent-rand. Foundation (fase 0) en closed (fase 4) hebben een
 * eigen visuele variant.
 *
 * v-model: FaseId
 */
import type { FaseId, Fase } from '@/lib/medewerker-lifecycle'

defineProps<{
  phases: Fase[]
  modelValue: FaseId
  /** Welke fase is 'nu' op de tijdlijn (krijgt 'NU'-eyebrow) */
  currentFase: FaseId
}>()

defineEmits<{
  'update:modelValue': [fase: FaseId]
}>()
</script>

<template>
  <div
    role="tablist"
    aria-label="Lifecycle fase"
    class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
  >
    <button
      v-for="phase in phases"
      :key="phase.id"
      type="button"
      role="tab"
      :aria-selected="modelValue === phase.id"
      :class="[
        'text-left p-3 rounded-lg border transition-all cursor-pointer',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
        modelValue === phase.id
          ? 'bg-white border-gray-900 shadow-sm ring-1 ring-gray-900'
          : phase.variant === 'foundation'
            ? 'bg-blue-50 border-blue-100 hover:border-blue-300'
            : phase.variant === 'closed'
              ? 'bg-gray-100 border-gray-200 hover:border-gray-400'
              : 'bg-gray-50 border-gray-200 hover:border-gray-400',
      ]"
      @click="$emit('update:modelValue', phase.id)"
    >
      <p
        :class="[
          'text-[11px] font-bold uppercase tracking-wider mb-1',
          phase.id === currentFase ? 'text-primary' : 'text-gray-500',
        ]"
      >
        {{ phase.id === currentFase ? 'Fase ' + phase.number + ' — nu' : phase.eyebrow }}
      </p>
      <p class="font-bold text-gray-900 leading-tight mb-1">
        <span class="text-gray-400 mr-1.5">{{ phase.number }}</span>{{ phase.label }}
      </p>
      <p class="text-xs text-gray-500 leading-snug">
        {{ phase.short }}
      </p>
    </button>
  </div>
</template>
