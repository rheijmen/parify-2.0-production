<script setup lang="ts">
import { Check } from 'lucide-vue-next'

defineProps<{
  steps: Array<{ label: string }>
  currentStep: number
  completedSteps: number[]
}>()
</script>

<template>
  <div class="flex items-center justify-between">
    <template v-for="(step, index) in steps" :key="index">
      <!-- Step circle + label -->
      <div class="flex flex-col items-center relative z-10">
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors"
          :class="[
            completedSteps.includes(index)
              ? 'bg-primary text-white'
              : index === currentStep
                ? 'bg-white border-2 border-primary text-primary ring-2 ring-primary/20'
                : 'bg-gray-200 text-gray-500',
          ]"
        >
          <Check v-if="completedSteps.includes(index)" :size="18" />
          <span v-else>{{ index + 1 }}</span>
        </div>
        <span
          class="mt-2 text-xs font-medium text-center max-w-[100px]"
          :class="[
            index === currentStep || completedSteps.includes(index) ? 'text-primary' : 'text-gray-500',
          ]"
        >
          {{ step.label }}
        </span>
      </div>

      <!-- Connecting line -->
      <div
        v-if="index < steps.length - 1"
        class="flex-1 h-px mx-2 -mt-6"
        :class="completedSteps.includes(index) ? 'bg-primary' : 'bg-gray-200'"
      />
    </template>
  </div>
</template>
