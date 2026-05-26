<script setup lang="ts">
import { computed } from 'vue'
import PWizardProgress from '@/components/wizard/PWizardProgress.vue'
import PButton from '@/components/ui/PButton.vue'

export interface WizardStep {
  id: string
  label: string
  description: string
}

const props = defineProps<{
  steps: WizardStep[]
  currentStep: number
}>()

const emit = defineEmits<{
  'update:currentStep': [step: number]
}>()

const completedSteps = computed(() => {
  const completed: number[] = []
  for (let i = 0; i < props.currentStep; i++) {
    completed.push(i)
  }
  return completed
})

const isFirstStep = computed(() => props.currentStep === 0)
const isLastStep = computed(() => props.currentStep === props.steps.length - 1)

const progressSteps = computed(() => props.steps.map((s) => ({ label: s.label })))

const currentStepData = computed(() => props.steps[props.currentStep])

function goBack() {
  if (!isFirstStep.value) {
    emit('update:currentStep', props.currentStep - 1)
  }
}

function goNext() {
  if (!isLastStep.value) {
    emit('update:currentStep', props.currentStep + 1)
  }
}

function complete() {
  emit('update:currentStep', props.steps.length)
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Progress -->
    <div class="mb-8">
      <PWizardProgress
        :steps="progressSteps"
        :current-step="currentStep"
        :completed-steps="completedSteps"
      />
    </div>

    <!-- Step description -->
    <div v-if="currentStepData" class="mb-6">
      <h2 class="text-lg font-semibold text-gray-900">{{ currentStepData.label }}</h2>
      <p class="text-sm text-gray-500 mt-1">{{ currentStepData.description }}</p>
    </div>

    <!-- Step content -->
    <div class="mb-8">
      <slot />
    </div>

    <!-- Navigation buttons -->
    <div class="flex items-center justify-between pt-6 border-t border-gray-200">
      <PButton
        v-if="!isFirstStep"
        variant="secondary"
        @click="goBack"
      >
        Vorige
      </PButton>
      <div v-else />

      <PButton
        v-if="isLastStep"
        variant="primary"
        @click="complete"
      >
        Voltooien
      </PButton>
      <PButton
        v-else
        variant="primary"
        @click="goNext"
      >
        Volgende
      </PButton>
    </div>
  </div>
</template>
