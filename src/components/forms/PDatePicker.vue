<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    disabled?: boolean
  }>(),
  {
    disabled: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <input
    type="date"
    :value="modelValue"
    :disabled="disabled"
    :class="[
      'w-full h-10 px-3 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2',
      'border-gray-300 focus:ring-primary/30 focus:border-primary',
      disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-900',
    ]"
    @change="onChange"
  />
</template>
