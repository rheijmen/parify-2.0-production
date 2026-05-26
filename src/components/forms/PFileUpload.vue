<script setup lang="ts">
import { ref } from 'vue'
import { Upload, CheckCircle } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    label?: string
    accept?: string
  }>(),
  {
    label: 'Sleep bestanden hierheen of klik om te uploaden',
    accept: '*',
  }
)

const emit = defineEmits<{
  upload: [files: FileList]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const uploaded = ref(false)
const fileName = ref('')
const isDragging = ref(false)

function openPicker() {
  fileInput.value?.click()
}

function handleFiles(files: FileList | null) {
  if (files && files.length > 0) {
    fileName.value = files.length === 1 ? files[0].name : `${files.length} bestanden`
    uploaded.value = true
    emit('upload', files)
  }
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  handleFiles(target.files)
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  handleFiles(event.dataTransfer?.files ?? null)
}

function onDragOver() {
  isDragging.value = true
}

function onDragLeave() {
  isDragging.value = false
}
</script>

<template>
  <div
    class="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors"
    :class="[
      isDragging ? 'border-primary bg-primary-extralight' : uploaded ? 'border-success bg-success-light' : 'border-gray-300 hover:border-gray-400',
    ]"
    @click="openPicker"
    @drop.prevent="onDrop"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
  >
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      multiple
      class="hidden"
      @change="onFileChange"
    />
    <template v-if="uploaded">
      <CheckCircle class="mx-auto text-success" :size="32" />
      <p class="mt-2 text-sm font-medium text-success">{{ fileName }}</p>
      <p class="text-xs text-gray-500 mt-1">Klik om een bestand te kiezen, of sleep bestanden in dit venster</p>
    </template>
    <template v-else>
      <Upload class="mx-auto text-gray-400" :size="32" />
      <p class="mt-2 text-sm text-gray-600">{{ label }}</p>
    </template>
  </div>
</template>
