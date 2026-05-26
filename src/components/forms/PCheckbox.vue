<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    label?: string
    disabled?: boolean
  }>(),
  {
    label: '',
    disabled: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
}
</script>

<template>
  <label
    class="inline-flex items-center gap-2 text-sm"
    :class="disabled ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 cursor-pointer'"
  >
    <input
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      class="rounded border-gray-300 text-primary focus:ring-primary/30 disabled:opacity-50"
      @change="onChange"
    />
    <span v-if="label">{{ label }}</span>
  </label>
</template>
