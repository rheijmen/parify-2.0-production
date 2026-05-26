<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { X, Edit2, Check, Users } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import PButton from '@/components/ui/PButton.vue'

interface Props {
  open: boolean
  userName: string
  userEmail: string
  userRole: string
  isAdmin?: boolean
  isLastAdmin?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isAdmin: false,
  isLastAdmin: false,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'save': [data: { name: string; email: string; role?: string }]
  'logout': []
}>()

const router = useRouter()

// Editable fields
const editName = ref(props.userName)
const editEmail = ref(props.userEmail)
const editRole = ref(props.userRole)
const editingField = ref<'name' | 'email' | 'role' | null>(null)

// Show guardrail error
const showGuardrailError = ref(false)

// Role options
const roleOptions = [
  { value: 'Klant-gebruiker', label: 'Klant-gebruiker' },
  { value: 'Klant-admin', label: 'Klant-admin' },
]

// Is current role admin?
const isCurrentRoleAdmin = computed(() => 
  props.userRole === 'Klant-admin' || props.userRole === 'Accountmanager'
)

// Watchers to sync prop changes
watch(() => props.userName, (val) => { editName.value = val })
watch(() => props.userEmail, (val) => { editEmail.value = val })
watch(() => props.userRole, (val) => { editRole.value = val })

function startEdit(editField: 'name' | 'email' | 'role') {
  showGuardrailError.value = false
  editingField.value = editField
}

function cancelEdit() {
  editingField.value = null
  editName.value = props.userName
  editEmail.value = props.userEmail
  editRole.value = props.userRole
  showGuardrailError.value = false
}

function saveField(field: 'name' | 'email' | 'role') {
  // Check guardrail for role change
  if (field === 'role' && props.isLastAdmin && editRole.value !== 'Klant-admin') {
    showGuardrailError.value = true
    editRole.value = props.userRole
    return
  }
  
  emit('save', { 
    name: editName.value, 
    email: editEmail.value,
    role: field === 'role' ? editRole.value : undefined
  })
  editingField.value = null
  showGuardrailError.value = false
}

function goToGebruikersbeheer() {
  emit('update:open', false)
  router.push('/portal/gebruikersbeheer')
}

function handleLogout() {
  emit('logout')
  emit('update:open', false)
}

function close() {
  emit('update:open', false)
  editingField.value = null
  showGuardrailError.value = false
  cancelEdit()
}
</script>

<template>
  <!-- Modal Overlay -->
  <div v-if="open" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <!-- Modal Card -->
    <div class="bg-white rounded-lg shadow-xl w-full max-w-md space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900">Mijn profiel</h2>
        <button
          @click="close"
          class="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors cursor-pointer"
        >
          <X :size="20" />
        </button>
      </div>

      <!-- Content -->
      <div class="px-6 space-y-4">
        <!-- Name field -->
        <div class="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg">
          <div class="flex-1">
            <p class="text-xs text-gray-500 uppercase tracking-wide">Naam</p>
            <input
              v-if="editingField === 'name'"
              v-model="editName"
              type="text"
              class="mt-1 text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              autofocus
            />
            <p v-else class="mt-1 text-sm font-medium text-gray-900">{{ editName }}</p>
          </div>
          <div v-if="editingField === 'name'" class="flex gap-1">
            <button
              @click="saveField('name')"
              class="p-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors cursor-pointer"
            >
              <Check :size="16" />
            </button>
            <button
              @click="cancelEdit"
              class="p-2 rounded-lg bg-gray-300 text-gray-700 hover:bg-gray-400 transition-colors cursor-pointer"
            >
              <X :size="16" />
            </button>
          </div>
          <button
            v-else
            @click="startEdit('name')"
            class="p-2 rounded-lg text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <Edit2 :size="16" />
          </button>
        </div>

        <!-- Email field -->
        <div class="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg">
          <div class="flex-1">
            <p class="text-xs text-gray-500 uppercase tracking-wide">E-mailadres</p>
            <input
              v-if="editingField === 'email'"
              v-model="editEmail"
              type="email"
              class="mt-1 text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              autofocus
            />
            <p v-else class="mt-1 text-sm font-medium text-gray-900">{{ editEmail }}</p>
          </div>
          <div v-if="editingField === 'email'" class="flex gap-1">
            <button
              @click="saveField('email')"
              class="p-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors cursor-pointer"
            >
              <Check :size="16" />
            </button>
            <button
              @click="cancelEdit"
              class="p-2 rounded-lg bg-gray-300 text-gray-700 hover:bg-gray-400 transition-colors cursor-pointer"
            >
              <X :size="16" />
            </button>
          </div>
          <button
            v-else
            @click="startEdit('email')"
            class="p-2 rounded-lg text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <Edit2 :size="16" />
          </button>
        </div>

        <!-- Role field (editable) -->
        <div class="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg">
          <div class="flex-1">
            <p class="text-xs text-gray-500 uppercase tracking-wide">Rol</p>
            <select
              v-if="editingField === 'role'"
              v-model="editRole"
              class="mt-1 text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="opt in roleOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <p v-else class="mt-1 text-sm font-medium text-gray-900">{{ userRole }}</p>
          </div>
          <div v-if="editingField === 'role'" class="flex gap-1">
            <button
              @click="saveField('role')"
              class="p-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors cursor-pointer"
            >
              <Check :size="16" />
            </button>
            <button
              @click="cancelEdit"
              class="p-2 rounded-lg bg-gray-300 text-gray-700 hover:bg-gray-400 transition-colors cursor-pointer"
            >
              <X :size="16" />
            </button>
          </div>
          <button
            v-else
            @click="startEdit('role')"
            class="p-2 rounded-lg text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <Edit2 :size="16" />
          </button>
        </div>

        <!-- Guardrail error message -->
        <div v-if="showGuardrailError" class="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-sm text-red-700">
            Er moet minimaal 1 klant-admin actief blijven.
          </p>
        </div>

        <!-- Gebruikersbeheer link (only for admins) -->
        <button
          v-if="isAdmin || isCurrentRoleAdmin"
          @click="goToGebruikersbeheer"
          class="w-full flex items-center gap-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer text-left"
        >
          <Users :size="18" class="text-blue-600" />
          <div>
            <p class="text-sm font-medium text-blue-900">Gebruikersbeheer</p>
            <p class="text-xs text-blue-600">Gebruikers uitnodigen, rollen wijzigen</p>
          </div>
        </button>
      </div>

      <!-- Footer -->
      <div class="px-6 pb-6 flex justify-between gap-3">
        <PButton variant="ghost" class="text-red-600 hover:bg-red-50" @click="handleLogout">
          Uitloggen
        </PButton>
        <PButton variant="secondary" @click="close">Sluiten</PButton>
      </div>
    </div>
  </div>
</template>
