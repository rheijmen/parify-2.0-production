<script setup lang="ts">
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import { Plus, Mail, Shield, User } from 'lucide-vue-next'

// Placeholder users based on ABC Metaal
const users = [
  { id: 'u-001', naam: 'Susanna Linker', email: 's.linker@abcmetaal.nl', rol: 'Gebruiker', actief: true },
  { id: 'u-002', naam: 'Bart de Vries', email: 'b.devries@abcmetaal.nl', rol: 'Beheerder', actief: true },
  { id: 'u-003', naam: 'Tonnie van Dijk', email: 'tonnie@abcmetaal.nl', rol: 'Tekenbevoegd', actief: true },
]

function rolIcon(rol: string) {
  if (rol === 'Beheerder') return Shield
  if (rol === 'Tekenbevoegd') return Mail
  return User
}

function rolClass(rol: string) {
  if (rol === 'Beheerder') return 'bg-purple-100 text-purple-800'
  if (rol === 'Tekenbevoegd') return 'bg-blue-100 text-blue-800'
  return 'bg-gray-100 text-gray-600'
}
</script>

<template>
  <div class="space-y-6">
    <PPageHeader title="Gebruikersbeheer">
      <template #actions>
        <PButton variant="primary">
          <Plus :size="16" class="mr-1" />
          Gebruiker toevoegen
        </PButton>
      </template>
    </PPageHeader>

    <section class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-100">
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Naam</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Email</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Rol</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Status</th>
            <th class="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-400">Acties</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="u in users" :key="u.id" class="hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ u.naam }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ u.email }}</td>
            <td class="px-6 py-4">
              <span :class="['inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium', rolClass(u.rol)]">
                <component :is="rolIcon(u.rol)" :size="12" />
                {{ u.rol }}
              </span>
            </td>
            <td class="px-6 py-4">
              <span v-if="u.actief" class="text-xs text-green-600">Actief</span>
              <span v-else class="text-xs text-gray-400">Inactief</span>
            </td>
            <td class="px-6 py-4 text-right">
              <PButton variant="link" size="sm">Bewerken</PButton>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
