<script setup lang="ts">
/**
 * Smart Form — Page 4: Functie-toewijzing.
 *
 * Koppelt ABC-functies (gedefinieerd op p2) aan CAO-groepen en
 * starttredes. Functielijst leeft volledig in `store.functionMapping`,
 * een functie die op p2 wordt toegevoegd verschijnt hier automatisch
 * met een lege koppeling.
 *
 * Tabel-layout volgens prompt-04:
 * - PDataTable met 4 kolommen: ABC-functie, CAO-functiegroep,
 *   Starttrede, Suggestie (confidence-badge), Acties (bevestig-knop).
 * - Origin-chip op tabel-niveau, opent slide-over met fuzzy-match-uitleg.
 * - Eén PStepMessage bovenaan, niet dismissable.
 * - Footer met bulk-confirm + primary-bevestig volgens p1/p2/p3-patroon.
 */
import { computed } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { Check } from 'lucide-vue-next'

import PSelect from '@/components/forms/PSelect.vue'
import PButton from '@/components/ui/PButton.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import PTooltip from '@/components/ui/PTooltip.vue'

import { useSmartFormStore } from '@/stores/smart-form'
import { CAO_GROUPS } from '@/mock/function-mapping'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// ─── Tabel-rijen voor de PDataTable ─────────────────────────────────

interface FunctionRow {
  id: string
  abcFunction: string
  displayName: string
  caoGroup: string
  confirmed: boolean
}

const functionColumns: Column[] = [
  { key: 'abcFunction', label: 'ABC-functie', sortable: true },
  { key: 'caoGroup', label: 'CAO-functiegroep', width: '320px' },
]

const functionRows = computed<FunctionRow[]>(() =>
  Object.entries(store.functionMapping).map(([key, entry]) => ({
    id: key,
    abcFunction: key,
    displayName: entry.displayName ?? key,
    caoGroup: entry.caoGroup ?? '',
    confirmed: entry.confirmed ?? false,
  })),
)

// ─── Mapping-mutaties ──────────────────────────────────────────────

function updateGroup(abcFunction: string, value: string) {
  const current = store.functionMapping[abcFunction]
  if (!current) return
  store.setFunctionMapping(abcFunction, {
    caoGroup: value,
    startStep: current.startStep,
  })
}

function confirmRow(abcFunction: string) {
  store.confirmFunctionMapping(abcFunction)
}

/** Undo voor een per-rij-bevestiging — gebruikt door de "Wijzig"-link
 *  in de bevestigde-status-cel. Het mapping zelf (CAO + trede)
 *  blijft onveranderd; alleen `confirmed` flipt terug naar `false`,
 *  zodat de gebruiker via de selects kan bijstellen en opnieuw
 *  bevestigen.  */
function unconfirmRow(abcFunction: string) {
  store.unconfirmFunctionMapping(abcFunction)
}

function confirmAllFunctionMappings() {
  for (const fn of Object.keys(store.functionMapping)) {
    if (!store.functionMapping[fn].confirmed) {
      store.confirmFunctionMapping(fn)
    }
  }
}

// ─── Page-confirm ───────────────────────────────────────────────────

const allResolved = computed(() => store.allFunctionMappingsConfirmed)

const pendingCount = computed(() => store.pendingFunctionMappingCount)

const canConfirmPage = computed(() => allResolved.value)

function onConfirmClick() {
  if (!canConfirmPage.value) return
  store.confirmPage(4)
  nav.goToPage(5)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Functie-toewijzing</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Koppel de functies binnen ABC Metaal aan de juiste CAO-groep.
      </p>
    </div>

    <!-- PStepMessage bovenaan (niet dismissable) -->
    <PStepMessage tone="info">
      Welke functies binnen ABC Metaal vallen in welke CAO-functiegroep?
      We hebben per functie een suggestie gedaan op basis van de
      functietitel — bevestig of pas aan.
    </PStepMessage>

    <!-- Bronverwijzing boven de tabel — zelfde stijl als citaatblokken -->
    <div class="flex items-center gap-2">
      <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
        CAO M&amp;T 2026 — art. 31
      </span>
      <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
        Personeelshandboek ABC — §1.4
      </span>
      <span class="text-xs text-gray-500">
        Fuzzy match op functietitel &times; CAO-functiegroep-omschrijving
      </span>
    </div>

    <!-- Functie-koppeling tabel -->
    <PDataTable :columns="functionColumns" :rows="functionRows">
      <!-- ABC-functie: read-only, met subtitle voor displayName-override -->
      <template #cell-abcFunction="{ row }">
        <div>
          <p class="text-sm text-gray-900 font-medium">{{ row.displayName }}</p>
          <p v-if="row.displayName !== row.abcFunction" class="text-xs text-gray-500 mt-0.5">
            Oorspronkelijk: {{ row.abcFunction }}
          </p>
          <p class="text-xs text-gray-500 mt-0.5">
            <button
              type="button"
              class="underline hover:text-primary transition-colors"
              @click.stop="nav.goToPage(2)"
            >
              Wijzig in stap 2
            </button>
          </p>
        </div>
      </template>

      <!-- CAO-groep: PSelect met alle CAO-opties -->
      <template #cell-caoGroup="{ row }">
        <PSelect
          :model-value="row.caoGroup"
          :options="CAO_GROUPS"
          @update:model-value="(v: string) => updateGroup(row.abcFunction, v)"
        />
      </template>

      <!-- Acties: "Bevestigen"-knop per rij, verandert na bevestiging
           in een lichte success-chip + "Wijzig"-link. Een blauwe
           disabled primary-knop voelde te zwaar voor een passieve
           done-state en de unicode-checkmark zorgde voor onverwachte
           line-wraps in smalle kolommen. De chip-styling volgt het
           groen-met-witte-check-patroon dat de wizard-sidebar
           gebruikt voor bevestigde stappen — visueel consistent. -->
      <template #actions="{ row }">
        <PButton
          v-if="!row.confirmed"
          variant="secondary"
          size="sm"
          @click.stop="confirmRow(row.abcFunction)"
        >
          Bevestigen
        </PButton>
        <div v-else class="flex items-center justify-end gap-2">
          <span
            class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-success-light text-success text-xs font-medium whitespace-nowrap"
          >
            <Check :size="13" :stroke-width="2.5" aria-hidden="true" />
            Bevestigd
          </span>
          <button
            type="button"
            class="text-xs text-gray-500 underline hover:text-primary transition-colors"
            @click.stop="unconfirmRow(row.abcFunction)"
          >
            Wijzig
          </button>
        </div>
      </template>
    </PDataTable>

    <!-- Page-confirm onderaan, volgens p1/p2/p3-patroon -->
    <div
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <div class="text-xs text-gray-500">
        <template v-if="allResolved">Alles bevestigd</template>
        <template v-else>
          {{ functionRows.length - pendingCount }} van
          {{ functionRows.length }} koppelingen &middot;
          {{ pendingCount }} openstaand
        </template>
      </div>

      <div class="flex items-center gap-3">
        <!-- Bulk-confirm knop (secondary) — alleen actief bij pending rijen -->
        <PButton
          v-if="pendingCount > 0"
          variant="secondary"
          @click="confirmAllFunctionMappings"
        >
          Alle bevestigen
        </PButton>

        <!-- Primary bevestig-knop — alleen actief bij alle rijen resolved -->
        <PTooltip
          v-if="!canConfirmPage"
          text="Bevestig eerst alle functie-koppelingen"
          position="top"
        >
          <PButton variant="primary" :disabled="true">
            Bevestig Functie-toewijzing
          </PButton>
        </PTooltip>
        <PButton v-else variant="primary" @click="onConfirmClick">
          Bevestig Functie-toewijzing
        </PButton>
      </div>
    </div>
  </div>
</template>
