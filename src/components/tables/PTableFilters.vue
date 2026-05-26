<script setup lang="ts">
/**
 * PTableFilters — Consistente filter-bar boven tabellen.
 *
 * Design System regels:
 * - Elke dropdown heeft ALTIJD een zoekbalk (via PSelect)
 * - Direct filteren tijdens typen
 */
import { ref, watch } from 'vue'
import { Search } from 'lucide-vue-next'
import PSelect from '@/components/forms/PSelect.vue'

export interface FilterOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    search?: string
    searchPlaceholder?: string
    filterValue?: string
    filterOptions?: FilterOption[]
    filterLabel?: string
    companyFilter?: boolean
    companyValue?: string
  }>(),
  {
    search: '',
    searchPlaceholder: 'Zoeken...',
    filterValue: '',
    filterOptions: () => [],
    filterLabel: 'Filter',
    companyFilter: false,
    companyValue: '',
  }
)

const emit = defineEmits<{
  'update:search': [value: string]
  'update:filterValue': [value: string]
  'update:companyValue': [value: string]
}>()

// Local state synced with props
const localSearch = ref(props.search)
const localFilter = ref(props.filterValue)
const localCompany = ref(props.companyValue)

// Watchers to sync
watch(() => props.search, (v) => { localSearch.value = v })
watch(() => props.filterValue, (v) => { localFilter.value = v })
watch(() => props.companyValue, (v) => { localCompany.value = v })

function onSearchInput(event: Event) {
  const target = event.target as HTMLInputElement
  localSearch.value = target.value
  emit('update:search', target.value)
}

function onFilterChange(value: string) {
  localFilter.value = value
  emit('update:filterValue', value)
}

function onCompanyChange(value: string) {
  localCompany.value = value
  emit('update:companyValue', value)
}

// Company options
const companyOptions: FilterOption[] = [
  { value: '', label: 'Alle bedrijven' },
  { value: 'maintec', label: 'Maintec' },
  { value: 'tecforce', label: 'Tecforce' },
]

// Prepend "All" option to filter options
function getFilterOptionsWithAll(options: FilterOption[]): FilterOption[] {
  if (options.length === 0) return []
  const hasAll = options.some(o => o.value === '')
  if (hasAll) return options
  return [{ value: '', label: `Alle ${props.filterLabel.toLowerCase()}` }, ...options]
}
</script>

<template>
  <div class="flex items-center gap-3 mb-4">
    <!-- Search input -->
    <div class="relative flex-1 max-w-xs">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" :size="16" />
      <input
        type="text"
        :value="localSearch"
        :placeholder="searchPlaceholder"
        class="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
        @input="onSearchInput"
      />
    </div>

    <!-- Filter dropdown (via PSelect met zoekbalk) -->
    <div v-if="filterOptions.length > 0" class="w-48">
      <PSelect
        :model-value="localFilter"
        :options="getFilterOptionsWithAll(filterOptions)"
        :placeholder="`Selecteer ${filterLabel.toLowerCase()}...`"
        @update:model-value="onFilterChange"
      />
    </div>

    <!-- Company filter dropdown (via PSelect met zoekbalk) -->
    <div v-if="companyFilter" class="w-48">
      <PSelect
        :model-value="localCompany"
        :options="companyOptions"
        placeholder="Selecteer bedrijf..."
        @update:model-value="onCompanyChange"
      />
    </div>
  </div>
</template>
