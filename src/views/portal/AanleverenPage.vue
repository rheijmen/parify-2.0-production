<script setup lang="ts">
import { ref, computed } from 'vue'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import { Upload, Check, X, Search, ChevronDown } from 'lucide-vue-next'
import { useDemoControlStore } from '@/stores/demo-control'
import { getEmployees } from '@/mock/demo-scenarios'
import { useToast } from '@/composables/useToast'

const demoStore = useDemoControlStore()
const toast = useToast()

// Form state
const toelichting = ref('')
const soort = ref('document')
const gekoppeldAan = ref('algemeen')
const selectedMedewerkers = ref<string[]>([])
const selectedFile = ref<File | null>(null)
const medewerkerSearchQuery = ref('')
const showMedewerkerDropdown = ref(false)

// Get employees from scenario using helper
const medewerkers = computed(() => {
  const employees = getEmployees(demoStore.scenario)
  if (employees.length === 0) {
    return [
      { id: 'ed-001', name: 'Karim', function: 'Elektromonteur' },
      { id: 'ed-002', name: 'Anouk', function: 'Operator' },
      { id: 'ed-003', name: 'Bram', function: 'Monteur' },
      { id: 'ed-004', name: 'Nolian', function: 'Logistiek' },
      { id: 'ed-005', name: 'Yasmine', function: 'Administratief medewerker' },
    ]
  }
  return employees
})

// Filtered medewerkers for search
const filteredMedewerkers = computed(() => {
  const q = medewerkerSearchQuery.value.toLowerCase()
  if (!q) return medewerkers.value
  return medewerkers.value.filter((m: any) =>
    m.name?.toLowerCase().includes(q) || m.function?.toLowerCase().includes(q)
  )
})

// Soort options
const soortOptions = [
  { value: 'document', label: 'Document' },
  { value: 'wijziging', label: 'Wijziging melden' },
  { value: 'anders', label: 'Anders' },
]

// Gekoppeld aan options
const gekoppeldAanOptions = computed(() => [
  { value: 'algemeen', label: 'ABC Metaal B.V. algemeen' },
  { value: 'medewerkers', label: 'Specifieke medewerker(s)' },
])

// Handle file selection
function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    selectedFile.value = target.files[0]
  }
}

function clearFile() {
  selectedFile.value = null
}

// Toggle medewerker selection
function toggleMedewerker(id: string) {
  const index = selectedMedewerkers.value.indexOf(id)
  if (index === -1) {
    selectedMedewerkers.value.push(id)
  } else {
    selectedMedewerkers.value.splice(index, 1)
  }
}

function isMedewerkerSelected(id: string) {
  return selectedMedewerkers.value.includes(id)
}

// Get medewerker name by id
function getMedewerkerName(id: string) {
  const m = medewerkers.value.find((m: any) => m.id === id)
  return m?.name || id
}

// Form validation
const isFormValid = computed(() => {
  if (!toelichting.value.trim()) return false
  if (!soort.value) return false
  if (gekoppeldAan.value === 'medewerkers' && selectedMedewerkers.value.length === 0) return false
  return true
})

// Submit form
function handleSubmit() {
  if (!isFormValid.value) return
  
  toast.success(
    'Aanlevering ontvangen',
    'Uw aanlevering is ontvangen en wordt beoordeeld door TecqGroep.'
  )
  
  // Reset form
  toelichting.value = ''
  soort.value = 'document'
  gekoppeldAan.value = 'algemeen'
  selectedMedewerkers.value = []
  selectedFile.value = null
}

// Close dropdown when clicking outside
function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('.medewerker-dropdown')) {
    showMedewerkerDropdown.value = false
  }
}
</script>

<template>
  <div class="space-y-6" @click="handleClickOutside">
    <PPageHeader 
      title="Aanleveren" 
      subtitle="Lever documenten of meldingen aan bij TecqGroep voor verwerking in uw dossier." 
    />

    <!-- Form -->
    <section class="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
      
      <!-- Toelichting -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Toelichting</label>
        <textarea
          v-model="toelichting"
          rows="4"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
          placeholder="Beschrijf wat u wilt aanleveren of melden. Bijv: Er is een nieuw personeelshandboek vastgesteld. Graag beoordelen wat dit betekent voor de lopende plaatsingen."
        ></textarea>
      </div>

      <!-- Soort -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Soort</label>
        <div class="relative">
          <select
            v-model="soort"
            class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary pr-10"
          >
            <option v-for="option in soortOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <ChevronDown :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <!-- Gekoppeld aan -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Gekoppeld aan</label>
        <div class="relative">
          <select
            v-model="gekoppeldAan"
            class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary pr-10"
          >
            <option v-for="option in gekoppeldAanOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <ChevronDown :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <!-- Medewerker selection (conditional) -->
      <div v-if="gekoppeldAan === 'medewerkers'" class="medewerker-dropdown">
        <label class="block text-sm font-medium text-gray-700 mb-2">Selecteer medewerker(s)</label>
        
        <!-- Selected pills -->
        <div v-if="selectedMedewerkers.length > 0" class="flex flex-wrap gap-2 mb-2">
          <span
            v-for="id in selectedMedewerkers"
            :key="id"
            class="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
          >
            {{ getMedewerkerName(id) }}
            <button @click="toggleMedewerker(id)" class="hover:bg-primary/20 rounded-full p-0.5">
              <X :size="12" />
            </button>
          </span>
        </div>
        
        <!-- Search input -->
        <div class="relative">
          <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            v-model="medewerkerSearchQuery"
            type="text"
            placeholder="Zoek medewerker..."
            class="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            @focus="showMedewerkerDropdown = true"
          />
        </div>
        
        <!-- Dropdown list -->
        <div
          v-if="showMedewerkerDropdown"
          class="mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto"
        >
          <button
            v-for="m in filteredMedewerkers"
            :key="m.id"
            class="w-full flex items-center justify-between px-3 py-2 text-left text-sm hover:bg-gray-50 cursor-pointer"
            @click="toggleMedewerker(m.id)"
          >
            <div>
              <span class="font-medium text-gray-900">{{ m.name }}</span>
              <span class="text-gray-500 ml-2">{{ m.function }}</span>
            </div>
            <Check v-if="isMedewerkerSelected(m.id)" :size="16" class="text-primary" />
          </button>
          <div v-if="filteredMedewerkers.length === 0" class="px-3 py-2 text-sm text-gray-500">
            Geen medewerkers gevonden
          </div>
        </div>
      </div>

      <!-- Bestand toevoegen -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-4">Bestand toevoegen</label>
        <div class="flex items-center gap-3">
          <label class="cursor-pointer">
            <span class="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
              Bestand kiezen
            </span>
            <input
              type="file"
              class="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              @change="handleFileSelect"
            />
          </label>
          <span v-if="selectedFile" class="text-sm text-gray-700 flex items-center gap-2">
            {{ selectedFile.name }}
            <button @click="clearFile" class="text-gray-400 hover:text-gray-600">
              <X :size="16" />
            </button>
          </span>
          <span v-else class="text-sm text-gray-500">Geen bestand gekozen</span>
        </div>
        <p class="text-xs text-gray-400 mt-5">PDF, DOC, DOCX, XLS, XLSX (max 10MB)</p>
      </div>

      <!-- Submit button -->
      <div class="pt-4 border-t border-gray-100">
        <PButton
          variant="primary"
          :disabled="!isFormValid"
          @click="handleSubmit"
        >
          <Upload :size="16" />
          Aanleveren
        </PButton>
      </div>
    </section>
  </div>
</template>
