<script setup lang="ts">
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PSelect from '@/components/forms/PSelect.vue'
import { allDocumentTypes } from '@/mock/document-analysis'
import type { SelectOption } from '@/components/forms/PSelect.vue'

interface ActionDef {
  label: string
}

const props = defineProps<{
  fileName: string
  fileSize: string
  detectedType: string
  suggestion: string
  primaryAction: ActionDef
  secondaryAction?: ActionDef
  impactLevel?: 'minor' | 'major'
  showEmployeeSelect?: boolean
  employees?: SelectOption[]
}>()

const emit = defineEmits<{
  'primary-action': []
  'secondary-action': []
  'save-to-dossier': []
  'update-type': [type: string]
  'link-employee': [value: string]
}>()

const documentTypeOptions = allDocumentTypes.map(t => ({ value: t, label: t }))

const localType = defineModel<string>('localType', { default: '' })
const selectedEmployee = defineModel<string>('selectedEmployee', { default: '' })
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-5 flex flex-col gap-4">
    <!-- File info header -->
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-semibold text-gray-900 truncate">{{ fileName }}</p>
        <p class="text-xs text-gray-400 mt-0.5">{{ fileSize }}</p>
      </div>

      <!-- Impact badge -->
      <PBadge
        v-if="impactLevel === 'major'"
        variant="warning"
        label="Major"
      />
      <PBadge
        v-else-if="impactLevel === 'minor'"
        variant="info"
        label="Minor"
      />
    </div>

    <!-- Type selector -->
    <div class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500 uppercase tracking-wider">Type document</label>
      <PSelect
        :model-value="localType || detectedType"
        :options="documentTypeOptions"
        @update:model-value="(val) => { localType = val; emit('update-type', val) }"
      />
    </div>

    <!-- Suggestion text -->
    <div class="flex items-start gap-2.5 p-3 bg-primary/5 rounded-lg border border-primary/10">
      <span class="mt-1.5 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
      <p class="text-sm text-gray-700">{{ suggestion }}</p>
    </div>

    <!-- Employee select (optional) -->
    <div v-if="showEmployeeSelect && employees && employees.length > 0" class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500 uppercase tracking-wider">Koppel aan medewerker</label>
      <PSelect
        :model-value="selectedEmployee"
        :options="employees"
        placeholder="Selecteer medewerker..."
        @update:model-value="(val) => { selectedEmployee = val; emit('link-employee', val) }"
      />
    </div>

    <!-- Action buttons -->
    <div class="flex flex-col gap-2 pt-1">
      <div class="flex items-center gap-2">
        <PButton
          variant="primary"
          class="flex-1"
          @click="emit('primary-action')"
        >
          {{ primaryAction.label }}
        </PButton>
        <PButton
          v-if="secondaryAction"
          variant="secondary"
          class="flex-1"
          @click="emit('secondary-action')"
        >
          {{ secondaryAction.label }}
        </PButton>
      </div>
      <PButton
        variant="ghost"
        class="w-full text-gray-500"
        @click="emit('save-to-dossier')"
      >
        Alleen opslaan in dossier
      </PButton>
    </div>
  </div>
</template>
