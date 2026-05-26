<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
  /**
   * `sm` — compactere variant (h-8) voor in-tabel row-acties zoals
   * de "Bevestigen"-knop op p4 (Functie-toewijzing). Zonder deze
   * size zou een rij visueel te zwaar worden ten opzichte van de
   * tekst-cellen ernaast.
   */
  size?: 'sm' | 'standard' | 'lg'
  disabled?: boolean
  title?: string
}>()

/**
 * `link` — voor in-tabel row-acties en inline calls-to-action.
 * Geen achtergrond, geen border; alleen primary-tekst die op hover
 * iets donkerder wordt. Past bij de underline-tabs en houdt de tabel
 * visueel rustig. Gebruik dit voor "Bekijk dossier", "Download",
 * "Teken AVP" en andere acties die in een rij staan.
 */
const variantClasses = {
  primary: 'bg-primary text-white hover:bg-primary-dark focus:ring-primary/50',
  secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-300/50',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-300/50',
  danger: 'bg-danger text-white hover:bg-red-700 focus:ring-danger/50',
  link: 'bg-transparent text-primary hover:text-primary-dark focus:ring-primary/30 !px-0 !h-auto !py-0',
}

const disabledClasses = 'bg-[#6272a8] text-white/80 cursor-not-allowed'
const disabledLinkClasses = 'text-gray-400 cursor-not-allowed'

const sizeClasses = {
  sm: 'h-8 px-3 text-xs',
  standard: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}
</script>

<template>
  <button
    :disabled="disabled"
    :title="title"
    :class="[
      'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2',
      disabled
        ? (variant === 'link' ? disabledLinkClasses : disabledClasses)
        : [variantClasses[variant ?? 'primary'], 'cursor-pointer'],
      sizeClasses[size ?? 'standard'],
    ]"
  >
    <slot />
  </button>
</template>
