<script setup lang="ts">
/**
 * Globale slide-over die de volledige tekst van een bron + verwijzing
 * toont. Wordt aangeroepen vanuit POriginChip (via SmartFormPageRouter).
 */
import { computed } from 'vue'
import PSlideOver from '@/components/modals/PSlideOver.vue'
import type { SourceId } from '@/types/smart-form'
import { smartFormSources } from '@/mock/smart-form-sources'
import { getSnippet } from '@/mock/source-snippets'

const props = defineProps<{
  open: boolean
  sourceId: SourceId | null
  reference: string | null
}>()

const emit = defineEmits<{
  close: []
}>()

const source = computed(() =>
  props.sourceId ? smartFormSources[props.sourceId] : null
)

const snippet = computed(() =>
  props.sourceId && props.reference
    ? getSnippet(props.sourceId, props.reference)
    : undefined
)

const title = computed(() => {
  if (!source.value) return 'Bron'
  return `${source.value.labelKort} · ${props.reference ?? ''}`
})
</script>

<template>
  <PSlideOver :open="open" :title="title" width="lg" @close="emit('close')">
    <div v-if="source" class="space-y-4">
      <div>
        <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Bron</div>
        <div class="text-sm font-medium text-gray-900">{{ source.labelLang }}</div>
        <div v-if="source.geldendOp" class="text-xs text-gray-500 mt-0.5">
          Geldend op: {{ source.geldendOp }}
        </div>
      </div>

      <div>
        <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Verwijzing</div>
        <div class="text-sm text-gray-900">{{ reference }}</div>
      </div>

      <div v-if="snippet">
        <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Letterlijke tekst</div>
        <blockquote class="border-l-2 border-primary/30 pl-3 text-sm text-gray-700 italic leading-relaxed">
          {{ snippet }}
        </blockquote>
      </div>

      <div v-else class="text-sm text-gray-500 italic">
        Geen letterlijk citaat beschikbaar voor deze verwijzing.
      </div>
    </div>
  </PSlideOver>
</template>
