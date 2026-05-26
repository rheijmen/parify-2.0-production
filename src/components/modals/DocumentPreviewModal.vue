<script setup lang="ts">
import { computed } from 'vue'
import { FileText, Download } from 'lucide-vue-next'
import PModal from '@/components/modals/PModal.vue'
import { useUiStore } from '@/stores/ui'
import type { DossierDocument } from '@/types'

const ui = useUiStore()

const isOpen = computed(() => ui.activeModal === 'document-preview')
const document = computed(() => ui.modalData as unknown as DossierDocument | null)

function close() {
  ui.closeModal()
}
</script>

<template>
  <PModal
    :open="isOpen"
    title=""
    max-width="xl"
    @close="close"
  >
    <!-- Custom header: documentnaam + download button (X komt van PModal) -->
    <template #header>
      <div class="flex items-center gap-4 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-gray-900 truncate">{{ document?.fileName }}</h3>
        <a
          href="#"
          class="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shrink-0 ml-auto"
          @click.prevent
        >
          <Download class="w-4 h-4" />
          Downloaden
        </a>
      </div>
    </template>

    <!-- Document preview -->
    <template v-if="document">
      <div class="border border-gray-200 rounded-lg bg-gray-50 min-h-[520px] flex flex-col items-center justify-center text-center p-12">
        <FileText class="w-16 h-16 text-gray-300 mb-4" />
        <p class="text-sm text-gray-400">Documentvoorbeeld verschijnt hier in de productieversie.</p>
      </div>
    </template>
  </PModal>
</template>
