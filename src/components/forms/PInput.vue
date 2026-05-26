<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    type?: string
    placeholder?: string
    disabled?: boolean
    /** Read-only — toont waarde maar laat geen aanpassing toe.
     *  Verschilt visueel van `disabled`: blijft volledig leesbaar
     *  (geen grijze tint), maar de focus-ring verschijnt niet en
     *  de cursor wordt niet als tekstcursor getoond. Gebruik dit
     *  voor afgeleide waarden (bv. een grondslag-samenvatting uit
     *  een andere stap) waar de gebruiker de bron op een andere
     *  pagina moet wijzigen. */
    readonly?: boolean
    error?: boolean
    /** Highlight the field as blocking the user's next step.
     *  Draws attention with a pulsing ring following the Parify
     *  guidance pattern. Pair with a centered PStepMessage so the
     *  user knows WHY the field is highlighted. */
    blocking?: boolean
    /** Warning-level highlight — same pattern, softer tone. */
    blockingWarning?: boolean
  }>(),
  {
    type: 'text',
    placeholder: '',
    disabled: false,
    readonly: false,
    error: false,
    blocking: false,
    blockingWarning: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <input
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="error || blocking ? 'true' : undefined"
    :class="[
      'w-full h-10 px-3 rounded-lg border text-sm transition-colors focus:outline-none',
      readonly ? '' : 'focus:ring-2',
      error || blocking
        ? 'border-danger focus:ring-danger/30 focus:border-danger'
        : blockingWarning
          ? 'border-warning focus:ring-warning/30 focus:border-warning'
          : 'border-gray-300 focus:ring-primary/30 focus:border-primary',
      disabled
        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
        : readonly
          ? 'bg-gray-50 text-gray-700 cursor-default'
          : 'bg-white text-gray-900',
      blocking ? 'parify-blocking' : '',
      blockingWarning && !blocking ? 'parify-blocking-warning' : '',
    ]"
    @input="onInput"
  />
</template>
