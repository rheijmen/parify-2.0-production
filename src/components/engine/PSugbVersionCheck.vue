<script setup lang="ts">
import { ref } from 'vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import { Upload, ArrowRight } from 'lucide-vue-next'

defineProps<{
  detectedVersion: 'v1-pdf' | 'v2-web' | 'unknown'
}>()

const emit = defineEmits<{
  'upload-newer': [file: File]
  'choose-parify': []
}>()

const fileInput = ref<HTMLInputElement | null>(null)

function openPicker() {
  fileInput.value?.click()
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    emit('upload-newer', file)
    // Reset zodat dezelfde file opnieuw geselecteerd kan worden.
    target.value = ''
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Parry melding over oude SUGB-versie -->
    <PStepMessage
      tone="warning"
      align="start"
      title="Je hebt een oude versie van het SUGB-formulier geupload"
      description="Upload de nieuwste versie of ga door binnen Parify 2.0."
      :dismissable="false"
    />

    <!-- Twee keuze-cards naast elkaar: aanbevolen links, alternatief rechts -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Links: Doorgaan binnen Parify (aanbevolen) -->
      <div
        class="relative rounded-xl border-2 border-primary bg-primary-extralight/40 p-5"
      >
        <div class="flex flex-col h-full">
          <div class="flex items-center gap-2 mb-2">
            <ArrowRight :size="20" class="text-primary" />
            <h3 class="text-base font-semibold text-gray-900">
              Doorgaan binnen Parify
            </h3>
          </div>
          <PBadge variant="info" label="Aanbevolen" class="self-start mb-3" />
          <p class="text-sm text-gray-600 flex-1">
            Parify vervangt het SUGB-formulier.
          </p>
          <PButton variant="primary" size="standard" class="mt-4 w-full" @click="emit('choose-parify')">
            Doorgaan
            <ArrowRight :size="16" class="ml-1.5" />
          </PButton>
        </div>
      </div>

      <!-- Rechts: Upload nieuwere SUGB (alternatief) -->
      <div
        class="relative rounded-xl border border-gray-200 bg-white p-5"
      >
        <div class="flex flex-col h-full">
          <div class="flex items-center gap-2 mb-2">
            <Upload :size="20" class="text-gray-400" />
            <h3 class="text-base font-semibold text-gray-900">
              Nieuwere SUGB uploaden
            </h3>
          </div>
          <p class="text-sm text-gray-600 flex-1 mb-4">
            Upload een nieuwere SUGB-versie (PDF of JSON) als je die hebt liggen.
          </p>
          <input
            ref="fileInput"
            type="file"
            accept=".pdf,.json,application/pdf,application/json"
            class="hidden"
            @change="onFileChange"
          />
          <PButton variant="secondary" size="standard" class="mt-auto w-full" @click="openPicker">
            SUGB uploaden
          </PButton>
        </div>
      </div>
    </div>
  </div>
</template>
