<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    currentPage: number
    totalItems: number
    pageSize?: number
  }>(),
  {
    pageSize: 10,
  }
)

const emit = defineEmits<{
  'update:currentPage': [page: number]
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalItems / props.pageSize)))

const displayRange = computed(() => {
  const start = (props.currentPage - 1) * props.pageSize + 1
  const end = Math.min(props.currentPage * props.pageSize, props.totalItems)
  return `${start}-${end} van ${props.totalItems}`
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = props.currentPage
  const maxVisible = 5

  let start = Math.max(1, current - Math.floor(maxVisible / 2))
  let end = Math.min(total, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

function goTo(page: number) {
  if (page >= 1 && page <= totalPages.value) {
    emit('update:currentPage', page)
  }
}
</script>

<template>
  <div class="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-sm">
    <span class="text-gray-600">{{ displayRange }}</span>

    <div class="flex items-center gap-1">
      <button
        class="w-8 h-8 rounded-md flex items-center justify-center text-gray-500 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        :disabled="currentPage <= 1"
        @click="goTo(currentPage - 1)"
      >
        <ChevronLeft :size="16" />
      </button>

      <button
        v-for="page in visiblePages"
        :key="page"
        class="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
        :class="[
          page === currentPage
            ? 'bg-primary text-white font-medium'
            : 'text-gray-700 hover:bg-gray-200',
        ]"
        @click="goTo(page)"
      >
        {{ page }}
      </button>

      <button
        class="w-8 h-8 rounded-md flex items-center justify-center text-gray-500 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        :disabled="currentPage >= totalPages"
        @click="goTo(currentPage + 1)"
      >
        <ChevronRight :size="16" />
      </button>
    </div>
  </div>
</template>
