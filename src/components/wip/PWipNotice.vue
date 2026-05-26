<script setup lang="ts">
/**
 * PWipNotice — markeer een view of section als "Work in progress".
 *
 * Twee varianten:
 *  - `placeholder` (default): vervangt de hele page met een
 *    gestreepte card. Voor pagina's die buiten de demo-scope vallen.
 *  - `banner`: smalle bovenbalk met dezelfde boodschap. Voor pages
 *    die wél deels content hebben (bv. lijst met statussen) maar
 *    nog niet af zijn.
 *
 * Reden voor één component met variants in plaats van twee aparte:
 * de copy is consistent ('Dit gedeelte is work in progress'-toon)
 * en we willen één plek om de styling aan te passen wanneer het
 * design-systeem evolueert.
 */
import { Construction, ArrowRight } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import PButton from '@/components/ui/PButton.vue'

withDefaults(
  defineProps<{
    /** 'placeholder' = full-page replacement; 'banner' = top-of-page strip. */
    variant?: 'placeholder' | 'banner'
    /** Korte titel boven de uitleg. Default 'Work in progress'. */
    title?: string
    /** Eén of twee zinnen die uitleggen waarom deze view kaal is en
     *  wat in de plaats daarvan werkt voor de demo. */
    message?: string
    /** Optionele CTA-knop (alleen in placeholder-variant) — bv.
     *  'Naar AM Dashboard'. */
    ctaLabel?: string
    /** Pad waar de CTA naartoe leidt. */
    ctaPath?: string
  }>(),
  {
    variant: 'placeholder',
    title: 'Work in progress',
    message:
      'Dit gedeelte is nog niet uitgewerkt voor de huidige demo-scope.',
    ctaLabel: '',
    ctaPath: '',
  },
)

const router = useRouter()

function onCta(path: string) {
  if (path) router.push(path)
}
</script>

<template>
  <!-- ── Banner-variant: smal balkje bovenaan een pagina ────── -->
  <div
    v-if="variant === 'banner'"
    class="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-3 mb-6 flex items-start gap-3"
  >
    <Construction :size="16" class="text-amber-600 mt-0.5 shrink-0" />
    <div class="text-xs text-amber-900 leading-relaxed">
      <p class="font-semibold mb-0.5">{{ title }}</p>
      <p>{{ message }}</p>
    </div>
  </div>

  <!-- ── Placeholder-variant: hele pagina vervangen ────────── -->
  <div v-else class="max-w-2xl mx-auto mt-12">
    <div
      class="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center"
    >
      <div
        class="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4"
      >
        <Construction :size="22" />
      </div>
      <h2 class="text-base font-semibold text-gray-900 mb-2">
        {{ title }}
      </h2>
      <p class="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
        {{ message }}
      </p>
      <div v-if="ctaLabel && ctaPath" class="mt-6">
        <PButton variant="secondary" @click="onCta(ctaPath)">
          {{ ctaLabel }}
          <ArrowRight :size="14" class="ml-1" />
        </PButton>
      </div>
    </div>
  </div>
</template>
