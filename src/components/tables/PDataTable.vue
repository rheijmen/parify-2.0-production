<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronUp, ChevronDown } from 'lucide-vue-next'

export interface Column {
  key: string
  label: string
  sortable?: boolean
  width?: string
  align?: 'left' | 'center' | 'right'
}

const props = withDefaults(
  defineProps<{
    columns: readonly Column[]
    rows: any[]
    selectable?: boolean
    loading?: boolean
    emptyMessage?: string
  }>(),
  {
    selectable: false,
    loading: false,
    emptyMessage: 'Geen resultaten gevonden',
  }
)

const emit = defineEmits<{
  'row-click': [row: any]
  'selection-change': [ids: any[]]
  'sort': [key: string, direction: 'asc' | 'desc']
}>()

const selectedIds = ref<Set<any>>(new Set())
const sortKey = ref<string | null>(null)
const sortDirection = ref<'asc' | 'desc'>('asc')

/**
 * Sortering gebeurt standaard intern: zodra een gebruiker op een
 * `sortable` kolom klikt, wordt `displayRows` op die kolom gesorteerd.
 * Pagina's die server-side willen sorteren, kunnen `sort`-events
 * opvangen en hun eigen rows vooraf sorteren — die rows passeren
 * dan ongewijzigd, want bij gelijke waardes blijft de volgorde.
 */
const displayRows = computed(() => {
  if (!sortKey.value) return props.rows
  const key = sortKey.value
  const dir = sortDirection.value === 'asc' ? 1 : -1
  return [...props.rows].sort((a, b) => {
    const av = a[key]
    const bv = b[key]
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av).localeCompare(String(bv), 'nl', { numeric: true }) * dir
  })
})

const allSelected = computed(() => {
  if (displayRows.value.length === 0) return false
  return displayRows.value.every((row) => selectedIds.value.has(row.id))
})

function toggleSelectAll() {
  if (allSelected.value) {
    selectedIds.value.clear()
  } else {
    displayRows.value.forEach((row) => selectedIds.value.add(row.id))
  }
  emit('selection-change', Array.from(selectedIds.value))
}

function toggleRow(row: any) {
  if (selectedIds.value.has(row.id)) {
    selectedIds.value.delete(row.id)
  } else {
    selectedIds.value.add(row.id)
  }
  emit('selection-change', Array.from(selectedIds.value))
}

function isSelected(row: any): boolean {
  return selectedIds.value.has(row.id)
}

function handleSort(column: Column) {
  if (!column.sortable) return
  if (sortKey.value === column.key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = column.key
    sortDirection.value = 'asc'
  }
  emit('sort', sortKey.value, sortDirection.value)
}

function handleRowClick(row: any) {
  emit('row-click', row)
}

const alignClass = (align?: string) => {
  if (align === 'center') return 'text-center'
  if (align === 'right') return 'text-right'
  return 'text-left'
}
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
    <div v-if="loading" class="flex items-center justify-center py-16">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="rows.length === 0" class="flex items-center justify-center py-16 text-gray-500 text-sm">
      {{ emptyMessage }}
    </div>

    <div v-else class="overflow-x-auto">
    <table class="w-full">
      <thead>
        <tr class="bg-gray-50 border-b border-gray-200">
          <th v-if="selectable" class="w-12 px-4 py-3">
            <input
              type="checkbox"
              :checked="allSelected"
              class="rounded border-gray-300 text-primary focus:ring-primary/30"
              @change="toggleSelectAll"
            />
          </th>
          <th
            v-for="col in columns"
            :key="col.key"
            :style="col.width ? { width: col.width } : undefined"
            :class="[
              'px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider',
              alignClass(col.align),
              col.sortable ? 'cursor-pointer select-none hover:text-gray-700' : '',
            ]"
            @click="handleSort(col)"
          >
            <span class="inline-flex items-center gap-1">
              {{ col.label }}
              <template v-if="col.sortable && sortKey === col.key">
                <ChevronUp v-if="sortDirection === 'asc'" :size="14" />
                <ChevronDown v-else :size="14" />
              </template>
            </span>
          </th>
          <th v-if="$slots.actions" class="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Acties
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        <tr
          v-for="(row, index) in displayRows"
          :key="row.id ?? index"
          class="transition-colors cursor-pointer"
          :class="[
            isSelected(row) ? 'bg-primary-extralight' : 'hover:bg-gray-50',
          ]"
          @click="handleRowClick(row)"
        >
          <td v-if="selectable" class="w-12 px-4 py-3" @click.stop>
            <input
              type="checkbox"
              :checked="isSelected(row)"
              class="rounded border-gray-300 text-primary focus:ring-primary/30"
              @change="toggleRow(row)"
            />
          </td>
          <td
            v-for="col in columns"
            :key="col.key"
            :class="['px-4 py-3 text-sm text-gray-900', alignClass(col.align)]"
          >
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
              {{ row[col.key] }}
            </slot>
          </td>
          <td v-if="$slots.actions" class="px-4 py-3 text-right" @click.stop>
            <slot name="actions" :row="row" />
          </td>
        </tr>
      </tbody>
    </table>
    </div>
  </div>
</template>
