<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDemoControlStore } from '@/stores/demo-control'
import { getEmployees } from '@/mock/demo-scenarios'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PCheckbox from '@/components/forms/PCheckbox.vue'
import { Eye } from 'lucide-vue-next'

const router = useRouter()
const demoStore = useDemoControlStore()
const showArchive = ref(false)

// Plaatsingen: filter employees that have placement status
const plaatsingen = computed(() => {
  // For early scenarios - show empty
  if (['avp-request-open', 'avp-ready-for-signing', 'signer-action'].includes(demoStore.scenario)) {
    return []
  }
  
  const employees = getEmployees(demoStore.scenario)
  let filtered = employees.filter(e => e.placementStatus)
  
  // If showArchive is false, filter out ended placements
  if (!showArchive.value) {
    filtered = filtered.filter(e => e.placementStatus !== 'Einde plaatsing')
  }
  
  return filtered
})

// Empty state
const isEmpty = computed(() => plaatsingen.value.length === 0)

// Format dateOfBirth to DD-MM-'YY
function formatBirthDate(dateStr: string): string {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-'${parts[0].slice(-2)}`
    }
    return `${parts[0]}-${parts[1]}-'${parts[2].slice(-2)}`
  }
  return dateStr
}

// Status styling
function getStatusStyle(status: string) {
  const styles: Record<string, { bg: string; text: string }> = {
    'Plaatsing actief': { bg: 'bg-green-50', text: 'text-green-700' },
    'Start plaatsing': { bg: 'bg-blue-50', text: 'text-blue-700' },
    'Einde plaatsing': { bg: 'bg-orange-50', text: 'text-orange-700' },
    'In voorbereiding': { bg: 'bg-gray-50', text: 'text-gray-600' },
  }
  return styles[status] || { bg: 'bg-gray-50', text: 'text-gray-600' }
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

function goToDetail(id: string) {
  router.push(`/portal/medewerker/${id}`)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header with Archive Toggle -->
    <div class="flex items-center justify-between">
      <PPageHeader title="Plaatsingen" subtitle="Overzicht van alle plaatsingen" />
      <div class="flex items-center gap-2">
        <PCheckbox 
          id="show-archive"
          v-model="showArchive" 
          label="Toon archief"
        />
      </div>
    </div>

    <!-- Empty State -->
    <section v-if="isEmpty" class="bg-white rounded-lg border border-gray-200 p-12 text-center">
      <p class="text-gray-600">Geen plaatsingen gevonden.</p>
    </section>

    <!-- Plaatsingen Table -->
    <section v-else class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-100 bg-gray-50">
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Plaatsing</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Status</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Start</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Einde</th>
            <th class="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-400">Actie</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="p in plaatsingen" :key="p.id" class="hover:bg-gray-50 transition-colors">
            <!-- Plaatsing Column - Two Lines -->
            <td class="px-6 py-4">
              <div class="cursor-pointer" @click="goToDetail(p.id)">
                <p class="font-semibold text-gray-900">{{ p.name }} ({{ formatBirthDate(p.dateOfBirth) }})</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ p.function }}</p>
              </div>
            </td>
            <!-- Status Column -->
            <td class="px-6 py-4">
              <span :class="['inline-block px-3 py-1 rounded-full text-xs font-medium', getStatusStyle(p.placementStatus || '').bg, getStatusStyle(p.placementStatus || '').text]">
                {{ p.placementStatus || '-' }}
              </span>
            </td>
            <!-- Start Date Column -->
            <td class="px-6 py-4 text-sm text-gray-600">
              {{ formatDate(p.startDate) }}
            </td>
            <!-- End Date Column -->
            <td class="px-6 py-4 text-sm text-gray-600">
              {{ formatDate(p.endDate) || '-' }}
            </td>
            <!-- Action Column -->
            <td class="px-6 py-4 text-right">
              <PButton 
                variant="secondary" 
                size="sm"
                @click="goToDetail(p.id)"
                class="inline-flex items-center gap-2"
              >
                <Eye :size="16" />
                Bekijken
              </PButton>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
