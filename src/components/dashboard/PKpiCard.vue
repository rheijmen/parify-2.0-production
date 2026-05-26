<script setup lang="ts">
import { computed, type Component } from 'vue'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    title: string
    value: string | number
    change?: number
    changeDirection?: 'up' | 'down'
    icon: Component
    color?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  }>(),
  {
    color: 'primary',
  }
)

const iconBgClasses: Record<string, string> = {
  primary: 'bg-primary-light text-primary',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
}

const changeClasses = computed(() => {
  if (props.changeDirection === 'up') return 'text-success'
  if (props.changeDirection === 'down') return 'text-danger'
  return 'text-gray-500'
})

const changeIcon = computed(() => {
  if (props.changeDirection === 'up') return TrendingUp
  if (props.changeDirection === 'down') return TrendingDown
  return null
})
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
    <div class="flex items-start justify-between">
      <div>
        <p class="text-2xl font-bold text-gray-900">{{ value }}</p>
        <p class="text-sm text-gray-500 mt-1">{{ title }}</p>
        <div v-if="change !== undefined" class="flex items-center gap-1 mt-2" :class="changeClasses">
          <component v-if="changeIcon" :is="changeIcon" :size="14" />
          <span class="text-xs font-medium">{{ change > 0 ? '+' : '' }}{{ change }}%</span>
        </div>
      </div>
      <div
        class="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
        :class="iconBgClasses[color]"
      >
        <component :is="icon" :size="24" />
      </div>
    </div>
  </div>
</template>
