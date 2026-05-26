<script setup lang="ts">
import { computed, ref } from 'vue'
import { mockUsers } from '@/mock/users'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PDataTable from '@/components/tables/PDataTable.vue'
import PTableFilters from '@/components/tables/PTableFilters.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PTag from '@/components/ui/PTag.vue'
import PCompanyTag from '@/components/ui/PCompanyTag.vue'

/**
 * Globaal Gebruikersbeheer — cross-tenant overzicht.
 *
 * Refactored naar het canonieke list-pattern:
 *   - PPageHeader voor de title/subtitle
 *   - PTableFilters voor de zoekbalk
 *   - PDataTable voor de tabel met sortable headers
 *   - PTag voor rol-labels (categorie, géén status) zodat de
 *     mix van success/warning/danger/info-badges weg is. Status
 *     "Actief" houdt z'n echte success-PBadge omdat dát wél een
 *     status uitdrukt.
 */

const searchQuery = ref('')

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

const filteredUsers = computed(() => {
  if (!searchQuery.value) return mockUsers
  const q = searchQuery.value.toLowerCase()
  return mockUsers.filter(
    u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  )
})

const tableRows = computed(() =>
  filteredUsers.value.map(u => ({
    id: u.id,
    name: u.name,
    initials: u.initials,
    email: u.email,
    company: u.company,
    role: roleLabel[u.role] ?? u.role,
  }))
)

const columns = [
  { key: 'name', label: 'Naam', sortable: true },
  { key: 'email', label: 'E-mail', sortable: true },
  { key: 'company', label: 'Tenant', sortable: true },
  { key: 'role', label: 'Rol', sortable: true },
  { key: 'status', label: 'Status' },
] as const

const companyLabel = (c?: string) => {
  if (c === 'maintec') return 'Maintec'
  if (c === 'tecforce') return 'Tecforce'
  return 'TecqGroep'
}
</script>

<template>
  <div>
    <PPageHeader
      title="Globaal gebruikersbeheer"
      subtitle="Cross-tenant overzicht van alle gebruikers op het platform"
    />

    <PTableFilters
      v-model:search="searchQuery"
      search-placeholder="Zoek op naam of e-mail..."
    />

    <PDataTable :columns="columns" :rows="tableRows" empty-message="Geen gebruikers gevonden">
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span class="text-xs font-medium text-white">{{ row.initials }}</span>
          </div>
          <span class="text-sm font-medium text-gray-900">{{ row.name }}</span>
        </div>
      </template>

      <template #cell-email="{ row }">
        <span class="text-sm text-gray-600">{{ row.email }}</span>
      </template>

      <template #cell-company="{ row }">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">TecqGroep</span>
          <PCompanyTag v-if="row.company" :company="row.company">{{ companyLabel(row.company) }}</PCompanyTag>
          <span v-else class="text-xs text-gray-400">— holding</span>
        </div>
      </template>

      <template #cell-role="{ row }">
        <PTag :label="row.role" />
      </template>

      <template #cell-status>
        <PBadge variant="success" label="Actief" icon="active" />
      </template>
    </PDataTable>
  </div>
</template>
