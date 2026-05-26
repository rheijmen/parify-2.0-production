<script setup lang="ts">
/**
 * Parry the Parrot — the visual mascot/anchor for all warning, error,
 * instruction, and welcome messages across Parify. He appears on every
 * step-level message so users always recognise guidance as such.
 *
 * Variants
 * --------
 * - `cool`  (default) — Parry met zonnebril. Wordt gebruikt op vrijwel
 *           alle plekken in de app: PStepMessage, wizards, validatie,
 *           bevestigingen.
 * - `winks` — geanimeerde knipoog-Parry (GIF). Bedoeld voor de eerste
 *           welkomstslide in PIntroModal. Niet inzetten op andere
 *           plekken: de animatie trekt te veel aandacht voor reguliere
 *           guidance.
 *
 * Guidelines
 * ----------
 * - Parry zit nooit in een aparte cirkel/halo (de Cool-asset bevat al
 *   een lichtblauwe achtergrondcirkel als onderdeel van de illustratie).
 * - Gebruik altijd de `size`-prop voor consistentie. Vermijd losse
 *   width/height-overrides.
 */
withDefaults(
  defineProps<{
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    variant?: 'cool' | 'winks'
    /** Alt text override for screen readers */
    alt?: string
  }>(),
  {
    size: 'md',
    variant: 'cool',
    alt: 'Parry de papegaai — de gids van Parify',
  },
)

const sizeClasses: Record<string, string> = {
  xs: 'w-8 h-8',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
}

const variantSrc: Record<string, string> = {
  cool: '/parry-cool.svg',
  winks: '/parry-winks.gif',
}
</script>

<template>
  <img
    :src="variantSrc[variant]"
    :alt="alt"
    :class="['select-none flex-shrink-0 object-contain', sizeClasses[size]]"
    draggable="false"
  />
</template>
