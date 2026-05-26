<script setup lang="ts">
import { ref } from 'vue'
import { Mail } from 'lucide-vue-next'

defineProps<{
  /** E-mailadres van de ontvanger (voor display in de toast). */
  email: string
  /** Optioneel: custom label anders dan "Herinnering versturen". */
  label?: string
}>()

const isLoading = ref(false)
const showToast = ref(false)

/**
 * Simuleer het versturen van een herinnerings-email. In productie
 * roept dit een backend-endpoint aan. Voor de demo wachten we 1 sec
 * zodat het echt voelt, dan flitsen we een "Verzonden"-toast.
 */
async function handleReminder() {
  isLoading.value = true
  // Simuleer API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  isLoading.value = false
  showToast.value = true
  // Auto-dismiss toast na 3 sec
  setTimeout(() => {
    showToast.value = false
  }, 3000)
}
</script>

<template>
  <div class="relative">
    <!-- Toast — toont boven alle andere UI wanneer actief. -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showToast"
          class="fixed top-20 right-6 z-50 bg-emerald-50 border border-emerald-200 rounded-lg p-4 max-w-xs flex items-start gap-3"
        >
          <div class="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">
            ✓
          </div>
          <div class="min-w-0">
            <p class="text-sm font-medium text-emerald-900">
              Herinnering verzonden
            </p>
            <p class="text-xs text-emerald-700 mt-0.5">
              {{ email }} ontvangt een herinnerings-email
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Knop — swap label & icon state afhankelijk van loading. -->
    <button
      :disabled="isLoading"
      class="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
      :class="
        isLoading
          ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
          : 'bg-gray-50 text-gray-700 border border-gray-300 hover:bg-gray-100 focus:ring-gray-300/50'
      "
      @click="handleReminder"
    >
      <Mail
        :size="16"
        :class="isLoading ? 'animate-spin' : ''"
      />
      {{ isLoading ? 'Bezig...' : (label ?? 'Herinnering versturen') }}
    </button>
  </div>
</template>

<style scoped>
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
