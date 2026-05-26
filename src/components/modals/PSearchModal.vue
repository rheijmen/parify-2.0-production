<script setup lang="ts">
/**
 * PSearchModal — Full-screen zoekmodal met alle zoekfunctionaliteit.
 *
 * Features:
 * - Scope filters: Alles | Medewerkers | Documenten | AVP | Plaatsingen
 * - Scenario-aware resultaten met rijke context
 * - Keyboard navigatie: pijltjes + Enter + Escape
 * - Recent bekeken items
 */
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Search, FileText, Users, Clock, FolderOpen, X } from 'lucide-vue-next'
import { useDemoControlStore } from '@/stores/demo-control'
import { getEmployees, getDossierItems, type Employee, type DossierItem } from '@/mock/demo-scenarios'
import { useRouter } from 'vue-router'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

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
const highlightedIndex = ref(-1)
const inputRef = ref<HTMLInputElement | null>(null)

// ── Scenario-based employees ──────────────────────────────────────────
const scenarioEmployees = computed(() => getEmployees(demoStore.scenario))

// ── Scenario-based documents ──────────────────────────────────────────
const scenarioDossierItems = computed(() => getDossierItems(demoStore.scenario, true))

// ── Build rich subtitle for employee ──────────────────────────────────
function buildEmployeeSubtitle(emp: Employee): string {
  const parts: string[] = []
  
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
  
  if (emp.function) {
    parts.push(emp.function)
  }
  
  if (emp.hours) {
    parts.push(emp.hours)
  }
  
  return parts.join(' · ') || 'Medewerker'
}

// ── Recent items (scenario-aware) ─────────────────────────────────────
const recentItems = computed(() => {
  const items: SearchResult[] = []
  const emps = scenarioEmployees.value
  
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

    const maxResults = filter === 'medewerkers' || filter === 'plaatsingen' ? 10 : 5
    employeeMatches.slice(0, maxResults).forEach((e: Employee) => {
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

    const mavpScenarios = ['mavps-open', 'karim-mavp-signed', 'karim-start-placement', 'karim-placement-active', 'karim-end-placement', 'document-under-review', 'all-clear']
    if (mavpScenarios.includes(currentScenario.value)) {
      const mavpTerms = ['m-avp', 'mavp', 'medewerker avp']
      if (mavpTerms.some(term => term.includes(q) || q.includes(term))) {
        const mavpDocs = scenarioDossierItems.value.filter(d => d.type === 'm-avp' && !d.isArchived)
        mavpDocs.slice(0, 4).forEach((doc: DossierItem) => {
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
    const docMatches = scenarioDossierItems.value.filter((d: DossierItem) =>
      d.fileName.toLowerCase().includes(q) ||
      d.linkedTo.toLowerCase().includes(q)
    )
    
    const maxResults = filter === 'documenten' ? 10 : 5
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

  return results.slice(0, 12)
})

const allItems = computed(() => {
  if (query.value.length < 2) {
    return recentItems.value.map((item, idx) => ({ ...item, isRecent: true, idx }))
  }
  return searchResults.value.map((item, idx) => ({ ...item, isRecent: false, idx }))
})

// ── Handlers ──────────────────────────────────────────────────────────
function close() {
  emit('update:open', false)
  query.value = ''
  scopeFilter.value = 'alles'
  highlightedIndex.value = -1
}

function selectItem(item: { route: string }) {
  router.push(item.route)
  close()
}

function onKeydown(event: KeyboardEvent) {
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
    close()
  }
}

watch(query, () => {
  highlightedIndex.value = allItems.value.length > 0 ? 0 : -1
})

// Focus input when modal opens
watch(() => props.open, (isOpen) => {
  if (isOpen) {
    setTimeout(() => {
      inputRef.value?.focus()
    }, 100)
  }
})

// Global keyboard shortcut: Cmd/Ctrl + K
function handleGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
    event.preventDefault()
    if (props.open) {
      close()
    } else {
      emit('update:open', true)
    }
  }
}

onMounted(() => document.addEventListener('keydown', handleGlobalKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleGlobalKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
        @click.self="close"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="close" />

        <!-- Modal -->
        <div class="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden">
          <!-- Header with search input -->
          <div class="p-4 border-b border-gray-200">
            <div class="relative">
              <Search :size="20" class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref="inputRef"
                v-model="query"
                type="text"
                placeholder="Zoeken naar medewerkers, documenten, AVP..."
                class="w-full h-12 pl-12 pr-12 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                @keydown="onKeydown"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                @click="close"
              >
                <X :size="18" />
              </button>
            </div>

            <!-- Scope filter tabs -->
            <div class="flex items-center gap-2 mt-3 flex-wrap">
              <button
                v-for="option in scopeOptions"
                :key="option.value"
                type="button"
                :class="[
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer',
                  scopeFilter === option.value
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                ]"
                @click="scopeFilter = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <!-- Results area -->
          <div class="max-h-[50vh] overflow-y-auto">
            <!-- Recent items header -->
            <div v-if="query.length < 2 && recentItems.length > 0" class="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <Clock :size="14" />
                Recent bekeken
              </div>
            </div>

            <!-- Search results header -->
            <div v-if="query.length >= 2 && searchResults.length > 0" class="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <span class="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {{ searchResults.length }} resultaten voor "{{ query }}"
              </span>
            </div>

            <!-- Results list -->
            <ul class="py-2">
              <li
                v-for="(item, index) in allItems"
                :key="item.id"
                :class="[
                  'flex items-center gap-4 px-4 py-3 cursor-pointer transition-colors',
                  highlightedIndex === index
                    ? 'bg-primary/10'
                    : 'hover:bg-gray-50',
                ]"
                @mouseenter="highlightedIndex = index"
                @click="selectItem(item)"
              >
                <div class="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <component :is="item.icon" :size="20" class="text-gray-500" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-900 truncate">{{ item.title }}</p>
                  <p class="text-xs text-gray-500 truncate">{{ item.subtitle }}</p>
                </div>
                <span class="text-xs text-gray-400 uppercase tracking-wide">
                  {{ item.category }}
                </span>
              </li>

              <!-- No results -->
              <li
                v-if="query.length >= 2 && searchResults.length === 0"
                class="px-4 py-12 text-center"
              >
                <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                  <Search :size="24" class="text-gray-400" />
                </div>
                <p class="text-sm text-gray-600">Geen resultaten voor "{{ query }}"</p>
                <p class="text-xs text-gray-400 mt-1">Probeer een andere zoekterm of filter</p>
              </li>

              <!-- Empty state when no query -->
              <li
                v-if="query.length < 2 && recentItems.length === 0"
                class="px-4 py-12 text-center"
              >
                <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                  <Search :size="24" class="text-gray-400" />
                </div>
                <p class="text-sm text-gray-600">Begin met typen om te zoeken</p>
                <p class="text-xs text-gray-400 mt-1">Zoek naar medewerkers, documenten of AVP</p>
              </li>
            </ul>
          </div>

          <!-- Footer with keyboard hints -->
          <div class="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs text-gray-500">
            <div class="flex items-center gap-4">
              <span class="flex items-center gap-1">
                <kbd class="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono">↑↓</kbd>
                navigeren
              </span>
              <span class="flex items-center gap-1">
                <kbd class="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono">Enter</kbd>
                selecteren
              </span>
              <span class="flex items-center gap-1">
                <kbd class="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono">Esc</kbd>
                sluiten
              </span>
            </div>
            <span class="flex items-center gap-1">
              <kbd class="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono">⌘K</kbd>
              om te zoeken
            </span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
