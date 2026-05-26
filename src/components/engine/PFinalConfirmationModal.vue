<script setup lang="ts">
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'

defineProps<{
  open: boolean
  missingDocuments: string[]
}>()

const emit = defineEmits<{
  close: []
  'upload-more': []
  confirm: []
}>()
</script>

<template>
  <PModal :open="open" title="Bevestiging" max-width="md" @close="emit('close')">
    <div class="flex flex-col gap-4">
      <div>
        <h2 class="text-lg font-semibold text-gray-900 mb-2">Voordat je verdergaat</h2>
        <p class="text-sm text-gray-600 leading-relaxed">
          Voor de Wet gelijkwaardige beloning is het nodig om alle beloningsdocumenten te verstrekken.
          Hoe completer je dossier, hoe nauwkeuriger het resultaat.
        </p>
      </div>

      <!-- Missing documents list -->
      <div
        v-if="missingDocuments.length > 0"
        class="rounded-lg bg-gray-50 p-4"
      >
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Mogelijk ontbrekend:
        </p>
        <ul class="flex flex-col gap-1.5">
          <li
            v-for="doc in missingDocuments"
            :key="doc"
            class="flex items-center gap-2 text-sm text-gray-700"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-warning shrink-0" />
            {{ doc }}
          </li>
        </ul>
      </div>

      <!-- Helper text -->
      <p class="text-xs text-gray-500 leading-relaxed">
        Denk aan: salaristabellen, personeelshandboeken, bonusregelingen, leaseregelingen, thuiswerkregelingen en overige arbeidsvoorwaardendocumenten.
      </p>

      <!-- Action buttons — no icons -->
      <div class="flex flex-col gap-2 pt-2">
        <PButton variant="secondary" @click="emit('upload-more')">
          Ik wil nog documenten uploaden
        </PButton>
        <PButton variant="primary" @click="emit('confirm')">
          Alles is compleet, ga door
        </PButton>
      </div>
    </div>
  </PModal>
</template>
