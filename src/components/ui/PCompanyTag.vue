<script setup lang="ts">
defineProps<{
  company: 'maintec' | 'tecforce' | 'tecqgroep'
}>()

const classes = {
  maintec: 'bg-maintec',
  tecforce: 'bg-tecforce',
  tecqgroep: 'bg-primary',
}
</script>

<template>
  <span
    :class="[
      'inline-flex items-center justify-center rounded-md px-2 py-0.5 text-xs font-medium text-white min-w-[72px]',
      classes[company],
    ]"
  >
    <slot />
  </span>
</template>
