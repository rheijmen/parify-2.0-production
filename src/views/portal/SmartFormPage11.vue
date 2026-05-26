<!--
  Smart Form — pagina 5: Verlof & Vakanties (voorheen pagina 11 "Verlof").

  Na herschikking van de paginavolgorde is dit nu stap 5 in de wizard.
  De component-bestandsnaam blijft SmartFormPage11.vue maar wordt via
  de router gemapt naar pageId 5.

  Secties:
   - A: Vakantiedagen (standaarddagen + berekende uren read-only)
   - B: Leeftijdsafhankelijke extra dagen (bewerkbare tabel + modal)
   - C: Verlofdag waarde
   - D: ADV/ATV regeling (met citaat/bron/bewerken/bevestig patroon)
   - E: Feestdagen (selecteerbaar + verplichte aanwending verlof)
   - F: Bijzonder verlof (met citaat/bron/bewerken/bevestig patroon)
   - G: Doorbetaalde pauzes
   - H: Aanvullend WAZO-verlof
-->
<script setup lang="ts">
import { computed, inject, reactive, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { useSmartFormStore, type LeaveState } from '@/stores/smart-form'
import type { SourceId } from '@/types/smart-form'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'
import PCheckbox from '@/components/forms/PCheckbox.vue'
import PButton from '@/components/ui/PButton.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'
import PModal from '@/components/modals/PModal.vue'
import { Plus, FileQuestion, X, ExternalLink, Trash2 } from 'lucide-vue-next'

const store = useSmartFormStore()
const nav = useSmartFormNav()

const openSource =
  inject<(payload: { sourceId: SourceId; reference: string }) => void>(
    'openSource',
  )

// ─── Veld-IDs (nu p5 na herschikking) ──────────────────────────────

  const FIELD_IDS = {
    vakantiedagen: 'p6.vakantiedagen',
    leeftijdsExtra: 'p6.leeftijdsExtra',
    vervaltermijn: 'p6.vervaltermijn',
    adv: 'p6.adv',
    advUitbetaling: 'p6.advUitbetaling',
    collectieveSluiting: 'p6.collectieveSluiting',
  }

function fieldStatus(id: string) {
  return store.fields[id]?.status ?? 'unset'
}

function originOf(id: string) {
  const o = store.fields[id]?.origin
  return o ? { sourceId: o.source, reference: o.ref } : null
}

function onEdit(id: string, value: string) {
  store.editField(id, value)
}

// ─── Sectie C — ADV/ATV regeling ───────────────────────────────────
const advAtvText = ref(
  'Afhankelijk van het soort dienstverband:\n- Dagdienst of Tweeploegendienst: 88 ADV-uren per kalenderjaar op basis van een fulltime dienstverband\n- Volcontinudienst: 76 ADV-uren per kalenderjaar op basis van een fulltime dienstverband'
)
const advAtvToekenning = ref(
  '- Dagdienst of Tweeploegendienst: Uren kunnen in overleg flexibel in tijd worden opgenomen.\n- Volcontinudienst: ADV-uren worden vooraf verwerkt in de vastgestelde vijfploegendienstroosters'
)
const advAtvAanvullend = ref('Nee')
const advAtvEditing = ref(false)
const advAtvEditText = ref('')
const advAtvEditedBy = ref('')

// ─── ADV/ATV invloed op gewerkte uren ──────────────────────────────
const advInvloedValue = ref('not-mentioned')
const advInvloedNote = ref('')

const advInvloedOptions = [
  { value: 'not-mentioned', label: 'Niet benoemd in bron' },
  { value: 'geen', label: 'Geen: ADV-uren worden volledig bovenop contracturen vergoed' },
  { value: 'verminderend', label: 'Verminderend, namelijk…' },
  { value: 'neutraal', label: 'Neutraal, namelijk…' },
  { value: 'conditional', label: 'Voorwaardelijk / afwijkend' },
  { value: 'other', label: 'Anders, namelijk…' },
]

function showAdvInvloedNote(value: string): boolean {
  return ['verminderend', 'neutraal', 'conditional', 'other'].includes(value)
}

function toggleAdvAtvEdit() {
  if (advAtvEditing.value) {
    advAtvEditing.value = false
    advAtvEditText.value = ''
  } else {
    advAtvEditText.value = advAtvText.value
    advAtvEditing.value = true
  }
}

function bevestigAdvAtv() {
  if (advAtvEditing.value) {
    advAtvText.value = advAtvEditText.value
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    advAtvEditedBy.value = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  advAtvEditing.value = false
  advAtvEditText.value = ''
}

// ─── Sectie D — Feestdagen ─────────────────────────────────────────
//
// Read-only lijst, geseed in deze component (niet in de store) omdat
// de feestdagen geen status-machine kennen — ze zijn óf erkend óf
// niet — en geen onderdeel zijn van de bevestig-flow per veld. De
// gebruiker kan optioneel een eigen feestdag toevoegen via lokale
// state; bij confirmPage wordt die lijst nog niet gepersisteerd
// (toekomstige iteratie kan dit naar `store.fields` verplaatsen).

interface FeestdagRow {
  id: string
  name: string
  note: string
}

const baseFeestdagen: FeestdagRow[] = [
  { id: 'nj', name: 'Nieuwjaarsdag', note: '' },
  { id: 'pa', name: 'Tweede Paasdag', note: '' },
  { id: 'kd', name: 'Koningsdag', note: '' },
  { id: 'bd', name: 'Bevrijdingsdag (lustrum)', note: '1× per 5 jaar' },
  { id: 'hv', name: 'Hemelvaartsdag', note: '' },
  { id: 'pi', name: 'Tweede Pinksterdag', note: '' },
  { id: 'k1', name: 'Eerste Kerstdag', note: '' },
  { id: 'k2', name: 'Tweede Kerstdag', note: '' },
]

// Demo: één vooraf opgeslagen custom feestdag
const customFeestdagen = ref<FeestdagRow[]>([
  { id: 'custom-gv', name: 'Goede Vrijdag', note: 'Bedrijfseigen' },
])
const allFeestdagen = computed(() => [
  ...baseFeestdagen,
  ...customFeestdagen.value,
])

const showAddFeestdag = ref(false)
const newFeestdagName = ref('')

function addFeestdag() {
  const name = newFeestdagName.value.trim()
  if (name === '') return
  customFeestdagen.value.push({
    id: `custom-${Date.now()}`,
    name,
    note: 'Bedrijfseigen',
  })
  newFeestdagName.value = ''
  showAddFeestdag.value = false
}

// ─── Sectie D + E — verlof-cards ───────────────────────────────────

const editingIds = ref<Set<string>>(new Set())

/** Plain-string draft, identiek pattern aan p9. */
interface LeaveDraft {
  daysAmount: string
  unit: string
  paymentPct: string
  requiresOverleg: boolean
  conditions: string
}

const drafts = reactive<Record<string, LeaveDraft>>({})

function saveEdit(id: string) {
  const d = drafts[id]
  if (!d) return
  const days = d.daysAmount.trim() === '' ? undefined : Number(d.daysAmount)
  const pay = d.paymentPct.trim() === '' ? undefined : Number(d.paymentPct)
  store.editLeave(id, {
    daysAmount: days,
    unit: d.unit === '' ? undefined : (d.unit as LeaveState['unit']),
    paymentPct: pay,
    requiresOverleg: d.requiresOverleg,
    conditions: d.conditions.trim() || undefined,
  })
  editingIds.value.delete(id)
  delete drafts[id]
}

function onConfirmCard(id: string) {
  if (editingIds.value.has(id)) {
    saveEdit(id)
    return
  }
  store.confirmLeave(id)
}

// ─── Veld-helpers ──────────────────────────────────────────────────

function fieldValue(id: string): string {
  const v = store.fields[id]?.value
  return typeof v === 'string' ? v : ''
}

// ─── Sectie A — Berekende uren (o.b.v. fulltime definitie p2) ──────

// Fulltime uren uit pagina 2 (38 uur/week voor ABC Metaal)
const fulltimeUrenPerWeek = 38

const berekendUren = computed(() => {
  const dagen = Number(fieldValue(FIELD_IDS.vakantiedagen)) || 25
  const urenPerDag = fulltimeUrenPerWeek / 5 // 7,6 uur per dag
  const totaalUren = Math.round(dagen * urenPerDag * 10) / 10 // 1 decimaal
  return `${totaalUren} uur`
})

// ─── Sectie B — Leeftijdsafhankelijke extra dagen tabel ────────────

interface LeeftijdRij {
  leeftijd: string
  extraDagen: string
}

const leeftijdStaffel = ref<LeeftijdRij[]>([
  { leeftijd: 'Vanaf 50 jaar', extraDagen: '1 dag' },
  { leeftijd: 'Vanaf 55 jaar', extraDagen: '2 dagen' },
  { leeftijd: 'Vanaf 60 jaar', extraDagen: '3 dagen' },
])

const leeftijdColumns: readonly Column[] = [
  { key: 'leeftijd', label: 'Leeftijd', width: '50%' },
  { key: 'extraDagen', label: 'Extra dagen' },
]

const showLeeftijdModal = ref(false)

// Editable copy voor modal
const leeftijdStaffelEdit = ref<LeeftijdRij[]>([])

function openLeeftijdModal() {
  // Maak een kopie voor bewerking
  leeftijdStaffelEdit.value = leeftijdStaffel.value.map(r => ({ ...r }))
  showLeeftijdModal.value = true
}

function saveLeeftijdStaffel() {
  leeftijdStaffel.value = leeftijdStaffelEdit.value.map(r => ({ ...r }))
  showLeeftijdModal.value = false
}

function addLeeftijdRij() {
  leeftijdStaffelEdit.value.push({ leeftijd: '', extraDagen: '' })
}

function removeLeeftijdRij(index: number) {
  leeftijdStaffelEdit.value.splice(index, 1)
}

// ─── Sectie C — Feestdagen selectie ────────────────────────────────

const selectedFeestdagen = reactive<Record<string, boolean>>({
  nj: true,
  pa: true,
  kd: true,
  bd: true,
  hv: true,
  pi: true,
  k1: true,
  k2: true,
  'custom-gv': true, // Demo custom feestdag
})

// Verplichte aanwending verlof velden
const heeftCollectieveSluiting = ref(true)
const collectievePeriodes = ref('Kerst t/m Nieuwjaar (27 december t/m 1 januari)')
const verlofType = ref('Reguliere vakantiedagen')

// ─── Sectie D — Bijzonder verlof ───────────────────────────────────

const bijzonderVerlof = computed(() =>
  Object.values(store.leaves).filter((l) => l.variant === 'found'),
)

function formatOrigin(origin: { source: string; ref: string } | null | undefined) {
  if (!origin) return ''
  const sourceNames: Record<string, string> = {
    'cao-mt-2026': 'CAO Metaal & Techniek 2026',
    'handboek-abc-2025': 'ABC Personeelshandboek',
  }
  return `${sourceNames[origin.source] || origin.source} — ${origin.ref}`
}

// ─── Sectie C — Verlofdag waarde ────────────────────────────────────────────
const verlofdagWaardeText = ref(
  'De waarde van een verlofdag is op 0,385% vastgesteld, waarbij dit percentage is gebaseerd op 260 werkbare dagen.'
)
const verlofdagWaardeEditing = ref(false)
const verlofdagWaardeEdit = ref('')
const verlofdagWaardeEditedBy = ref('')
const verlofdagWaardeDeleteRequest = ref(false)

function toggleVerlofdagWaardeEdit() {
  if (verlofdagWaardeEditing.value) {
    verlofdagWaardeEditing.value = false
    verlofdagWaardeEdit.value = ''
  } else {
    verlofdagWaardeEdit.value = verlofdagWaardeText.value
    verlofdagWaardeEditing.value = true
  }
}

function bevestigVerlofdagWaarde() {
  if (verlofdagWaardeEditing.value) {
    verlofdagWaardeText.value = verlofdagWaardeEdit.value
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    verlofdagWaardeEditedBy.value = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  verlofdagWaardeEditing.value = false
  verlofdagWaardeEdit.value = ''
}

// In-place editing voor bijzonder verlof citaten
const leaveSourceTextEdits = reactive<Record<string, string>>({})

/** Bijhouden welke verloven zijn bewerkt door de user, inclusief datum. */
const leaveEditedBy = reactive<Record<string, string>>({})

function toggleLeaveEdit(id: string, currentText: string) {
  if (editingIds.value.has(id)) {
    // Annuleren — wijzigingen weggooien
    editingIds.value.delete(id)
    delete leaveSourceTextEdits[id]
  } else {
    // Start editing
    editingIds.value.add(id)
    leaveSourceTextEdits[id] = currentText
  }
}

function confirmLeave(id: string) {
  const wasEdited = editingIds.value.has(id) && leaveSourceTextEdits[id] !== undefined

  if (wasEdited) {
    // Markeer als bewerkt door gebruiker met datum
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    leaveEditedBy[id] = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  onConfirmCard(id)
  editingIds.value.delete(id)
  delete leaveSourceTextEdits[id]
}

// Delete confirmation modal
const showDeleteLeaveModal = ref(false)
const leaveToDelete = ref<string | null>(null)

function requestDeleteLeave(id: string) {
  leaveToDelete.value = id
  showDeleteLeaveModal.value = true
}

function confirmDeleteLeave() {
  if (leaveToDelete.value) {
    // In productie: store.deleteLeave(leaveToDelete.value)
    editingIds.value.delete(leaveToDelete.value)
  }
  showDeleteLeaveModal.value = false
  leaveToDelete.value = null
}

// ─── Sectie D — Bijzonder verlof toevoegen ─────────────────────────

const showBijzonderVerlofModal = ref(false)
const nieuwBijzonderVerlof = ref({
  title: '',
  omschrijving: '',
  dagen: '',
  percentage: '100',
})

function addBijzonderVerlof() {
  // In productie zou dit naar de store gaan
  showBijzonderVerlofModal.value = false
  nieuwBijzonderVerlof.value = { title: '', omschrijving: '', dagen: '', percentage: '100' }
}

// ─── Sectie E — Doorbetaalde pauzes ────────────────────────────────
const pauzeText = ref(
  'Pauzes van 30 minuten per dienst worden volledig doorbetaald voor medewerkers die aaneengesloten werken op productielocaties. Voor overige medewerkers geldt een onbetaalde pauze van 30 minuten conform het rooster.'
)
const pauzeEditing = ref(false)
const pauzeEdit = ref('')
const pauzeEditedBy = ref('')

function togglePauzeEdit() {
  if (pauzeEditing.value) {
    pauzeEditing.value = false
    pauzeEdit.value = ''
  } else {
    pauzeEdit.value = pauzeText.value
    pauzeEditing.value = true
  }
}

function bevestigPauze() {
  if (pauzeEditing.value) {
    pauzeText.value = pauzeEdit.value
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    pauzeEditedBy.value = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  pauzeEditing.value = false
  pauzeEdit.value = ''
}

// ─── Sectie F — Aanvullend WAZO-verlof ─────────────────────────────

interface WazoAanvulling {
  type: string
  omschrijving: string
  percentage?: string
}

const wazoAanvullingen = ref<WazoAanvulling[]>([])
const showWazoModal = ref(false)
const wazoNietVanToepassing = ref(false)

const nieuwWazoVerlof = ref({
  type: '',
  omschrijving: '',
  percentage: '',
})

const wazoTypeOptions = [
  { value: 'zwangerschap', label: 'Aanvullend zwangerschapsverlof' },
  { value: 'geboorteverlof', label: 'Aanvullend geboorteverlof' },
  { value: 'ouderschapsverlof', label: 'Aanvullend ouderschapsverlof' },
  { value: 'zorgverlof', label: 'Aanvullend zorgverlof' },
  { value: 'anders', label: 'Anders' },
]

function addWazoAanvulling() {
  wazoAanvullingen.value.push({ ...nieuwWazoVerlof.value })
  showWazoModal.value = false
  nieuwWazoVerlof.value = { type: '', omschrijving: '', percentage: '' }
}

function removeWazoAanvulling(index: number) {
  wazoAanvullingen.value.splice(index, 1)
}

function markWazoNietVanToepassing() {
  wazoNietVanToepassing.value = true
}

// ─── Bulk-confirm + voortgang ──────────────────────────────────────

const sectionFieldIds = Object.values(FIELD_IDS)

const pendingFieldCount = computed(
  () =>
    sectionFieldIds.filter(
      (id) => fieldStatus(id) !== 'confirmed' && fieldStatus(id) !== 'edited',
    ).length,
)

const pendingLeavesCount = computed(() => store.pendingLeavesCount)

const allResolved = computed(
  () => pendingFieldCount.value === 0 && store.allLeavesResolved,
)

function onConfirmAllPending() {
  // Velden
  for (const id of sectionFieldIds) {
    const status = fieldStatus(id)
    if (status === 'confirmed' || status === 'edited') continue
    const value = store.fields[id]?.value
    const hasValue =
      typeof value === 'string' ? value.trim().length > 0 : value != null
    if (hasValue) store.confirmField(id)
  }
  // Cards
  for (const l of Object.values(store.leaves)) {
    if (l.status === 'pending') store.confirmLeave(l.id)
  }
}

function onConfirmPage() {
  if (!allResolved.value) return
  store.confirmPage(6)  // pageId 6 (Verlof & Vakanties)
  nav.goToPage(6)       // Volgende is Toeslagen (pageId 6)
}

  // ─── Selecties ─────────────────────────────────────────────────────
  </script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Verlof & Vakanties</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Vakantiedagen, leeftijdsafhankelijke extra dagen, feestdagen en bijzonder verlof.
        Bevestig per blok hoe ABC Metaal dit regelt.
      </p>
    </div>

    <PStepMessage tone="info">
      Op deze pagina leg je vakantiedagen, feestdagen en bijzondere verlofvormen vast.
      Bevestig per onderdeel de gevonden informatie of pas deze aan.
    </PStepMessage>

    <!-- ── Sectie A — Vakantiedagen ───────────────────────�������────── -->
    <PDetailSection title="Vakantiedagen">
      <div class="space-y-4 pt-2">
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Standaard vakantiedagen</p>
            <p class="text-xs text-gray-500 mt-0.5">Aantal voltijds vakantiedagen per jaar</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <PFormField
              label="Vakantiedagen (in dagen)"
              :origin="originOf(FIELD_IDS.vakantiedagen)"
              @open-source="openSource?.($event)"
            >
              <PInput
                type="number"
                :model-value="fieldValue(FIELD_IDS.vakantiedagen)"
                @update:model-value="onEdit(FIELD_IDS.vakantiedagen, String($event))"
              />
            </PFormField>

            <div>
              <PFormField label="Berekende uren">
                <PInput
                  :model-value="berekendUren"
                  readonly
                  class="bg-gray-50"
                />
              </PFormField>
              <p class="text-sm text-gray-500 mt-1.5">
                Automatisch berekend o.b.v. 38 uur/week
                (<button
                  type="button"
                  class="text-primary hover:underline inline-flex items-center gap-0.5"
                  @click="nav.goToPage(2)"
                >stap 2 <ExternalLink class="w-3 h-3" /></button>)
              </p>
            </div>
          </div>

          <!-- Citaatblok met letterlijke tekst -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <p class="text-sm text-gray-700 leading-relaxed italic">
              "Medewerkers hebben recht op 25 werkdagen vakantie per jaar op voltijdsbasis. Dit is vastgelegd in het collectieve arbeidsrecht. De aantal uren vakantie wordt berekend op basis van het gestelde wekelijkse aantal arbeidsturen."
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Gevonden in ABC Personeelshandboek — §2.2.1
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Leeftijdsafhankelijke extra dagen ────────── -->
    <PDetailSection title="Leeftijdsafhankelijke extra dagen">
      <div class="space-y-4 pt-2">
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Extra vakantiedagen op basis van leeftijd</p>
            <p class="text-xs text-gray-500 mt-0.5">Staffel conform CAO</p>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <p class="text-sm text-gray-700 leading-relaxed italic">
              "Werknemers ontvangen extra vakantiedagen op basis van leeftijd: 1 dag per jaar vanaf 50 jaar, 2 dagen vanaf 55 jaar, en 3 dagen vanaf 60 jaar. De extra dagen vervallen niet in een opvolgend kalenderjaar en kunnen worden ingezet als arbeidsduurverkorting."
            </p>
          </div>

          <!-- Read-only tabel -->
          <div class="mb-4">
            <PDataTable :columns="leeftijdColumns" :rows="leeftijdStaffel" />
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="openLeeftijdModal">Bewerken</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Gevonden in CAO Metaal & Techniek 2026 — art. 51
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie C — Verlofdag waarde ────────────────────────── -->
    <PDetailSection title="Verlofdag waarde">
      <div class="pt-2">
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <!-- Header + delete icon (alleen in edit-modus) -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">(Verlof)dag waarde</p>
              <p class="text-xs text-gray-500 mt-0.5">Hoe wordt de waarde van een (verlof)dag vastgesteld?</p>
            </div>
            <button
              v-if="verlofdagWaardeEditing"
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Niet van toepassing"
              @click="verlofdagWaardeDeleteRequest = true"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="verlofdagWaardeEditing"
              v-model="verlofdagWaardeEdit"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ verlofdagWaardeText }}"
            </p>
          </div>

          <!-- Knoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="toggleVerlofdagWaardeEdit">
                {{ verlofdagWaardeEditing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton variant="primary" size="standard" @click="bevestigVerlofdagWaarde">
                Bevestig
              </PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ verlofdagWaardeEditedBy || 'Gevonden in ABC Personeelshandboek — §3.1.2' }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie D — ADV/ATV regeling ─────────────────────────────── -->
    <PDetailSection title="ADV/ATV regeling">
      <div class="space-y-4 pt-2">
        <!-- Is er een betaalde ADV/ATV regeling? -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <!-- Header + delete icon (alleen in edit-modus) -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">Is er een betaalde ADV / ATV regeling van toepassing?</p>
              <p class="text-xs text-gray-500 mt-0.5">Afhankelijk van het soort dienstverband</p>
            </div>
            <button
              v-if="advAtvEditing"
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Niet van toepassing"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="advAtvEditing"
              v-model="advAtvEditText"
              rows="4"
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ advAtvText }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="toggleAdvAtvEdit">
                {{ advAtvEditing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton variant="primary" size="standard" @click="bevestigAdvAtv">
                Bevestig
              </PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ advAtvEditedBy || 'CAO Metaal & Techniek 2026 — art. 17' }}
            </p>
          </div>
        </div>

        <!-- Hoe wordt ADV/ATV toegekend? -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Hoe wordt ADV / ATV toegekend?</p>
            <p class="text-xs text-gray-500 mt-0.5">Toekenningswijze per dienstverband</p>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <p class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ advAtvToekenning }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              CAO Metaal & Techniek 2026 — art. 17
            </p>
          </div>
        </div>

        <!-- EXTRA VRAAG: Invloed ADV/ATV op gewerkte uren -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Welke invloed heeft ADV/ATV op de daadwerkelijk gewerkte uren?</p>
            <p class="text-xs text-gray-500 mt-0.5">Bepaalt of ADV-uren de contractuele uren verminderen of aanvullen</p>
          </div>

          <!-- Dropdown + conditioneel tekstveld -->
          <div class="flex flex-col gap-3 mb-4">
            <select
              v-model="advInvloedValue"
              class="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option v-for="opt in advInvloedOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <input
              v-if="showAdvInvloedNote(advInvloedValue)"
              v-model="advInvloedNote"
              type="text"
              class="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder="Licht toe..."
            />
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Handmatig in te vullen
            </p>
          </div>
        </div>

        <!-- Aanvullende ADV/ATV regeling -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Geldt er een aanvullende ADV / ATV regeling voor specifieke werknemers?</p>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <p class="text-sm text-gray-700 leading-relaxed italic">
              "{{ advAtvAanvullend }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              ABC Personeelshandboek — §3.1.2
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie E — Feestdagen ───────────────────────────────── -->
    <PDetailSection title="Feestdagen">
      <div class="space-y-4 pt-2">
        <!-- Feestdagen selectie -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Erkende feestdagen</p>
            <p class="text-xs text-gray-500 mt-0.5">Selecteer de feestdagen die voor ABC Metaal van toepassing zijn</p>
          </div>

          <!-- Checkbox lijst -->
          <div class="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <PCheckbox
              v-for="dag in allFeestdagen"
              :key="dag.id"
              v-model="selectedFeestdagen[dag.id]"
              :label="dag.name"
            />
          </div>

          <!-- Optioneel: bedrijfseigen feestdag toevoegen. -->
          <div class="flex items-center gap-2 mb-4">
            <template v-if="showAddFeestdag">
              <PInput
                v-model="newFeestdagName"
                placeholder="Bv. Suikerfeest, Goede Vrijdag"
                class="flex-1 max-w-md"
                @keydown.enter="addFeestdag"
              />
              <PButton variant="primary" size="sm" @click="addFeestdag">
                Toevoegen
              </PButton>
              <PButton
                variant="ghost"
                size="sm"
                @click="
                  () => {
                    showAddFeestdag = false
                    newFeestdagName = ''
                  }
                "
              >
                Annuleren
              </PButton>
            </template>
            <PButton
              v-else
              variant="ghost"
              size="sm"
              @click="showAddFeestdag = true"
            >
              <Plus class="h-3.5 w-3.5 mr-1" /> Feestdag toevoegen
            </PButton>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Gevonden in ABC Personeelshandboek — §2.2.4
            </p>
          </div>
        </div>

        <!-- Verplichte aanwending verlof -->
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Verplichte aanwending verlof</p>
            <p class="text-xs text-gray-500 mt-0.5">Bedrijfssluitingen en collectieve vrije periodes</p>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <p class="text-sm text-gray-700 leading-relaxed italic">
              "ABC Metaal kent een collectieve sluitingsperiode tussen Kerst en Nieuwjaar; deze dagen worden afgeboekt van het reguliere vakantietegoed."
            </p>
          </div>

          <!-- Ja/Nee vraag -->
          <div class="mb-4">
            <PFormField
              label="Kent uw onderneming periodes, dagen of uren waarbij sprake is van een bedrijfssluiting waarvoor de werknemer verplicht verlof moet aanwenden?"
              help-text="Denk aan een brugdag tussen Hemelvaartsdag en het weekend, de bouwvak etc."
            >
              <div class="flex gap-4 mt-2">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    v-model="heeftCollectieveSluiting"
                    type="radio"
                    :value="true"
                    class="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                  />
                  <span class="text-sm text-gray-700">Ja</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    v-model="heeftCollectieveSluiting"
                    type="radio"
                    :value="false"
                    class="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                  />
                  <span class="text-sm text-gray-700">Nee</span>
                </label>
              </div>
            </PFormField>
          </div>

          <!-- Conditionele vragen -->
          <div v-if="heeftCollectieveSluiting" class="space-y-4 mb-4">
            <PFormField label="Geef aan voor welke periode/dagen/uren de werknemer verplicht verlof moet aanwenden">
              <textarea
                v-model="collectievePeriodes"
                rows="3"
                class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary resize-y"
                placeholder="Bijv. Kerst t/m Nieuwjaar, brugdagen na Hemelvaart..."
              />
            </PFormField>

            <PFormField label="Welk verlof dient de werknemer te gebruiken voor de hiervoor genoemde verplichte vrije periodes, dagen of uren?">
              <textarea
                v-model="verlofType"
                rows="3"
                class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary resize-y"
                placeholder="Bijv. Reguliere vakantiedagen, ADV-uren..."
              />
            </PFormField>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard">Wijzig</PButton>
              <PButton variant="primary" size="standard">Bevestig</PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Gevonden in ABC Personeelshandboek — §2.2.1
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie D — Bijzonder verlof ────────────────────────────── -->
    <PDetailSection title="Bijzonder verlof">
      <div class="space-y-4 pt-2">
        <!-- Per bijzonder-verlof-type een kaart (layout zoals Beoordelingsverhoging) -->
        <div
          v-for="leave in bijzonderVerlof"
          :key="leave.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header: titel + delete icon -->
          <div class="mb-3 flex items-start justify-between">
            <p class="text-sm font-semibold text-gray-900">{{ leave.title }}</p>
            <!-- Delete icon (alleen in edit-modus) -->
            <button
              v-if="editingIds.has(leave.id)"
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Verwijderen"
              @click="requestDeleteLeave(leave.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar afhankelijk van edit-modus -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="editingIds.has(leave.id)"
              v-model="leaveSourceTextEdits[leave.id]"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ leave.sourceText || leave.summary }}"
            </p>
          </div>

          <!-- Actieknoppen links + bronvermelding rechts -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton
                variant="secondary"
                size="standard"
                @click="toggleLeaveEdit(leave.id, leave.sourceText || leave.summary)"
              >
                {{ editingIds.has(leave.id) ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                variant="primary"
                size="standard"
                @click="confirmLeave(leave.id)"
              >
                Bevestig
              </PButton>
            </div>

            <!-- Bronvermelding rechts -->
            <p v-if="leave.origin || leaveEditedBy[leave.id]" class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ leaveEditedBy[leave.id] || `Gevonden in ${formatOrigin(leave.origin)}` }}
            </p>
          </div>
        </div>

        <!-- Bijzonder verlof toevoegen -->
        <div class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700">Bijzonder verlof toevoegen</p>
              <p class="text-xs text-gray-500 mt-0.5">Voeg een verlofvorm toe die niet in de documenten is gevonden</p>
            </div>
            <PButton variant="secondary" size="standard" @click="showBijzonderVerlofModal = true">
              <Plus class="w-4 h-4 mr-1" />
              Toevoegen
            </PButton>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie E — Doorbetaalde pauzes ────────────────────── -->
    <PDetailSection title="Doorbetaalde pauzes">
      <div class="pt-2">
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <!-- Header -->
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Doorbetaalde pauzes</p>
            <p class="text-xs text-gray-500 mt-0.5">Zijn pauzes wel of niet doorbetaald?</p>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="pauzeEditing"
              v-model="pauzeEdit"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ pauzeText }}"
            </p>
          </div>

          <!-- Knoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="togglePauzeEdit">
                {{ pauzeEditing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton variant="primary" size="standard" @click="bevestigPauze">
                Bevestig
              </PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ pauzeEditedBy || 'Gevonden in ABC Personeelshandboek — §4.1.2' }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie F — Aanvullend WAZO-verlof ────────────────────── -->
    <PDetailSection title="Aanvullend WAZO-verlof">
      <div class="space-y-4 pt-2">
        <div class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="mb-3">
            <p class="text-sm font-semibold text-gray-900">Wet Arbeid en Zorg (WAZO)</p>
            <p class="text-xs text-gray-500 mt-0.5">Wettelijk geregeld verlof voor bijzondere situaties</p>
          </div>

          <!-- Niet van toepassing state -->
          <div v-if="wazoNietVanToepassing" class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 mb-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <X class="w-4 h-4 text-gray-500" />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-700">Niet van toepassing</p>
                <p class="text-xs text-gray-500">ABC Metaal heeft geen aanvullende WAZO-afspraken</p>
              </div>
            </div>
          </div>

          <!-- Niet gevonden melding (indien niet "niet van toepassing" en geen aanvullingen) -->
          <div v-else-if="wazoAanvullingen.length === 0" class="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 mb-4">
            <div class="flex flex-col items-center text-center">
              <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <FileQuestion class="w-5 h-5 text-gray-400" />
              </div>
              <p class="text-sm text-gray-600 mb-1">Geen aanvullende WAZO-afspraken gevonden</p>
              <p class="text-xs text-gray-400 max-w-md">
                WAZO-verlof (zwangerschaps-, geboorte-, ouderschaps- en zorgverlof) is wettelijk geregeld. 
                In de geüploade documenten zijn geen aanvullende afspraken aangetroffen.
              </p>
            </div>
          </div>

          <!-- Toegevoegde aanvullingen (indien aanwezig) -->
          <div v-if="wazoAanvullingen.length > 0" class="space-y-3 mb-4">
            <div
              v-for="(aanvulling, index) in wazoAanvullingen"
              :key="index"
              class="rounded-lg border border-gray-200 bg-white px-4 py-3 flex items-center justify-between"
            >
              <div>
                <p class="text-sm font-medium text-gray-900">{{ aanvulling.type }}</p>
                <p class="text-xs text-gray-500">{{ aanvulling.omschrijving }}</p>
              </div>
              <PButton variant="ghost" size="sm" @click="removeWazoAanvulling(index)">
                <X class="w-4 h-4" />
              </PButton>
            </div>
          </div>

          <!-- Actieknoppen -->
          <div v-if="!wazoNietVanToepassing" class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="showWazoModal = true">
                <Plus class="w-4 h-4 mr-1" />
                Aanvullend WAZO-verlof toevoegen
              </PButton>
              <PButton variant="ghost" size="standard" @click="markWazoNietVanToepassing">
                Niet van toepassing
              </PButton>
            </div>
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              Niet gevonden in documenten
            </p>
          </div>

          <!-- Ongedaan maken knop als niet van toepassing -->
          <div v-else class="flex items-center justify-end">
            <PButton variant="ghost" size="sm" @click="wazoNietVanToepassing = false">
              Ongedaan maken
            </PButton>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Footer ────────────────────────────────────────────────
         Sticky-pattern (in scroll-flow) zodat de globale PFooter
         eronder zichtbaar blijft. Zie p9 voor toelichting. -->
    <footer
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <div class="flex items-center justify-between gap-4 w-full">
        <p class="text-sm text-gray-600">
          <template v-if="allResolved">Alles bevestigd</template>
          <template v-else>
            <span v-if="pendingLeavesCount > 0">{{ pendingLeavesCount }} verloven</span
            ><span v-if="pendingLeavesCount > 0 && pendingFieldCount > 0"> + </span
            ><span v-if="pendingFieldCount > 0">{{ pendingFieldCount }} velden</span>
            open
          </template>
        </p>
        <div class="flex items-center gap-2">
          <PButton
            variant="secondary"
            :disabled="pendingLeavesCount + pendingFieldCount === 0"
            @click="onConfirmAllPending"
          >
            Alle bevestigen
          </PButton>
          <PButton
            variant="primary"
            :disabled="!allResolved"
            @click="onConfirmPage"
          >
            Bevestig Verlof & Vakanties
          </PButton>
        </div>
      </div>
    </footer>

    <!-- ── Modal: Leeftijdsafhankelijke extra dagen bewerken ──────── -->
    <PModal
      :open="showLeeftijdModal"
      title="Leeftijdsafhankelijke extra dagen bewerken"
      max-width="lg"
      @close="showLeeftijdModal = false"
    >
      <div class="space-y-4">
        <p class="text-sm text-gray-600">
          Pas de staffel aan voor extra vakantiedagen op basis van leeftijd.
        </p>

        <!-- Bewerkbare tabel -->
        <div class="space-y-2">
          <div
            v-for="(rij, index) in leeftijdStaffelEdit"
            :key="index"
            class="flex items-center gap-3"
          >
            <PInput
              v-model="rij.leeftijd"
              placeholder="Bijv. Vanaf 50 jaar"
              class="flex-1"
            />
            <PInput
              v-model="rij.extraDagen"
              placeholder="Bijv. 1 dag"
              class="flex-1"
            />
            <button
              type="button"
              class="p-2 text-gray-400 hover:text-red-500 transition-colors"
              @click="removeLeeftijdRij(index)"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Rij toevoegen -->
        <PButton variant="ghost" size="sm" @click="addLeeftijdRij">
          <Plus class="w-4 h-4 mr-1" />
          Rij toevoegen
        </PButton>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showLeeftijdModal = false">Annuleren</PButton>
          <PButton variant="primary" @click="saveLeeftijdStaffel">Opslaan</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Modal: Bijzonder verlof toevoegen ────────────────────────── -->
    <PModal
      :open="showBijzonderVerlofModal"
      title="Bijzonder verlof toevoegen"
      max-width="md"
      @close="showBijzonderVerlofModal = false"
    >
      <div class="space-y-4">
        <PFormField label="Naam verlofvorm">
          <PInput
            v-model="nieuwBijzonderVerlof.title"
            placeholder="Bijv. Verhuisverlof"
          />
        </PFormField>

        <PFormField label="Omschrijving / voorwaarden">
          <textarea
            v-model="nieuwBijzonderVerlof.omschrijving"
            rows="3"
            class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            placeholder="Bijv. 2 dagen bij verhuizing binnen 50 km"
          />
        </PFormField>

        <div class="grid grid-cols-2 gap-4">
          <PFormField label="Aantal dagen/uren">
            <PInput
              v-model="nieuwBijzonderVerlof.dagen"
              placeholder="Bijv. 2 dagen"
            />
          </PFormField>

          <PFormField label="Doorbetalingspercentage">
            <PInput
              v-model="nieuwBijzonderVerlof.percentage"
              placeholder="100"
              type="number"
            />
          </PFormField>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showBijzonderVerlofModal = false">Annuleren</PButton>
          <PButton variant="primary" @click="addBijzonderVerlof">Toevoegen</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Modal: Aanvullend WAZO-verlof toevoegen ──────────────────── -->
    <PModal
      :open="showWazoModal"
      title="Aanvullend WAZO-verlof toevoegen"
      max-width="md"
      @close="showWazoModal = false"
    >
      <div class="space-y-4">
        <p class="text-sm text-gray-600">
          Voeg aanvullende afspraken toe bovenop het wettelijk WAZO-verlof.
        </p>

        <PFormField label="Type WAZO-verlof">
          <PSelect
            v-model="nieuwWazoVerlof.type"
            :options="wazoTypeOptions"
            placeholder="Selecteer type"
          />
        </PFormField>

        <PFormField label="Omschrijving aanvulling">
          <textarea
            v-model="nieuwWazoVerlof.omschrijving"
            rows="3"
            class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            placeholder="Bijv. 100% doorbetaling i.p.v. wettelijke 70%"
          />
        </PFormField>

        <PFormField label="Doorbetalingspercentage (optioneel)">
          <PInput
            v-model="nieuwWazoVerlof.percentage"
            placeholder="Bijv. 100"
            type="number"
          />
        </PFormField>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showWazoModal = false">Annuleren</PButton>
          <PButton variant="primary" @click="addWazoAanvulling">Toevoegen</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Modal: Verlofdag waarde niet van toepassing ─────────────── -->
    <PModal
      :open="verlofdagWaardeDeleteRequest"
      title="Verlofdag waarde verwijderen"
      max-width="sm"
      @close="verlofdagWaardeDeleteRequest = false"
    >
      <p class="text-sm text-gray-600">
        Weet je zeker dat dit onderdeel niet van toepassing is? Het citaat wordt verwijderd.
      </p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="verlofdagWaardeDeleteRequest = false">Annuleren</PButton>
          <PButton variant="primary" class="bg-red-600 hover:bg-red-700" @click="verlofdagWaardeEditing = false; verlofdagWaardeDeleteRequest = false">Niet van toepassing</PButton>
        </div>
      </template>
    </PModal>

    <!-- ── Modal: Verwijder bijzonder verlof bevestiging ──────────���─── -->
    <PModal
      :open="showDeleteLeaveModal"
      title="Bijzonder verlof verwijderen"
      max-width="sm"
      @close="showDeleteLeaveModal = false"
    >
      <p class="text-sm text-gray-600">
        Weet je zeker dat je dit bijzonder verlof wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.
      </p>

      <template #footer>
        <div class="flex justify-end gap-2">
          <PButton variant="secondary" @click="showDeleteLeaveModal = false">Annuleren</PButton>
          <PButton variant="primary" class="bg-red-600 hover:bg-red-700" @click="confirmDeleteLeave">Verwijderen</PButton>
        </div>
      </template>
    </PModal>
  </div>
</template>
