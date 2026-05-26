<script setup lang="ts">
/**
 * PPageHeader — canonical page-level header.
 *
 * Eén consistente top-of-page voor de hele applicatie:
 *   - h1 op 24px bold + optionele subtitle 14px gray-500
 *   - rechts een optioneel actions-slot voor primaire/secundaire knoppen
 *
 * Gebruik:
 *   <PPageHeader title="Dossiercentrum" subtitle="Alle documenten en dossiers">
 *     <template #actions>
 *       <PButton variant="primary">Document uploaden</PButton>
 *     </template>
 *   </PPageHeader>
 *
 * Vervangt de drie verschillende h1/h2-patronen die door de app rondzwerven
 * (text-2xl bold, text-lg semibold, text-page-heading).
 */
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <div class="flex items-start justify-between gap-4">
    <div class="min-w-0">
      <h1 class="text-2xl font-bold text-gray-900 tracking-tight">{{ title }}</h1>
      <p v-if="subtitle" class="text-sm text-gray-500 mt-1">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2 flex-shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>
