<script setup lang="ts">
import type { Component } from 'vue'

/**
 * PTag — neutrale categorie-tag.
 *
 * Voor labels die een *categorie* aanduiden (document-type, rol,
 * sector, etc.), niet een *status*. Bewust monochroom: een
 * categorie heeft geen tonaliteit (een SUGB is geen "info" en een
 * CAO is geen "warning"). Voor statussen gebruik je `PBadge`.
 *
 * Eén stijl, geen varianten:
 *   bg-gray-100 + text-gray-700, rounded-md, kleine letterspacing.
 *
 * Optioneel `icon` (Lucide-component) voor extra visuele cue —
 * blijft monochroom in dezelfde gray-700 als de tekst.
 *
 * Gebruik:
 *   <PTag label="CAO" />
 *   <PTag label="Override" :icon="ShieldCheck" />
 */
defineProps<{
  label: string
  icon?: Component
}>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
  >
    <component :is="icon" v-if="icon" :size="12" />
    {{ label }}
  </span>
</template>
