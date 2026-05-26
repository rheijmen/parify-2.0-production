<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    rows?: number
    disabled?: boolean
  }>(),
  {
    placeholder: '',
    rows: 3,
    disabled: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <textarea
    :value="modelValue"
    :placeholder="placeholder"
    :rows="rows"
    :disabled="disabled"
    :class="[
      'w-full px-3 py-2 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2',
      'border-gray-300 focus:ring-primary/30 focus:border-primary',
      disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-900',
    ]"
    @input="onInput"
  />
</template>
