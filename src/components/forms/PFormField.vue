<script setup lang="ts">
/**
 * PFormField — label + optionele origin-chip + slot voor de control.
 *
 * Origin-prop is optioneel: zet hem alleen voor velden die uit een
 * bron zijn geladen (Smart Form). De chip toont de korte bron-label
 * met referentie en opent op klik de SourceSlideOver via het
 * `open-source`-event (wordt afgevangen door de page-router).
 */
import POriginChip from '@/components/ui/POriginChip.vue'
import type { SourceId } from '@/types/smart-form'

interface FieldOriginProp {
  sourceId: SourceId
  reference: string
}

withDefaults(
  defineProps<{
    label: string
    required?: boolean
    error?: string
    helpText?: string
    /** Highlight the entire field as blocking progress — pairs with a
     *  centered PStepMessage that explains WHY. */
    blocking?: boolean
    /** Warning-level highlight — same pattern, softer tone. */
    blockingWarning?: boolean
    /** Optional origin chip rendered top-right of the label row. */
    origin?: FieldOriginProp | null
  }>(),
  {
    required: false,
    blocking: false,
    blockingWarning: false,
    origin: null,
  }
)

const emit = defineEmits<{
  'open-source': [payload: { sourceId: SourceId; reference: string }]
}>()

function onOpenSource(payload: { sourceId: SourceId; reference: string }) {
  emit('open-source', payload)
}
</script>

<template>
  <div
    :class="[
      'space-y-1.5 rounded-xl',
      blocking ? 'parify-blocking' : '',
      blockingWarning && !blocking ? 'parify-blocking-warning' : '',
    ]"
  >
    <div class="flex items-start justify-between gap-3">
      <label class="flex items-center gap-1.5 text-sm font-medium text-gray-700">
        <span>
          {{ label }}
          <span v-if="required" class="text-danger ml-0.5">*</span>
        </span>
        <!-- Optionele inline-extra rechts van de label-tekst.
             Bedoeld voor kleine accenten als een (i)-tooltip of
             status-indicator — niet voor volwaardige badges (die
             horen rechts in de header-balk via de origin-chip). -->
        <slot name="label-suffix" />
      </label>
      <POriginChip
        v-if="origin"
        :source-id="origin.sourceId"
        :reference="origin.reference"
        @open-source="onOpenSource"
      />
    </div>
    <slot />
    <p v-if="error" class="text-sm text-danger">{{ error }}</p>
    <p v-else-if="helpText" class="text-sm text-gray-500">{{ helpText }}</p>
  </div>
</template>
