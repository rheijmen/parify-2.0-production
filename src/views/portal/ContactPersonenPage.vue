<script setup lang="ts">
import { ref } from 'vue'
import { mockClientContacts } from '@/mock/client-portal'
import type { ClientContact } from '@/types'
import { Pencil, Trash2 } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PTag from '@/components/ui/PTag.vue'
import PButton from '@/components/ui/PButton.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import PModal from '@/components/modals/PModal.vue'
import PConfirmDialog from '@/components/modals/PConfirmDialog.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'

const contacts = ref<ClientContact[]>([...mockClientContacts])

const modalOpen = ref(false)
const editingContact = ref<ClientContact | null>(null)

const formName = ref('')
const formEmail = ref('')
const formRole = ref<'customer-admin' | 'customer-signer' | 'customer-user'>('customer-user')

const confirmOpen = ref(false)
const contactToDelete = ref<ClientContact | null>(null)
const deleteAlertMessage = ref('')

const roleOptions = [
  { value: 'customer-admin', label: 'Beheerder' },
  { value: 'customer-signer', label: 'Tekenbevoegd' },
  { value: 'customer-user', label: 'Gebruiker' },
]

const roleLabel: Record<ClientContact['role'], string> = {
  'customer-admin': 'Beheerder',
  'customer-signer': 'Tekenbevoegd',
  'customer-user': 'Gebruiker',
}

const columns: Column[] = [
  { key: 'name', label: 'Naam', sortable: true },
  { key: 'email', label: 'E-mail', sortable: true },
  { key: 'role', label: 'Rol', sortable: true },
]

function openAddModal() {
  editingContact.value = null
  formName.value = ''
  formEmail.value = ''
  formRole.value = 'customer-user'
  modalOpen.value = true
}

function openEditModal(contact: ClientContact) {
  editingContact.value = contact
  formName.value = contact.name
  formEmail.value = contact.email
  formRole.value = contact.role
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

function saveContact() {
  if (editingContact.value) {
    const idx = contacts.value.findIndex(c => c.id === editingContact.value!.id)
    if (idx !== -1) {
      contacts.value[idx] = {
        ...contacts.value[idx],
        name: formName.value,
        email: formEmail.value,
        role: formRole.value as ClientContact['role'],
      }
    }
  } else {
    contacts.value.push({
      id: `cc-${Date.now()}`,
      customerId: 'c-001',
      name: formName.value,
      email: formEmail.value,
      phone: '',
      role: formRole.value as ClientContact['role'],
      isActive: true,
    })
  }
  closeModal()
}

function requestDelete(contact: ClientContact) {
  if (contacts.value.length === 1) {
    deleteAlertMessage.value = 'U kunt de laatste contactpersoon niet verwijderen'
    return
  }
  deleteAlertMessage.value = ''
  contactToDelete.value = contact
  confirmOpen.value = true
}

function confirmDelete() {
  if (contactToDelete.value) {
    contacts.value = contacts.value.filter(c => c.id !== contactToDelete.value!.id)
    contactToDelete.value = null
  }
  confirmOpen.value = false
}

function cancelDelete() {
  contactToDelete.value = null
  confirmOpen.value = false
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader
      title="Contactpersonen"
      subtitle="Beheer contactpersonen en rollen"
    >
      <template #actions>
        <PButton variant="primary" @click="openAddModal">
          Contactpersoon toevoegen
        </PButton>
      </template>
    </PPageHeader>

    <div
      v-if="deleteAlertMessage"
      class="bg-danger-light text-danger rounded-lg px-4 py-3 text-sm"
    >
      {{ deleteAlertMessage }}
    </div>

    <PDataTable
      :columns="columns"
      :rows="contacts"
      empty-message="Geen contactpersonen gevonden."
    >
      <template #cell-name="{ value }">
        <span class="font-medium text-gray-900">{{ value }}</span>
      </template>
      <template #cell-email="{ value }">
        <span class="text-gray-500">{{ value }}</span>
      </template>
      <template #cell-role="{ value }">
        <PTag :label="roleLabel[value as ClientContact['role']]" />
      </template>
      <template #actions="{ row }">
        <div class="flex items-center gap-3">
          <PButton variant="link" @click.stop="openEditModal(row as ClientContact)">
            <Pencil :size="14" />
            Wijzig
          </PButton>
          <PButton
            variant="link"
            class="!text-danger hover:!text-red-700"
            @click.stop="requestDelete(row as ClientContact)"
          >
            <Trash2 :size="14" />
            Verwijder
          </PButton>
        </div>
      </template>
    </PDataTable>

    <PModal
      :open="modalOpen"
      :title="editingContact ? 'Contactpersoon wijzigen' : 'Contactpersoon toevoegen'"
      @close="closeModal"
    >
      <div class="space-y-4">
        <PFormField label="Naam" :required="true">
          <PInput v-model="formName" placeholder="Volledige naam" />
        </PFormField>
        <PFormField label="E-mail" :required="true">
          <PInput v-model="formEmail" type="email" placeholder="emailadres@bedrijf.nl" />
        </PFormField>
        <PFormField label="Rol" :required="true">
          <PSelect v-model="formRole" :options="roleOptions" />
        </PFormField>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-3">
          <PButton variant="secondary" @click="closeModal">Annuleren</PButton>
          <PButton variant="primary" @click="saveContact">Opslaan</PButton>
        </div>
      </template>
    </PModal>

    <PConfirmDialog
      :open="confirmOpen"
      title="Contactpersoon verwijderen"
      :message="contactToDelete ? `Weet je zeker dat je ${contactToDelete.name} wilt verwijderen?` : ''"
      confirm-label="Verwijderen"
      cancel-label="Annuleren"
      variant="danger"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
