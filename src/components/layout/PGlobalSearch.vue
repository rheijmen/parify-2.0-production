<script setup lang="ts">
/**
 * PGlobalSearch — Topbar zoekbalk met autocomplete.
 *
 * Demo-aware search:
 * - Scope filters: Alles | Medewerkers | Documenten | AVP
 * - Scenario-aware resultaten met rijke context
 * - Keyboard navigatie: pijltjes + Enter + Escape
 */
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Search, FileText, Users, Clock, FolderOpen } from 'lucide-vue-next'
import { useDemoControlStore } from '@/stores/demo-control'
import { getEmployees, getDossierItems, type Employee, type DossierItem } from '@/mock/demo-scenarios'
import { useRouter } from 'vue-router'

const router = useRouter()
const demoStore = useDemoControlStore()

// Get current scenario
const currentScenario = computed(() => demoStore.scenario)

// ── Scope filter ──────────────────────────────────────────────────────
type ScopeFilter = 'alles' | 'medewerkers' | 'documenten' | 'avp' | 'plaatsingen'
const scopeFilter = ref<ScopeFilter>('alles')

const scopeOptions: { value: ScopeFilter; label: string }[] = [
  { value: 'alles', label: 'Alles' },
  { value: 'medewerkers', label: 'Medewerkers' },
  { value: 'documenten', label: 'Documenten' },
  { value: 'avp', label: 'AVP' },
  { value: 'plaatsingen', label: 'Plaatsingen' },
]

// ── State ─────────────────────────────────────────────────────────────
const query = ref('')
const isOpen = ref(false)
const isFocused = ref(false)
const highlightedIndex = ref(-1)
const inputRef = ref<HTMLInputElement | null>(null)
const dropdownRef = ref<HTMLDivElement | null>(null)

// ── Scenario-based employees ──────────────────────────────────────────
const scenarioEmployees = computed(() => getEmployees(demoStore.scenario))

// ── Scenario-based documents ──────────────────────────────────────────
const scenarioDossierItems = computed(() => getDossierItems(demoStore.scenario, true))

// ── Build rich subtitle for employee ──────────────────────────────────
function buildEmployeeSubtitle(emp: Employee): string {
  const parts: string[] = []
  
  // Add placement status if available (takes priority)
  if (emp.placementStatus) {
    parts.push(emp.placementStatus)
  } else if (emp.mavpStatus) {
    const mavpLabels: Record<string, string> = {
      'getekend': 'M-AVP getekend',
      'niet-getekend': 'M-AVP niet getekend',
      'niet-geopend': 'M-AVP niet geopend',
    }
    parts.push(mavpLabels[emp.mavpStatus] || emp.mavpStatus)
  }
  
  // Add function
  if (emp.function) {
    parts.push(emp.function)
  }
  
  // Add hours if available
  if (emp.hours) {
    parts.push(emp.hours)
  }
  
  return parts.join(' · ') || 'Medewerker'
}

// ── Recent items (scenario-aware) ─────────────────────────────────────
const recentItems = computed(() => {
  const items: SearchResult[] = []
  const emps = scenarioEmployees.value
  
  // Add first employee if available
  if (emps.length > 0) {
    const emp = emps[0]
    items.push({
      id: `recent-emp-${emp.id}`,
      title: emp.dateOfBirth ? `${emp.name} (${emp.dateOfBirth})` : emp.name,
      subtitle: buildEmployeeSubtitle(emp),
      icon: Users,
      route: `/portal/medewerker/${emp.id}`,
      category: 'medewerker',
    })
  }
  
  // Add AVP based on scenario
  const avpSigned = ['avp-signed', 'mavps-open', 'karim-mavp-signed', 'karim-start-placement', 'karim-placement-active', 'karim-end-placement', 'document-under-review', 'all-clear'].includes(currentScenario.value)
  items.push({
    id: 'recent-avp',
    title: 'ABC Metaal B.V. - AVP v2.0',
    subtitle: avpSigned ? 'Getekend en actief' : 'Concept',
    icon: FileText,
    route: '/portal/avp',
    category: 'avp',
  })
  
  return items
})

// ── Search results ────────────────────────────────────────────────────
interface SearchResult {
  id: string
  title: string
  subtitle: string
  category: 'medewerker' | 'avp' | 'document' | 'mavp' | 'plaatsing'
  icon: typeof FileText
  route: string
}

const searchResults = computed<SearchResult[]>(() => {
  if (query.value.length < 2) return []

  const q = query.value.toLowerCase()
  const results: SearchResult[] = []
  const filter = scopeFilter.value

  // ── Medewerkers / Plaatsingen ───────────────────────────────────────
  if (filter === 'alles' || filter === 'medewerkers' || filter === 'plaatsingen') {
    const employeeMatches = scenarioEmployees.value.filter((e: Employee) =>
      e.name?.toLowerCase().includes(q) ||
      e.function?.toLowerCase().includes(q)
    )

    const maxResults = filter === 'medewerkers' || filter === 'plaatsingen' ? 8 : 4
    employeeMatches.slice(0, maxResults).forEach((e: Employee) => {
      // For plaatsingen filter, only show employees with placement status
      if (filter === 'plaatsingen' && !e.placementStatus) return
      
      results.push({
        id: `employee-${e.id}`,
        title: e.dateOfBirth ? `${e.name} (${e.dateOfBirth})` : e.name,
        subtitle: buildEmployeeSubtitle(e),
        category: e.placementStatus ? 'plaatsing' : 'medewerker',
        icon: Users,
        route: `/portal/medewerker/${e.id}`,
      })
    })
  }

  // ── AVP / M-AVP ─────────────────────────────────────────────────────
  if (filter === 'alles' || filter === 'avp') {
    const avpTerms = ['avp', 'abc', 'metaal', 'arbeidsvoorwaarden', 'profiel']
    if (avpTerms.some(term => term.includes(q) || q.includes(term))) {
      const avpSigned = ['avp-signed', 'mavps-open', 'karim-mavp-signed', 'karim-start-placement', 'karim-placement-active', 'karim-end-placement', 'document-under-review', 'all-clear'].includes(currentScenario.value)
      
      results.push({
        id: 'avp-1',
        title: 'ABC Metaal B.V. - AVP v2.0',
        subtitle: avpSigned ? 'Getekend en actief · 15 mei 2026' : 'Concept · Wacht op ondertekening',
        category: 'avp',
        icon: FileText,
        route: '/portal/avp',
      })
    }

    // M-AVP results from dossier items
    const mavpScenarios = ['mavps-open', 'karim-mavp-signed', 'karim-start-placement', 'karim-placement-active', 'karim-end-placement', 'document-under-review', 'all-clear']
    if (mavpScenarios.includes(currentScenario.value)) {
      const mavpTerms = ['m-avp', 'mavp', 'medewerker avp']
      if (mavpTerms.some(term => term.includes(q) || q.includes(term))) {
        // Get M-AVP documents from dossier
        const mavpDocs = scenarioDossierItems.value.filter(d => d.type === 'm-avp' && !d.isArchived)
        mavpDocs.slice(0, 3).forEach((doc: DossierItem) => {
          results.push({
            id: `mavp-${doc.id}`,
            title: doc.fileName,
            subtitle: `${doc.status} · ${doc.linkedTo}`,
            category: 'mavp',
            icon: FileText,
            route: '/portal/mavp',
          })
        })
      }
    }
  }

  // ── Documenten ──────────────────────────────────────────────────────
  if (filter === 'alles' || filter === 'documenten') {
    // Search through dossier items
    const docMatches = scenarioDossierItems.value.filter((d: DossierItem) =>
      d.fileName.toLowerCase().includes(q) ||
      d.linkedTo.toLowerCase().includes(q)
    )
    
    const maxResults = filter === 'documenten' ? 8 : 4
    docMatches.slice(0, maxResults).forEach((doc: DossierItem) => {
      results.push({
        id: `doc-${doc.id}`,
        title: doc.fileName,
        subtitle: `${doc.status} · ${doc.linkedTo}`,
        category: 'document',
        icon: doc.type === 'cv' ? Users : FolderOpen,
        route: '/portal/dossiercentrum',
      })
    })
  }

  return results.slice(0, 8)
})

const showDropdown = computed(() => {
  return isOpen.value && (query.value.length >= 2 || recentItems.value.length > 0)
})

const allItems = computed(() => {
  if (query.value.length < 2) {
    return recentItems.value.map((item, idx) => ({ ...item, isRecent: true, idx }))
  }
  return searchResults.value.map((item, idx) => ({ ...item, isRecent: false, idx }))
})

// ── Handlers ──────────────────────────────────────────────────────────
function onFocus() {
  isFocused.value = true
  isOpen.value = true
  highlightedIndex.value = -1
}

function onBlur() {
  isFocused.value = false
  setTimeout(() => {
    if (!isFocused.value) {
      isOpen.value = false
    }
  }, 150)
}

function selectItem(item: { route: string }) {
  router.push(item.route)
  query.value = ''
  isOpen.value = false
  inputRef.value?.blur()
}

function onKeydown(event: KeyboardEvent) {
  if (!showDropdown.value) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, allItems.value.length - 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const item = allItems.value[highlightedIndex.value]
    if (item) selectItem(item)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    isOpen.value = false
    inputRef.value?.blur()
  }
}

watch(query, () => {
  highlightedIndex.value = allItems.value.length > 0 ? 0 : -1
})

// Reset scope filter when dropdown closes
watch(isOpen, (open) => {
  if (!open) {
    scopeFilter.value = 'alles'
  }
})

// ── Click outside ─────────────────────────────────────────────────────
function onClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (!dropdownRef.value?.contains(target) && !inputRef.value?.contains(target)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<template>
  <div class="relative">
    <!-- Search input -->
    <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
    <input
      ref="inputRef"
      v-model="query"
      type="text"
      placeholder="Zoeken..."
      :class="[
        'h-9 rounded-lg border text-sm transition-all duration-200 pl-9 pr-4 outline-none',
        isFocused ? 'w-96 ring-2 ring-primary/30 border-primary' : 'w-72 border-gray-300',
      ]"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    />

    <!-- Autocomplete dropdown -->
    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0 scale-y-95 -translate-y-1"
      enter-to-class="opacity-100 scale-y-100 translate-y-0"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100 scale-y-100 translate-y-0"
      leave-to-class="opacity-0 scale-y-95 -translate-y-1"
    >
      <div
        v-if="showDropdown"
        ref="dropdownRef"
        class="absolute z-50 mt-1 w-96 bg-white border border-gray-200 rounded-lg shadow-dropdown overflow-hidden origin-top"
      >
        <!-- Scope filter tabs -->
        <div class="flex items-center gap-1 px-3 py-2 border-b border-gray-100 bg-gray-50 flex-wrap">
          <button
            v-for="option in scopeOptions"
            :key="option.value"
            type="button"
            :class="[
              'px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer',
              scopeFilter === option.value
                ? 'bg-primary text-white'
                : 'text-gray-600 hover:bg-gray-200',
            ]"
            @mousedown.prevent="scopeFilter = option.value"
          >
            {{ option.label }}
          </button>
        </div>

        <!-- Recent items header -->
        <div v-if="query.length < 2 && recentItems.length > 0" class="px-3 py-2 border-b border-gray-100">
          <div class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
            <Clock :size="12" />
            Recent bekeken
          </div>
        </div>

        <!-- Search results header -->
        <div v-if="query.length >= 2 && searchResults.length > 0" class="px-3 py-2 border-b border-gray-100">
          <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">
            {{ searchResults.length }} resultaten voor "{{ query }}"
          </span>
        </div>

        <!-- Results list -->
        <ul class="max-h-72 overflow-y-auto py-1">
          <li
            v-for="(item, index) in allItems"
            :key="item.id"
            :class="[
              'flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors',
              highlightedIndex === index
                ? 'bg-primary-extralight'
                : 'hover:bg-gray-50',
            ]"
            @mouseenter="highlightedIndex = index"
            @mousedown.prevent="selectItem(item)"
          >
            <div class="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <component :is="item.icon" :size="16" class="text-gray-500" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{{ item.title }}</p>
              <p class="text-xs text-gray-500 truncate">{{ item.subtitle }}</p>
            </div>
          </li>

          <!-- No results -->
          <li
            v-if="query.length >= 2 && searchResults.length === 0"
            class="px-3 py-8 text-center"
          >
            <p class="text-sm text-gray-500">Geen resultaten voor "{{ query }}"</p>
            <p class="text-xs text-gray-400 mt-1">Probeer een andere zoekterm of filter</p>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>
