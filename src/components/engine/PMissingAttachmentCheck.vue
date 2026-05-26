<script setup lang="ts">
import { ref } from 'vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import { Upload, ArrowRight } from 'lucide-vue-next'

const props = defineProps<{
  /** Naam van de ontbrekende bijlage, bv. "Bijlage #6: Aanvullende voorwaarden Reiskosten" */
  attachmentName: string
  /** Document waarin naar de bijlage wordt verwezen, bv. "CAO ABC Metaal" */
  sourceDocument?: string
}>()

const emit = defineEmits<{
  'upload': [file: File]
  'skip': [reason: string]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const skipReason = 'Ik heb dit document niet'

function openPicker() {
  fileInput.value?.click()
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    emit('upload', file)
    target.value = ''
  }
}

function onSkip() {
  emit('skip', skipReason)
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Parry melding over ontbrekende bijlage -->
    <PStepMessage
      tone="warning"
      align="start"
      title="Er wordt verwezen naar een document dat we niet hebben ontvangen"
      :dismissable="false"
    >
      <p class="text-sm text-gray-600 mt-2">
        In de geüploade documentatie wordt verwezen naar
        <strong class="text-gray-900">{{ attachmentName }}</strong>.
        Upload dit document voor een complete analyse, of ga door als je het niet hebt.
      </p>
    </PStepMessage>

    <!-- Twee keuze-cards naast elkaar: aanbevolen links, alternatief rechts -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Links: Document uploaden (aanbevolen) -->
      <div
        class="relative rounded-xl border-2 border-primary bg-primary-extralight/40 p-5"
      >
        <div class="flex flex-col h-full">
          <div class="flex items-center gap-2 mb-2">
            <Upload :size="20" class="text-primary" />
            <h3 class="text-base font-semibold text-gray-900">
              Document uploaden
            </h3>
          </div>
          <PBadge variant="info" label="Aanbevolen" class="self-start mb-3" />
          <p class="text-sm text-gray-600 flex-1">
            Upload <strong>{{ attachmentName }}</strong> voor een complete analyse.
          </p>
          <input
            ref="fileInput"
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            class="hidden"
            @change="onFileChange"
          />
          <PButton variant="primary" size="standard" class="mt-4 w-full" @click="openPicker">
            Uploaden
            <Upload :size="16" class="ml-1.5" />
          </PButton>
        </div>
      </div>

      <!-- Rechts: Doorgaan zonder document (alternatief) -->
      <div
        class="relative rounded-xl border border-gray-200 bg-white p-5"
      >
        <div class="flex flex-col h-full">
          <div class="flex items-center gap-2 mb-2">
            <ArrowRight :size="20" class="text-gray-400" />
            <h3 class="text-base font-semibold text-gray-900">
              Doorgaan zonder document
            </h3>
          </div>
          <p class="text-sm text-gray-600 flex-1 mb-4">
            Je kunt later alsnog het document toevoegen in het Smart Form.
          </p>
          <PButton variant="secondary" size="standard" class="mt-auto w-full" @click="onSkip">
            {{ skipReason }}
          </PButton>
        </div>
      </div>
    </div>
  </div>
</template>
