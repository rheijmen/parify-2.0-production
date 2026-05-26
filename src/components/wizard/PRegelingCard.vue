<script setup lang="ts">
/**
 * PRegelingCard — generieke "regeling-met-suggestie"-kaart.
 *
 * Wordt op p5 (Toeslagen) volledig ingezet en is daarna herbruikbaar
 * op p7 (Verlof), p8 (Pensioen), p9 (Vervoer), p10 (Onkosten) en
 * p11 (Verzekeringen). Eén component, twee varianten:
 *
 *   variant="found"      → Parify heeft de regeling in de documenten
 *                          gezien. Card toont titel, samenvatting,
 *                          origin-chip en de drie standaardknoppen
 *                          "Bevestigen / Wijzigen / Niet van
 *                          toepassing".
 *   variant="not-found"  → Parify heeft niets gevonden. Card toont
 *                          de pre-conclusie "Niet van toepassing
 *                          voor ABC Metaal" met (i)-tooltip die de
 *                          standaard-toelichting uitlegt en de
 *                          knoppen "Bevestigen / Wijzigen". Op
 *                          "Wijzigen" promoveert de kaart impliciet
 *                          naar found-variant en opent het
 *                          detail-form-slot.
 *
 * De detail-form is ontworpen als slot zodat de page-component
 * zelf controle heeft over welke velden hij toont per regeling-
 * categorie. Het component handelt alleen de open/dicht-state van
 * het slot, de status-pill en de drie/twee actieknoppen af.
 */
import { computed, ref, watch } from 'vue'
import { Info, Check, Pencil, X } from 'lucide-vue-next'

import PButton from '@/components/ui/PButton.vue'
import POriginChip from '@/components/ui/POriginChip.vue'
import type { SourceId } from '@/types/smart-form'

interface OriginProp {
  source: SourceId
  ref: string
}

const props = defineProps<{
  /** Stabiele id van de regeling — gebruikt voor a11y en events. */
  id: string
  variant: 'found' | 'not-found'
  /** Eindstatus volgens 3-status contract. */
  status: 'pending' | 'confirmed' | 'edited' | 'na'
  title: string
  /** Korte samenvatting onder de titel. Mag leeg zijn voor type-B. */
  summary?: string
  origin?: OriginProp | null
  /** Optionele SETU/SUGB-code, klein chip rechts naast de titel. */
  typeCode?: string
  /** Tooltip-copy voor de (i)-icon op type-B-kaarten. */
  notFoundTooltip?: string
  /** Forceer het detail-slot open (bijvoorbeeld na "Wijzigen"). */
  isEditing?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  edit: []
  notApplicable: []
  /** Sluit de detail-form zonder op te slaan. */
  cancelEdit: []
  /** Opens de SourceSlideOver via de page-router. */
  'open-source': [payload: { sourceId: SourceId; reference: string }]
}>()

// ─── Status-pill ───────────────────────────────────────────────────

const pill = computed(() => {
  switch (props.status) {
    case 'confirmed':
      return { label: 'Bevestigd', cls: 'bg-success/10 text-success' }
    case 'edited':
      // Een 'not-found'-regeling die de gebruiker via "Wijzigen"
      // alsnog activeert, is semantisch eerder een toevoeging dan een
      // wijziging. Het label maakt dat onderscheid expliciet.
      return props.variant === 'not-found'
        ? {
            label: 'Toegevoegd door gebruiker',
            cls: 'bg-primary-extralight text-primary',
          }
        : { label: 'Gewijzigd', cls: 'bg-primary-extralight text-primary' }
    case 'na':
      return { label: 'Niet van toepassing', cls: 'bg-gray-100 text-gray-600' }
    default:
      return null
  }
})

// ─── Tooltip-state voor type-B (i)-icon ────────────────────────────

const tooltipOpen = ref(false)
function toggleTooltip() {
  tooltipOpen.value = !tooltipOpen.value
}

// Sluit de tooltip wanneer de variant flipt naar 'found' (de gebruiker
// koos "Wijzigen" en de kaart is nu een type-A geworden).
watch(
  () => props.variant,
  (v) => {
    if (v === 'found') tooltipOpen.value = false
  },
)

// ─── Action-handlers ───────────────────────────────────────────────

function onConfirm() {
  emit('confirm')
}
function onEdit() {
  emit('edit')
}
function onNotApplicable() {
  emit('notApplicable')
}
function onCancelEdit() {
  emit('cancelEdit')
}
function onOpenSource(payload: { sourceId: SourceId; reference: string }) {
  emit('open-source', payload)
}

// ─── Border-tint o.b.v. status (subtiele visuele feedback) ─────────

const cardBorderClass = computed(() => {
  if (props.isEditing) return 'border-primary'
  if (props.status === 'confirmed') return 'border-success/40'
  if (props.status === 'edited') return 'border-primary/40'
  if (props.status === 'na') return 'border-gray-200'
  return 'border-gray-200'
})
</script>

<template>
  <article
    :class="[
      'rounded-xl border bg-white transition-colors',
      cardBorderClass,
    ]"
    :data-testid="`regeling-card-${id}`"
  >
    <!-- ── Header ─────────────────────────────────────────────── -->
    <div class="flex items-start justify-between gap-3 p-4">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="text-sm font-semibold text-gray-900">
            {{ title }}
          </h3>
          <span
            v-if="typeCode"
            class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-gray-100 text-gray-500"
            :title="`SETU-code: ${typeCode}`"
          >
            {{ typeCode }}
          </span>
          <span
            v-if="pill"
            class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
            :class="pill.cls"
          >
            {{ pill.label }}
          </span>
        </div>

        <!-- Type-A samenvatting -->
        <p
          v-if="variant === 'found' && summary"
          class="mt-1 text-sm text-gray-600 leading-relaxed"
        >
          {{ summary }}
        </p>

        <!-- Type-B pre-conclusie + (i)-tooltip -->
        <div
          v-else-if="variant === 'not-found'"
          class="mt-1 flex items-center gap-1.5 text-sm text-gray-600"
        >
          <span class="italic">Niet van toepassing voor ABC Metaal</span>
          <button
            v-if="notFoundTooltip"
            type="button"
            class="inline-flex items-center justify-center h-4 w-4 rounded-full text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
            :aria-expanded="tooltipOpen"
            :aria-label="`Toelichting bij ${title}`"
            @click="toggleTooltip"
          >
            <Info class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <!-- Origin-chip rechts (alleen bij type-A met bron) -->
      <POriginChip
        v-if="origin"
        :source-id="origin.source"
        :reference="origin.ref"
        @open-source="onOpenSource"
      />
    </div>

    <!-- ── (i)-tooltip-paneel voor type-B ─────────────────────── -->
    <div
      v-if="variant === 'not-found' && tooltipOpen && notFoundTooltip"
      class="mx-4 mb-3 px-3 py-2 rounded-md bg-gray-50 border border-gray-200 text-xs text-gray-600 leading-relaxed"
      role="note"
    >
      {{ notFoundTooltip }}
    </div>

    <!-- ── Detail-form-slot ───────────────────────────────────── -->
    <div
      v-if="isEditing"
      class="border-t border-gray-200 px-4 py-4 bg-gray-50/50 space-y-4"
    >
      <slot name="detail-form" />
    </div>

    <!-- ── Action-bar ─────────────────────────────────────────── -->
    <div
      v-if="!isEditing"
      class="flex items-center justify-end gap-2 px-4 pb-3"
    >
      <!-- Type-A: 3 knoppen -->
      <template v-if="variant === 'found'">
        <PButton
          v-if="status !== 'na'"
          variant="ghost"
          @click="onNotApplicable"
        >
          <X class="h-3.5 w-3.5 mr-1" /> Niet van toepassing
        </PButton>
        <PButton variant="secondary" @click="onEdit">
          <Pencil class="h-3.5 w-3.5 mr-1" /> Wijzigen
        </PButton>
        <PButton
          v-if="status !== 'confirmed' && status !== 'edited'"
          variant="primary"
          @click="onConfirm"
        >
          <Check class="h-3.5 w-3.5 mr-1" /> Bevestigen
        </PButton>
      </template>

      <!-- Type-B: 2 knoppen — Wijzigen flipt naar found-variant -->
      <template v-else>
        <PButton variant="secondary" @click="onEdit">
          <Pencil class="h-3.5 w-3.5 mr-1" /> Wijzigen
        </PButton>
        <PButton
          v-if="status === 'pending'"
          variant="primary"
          @click="onConfirm"
        >
          <Check class="h-3.5 w-3.5 mr-1" /> Bevestigen
        </PButton>
      </template>
    </div>

    <!-- ── Edit-mode action-bar ────────────────────────────────── -->
    <div
      v-else
      class="flex items-center justify-end gap-2 px-4 pb-3 pt-1"
    >
      <PButton variant="ghost" @click="onCancelEdit">Annuleren</PButton>
      <PButton variant="primary" @click="onConfirm">Opslaan</PButton>
    </div>
  </article>
</template>
