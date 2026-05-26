<script setup lang="ts">
/**
 * Stap 13 — Pensioen.
 *
 * Structuur:
 *   - Parry-melding bovenaan (PMT-reglement uitleg)
 *   - Premies sectie:
 *     - Dropdown: "Hanteert ABC Metaal een leeftijdsafhankelijke pensioenpremie?"
 *     - Bij Nee: werkgeverspremie (%)
 *     - Bij Ja: gemiddelde pensioendruk (%)
 *     - Twee-koloms: Maximum pensioengevend loon (€) + Franchise 2026 (€)
 *
 * Pensioengrondslag leeft op p6 (Grondslagen); geen duplicatie hier.
 * Pensioenfonds-keuze is al in voorbereiding vastgesteld — geen sectie A meer.
 *
 * Opmerking: type="text" inputs i.p.v. type="number" omdat Nederlandse
 * decimalen (komma) en duizendtallenpunten niet betrouwbaar werken op
 * alle browsers in HTML number-inputs.
 */
import { computed, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { useSmartFormStore } from '@/stores/smart-form'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PInput from '@/components/forms/PInput.vue'
import PButton from '@/components/ui/PButton.vue'
import { Check } from 'lucide-vue-next'

const nav = useSmartFormNav()
const store = useSmartFormStore()

// ─── Field-IDs ─────────────────────────────────────────────────────

const FIELD_IDS = {
  werkgever: 'p12.werkgeverspremie',
  franchise: 'p12.franchise',
  maxLoon: 'p12.maxLoon',
  leeftijdsAfhankelijk: 'p12.leeftijdsAfhankelijk',
  gemPensioendruk: 'p12.gemPensioendruk',
} as const

// ─── Field-helpers ─────────────────────────────────────────────────

function fieldValue(id: string): string {
  const v = store.fields[id]?.value
  return typeof v === 'string' ? v : v == null ? '' : String(v)
}

function fieldStatus(id: string) {
  return store.fields[id]?.status ?? 'unset'
}


function onEdit(id: string, value: string) {
  store.editField(id, value)
}

function confirmField(id: string) {
  store.confirmField(id)
}

// ─── Premies edit-state ────────────────────────────────────────────

// Lokale edit-modus voor de premiekaart (los van store-status)
const premieEditing = ref(false)
const premieEditWaarde = ref('')

// Is de gevonden/gekozen premie leeftijdsafhankelijk?
const isLeeftijdsafhankelijk = computed(
  () => fieldValue(FIELD_IDS.leeftijdsAfhankelijk) === 'Ja, leeftijdsafhankelijk',
)

// Label dat getoond wordt afhankelijk van premie-type
const premieSoortLabel = computed(() =>
  isLeeftijdsafhankelijk.value ? 'Gemiddelde pensioendruk' : 'Vlakke premie',
)

// De huidige premiewaarde (vlak of gemiddelde pensioendruk)
const premieWaarde = computed(() =>
  isLeeftijdsafhankelijk.value
    ? fieldValue(FIELD_IDS.gemPensioendruk)
    : fieldValue(FIELD_IDS.werkgever),
)

// Bevestigd?
const premieConfirmed = computed(
  () => fieldStatus(FIELD_IDS.werkgever) === 'confirmed'
    || fieldStatus(FIELD_IDS.gemPensioendruk) === 'confirmed',
)

function startPremieEdit() {
  premieEditWaarde.value = premieWaarde.value
  premieEditing.value = true
}

function cancelPremieEdit() {
  premieEditing.value = false
  premieEditWaarde.value = ''
}

function setPremieType(leeftijdsafh: boolean) {
  if (leeftijdsafh) {
    onEdit(FIELD_IDS.leeftijdsAfhankelijk, 'Ja, leeftijdsafhankelijk')
    // Zet vlakke premie-waarde over als startpunt voor gemiddelde druk
    if (!fieldValue(FIELD_IDS.gemPensioendruk)) {
      premieEditWaarde.value = fieldValue(FIELD_IDS.werkgever)
    }
  } else {
    onEdit(FIELD_IDS.leeftijdsAfhankelijk, 'Nee, vlakke premie')
    const f = store.fields[FIELD_IDS.gemPensioendruk]
    if (f) { f.value = ''; f.status = 'unset' }
  }
}

function bevestigPremie() {
  if (isLeeftijdsafhankelijk.value) {
    onEdit(FIELD_IDS.gemPensioendruk, premieEditWaarde.value)
    confirmField(FIELD_IDS.gemPensioendruk)
  } else {
    onEdit(FIELD_IDS.werkgever, premieEditWaarde.value)
    confirmField(FIELD_IDS.werkgever)
  }
  confirmField(FIELD_IDS.leeftijdsAfhankelijk)
  premieEditing.value = false
}

// ─── Page-confirm ──────────────────────────────────────────────────

/**
 * Welke velden zijn op dit moment relevant voor de pending-counter?
 * Sectie B + leeftijdsAfhankelijk altijd; gemPensioendruk alleen
 * wanneer "Ja" is gekozen. Zo telt de bulk-confirm geen onzichtbaar
 * veld mee.
 */
const relevantFieldIds = computed<string[]>(() => {
  const base: string[] = [
    FIELD_IDS.franchise,
    FIELD_IDS.maxLoon,
    // Premie telt als één item ongeacht type
    isLeeftijdsafhankelijk.value ? FIELD_IDS.gemPensioendruk : FIELD_IDS.werkgever,
  ]
  return base
})

const pendingFieldCount = computed(
  () =>
    relevantFieldIds.value.filter(
      (id) =>
        fieldStatus(id) !== 'confirmed' && fieldStatus(id) !== 'edited',
    ).length,
)

const totalFieldCount = computed(() => relevantFieldIds.value.length)

const allDecided = computed(() => pendingFieldCount.value === 0)

function onConfirmAllOpen() {
  // Bevestigt alle nog niet besloten relevante velden in één keer.
  // Velden die `unset` staan zonder waarde slaan we over — anders
  // bevestigen we lege strings als geldig antwoord.
  for (const id of relevantFieldIds.value) {
    const status = fieldStatus(id)
    if (status === 'confirmed' || status === 'edited') continue
    const value = store.fields[id]?.value
    const hasValue =
      typeof value === 'string' ? value.trim().length > 0 : value != null
    if (hasValue) confirmField(id)
  }
}

function onConfirmPage() {
  // Onzichtbare velden uit `openItemIds` strippen voordat we de page
  // bevestigen. Reden: `gemPensioendruk` staat als `unset` in de seed
  // (en dus in `openItemIds`), maar is alleen relevant zodra de
  // gebruiker leeftijdsafhankelijke premie op "Ja" zet. Zonder deze
  // cleanup zou `store.confirmPage(13)` blokkeren op een veld dat
  // de gebruiker niet eens kan zien.
  const page = store.pages.find((p) => p.id === 12)
  if (page) {
    const relevant = new Set(relevantFieldIds.value)
    page.openItemIds = page.openItemIds.filter((id) => relevant.has(id))
  }
  store.confirmPage(12)
  nav.goToPage(13)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Pensioen</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Bevestig de premies, eventuele leeftijdsafhankelijke pensioendruk
        en het maximum pensioengevend loon.
      </p>
    </div>

    <!-- Parry-melding -->
    <PStepMessage tone="info">
      De premies en bedragen komen uit het PMT-reglement 2026. De pre-fill
      reflecteert de standaard PMT-staffel; voor afwijkende collectieve
      afspraken kan je de waarden hier overschrijven.
    </PStepMessage>

    <!-- ── Premies ────────────────────────────────────────────── -->
    <PDetailSection title="Premies">
      <div class="space-y-4 pt-2">

        <!-- ── Premiekaart ──────────────────────────────────────── -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <!-- Header -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">Pensioenpremie werkgever</p>
              <p class="text-xs text-gray-500 mt-0.5">{{ premieSoortLabel }}</p>
            </div>
            <span
              v-if="premieConfirmed && !premieEditing"
              class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
            >
              <Check class="w-3 h-3" /> Bevestigd
            </span>
          </div>

          <!-- Citaatblok / Edit -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <!-- Read-only -->
            <p v-if="!premieEditing" class="text-sm text-gray-700 leading-relaxed italic">
              "{{ premieSoortLabel }}: {{ premieWaarde || '—' }}%"
            </p>

            <!-- Edit-modus -->
            <div v-else class="space-y-4">
              <!-- Premie-type toggle -->
              <div>
                <p class="text-xs font-medium text-gray-600 mb-2">Type premie</p>
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs rounded-lg border transition-colors"
                    :class="!isLeeftijdsafhankelijk
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'"
                    @click="setPremieType(false)"
                  >
                    Vlakke premie
                  </button>
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs rounded-lg border transition-colors"
                    :class="isLeeftijdsafhankelijk
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'"
                    @click="setPremieType(true)"
                  >
                    Leeftijdsafhankelijk
                  </button>
                </div>
                <p v-if="isLeeftijdsafhankelijk" class="mt-2 text-xs text-gray-500">
                  Vul de gemiddelde pensioendruk in — het gewogen gemiddelde over alle leeftijdsgroepen.
                </p>
              </div>

              <!-- Percentage input -->
              <div>
                <p class="text-xs font-medium text-gray-600 mb-1">
                  {{ isLeeftijdsafhankelijk ? 'Gemiddelde pensioendruk' : 'Vlakke werkgeverspremie' }}
                </p>
                <div class="relative max-w-xs">
                  <PInput
                    v-model="premieEditWaarde"
                    type="text"
                    :placeholder="isLeeftijdsafhankelijk ? 'bv. 18,5' : 'bv. 21,55'"
                  />
                  <span class="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Knoppen + bron -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton
                variant="secondary"
                size="standard"
                @click="premieEditing ? cancelPremieEdit() : startPremieEdit()"
              >
                {{ premieEditing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                v-if="!premieConfirmed || premieEditing"
                variant="primary"
                size="standard"
                @click="bevestigPremie"
              >
                Bevestig
              </PButton>
            </div>
            <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              PMT-reglement 2026 — art. 11
            </span>
          </div>
        </div>

        <!-- ── Max pensioengevend loon + Franchise ──────────────── -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Maximum pensioengevend loon -->
          <div class="rounded-xl border border-gray-200 bg-white p-5">
            <p class="text-sm font-semibold text-gray-900 mb-1">Maximum pensioengevend loon</p>
            <p class="text-xs text-gray-500 mb-3">Salarisdelen boven dit maximum tellen niet mee voor PMT-opbouw.</p>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">€</span>
              <PInput
                :model-value="fieldValue(FIELD_IDS.maxLoon)"
                type="text"
                placeholder="bv. 137.800"
                class="pl-7"
                @update:model-value="onEdit(FIELD_IDS.maxLoon, $event)"
              />
            </div>
            <div class="mt-3 flex items-center justify-between">
              <PButton
                v-if="fieldStatus(FIELD_IDS.maxLoon) !== 'confirmed'"
                variant="primary"
                size="standard"
                @click="confirmField(FIELD_IDS.maxLoon)"
              >Bevestig</PButton>
              <span v-else class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                <Check class="w-3 h-3" /> Bevestigd
              </span>
              <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
                PMT 2026 — art. 7
              </span>
            </div>
          </div>

          <!-- Franchise 2026 -->
          <div class="rounded-xl border border-gray-200 bg-white p-5">
            <p class="text-sm font-semibold text-gray-900 mb-1">Franchise 2026</p>
            <p class="text-xs text-gray-500 mb-3">Het deel van het loon waarover geen pensioen wordt opgebouwd.</p>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">€</span>
              <PInput
                :model-value="fieldValue(FIELD_IDS.franchise)"
                type="text"
                placeholder="bv. 17.545"
                class="pl-7"
                @update:model-value="onEdit(FIELD_IDS.franchise, $event)"
              />
            </div>
            <div class="mt-3 flex items-center justify-between">
              <PButton
                v-if="fieldStatus(FIELD_IDS.franchise) !== 'confirmed'"
                variant="primary"
                size="standard"
                @click="confirmField(FIELD_IDS.franchise)"
              >Bevestig</PButton>
              <span v-else class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                <Check class="w-3 h-3" /> Bevestigd
              </span>
              <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
                PMT 2026 — art. 8
              </span>
            </div>
          </div>
        </div>
      </div>
    </PDetailSection>




    <!-- ── Page-bevestiging ──────────────────────────────���────── -->
    <div
      class="flex items-center justify-between gap-4 pt-4 border-t border-gray-200"
    >
      <p class="text-sm text-gray-600">
        <template v-if="allDecided">Alles bevestigd</template>
        <template v-else>
          <strong>{{ totalFieldCount - pendingFieldCount }}</strong>
          van {{ totalFieldCount }} velden
          <span class="text-gray-500">· {{ pendingFieldCount }} openstaand</span>
        </template>
      </p>
      <div class="flex items-center gap-3">
        <PButton
          variant="secondary"
          :disabled="allDecided"
          @click="onConfirmAllOpen"
        >
          Alle bevestigen
        </PButton>
        <PButton
          variant="primary"
          :disabled="!allDecided"
          @click="onConfirmPage"
        >
          Bevestig Pensioen
        </PButton>
      </div>
    </div>
  </div>
</template>
