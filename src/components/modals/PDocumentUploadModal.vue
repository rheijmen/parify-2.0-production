<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useMockDataStore } from '@/stores/mock-data'
import { useAuthStore } from '@/stores/auth'
import PModal from './PModal.vue'
import PButton from '@/components/ui/PButton.vue'
import { Upload, FileText, X, Check } from 'lucide-vue-next'

const ui = useUiStore()
const mockStore = useMockDataStore()
const auth = useAuthStore()

const isOpen = computed(() => ui.activeModal === 'document-upload')

// Form state
const selectedFile = ref<File | null>(null)
const category = ref<'arbeidsvoorwaarden' | 'medewerker' | 'anders' | null>(null)
const selectedEmployees = ref<string[]>([])
const toelichting = ref('')
const isDragOver = ref(false)
const isUploading = ref(false)
const uploadComplete = ref(false)

// Pre-select employee if passed via modalData
watch(isOpen, (open) => {
  if (open && ui.modalData.preSelectedEmployeeId) {
    category.value = 'medewerker'
    selectedEmployees.value = [ui.modalData.preSelectedEmployeeId as string]
  }
})

// Medewerkers voor searchable dropdown
const employees = computed(() => mockStore.employeeDossiers)
const employeeSearch = ref('')
const employeeDropdownOpen = ref(false)

const filteredEmployees = computed(() => {
  const q = employeeSearch.value.toLowerCase().trim()
  if (!q) return employees.value
  return employees.value.filter(e =>
    e.workerName.toLowerCase().includes(q) ||
    e.workerFunction.toLowerCase().includes(q)
  )
})

const selectedEmployeesLabel = computed(() => {
  if (selectedEmployees.value.length === 0) return ''
  if (selectedEmployees.value.length === employees.value.length) return 'Alle medewerkers'
  if (selectedEmployees.value.length === 1) {
    const emp = employees.value.find(e => e.id === selectedEmployees.value[0])
    return emp ? `${emp.workerName} — ${emp.workerFunction}` : ''
  }
  return `${selectedEmployees.value.length} medewerkers geselecteerd`
})

const allSelected = computed(() => 
  employees.value.length > 0 && selectedEmployees.value.length === employees.value.length
)

function toggleEmployee(id: string) {
  const idx = selectedEmployees.value.indexOf(id)
  if (idx === -1) {
    selectedEmployees.value.push(id)
  } else {
    selectedEmployees.value.splice(idx, 1)
  }
}

function toggleSelectAll() {
  if (allSelected.value) {
    selectedEmployees.value = []
  } else {
    selectedEmployees.value = employees.value.map(e => e.id)
  }
}

// Validatie
const isValid = computed(() => {
  if (!selectedFile.value || !category.value) return false
  if (category.value === 'medewerker' && selectedEmployees.value.length === 0) return false
  if (category.value === 'anders' && !toelichting.value.trim()) return false
  return true
})

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  isDragOver.value = true
}

function handleDragLeave() {
  isDragOver.value = false
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  isDragOver.value = false
  const file = e.dataTransfer?.files[0]
  if (file && isAllowedFile(file)) {
    selectedFile.value = file
  }
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file && isAllowedFile(file)) {
    selectedFile.value = file
  }
}

function isAllowedFile(file: File): boolean {
  const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
  const extensions = ['.pdf', '.xlsx', '.docx', '.txt']
  return allowed.includes(file.type) || extensions.some(ext => file.name.toLowerCase().endsWith(ext))
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function removeFile() {
  selectedFile.value = null
}

async function handleUpload() {
  if (!isValid.value || !selectedFile.value || !category.value) return

  isUploading.value = true

  // Simuleer upload delay
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Voeg toe aan mock store
  mockStore.addCustomerUpload({
    customerId: auth.currentUser?.customerOrgId ?? 'c-001',
    fileName: selectedFile.value.name,
    fileSize: formatFileSize(selectedFile.value.size),
    category: category.value,
    employeeIds: category.value === 'medewerker' ? selectedEmployees.value : undefined,
    toelichting: category.value === 'anders' ? toelichting.value : undefined,
  })

  isUploading.value = false
  uploadComplete.value = true
}

function closeAndReset() {
  ui.closeModal()
  // Reset form
  selectedFile.value = null
  category.value = null
  selectedEmployees.value = []
  toelichting.value = ''
  uploadComplete.value = false
}
</script>

<template>
  <PModal
    :open="isOpen"
    title="Document uploaden"
    max-width="lg"
    @close="closeAndReset"
  >
    <!-- Upload complete state -->
    <div v-if="uploadComplete" class="py-8 text-center">
      <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Check class="w-6 h-6 text-green-600" />
      </div>
      <h3 class="text-lg font-semibold text-gray-900 mb-2">Document verstuurd</h3>
      <p class="text-sm text-gray-600">Wordt opgepakt door je accountmanager.</p>
    </div>

    <!-- Upload form -->
    <div v-else class="space-y-6">
      <!-- Drop zone -->
      <div
        :class="[
          'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
          isDragOver ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-gray-400',
          selectedFile ? 'bg-gray-50' : ''
        ]"
        @dragover="handleDragOver"
        @dragleave="handleDragLeave"
        @drop="handleDrop"
        @click="($refs.fileInput as HTMLInputElement)?.click()"
      >
        <input
          ref="fileInput"
          type="file"
          accept=".pdf,.xlsx,.docx,.txt"
          class="hidden"
          @change="handleFileSelect"
        />

        <template v-if="selectedFile">
          <div class="flex items-center justify-center gap-3">
            <FileText class="w-8 h-8 text-primary" />
            <div class="text-left">
              <p class="font-medium text-gray-900">{{ selectedFile.name }}</p>
              <p class="text-sm text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
            </div>
            <button
              type="button"
              class="ml-2 p-1 rounded hover:bg-gray-200 transition-colors"
              @click.stop="removeFile"
            >
              <X class="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </template>
        <template v-else>
          <Upload class="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p class="text-sm text-gray-600">
            <span class="text-primary font-medium">Klik om te uploaden</span>
            of sleep een bestand hierheen
          </p>
          <p class="text-xs text-gray-400 mt-1">PDF, XLSX, DOCX of TXT</p>
        </template>
      </div>

      <!-- Category selection -->
      <fieldset>
        <legend class="text-sm font-medium text-gray-700 mb-3">
          Waar heeft deze upload betrekking op?
        </legend>
        <div class="space-y-2">
          <label class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              v-model="category"
              type="radio"
              value="medewerker"
              class="w-4 h-4 text-primary"
            />
            <span class="text-sm text-gray-700">Specifieke medewerker(s)</span>
          </label>
          <label class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              v-model="category"
              type="radio"
              value="arbeidsvoorwaarden"
              class="w-4 h-4 text-primary"
            />
            <span class="text-sm text-gray-700">Arbeidsvoorwaarden</span>
          </label>
          <label class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              v-model="category"
              type="radio"
              value="anders"
              class="w-4 h-4 text-primary"
            />
            <span class="text-sm text-gray-700">Anders</span>
          </label>
        </div>
      </fieldset>

      <!-- Multi-select employee dropdown -->
      <div v-if="category === 'medewerker'">
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Selecteer medewerker(s)
        </label>
        <div class="relative">
          <!-- Trigger -->
          <div
            class="w-full flex items-center gap-2 px-3 py-2 border rounded-lg text-sm bg-white cursor-pointer transition-colors"
            :class="employeeDropdownOpen ? 'border-primary ring-1 ring-primary' : 'border-gray-300'"
            @click="employeeDropdownOpen = !employeeDropdownOpen"
          >
            <span :class="selectedEmployeesLabel ? 'text-gray-900' : 'text-gray-400'" class="flex-1">
              {{ selectedEmployeesLabel || 'Kies medewerker(s)...' }}
            </span>
            <svg class="w-4 h-4 text-gray-400 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </div>

          <!-- Dropdown with checkboxes -->
          <div
            v-if="employeeDropdownOpen"
            class="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
          >
            <!-- Search -->
            <div class="p-2 border-b border-gray-100">
              <input
                v-model="employeeSearch"
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-md outline-none focus:border-primary"
                placeholder="Zoek op naam of functie..."
              />
            </div>
            
            <!-- Select all -->
            <label class="flex items-center gap-3 px-3 py-2 border-b border-gray-100 cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                :checked="allSelected"
                class="w-4 h-4 text-primary rounded"
                @change="toggleSelectAll"
              />
              <span class="text-sm font-medium text-gray-900">Selecteer alle</span>
            </label>

            <!-- Employee list -->
            <ul class="max-h-48 overflow-y-auto">
              <li v-if="filteredEmployees.length === 0" class="px-3 py-2 text-sm text-gray-400">
                Geen medewerkers gevonden
              </li>
              <li
                v-for="emp in filteredEmployees"
                :key="emp.id"
              >
                <label class="flex items-center gap-3 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    :checked="selectedEmployees.includes(emp.id)"
                    class="w-4 h-4 text-primary rounded"
                    @change="toggleEmployee(emp.id)"
                  />
                  <span class="text-gray-700">{{ emp.workerName }} — {{ emp.workerFunction }}</span>
                </label>
              </li>
            </ul>

            <!-- Done button -->
            <div class="p-2 border-t border-gray-100">
              <button
                type="button"
                class="w-full px-3 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary/90"
                @click="employeeDropdownOpen = false"
              >
                Klaar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="category === 'anders'">
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Toelichting
        </label>
        <textarea
          v-model="toelichting"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
          placeholder="Waar gaat dit document over?"
        />
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between pt-4 border-t border-gray-100">
        <p class="text-xs text-gray-500 max-w-[200px]">
          Dit document wordt behandeld door jouw accountmanager.
        </p>
        <div class="flex items-center gap-3">
          <PButton variant="secondary" @click="closeAndReset">
            Annuleren
          </PButton>
          <PButton
            variant="primary"
            :disabled="!isValid || isUploading"
            @click="handleUpload"
          >
            {{ isUploading ? 'Uploaden...' : 'Uploaden' }}
          </PButton>
        </div>
      </div>
    </div>
  </PModal>
</template>
