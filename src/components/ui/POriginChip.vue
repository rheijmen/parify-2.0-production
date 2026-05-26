<script setup lang="ts">
import { computed } from 'vue'
import { FileText } from 'lucide-vue-next'
import type { SourceId } from '@/types/smart-form'
import { smartFormSources } from '@/mock/smart-form-sources'
import { getSnippet } from '@/mock/source-snippets'
import PTooltip from './PTooltip.vue'

/**
 * Compacte herkomst-indicator. Toont alleen een document-icoon dat
 * op klik de SourceSlideOver opent. Hover toont een tooltip met de
 * bron-naam, referentie en een snippet uit de brontekst.
 *
 * Bewust geen tekstlabel: de chip moet zo min mogelijk visuele
 * ruimte innemen naast het label van het veld.
 */
const props = defineProps<{
  sourceId: SourceId
  reference: string
}>()

const emit = defineEmits<{
  'open-source': [payload: { sourceId: SourceId; reference: string }]
}>()

const source = computed(() => smartFormSources[props.sourceId])

const snippet = computed(() => getSnippet(props.sourceId, props.reference))

const tooltipText = computed(() => {
  const header = `${source.value?.labelKort ?? props.sourceId} · ${props.reference}`
  if (!snippet.value) return header
  const trimmed =
    snippet.value.length > 100
      ? snippet.value.slice(0, 100).trimEnd() + '…'
      : snippet.value
  return `${header}\n${trimmed}`
})

function onClick() {
  emit('open-source', {
    sourceId: props.sourceId,
    reference: props.reference,
  })
}
</script>

<template>
  <PTooltip :text="tooltipText" position="top">
    <button
      type="button"
      class="w-6 h-6 inline-flex items-center justify-center rounded-md text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors"
      :aria-label="`Bron: ${source?.labelLang} ${reference}`"
      @click="onClick"
    >
      <FileText :size="14" />
    </button>
  </PTooltip>
</template>
