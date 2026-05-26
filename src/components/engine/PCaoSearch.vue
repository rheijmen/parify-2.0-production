<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search } from 'lucide-vue-next'
import { knownCaos } from '@/mock/document-analysis'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const query = ref('')
const open = ref(false)

const filtered = computed(() => {
  if (!query.value) return knownCaos
  const q = query.value.toLowerCase()
  return knownCaos.filter((c) => c.toLowerCase().includes(q))
})

function select(cao: string) {
  query.value = cao
  emit('update:modelValue', cao)
  open.value = false
}

function onFocus() {
  open.value = true
}

function onBlur() {
  setTimeout(() => {
    open.value = false
  }, 200)
}

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value
  query.value = val
  emit('update:modelValue', val)
  open.value = true
}
</script>

<template>
  <div class="relative">
    <div class="relative">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        type="text"
        :value="query"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        placeholder="Zoek CAO..."
        class="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
      />
    </div>
    <ul
      v-if="open && filtered.length > 0"
      class="absolute z-20 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto"
    >
      <li
        v-for="cao in filtered"
        :key="cao"
        @mousedown.prevent="select(cao)"
        class="px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
        :class="{
          'bg-primary-extralight font-medium text-primary': cao === props.modelValue,
        }"
      >
        {{ cao }}
      </li>
    </ul>
  </div>
</template>
