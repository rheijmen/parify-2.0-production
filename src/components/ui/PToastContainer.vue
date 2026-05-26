<script setup lang="ts">
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const iconMap = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
}

const colorMap = {
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  warning: 'bg-orange-50 border-orange-200 text-orange-800',
  error: 'bg-red-50 border-red-200 text-red-800',
}

const iconColorMap = {
  info: 'text-blue-500',
  success: 'text-emerald-500',
  warning: 'text-orange-500',
  error: 'text-red-500',
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="[
            'flex items-start gap-3 p-4 rounded-lg border shadow-lg',
            colorMap[toast.type],
          ]"
        >
          <component
            :is="iconMap[toast.type]"
            :size="20"
            :class="iconColorMap[toast.type]"
            class="flex-shrink-0 mt-0.5"
          />
          <div class="flex-1 min-w-0">
            <p class="font-medium text-sm">{{ toast.title }}</p>
            <p v-if="toast.message" class="mt-1 text-sm opacity-80">{{ toast.message }}</p>
          </div>
          <button
            type="button"
            class="flex-shrink-0 p-1 rounded hover:bg-black/5 transition-colors"
            @click="remove(toast.id)"
          >
            <X :size="16" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
