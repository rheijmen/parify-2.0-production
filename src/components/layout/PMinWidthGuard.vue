<script setup lang="ts">
/**
 * Schermbreedte-guard. Onder 950px tonen we een vriendelijke,
 * mascot-gedragen blokkade in plaats van een onleesbare layout.
 *
 * Waarom Parry hier? De gebruiker komt deze melding nooit tegen tijdens
 * een normale flow — het is een edge-case (smal venster, klein scherm).
 * Een droge "Meer ruimte nodig"-tekst voelt streng voor wat in feite een
 * hardware-beperking is. Met Parry erbij wordt het een knipoog: zelfde
 * mascotte als in de rest van de app, dus de gebruiker herkent dat hij
 * niet "iets fout heeft gedaan" — er is gewoon meer ruimte nodig.
 */
import PParry from '@/components/ui/PParry.vue'
</script>

<template>
  <div
    class="min-width-guard fixed inset-0 z-50 bg-white flex items-center justify-center p-8"
    role="alertdialog"
    aria-labelledby="min-width-title"
    aria-describedby="min-width-body"
  >
    <div class="max-w-sm text-center flex flex-col items-center gap-4">
      <PParry
        size="xl"
        alt="Parry de papegaai zit krap in zijn nest"
      />
      <h1
        id="min-width-title"
        class="text-xl font-semibold text-gray-900"
      >
        Te weinig ruimte
      </h1>
      <p
        id="min-width-body"
        class="text-sm text-gray-600 leading-relaxed text-pretty"
      >
        Parify werkt het beste op een wat groter scherm.
        Maak je browservenster breder of pak een groter scherm.
      </p>
    </div>
  </div>
</template>

<style scoped>
.min-width-guard {
  display: none;
}

@media (max-width: 950px) {
  .min-width-guard {
    display: flex;
  }
}
</style>
