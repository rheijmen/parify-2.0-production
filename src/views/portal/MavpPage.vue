<script setup lang="ts">
import { computed, ref } from 'vue'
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

// Build M-AVP list from scenario employees
const mavpList = computed(() => {
  const employees = getEmployees(demoStore.scenario)
  return employees.filter(e => e.mavpStatus)
})

// Empty state
const isEmpty = computed(() => mavpList.value.length === 0)

// Format dateOfBirth (DD-MM-YYYY or similar) to DD-MM-'YY
function formatBirthDate(dateStr: string): string {
  if (!dateStr) return ''
  // Handle format like "12-07-1989"
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    // If year is first (YYYY-MM-DD)
    if (parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-'${parts[0].slice(-2)}`
    }
    // If year is last (DD-MM-YYYY)
    return `${parts[0]}-${parts[1]}-'${parts[2].slice(-2)}`
  }
  return dateStr
}

// Status styling
function getStatusStyle(status: string) {
  const styles: Record<string, { bg: string; text: string }> = {
    'getekend': { bg: 'bg-green-50', text: 'text-green-700' },
    'niet-getekend': { bg: 'bg-orange-50', text: 'text-orange-700' },
    'niet-geopend': { bg: 'bg-gray-50', text: 'text-gray-600' },
  }
  return styles[status] || { bg: 'bg-gray-50', text: 'text-gray-600' }
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    'getekend': 'Getekend',
    'niet-getekend': 'Niet getekend',
    'niet-geopend': 'Niet geopend',
  }
  return labels[status] || status
}

function goToDetail(id: string) {
  router.push(`/portal/medewerker/${id}`)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header with Archive Toggle -->
    <div class="flex items-center justify-between">
      <PPageHeader title="M-AVP" subtitle="Medewerker Arbeidsvoorwaardenprofielen" />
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
      <p class="text-gray-600">Geen M-AVPs beschikbaar</p>
    </section>

    <!-- M-AVP Table -->
    <section v-else class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-100 bg-gray-50">
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">M-AVP</th>
            <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">Status</th>
            <th class="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-400">Actie</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="m in mavpList" :key="m.id" class="hover:bg-gray-50 transition-colors">
            <!-- M-AVP Column - Two Lines -->
            <td class="px-6 py-4">
              <div class="cursor-pointer" @click="goToDetail(m.id)">
                <p class="font-semibold text-gray-900">{{ m.name }} ({{ formatBirthDate(m.dateOfBirth) }}) {{ m.function }}</p>
                <p class="text-xs text-gray-500 mt-0.5">M-AVP v{{ m.mavpVersion || '1.0' }}</p>
              </div>
            </td>
            <!-- Status Column -->
            <td class="px-6 py-4">
              <span :class="['inline-block px-3 py-1 rounded-full text-xs font-medium', getStatusStyle(m.mavpStatus || '').bg, getStatusStyle(m.mavpStatus || '').text]">
                {{ statusLabel(m.mavpStatus || '') }}
              </span>
            </td>
            <!-- Action Column -->
            <td class="px-6 py-4 text-right">
              <PButton 
                variant="secondary" 
                size="sm"
                @click="goToDetail(m.id)"
                class="inline-flex items-center gap-2"
              >
                <Eye :size="16" />
                Openen
              </PButton>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
