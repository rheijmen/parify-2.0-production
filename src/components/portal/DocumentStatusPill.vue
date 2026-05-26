<script setup lang="ts">
import type { DossierDocumentStatus } from '@/types'

const props = defineProps<{
  status: DossierDocumentStatus
}>()

/**
 * Status-configuratie per briefing §4
 * Parify Docs: niet-geopend (rood), niet-getekend (oranje), getekend (groen), opnieuw-valideren (oranje)
 * Uploads: wacht-op-beoordeling (oranje), beschikbaar (groen), geupload (neutraal)
 */
const statusConfig: Record<DossierDocumentStatus, { label: string; classes: string }> = {
  // Parify Docs statussen
  'niet-geopend': {
    label: 'Niet geopend',
    classes: 'bg-red-50 text-red-700 border-red-200',
  },
  'niet-getekend': {
    label: 'Niet getekend',
    classes: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  'getekend': {
    label: 'Getekend',
    classes: 'bg-green-50 text-green-700 border-green-200',
  },
  'opnieuw-valideren': {
    label: 'Opnieuw valideren',
    classes: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  // Upload statussen
  'wacht-op-beoordeling': {
    label: 'In behandeling',
    classes: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  'beschikbaar': {
    label: 'Beschikbaar',
    classes: 'bg-green-50 text-green-700 border-green-200',
  },
  'geupload': {
    label: 'Geüpload',
    classes: 'bg-gray-50 text-gray-600 border-gray-200',
  },
}

const config = statusConfig[props.status] ?? {
  label: props.status,
  classes: 'bg-gray-50 text-gray-600 border-gray-200',
}
</script>

<template>
  <span
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap',
      config.classes,
    ]"
  >
    {{ config.label }}
  </span>
</template>
