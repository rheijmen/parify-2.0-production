import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function useWizard(stepCount: number) {
  const route = useRoute()
  const router = useRouter()

  const currentStep = ref(0)
  const completedSteps = ref<number[]>([])

  const isFirstStep = computed(() => currentStep.value === 0)
  const isLastStep = computed(() => currentStep.value === stepCount - 1)
  const canGoPrev = computed(() => !isFirstStep.value)
  const canGoNext = computed(() => !isLastStep.value)

  function canNavigateTo(index: number): boolean {
    if (index < 0 || index >= stepCount) return false
    if (index === currentStep.value) return true
    if (index <= currentStep.value + 1 && (completedSteps.value.includes(index) || index === currentStep.value + 1)) return true
    if (completedSteps.value.includes(index)) return true
    return false
  }

  function goToStep(index: number) {
    if (!canNavigateTo(index)) return
    currentStep.value = index
  }

  function next() {
    if (canGoNext.value) {
      goToStep(currentStep.value + 1)
    }
  }

  function prev() {
    if (canGoPrev.value) {
      currentStep.value = currentStep.value - 1
    }
  }

  function markCompleted(index?: number) {
    const step = index ?? currentStep.value
    if (step < 0 || step >= stepCount) return
    if (!completedSteps.value.includes(step)) {
      completedSteps.value = [...completedSteps.value, step]
    }
  }

  // Sync currentStep to URL query param
  watch(currentStep, (value) => {
    const currentQuery = route.query.step
    if (String(value) !== String(currentQuery)) {
      router.replace({ query: { ...route.query, step: String(value) } })
    }
  })

  // Read initial step from URL on mount
  onMounted(() => {
    const stepParam = route.query.step
    if (stepParam != null) {
      const parsed = Number(stepParam)
      if (!isNaN(parsed) && parsed >= 0 && parsed < stepCount) {
        currentStep.value = parsed
      }
    }
  })

  return {
    currentStep,
    completedSteps,
    isFirstStep,
    isLastStep,
    canGoNext,
    canGoPrev,
    next,
    prev,
    goToStep,
    markCompleted,
  }
}
