<script setup lang="ts">
/**
 * Smart Form — Page 6: Toeslagen.
 *
 * Twee secties:
 *
 *   A. Gevonden toeslagen — PCitaatItem-patroon:
 *      Elke toeslag toont een citaatblok uit het brondocument.
 *      In-place editing van de citaattekst. Delete = "niet van toepassing".
 *      Bronvermelding wijzigt naar "Bewerkt op DD-MM door gebruiker" na edit.
 *      Onderaan: "Toeslag toevoegen" knop.
 *   B. Cumulatie en pauzes — twee losse vragen.
 *
 * Datakoppeling met p7 (Grondslagen): de getter `grondslagAllowances`
 * op de store filtert toeslagen met `includesInGrondslag === true`
 * en eindstatus, zodat p7 zonder verdere logica een checkbox-groep
 * kan renderen.
 */
import { computed, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PButton from '@/components/ui/PButton.vue'

import PSlideOver from '@/components/modals/PSlideOver.vue'
import PModal from '@/components/modals/PModal.vue'

import { Trash2, Plus } from 'lucide-vue-next'

import { useSmartFormStore } from '@/stores/smart-form'
import { getSnippet } from '@/mock/source-snippets'
import type { SourceId } from '@/types/smart-form'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// ─── Allowances per sectie ─────────────────────────────────────────

const allowanceList = computed(() => Object.values(store.allowances))

const foundAllowances = computed(() =>
  allowanceList.value.filter((a) => a.variant === 'found'),
)


// ─── Edit-state per kaart ──────────────────────────────────────────
//
// We houden lokaal bij welke kaart in edit-mode staat; de store
// hoeft daar niets van te weten. Slechts één kaart tegelijk open —
// houdt de pagina overzichtelijk en voorkomt dat de gebruiker zich
// in meerdere half-ingevulde forms verstrikt.

const editingId = ref<string | null>(null)

// ─── In-place citaat editing (PCitaatItem pattern) ─────────────────
const toeslagSourceTextEdits = ref<Record<string, string>>({})
const toeslagEditedBy = ref<Record<string, string>>({})

function toggleToeslagEdit(id: string, currentText: string) {
  if (editingId.value === id) {
    // Annuleren
    editingId.value = null
    delete toeslagSourceTextEdits.value[id]
  } else {
    // Start editing
    editingId.value = id
    toeslagSourceTextEdits.value[id] = currentText
  }
}

function bevestigToeslag(id: string) {
  const wasEdited = editingId.value === id && toeslagSourceTextEdits.value[id] !== undefined
  if (wasEdited) {
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    toeslagEditedBy.value[id] = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  store.confirmAllowance(id)
  editingId.value = null
  delete toeslagSourceTextEdits.value[id]
}

// ─── Stapelbaar state per toeslag ─────────────────────────────────
import type { AllowanceStapelbaarheid } from '@/mock/allowances'

const stapelbaarEdits = ref<Record<string, AllowanceStapelbaarheid>>({})
const stapelbaarNoteEdits = ref<Record<string, string>>({})

const stapelbaarOptions = [
  { value: 'not-mentioned', label: 'Niet benoemd in bron' },
  { value: 'no', label: 'Nee' },
  { value: 'yes-non-cumulative', label: 'Ja, niet-cumulatief (alleen over uurloon)' },
  { value: 'yes-cumulative', label: 'Ja, cumulatief (over uurloon + andere toeslagen)' },
  { value: 'conditional', label: 'Voorwaardelijk / afwijkend' },
  { value: 'other', label: 'Anders, namelijk…' },
]

function stapelbaarValue(a: { id: string; stapelbaar?: AllowanceStapelbaarheid }): AllowanceStapelbaarheid {
  return stapelbaarEdits.value[a.id] ?? a.stapelbaar ?? 'not-mentioned'
}

// Show "Licht toe" field for last 3 options
function showStapelbaarNote(value: AllowanceStapelbaarheid): boolean {
  return ['yes-cumulative', 'conditional', 'other'].includes(value)
}

function onStapelbaarChange(id: string, value: AllowanceStapelbaarheid) {
  stapelbaarEdits.value[id] = value
  if (!showStapelbaarNote(value)) {
    delete stapelbaarNoteEdits.value[id]
  }
}

// ─── Delete toeslag (niet van toepassing) ──────────────────────────
const showDeleteToeslagModal = ref(false)
const toeslagToDelete = ref<string | null>(null)

// ─── Vakantiebijslag state ─────────────────────────────────────────
const vakantiePercentage = ref('8,33')
const vakantieEditing = ref(false)
const vakantieEditedBy = ref('')

function bevestigVakantie() {
  vakantieEditing.value = false
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  vakantieEditedBy.value = `Bewerkt op ${dd}-${mm} door gebruiker`
}

function requestDeleteToeslag(id: string) {
  toeslagToDelete.value = id
  showDeleteToeslagModal.value = true
}

function confirmDeleteToeslag() {
  if (toeslagToDelete.value) {
    store.markAllowanceNotApplicable(toeslagToDelete.value)
    editingId.value = null
  }
  showDeleteToeslagModal.value = false
  toeslagToDelete.value = null
}

// ─── Toeslag toevoegen modal ───────────────────────────────────────
const showAddToeslagModal = ref(false)
const newToeslagTitle = ref('')
const newToeslagCitaat = ref('')

function addToeslag() {
  if (!newToeslagTitle.value.trim()) return
  // In productie: store.addAllowance(...)
  showAddToeslagModal.value = false
  newToeslagTitle.value = ''
  newToeslagCitaat.value = ''
}

// ─── Source-slideover ──────────────────────────────────────────────

const slideOver = ref<{
  open: boolean
  sourceId: SourceId | null
  reference: string
}>({ open: false, sourceId: null, reference: '' })

function closeSlideOver() {
  slideOver.value.open = false
}

const slideOverSnippet = computed(() => {
  if (!slideOver.value.sourceId) return ''
  return (
    getSnippet(slideOver.value.sourceId, slideOver.value.reference) ?? ''
  )
})

// ─── Footer-progressie ─────────────────────────────────────────────

// ─── Sectie C — cumulatie + pauzes status ──────────────────────────

const cumulationField = computed(() => store.fields['p5.cumulationRule'])
const paidBreaksField = computed(() => store.fields['p5.paidBreaks'])

const totalAllowances = computed(() => allowanceList.value.length)
const resolvedAllowances = computed(
  () => allowanceList.value.filter((a) => a.status !== 'pending').length,
)
const pendingAllowances = computed(() => store.pendingAllowancesCount)

// Sectie C: een veld is "open" als status `prefilled` is met de
// not-found-marker en er geen bevestiging is gedaan. We tellen
// hoeveel van de 2 nog actie vereisen.
const cumulationResolved = computed(() => {
  const f = cumulationField.value
  return f?.status === 'confirmed' || f?.status === 'edited' || f?.status === 'na'
})
const paidBreaksResolved = computed(() => {
  const f = paidBreaksField.value
  return f?.status === 'confirmed' || f?.status === 'edited' || f?.status === 'na'
})
const sectionCResolved = computed(
  () => Number(cumulationResolved.value) + Number(paidBreaksResolved.value),
)
const sectionCPending = computed(() => 2 - sectionCResolved.value)

const totalPending = computed(() => pendingAllowances.value + sectionCPending.value)

const allResolved = computed(
  () =>
    store.allAllowancesResolved && cumulationResolved.value && paidBreaksResolved.value,
)

// ─── Bulk-confirm ──────────────────────────────────────────────────

function onConfirmAllOpen() {
  // Alle pending allowances → bevestigen volgens hun variant.
  for (const a of allowanceList.value) {
    if (a.status === 'pending') store.confirmAllowance(a.id)
  }
  // Sectie C: bevestig de niet-gevonden-conclusie als nog open.
  if (!cumulationResolved.value) store.markFieldNotApplicable('p5.cumulationRule')
  if (!paidBreaksResolved.value) store.markFieldNotApplicable('p5.paidBreaks')
}

function onConfirmPage() {
  if (!allResolved.value) return
  store.confirmPage(5)
  nav.goToPage(6)
}
</script>

<template>
  <div class="space-y-6">
    <!-- ── Pagina-titel ─────────────────────────────────────── -->
    <header>
      <h1 class="text-2xl font-bold text-gray-900">Toeslagen</h1>
      <p class="mt-1 text-sm text-gray-500">
        Bevestig welke toeslagen ABC Metaal voert. Bevestigde toeslagen
        die meetellen voor de grondslag verschijnen in stap 6.
      </p>
    </header>

    <!-- ── Eén Parry-melding bovenaan ───────────────────────── -->
    <PStepMessage tone="info">
      We hebben deze toeslagen voor jullie verzameld. Bevestig per toeslag
      dat de regeling klopt voor ABC Metaal, wijzig waar nodig of markeer
      als niet van toepassing.
    </PStepMessage>

    <!-- ── Sectie A — Gevonden toeslagen (PCitaatItem patroon) ─ -->
    <PDetailSection title="Gevonden toeslagen" subtitle="Welke toeslagen gelden er voor ABC Metaal?">
      <div class="space-y-4 pt-2">
        <!-- Per toeslag een citaat-kaart -->
        <div
          v-for="a in foundAllowances"
          :key="a.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header: titel + delete icon -->
          <div class="mb-3 flex items-start justify-between">
            <p class="text-sm font-semibold text-gray-900">{{ a.title }}</p>
            <button
              v-if="editingId === a.id"
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Niet van toepassing"
              @click="requestDeleteToeslag(a.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="editingId === a.id"
              v-model="toeslagSourceTextEdits[a.id]"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ a.sourceText || a.summary }}"
            </p>
          </div>

          <!-- Stapelbaar met andere toeslagen -->
          <div class="mb-4 pb-4 border-b border-gray-100">
            <label class="block text-xs font-medium text-gray-600 mb-2">Stapelbaar met andere toeslagen?</label>
            <div class="flex flex-col gap-3">
              <select
                :value="stapelbaarValue(a)"
                class="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:border-primary focus:ring-1 focus:ring-primary"
                @change="onStapelbaarChange(a.id, ($event.target as HTMLSelectElement).value as AllowanceStapelbaarheid)"
              >
                <option v-for="opt in stapelbaarOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <input
                v-if="showStapelbaarNote(stapelbaarValue(a))"
                :value="stapelbaarNoteEdits[a.id] ?? a.stapelbaarNote ?? ''"
                type="text"
                class="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="Licht toe..."
                @input="stapelbaarNoteEdits[a.id] = ($event.target as HTMLInputElement).value"
              />
            </div>
          </div>

          <!-- Knoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
            <PButton
              variant="secondary"
              size="standard"
              @click="toggleToeslagEdit(a.id, a.sourceText || a.summary || '')"
            >
              {{ editingId === a.id ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                variant="primary"
                size="standard"
                @click="bevestigToeslag(a.id)"
              >
                Bevestig
              </PButton>
            </div>
            <p v-if="a.origin" class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ toeslagEditedBy[a.id] || `Gevonden in ${a.origin.source} — ${a.origin.ref}` }}
            </p>
          </div>
        </div>

        <!-- Toeslag toevoegen -->
        <div class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700">Toeslag toevoegen</p>
              <p class="text-xs text-gray-500 mt-0.5">Voeg een toeslag toe die niet in de documenten is gevonden</p>
            </div>
            <PButton variant="secondary" size="standard" @click="showAddToeslagModal = true">
              <Plus class="w-4 h-4 mr-1" />
              Toevoegen
            </PButton>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Vakantiebijslag ──────────────────────── -->
    <PDetailSection title="Vakantiebijslag" subtitle="Wat is het percentage van de jaarlijkse vakantijbijslag of vakantietoeslag?">
      <div class="space-y-4 pt-2">
        <!-- Citaatblok + bronvermelding rechtsonder -->
        <div>
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <p class="text-sm text-gray-700 leading-relaxed italic">
              "De CAO Metaal &amp; Techniek schrijft 8% voor; ABC Metaal Personeelshandboek noemt 8,33%. Het hoogste percentage is leidend."
            </p>
          </div>
          <!-- Bron rechts onder het citaatblok -->
          <div class="flex justify-end mt-1.5">
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ vakantieEditedBy || 'CAO Metaal &amp; Techniek — art. 24' }}
            </p>
          </div>
        </div>

        <!-- Percentage input (smaller) + knoppen op één rij -->
        <div class="flex items-end gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Percentage</label>
            <div class="relative w-36">
              <PInput
                type="text"
                :model-value="vakantiePercentage"
                placeholder="bv. 8,33"
                @update:model-value="vakantiePercentage = $event"
              />
              <span
                class="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none"
              >
                %
              </span>
            </div>
          </div>
          <div class="flex items-center gap-2 pb-0.5">
            <PButton
              variant="secondary"
              size="standard"
              @click="vakantieEditing = !vakantieEditing"
            >
              {{ vakantieEditing ? 'Annuleren' : 'Wijzig' }}
            </PButton>
            <PButton
              variant="primary"
              size="standard"
              @click="bevestigVakantie"
            >
              Bevestig
            </PButton>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Footer ───────────────────────────────────────────── -->
    <footer
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <p class="text-sm text-gray-600">
        <template v-if="allResolved">Alles bevestigd</template>
        <template v-else>
          <strong>{{ resolvedAllowances }}</strong> van
          {{ totalAllowances }} toeslagen
          <span class="text-gray-500">· {{ totalPending }} openstaand</span>
        </template>
      </p>
      <div class="flex items-center gap-2">
        <PButton
          variant="secondary"
          :disabled="totalPending === 0"
          @click="onConfirmAllOpen"
        >
          Alle bevestigen
        </PButton>
        <PButton
          variant="primary"
          :disabled="!allResolved"
          @click="onConfirmPage"
        >
          Bevestig Toeslagen
        </PButton>
      </div>
    </footer>

    <!-- ── Modal: Toeslag niet van toepassing ─────────────────── -->
    <PModal
      :open="showDeleteToeslagModal"
      title="Toeslag niet van toepassing"
      max-width="sm"
      @close="showDeleteToeslagModal = false"
    >
      <p class="text-sm text-gray-600">
        Weet je zeker dat deze toeslag niet van toepassing is voor ABC Metaal?
      </p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showDeleteToeslagModal = false">Annuleren</PButton>
          <PButton variant="primary" class="bg-red-600 hover:bg-red-700" @click="confirmDeleteToeslag">Niet van toepassing</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Modal: Toeslag toevoegen ─────────────────────────── -->
    <PModal
      :open="showAddToeslagModal"
      title="Toeslag toevoegen"
      max-width="md"
      @close="showAddToeslagModal = false"
    >
      <div class="space-y-4">
        <PFormField label="Naam toeslag">
          <PInput v-model="newToeslagTitle" placeholder="Bijv. Ploegentoeslag" />
        </PFormField>
        <PFormField label="Omschrijving / citaat">
          <textarea
            v-model="newToeslagCitaat"
            rows="3"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary"
            placeholder="Beschrijf de regeling of plak de tekst uit het brondocument"
          />
        </PFormField>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showAddToeslagModal = false">Annuleren</PButton>
          <PButton variant="primary" @click="addToeslag">Toevoegen</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Source-slideover ─────────────────────────────────── -->
    <PSlideOver
      v-if="slideOver.open"
      :open="slideOver.open"
      :title="slideOver.sourceId ?? ''"
      @close="closeSlideOver"
    >
      <template #default>
        <div class="p-6 space-y-3 text-sm text-gray-700 leading-relaxed">
          <div v-if="slideOver.sourceId" class="text-xs text-gray-500">
            Verwijzing: <code>{{ slideOver.reference }}</code>
          </div>
          <p v-if="slideOverSnippet">{{ slideOverSnippet }}</p>
          <p v-else class="italic text-gray-500">
            Geen tekstfragment beschikbaar voor deze verwijzing.
          </p>
        </div>
      </template>
    </PSlideOver>
  </div>
</template>
