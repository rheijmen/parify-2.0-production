<script setup lang="ts">
/**
 * Verticale variant van PWizardShell — voor flows met veel stappen
 * (Smart Form heeft er 16). Steps zijn klikbaar, tonen een statusbol
 * en eventueel een badge met het aantal openstaande items.
 *
 * Statusbollen:
 *  - confirmed   → groen gevuld + witte check
 *  - active      → primary (donkerblauw) gevuld + wit stapnummer
 *  - inProgress  → primary outline + primary stapnummer
 *  - unseen      → grijs gevuld + grijs stapnummer
 *
 * De horizontale `PWizardShell` blijft bestaan voor wizards met
 * weinige stappen (AVP/M-AVP).
 */
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import PTooltip from '@/components/ui/PTooltip.vue'

export interface VerticalStep {
  id: number | string
  label: string
  status: 'unseen' | 'inProgress' | 'confirmed'
  /** Aantal openstaande items op deze stap, getoond als badge. */
  openItems?: number
}

/**
 * Bouw de tooltip-tekst voor de openstaande-items-badge.
 *
 * Twee criteria voor de copy:
 *  - Singular/plural in correct Nederlands ("vraagt" vs "vragen") zodat
 *    het niet hobbelt voor de gebruiker.
 *  - "Input" in plaats van "keuze" — sommige openstaande items zijn
 *    gaps (geen bron-document gevonden) waarop Susanna iets moet
 *    aanleveren of bevestigen, niet altijd een dropdown-keuze.
 */
function openItemsTooltipText(count: number): string {
  return count === 1
    ? '1 openstaand item op deze stap — vraagt om jouw input.'
    : `${count} openstaande items op deze stap — vragen om jouw input.`
}

/**
 * Mag de badge zichtbaar zijn?
 *
 * Pages met `status === 'unseen'` krijgen geen badge, ook al staan
 * er items open. Anders zou de gebruiker op het dashboard al een
 * gele "1" zien op een stap die ze nog nooit heeft geopend — dat
 * leest als "je bent iets vergeten" terwijl ze er nog niet eens
 * was. Pas zodra een page bezocht is (`inProgress`) of bevestigd
 * (`confirmed`) tonen we de openstaande-items-counter.
 *
 * In de praktijk staat de teller bij `confirmed` altijd op 0, want
 * page-bevestiging vereist dat er geen open items meer zijn. Maar
 * we filteren niet expliciet op status, zodat een eventueel re-open
 * scenario (waarbij confirmed → inProgress + nieuwe gaps) ook
 * netjes meeloopt.
 */
function showBadge(step: VerticalStep): boolean {
  return Boolean(
    step.openItems && step.openItems > 0 && step.status !== 'unseen',
  )
}

const props = defineProps<{
  steps: VerticalStep[]
  currentStepId: number | string
  /** Optionele top-chip naast de stappen (bv. demodate). */
  topChipLabel?: string
}>()

const emit = defineEmits<{
  'update:currentStepId': [stepId: number | string]
}>()

function onStepClick(step: VerticalStep) {
  emit('update:currentStepId', step.id)
}

const activeIndex = computed(() =>
  props.steps.findIndex((s) => s.id === props.currentStepId)
)

/** Bepaal het visuele type van de bol; 'active' overruled 'inProgress'
 *  zodat de actief geselecteerde stap altijd opvalt. */
function bubbleVariant(step: VerticalStep): 'confirmed' | 'active' | 'inProgress' | 'unseen' {
  if (step.status === 'confirmed') return 'confirmed'
  if (step.id === props.currentStepId) return 'active'
  if (step.status === 'inProgress') return 'inProgress'
  return 'unseen'
}
</script>

<template>
  <div class="flex gap-6 items-start">
    <!-- Verticale stappen-lijst -->
    <aside
      class="w-72 shrink-0 bg-white border border-gray-200 rounded-lg p-3 sticky top-20 max-h-[calc(100vh-7rem)] overflow-y-auto"
      aria-label="Wizard-stappen"
    >
      <div
        v-if="topChipLabel"
        class="mb-3 px-3 py-1.5 rounded-md bg-primary/5 border border-primary/10 text-xs font-medium text-primary inline-flex items-center"
      >
        {{ topChipLabel }}
      </div>

      <ol class="space-y-0.5">
        <li
          v-for="(step, idx) in steps"
          :key="step.id"
          class="relative"
        >
          <!-- De step-knop is full-width en bevat alleen bol + label.
               De openstaande-items-badge staat als zusje absoluut
               gepositioneerd erboven: een PTooltip-trigger nesten
               binnen een <button> levert invalide HTML, en bij hover
               op de badge willen we wel de tooltip tonen zonder de
               step-klik te verstoren. `pr-10` op de knop reserveert
               de plek zodat lange labels niet onder de badge vallen. -->
          <button
            type="button"
            class="w-full flex items-center gap-3 pl-2.5 pr-10 py-2 rounded-md text-left transition-colors"
            :class="[
              step.id === currentStepId
                ? 'bg-primary/5 text-gray-900'
                : 'text-gray-700 hover:bg-gray-50',
            ]"
            @click="onStepClick(step)"
          >
            <!-- Status bol -->
            <span
              class="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold transition-colors"
              :class="{
                'bg-success text-white': bubbleVariant(step) === 'confirmed',
                'bg-primary text-white': bubbleVariant(step) === 'active',
                'border-2 border-primary text-primary bg-white':
                  bubbleVariant(step) === 'inProgress',
                'bg-gray-100 text-gray-400': bubbleVariant(step) === 'unseen',
              }"
            >
              <Check v-if="bubbleVariant(step) === 'confirmed'" :size="14" />
              <span v-else>{{ idx + 1 }}</span>
            </span>

            <span
              class="flex-1 text-sm truncate"
              :class="[
                step.id === currentStepId ? 'font-semibold' : 'font-medium',
              ]"
            >
              {{ step.label }}
            </span>
          </button>

          <PTooltip
            v-if="showBadge(step)"
            :text="openItemsTooltipText(step.openItems!)"
            :max-width="240"
            position="left"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-auto"
          >
            <span
              class="text-xs px-1.5 py-0.5 rounded-full bg-warning/10 text-warning font-semibold cursor-help"
              :aria-label="openItemsTooltipText(step.openItems!)"
              tabindex="0"
            >
              {{ step.openItems }}
            </span>
          </PTooltip>
        </li>
      </ol>
    </aside>

    <!-- Content slot -->
    <section class="flex-1 min-w-0">
      <slot :active-index="activeIndex" />
    </section>
  </div>
</template>
