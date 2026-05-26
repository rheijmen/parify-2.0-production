<script setup lang="ts">
import { ref } from 'vue'
import { mockUsers } from '@/mock/users'
import type { UserRole } from '@/types/roles'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PTag from '@/components/ui/PTag.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import PModal from '@/components/modals/PModal.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'
import { UserPlus, Pencil, Trash2 } from 'lucide-vue-next'

interface LocalUser {
  id: string
  name: string
  email: string
  role: UserRole
  company: 'maintec' | 'tecforce' | '-'
  lastLoginDaysAgo: number
}

const users = ref<LocalUser[]>(
  mockUsers.map((u, i) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    company: u.company ?? '-',
    lastLoginDaysAgo: [0, 1, 2, 3, 5, 0, 1, 4, 7, 14, 0, 2, 3, 6][i] ?? 0,
  }))
)

const showModal = ref(false)
const editingUser = ref<LocalUser | null>(null)

const formName = ref('')
const formEmail = ref('')
const formRole = ref('')
const formCompany = ref('')

const roleOptions = [
  { value: 'owner', label: 'Eigenaar' },
  { value: 'director', label: 'Directie' },
  { value: 'hr-admin', label: 'Beheerder' },
  { value: 'team-manager', label: 'Teammanager' },
  { value: 'am', label: 'Accountmanager' },
]

const companyOptions = [
  { value: '-', label: 'Holding (geen label)' },
  { value: 'maintec', label: 'Maintec' },
  { value: 'tecforce', label: 'Tecforce' },
]

// Rol is een categorie (geen status), dus PTag in plaats van een
// gekleurde PBadge. Eén stijl voor alle rollen voorkomt willekeurige
// kleurassociatie ("Beheerder is groen, Accountmanager is blauw" zegt
// niets functioneels en stoort de scanbaarheid).
const roleLabel: Record<string, string> = {
  'platform-admin': 'Platform Admin',
  'system-admin': 'System Admin',
  'owner': 'Eigenaar',
  'director': 'Directie',
  'hr-admin': 'Beheerder',
  'team-manager': 'Teammanager',
  'am': 'Accountmanager',
  'customer-admin': 'Klantcontactpersoon',
  'customer-user': 'Klant-gebruiker',
  'customer-signer': 'Klant-tekenbevoegd',
}

const columns: Column[] = [
  { key: 'name', label: 'Naam', sortable: true },
  { key: 'company', label: 'Groep', sortable: true, width: '140px' },
  { key: 'email', label: 'E-mail', sortable: true },
  { key: 'role', label: 'Systeem rol', sortable: true, width: '180px' },
]

const companyLabel = (c: string) => {
  if (c === 'maintec') return 'Maintec'
  if (c === 'tecforce') return 'Tecforce'
  return 'TecqGroep'
}

function openAddModal() {
  editingUser.value = null
  formName.value = ''
  formEmail.value = ''
  formRole.value = ''
  formCompany.value = ''
  showModal.value = true
}

function openEditModal(user: LocalUser) {
  editingUser.value = user
  formName.value = user.name
  formEmail.value = user.email
  formRole.value = user.role
  formCompany.value = user.company
  showModal.value = true
}

function saveUser() {
  if (!formName.value || !formEmail.value || !formRole.value || !formCompany.value) return

  if (editingUser.value) {
    const idx = users.value.findIndex(u => u.id === editingUser.value!.id)
    if (idx >= 0) {
      users.value[idx] = {
        ...users.value[idx],
        name: formName.value,
        email: formEmail.value,
        role: formRole.value as UserRole,
        company: formCompany.value as 'maintec' | 'tecforce' | '-',
      }
    }
  } else {
    users.value.push({
      id: `u-new-${Date.now()}`,
      name: formName.value,
      email: formEmail.value,
      role: formRole.value as UserRole,
      company: formCompany.value as 'maintec' | 'tecforce' | '-',
      lastLoginDaysAgo: -1,
    })
  }
  showModal.value = false
}

function deleteUser(id: string) {
  users.value = users.value.filter(u => u.id !== id)
}

function lastLoginLabel(days: number) {
  if (days < 0) return 'Nog niet ingelogd'
  if (days === 0) return 'Laatste login: vandaag'
  if (days === 1) return 'Laatste login: 1 dag geleden'
  return `Laatste login: ${days} dagen geleden`
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader
      title="TecqGroep gebruikersbeheer"
      subtitle="Gebruikers aanmaken en beheren"
    >
      <template #actions>
        <PButton variant="primary" @click="openAddModal">
          <UserPlus :size="16" />
          Voeg medewerker toe
        </PButton>
      </template>
    </PPageHeader>

    <PDataTable
      :columns="columns"
      :rows="users"
      empty-message="Geen gebruikers gevonden."
    >
      <template #cell-name="{ row }">
        <div>
          <span class="font-medium text-gray-900">{{ row.name }}</span>
          <p class="text-xs text-gray-400 mt-0.5">{{ lastLoginLabel(row.lastLoginDaysAgo) }}</p>
        </div>
      </template>
      <template #cell-company="{ row }">
        <span class="text-gray-500">{{ companyLabel(row.company) }}</span>
      </template>
      <template #cell-email="{ row }">
        <span class="text-gray-500">{{ row.email }}</span>
      </template>
      <template #cell-role="{ row }">
        <PTag :label="roleLabel[row.role] ?? row.role" />
      </template>
      <template #actions="{ row }">
        <div class="flex items-center gap-3">
          <PButton variant="link" @click.stop="openEditModal(row as LocalUser)">
            <Pencil :size="14" />
            Wijzig
          </PButton>
          <PButton
            variant="link"
            class="!text-danger hover:!text-red-700"
            @click.stop="deleteUser(row.id)"
          >
            <Trash2 :size="14" />
            Verwijder
          </PButton>
        </div>
      </template>
    </PDataTable>

    <PModal
      :open="showModal"
      :title="editingUser ? 'Medewerker wijzigen' : 'Voeg medewerker toe'"
      max-width="md"
      @close="showModal = false"
    >
      <div class="space-y-4">
        <PFormField label="Naam" required>
          <PInput v-model="formName" placeholder="Volledige naam" />
        </PFormField>
        <PFormField label="Email" required>
          <PInput v-model="formEmail" type="email" placeholder="email@voorbeeld.nl" />
        </PFormField>
        <PFormField label="Rol" required>
          <PSelect v-model="formRole" :options="roleOptions" placeholder="Selecteer rol..." />
        </PFormField>
        <PFormField label="Bedrijf" required>
          <PSelect v-model="formCompany" :options="companyOptions" placeholder="Selecteer bedrijf..." />
        </PFormField>
      </div>
      <template #footer>
        <div class="flex justify-end gap-3">
          <PButton variant="secondary" @click="showModal = false">Annuleren</PButton>
          <PButton variant="primary" @click="saveUser">{{ editingUser ? 'Opslaan' : 'Toevoegen' }}</PButton>
        </div>
      </template>
    </PModal>
  </div>
</template>
