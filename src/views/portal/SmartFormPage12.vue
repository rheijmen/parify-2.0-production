/**
 * Stap 11 — Individueel Keuze Budget (IKB).
 *
 * Simpel card-patroon (zoals Roosters, Vergoedingen, Bijzondere uitkeringen):
 * - Per IKB-regeling: titel + volle brontekst (citaatblok) + Wijzig/Bevestig/Niet van toepassing knoppen
 * - Geen gestructureerde vragen, geen checkboxes, geen frequentie-dropdown
 * - Volle handboek/CAO-tekst direct zichtbaar op eerste niveau
 * - Inline bewerkbaar via Wijzig-knop
 * - "Voeg IKB toe" knop onderaan voor niet-gevonden regelingen
 * - Geen "niet gevonden"-items tonen
 * - HT/EA codes verborgen in UI, behouden in datalaag
 */

<script setup lang="ts">
import { computed, reactive } from 'vue'

import { useSmartFormStore } from '@/stores/smart-form'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PSourceBadge from '@/components/ui/PSourceBadge.vue'
import PButton from '@/components/ui/PButton.vue'
import { Check, Plus, Trash2 } from 'lucide-vue-next'

const store = useSmartFormStore()

// ─── IKB regeling interface ────────────────────────────────────────

interface IkbRegeling {
  id: string
  title: string
  citaat: string
  bron: string
  bronDescription?: string
  editing: boolean
  editText: string
  editedBy: string
  custom: boolean
}

// ─── Mock IKB regelingen ───────────────────────────────────────────

const ikbRegelingen = reactive<IkbRegeling[]>([
  {
    id: 'ikb-abc',
    title: 'Individueel Keuzebudget ABC',
    citaat:
      'Werknemers ontvangen jaarlijks een Individueel Keuzebudget ter waarde van 3.000 euro op basis van een fulltime dienstverband. Dit bedrag is inclusief vakantiegeld en bovenwettelijke verlofdagen. Daarbovenop ontvangt de werknemer een werkgeversbijdrage van 500 euro per jaar.',
    bron: 'Personeelshandboek ABC — §4.2',
    bronDescription: 'Personeelshandboek ABC Metaal 2025, sectie 4.2\n\nIndividueel Keuzebudget (IKB): Werknemers ontvangen jaarlijks 3.000 euro (op fulltime basis) beschikbaar voor diverse besteedmogelijkheden. Dit bedrag is inclusief vakantiegeld. Daarbovenop een werkgeversbijdrage van 500 euro/jaar voor duurzaamheid en persoonlijke ontwikkeling.',
    editing: false,
    editText: '',
    editedBy: '',
    custom: false,
  },
  {
    id: 'ikb-aanvullend',
    title: 'Aanvullend IKB voor overwerk',
    citaat:
      '50% van het overwerk-bedrag wordt aan het IKB toegevoegd. Dit geeft werknemers meer flexibiliteit in besteding.',
    bron: 'CAO M&T 2026 — art. 55',
    bronDescription: 'CAO Metaal & Techniek 2026, artikel 55\n\nVan het bruto overwerk-bedrag wordt 50% naar het Individueel Keuzebudget geboekt. Dit stelt werknemers in staat om flexibel te bepalen hoe zij extra inkomsten besteden.',
    editing: false,
    editText: '',
    editedBy: '',
    custom: false,
  },
])

// ─── Status tracking ───────────────────────────────────────────────

const statusMap = reactive<Record<string, 'pending' | 'confirmed'>>({
  'ikb-abc': 'pending',
})

function statusOf(id: string): 'pending' | 'confirmed' {
  return statusMap[id] ?? 'pending'
}

// ─── Edit & confirm logic ──────────────────────────────────────────

function startEdit(regeling: IkbRegeling) {
  if (regeling.editing) {
    // Cancel edit
    regeling.editing = false
    regeling.editText = ''
  } else {
    // Start edit
    regeling.editText = regeling.citaat
    regeling.editing = true
  }
}

function bevestig(regeling: IkbRegeling) {
  if (regeling.editing) {
    regeling.citaat = regeling.editText
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    regeling.editedBy = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  regeling.editing = false
  regeling.editText = ''
  statusMap[regeling.id] = 'confirmed'
}

function removeRegeling(regeling: IkbRegeling) {
  const idx = ikbRegelingen.findIndex((r) => r.id === regeling.id)
  if (idx !== -1) {
    ikbRegelingen.splice(idx, 1)
    delete statusMap[regeling.id]
  }
}

function addCustomIkb() {
  const newId = `ikb-custom-${Date.now()}`
  ikbRegelingen.push({
    id: newId,
    title: 'Nieuwe IKB regeling',
    citaat: '',
    bron: 'Toegevoegd door gebruiker',
    editing: true,
    editText: '',
    editedBy: '',
    custom: true,
  })
  statusMap[newId] = 'pending'
}

// ─── Counts for footer ─────────────────────────────────────────────

const allConfirmed = computed(() =>
  ikbRegelingen.every((r) => statusOf(r.id) === 'confirmed'),
)

const pendingCount = computed(() =>
  ikbRegelingen.filter((r) => statusOf(r.id) !== 'confirmed').length,
)

function bevestigAll() {
  for (const regeling of ikbRegelingen) {
    if (statusOf(regeling.id) !== 'confirmed') {
      bevestig(regeling)
    }
  }
}

function onConfirmPage() {
  store.confirmPage(11)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">
        Individueel Keuzebudget
      </h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Een IKB waaruit medewerkers zelf arbeidsvoorwaarden samenstellen.
        De volledige regelingen staan hieronder uitgeschreven.
      </p>
  </div>
  
  <!-- Perry-melding (vaste plek onder titel/subtitel) -->
  <PStepMessage
    tone="info"
    align="start"
    title="IKB-regelingen gevonden"
    description="Parify heeft IKB-regelingen gevonden in het personeelshandboek. Controleer de bedragen, componenten en besteedmogelijkheden."
    :dismissable="false"
  />
  
  <!-- ── Sectie A — Gevonden IKB-regelingen ───────────────────── -->
    <PDetailSection title="IKB-regelingen">
      <div class="space-y-4 pt-2">
        <div
          v-for="regeling in ikbRegelingen"
          :key="regeling.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header -->
          <div class="mb-3 flex items-start justify-between">
            <div class="flex-1 mr-3">
              <!-- Titel editable bij custom items -->
              <input
                v-if="regeling.custom && regeling.editing"
                v-model="regeling.title"
                type="text"
                placeholder="Naam IKB regeling"
                class="w-full text-sm font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-primary focus:outline-none pb-1"
              />
              <p v-else class="text-sm font-semibold text-gray-900">
                {{ regeling.title }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <!-- Prullenbak rechtsboven bij edit-modus -->
              <button
                v-if="regeling.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeRegeling(regeling)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <!-- Status indicator -->
              <span
                v-if="statusOf(regeling.id) === 'confirmed' && !regeling.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
            </div>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="regeling.editing"
              v-model="regeling.editText"
              rows="4"
              placeholder="Vul de volledige IKB-regeling in..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p
              v-else
              class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line"
            >
              "{{ regeling.citaat }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="startEdit(regeling)">
                {{ regeling.editing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                v-if="statusOf(regeling.id) !== 'confirmed' || regeling.editing"
                variant="primary"
                size="standard"
                @click="bevestig(regeling)"
              >
                Bevestig
              </PButton>
            </div>
            <PSourceBadge
              :label="regeling.editedBy || regeling.bron"
              :description="regeling.editedBy ? undefined : regeling.bronDescription"
            />
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Voeg IKB toe ──────────────────────────────── -->
    <PDetailSection title="Heb je nog andere IKB-regelingen?">
      <p class="text-sm text-gray-500 mb-3">
        Voeg IKB-regelingen toe die niet in de bovenstaande lijst staan.
      </p>

      <PButton variant="secondary" @click="addCustomIkb">
        <Plus class="h-4 w-4 mr-1" /> IKB toevoegen
      </PButton>
    </PDetailSection>

    <!-- ── Footer met Alle bevestigen + Bevestig pagina ────────��───── -->
    <div
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <div class="text-xs text-gray-500">
        <template v-if="allConfirmed">Alles bevestigd</template>
        <template v-else>
          {{ ikbRegelingen.length - pendingCount }} van
          {{ ikbRegelingen.length }} IKB's &middot;
          {{ pendingCount }} openstaand
        </template>
      </div>

      <div class="flex items-center gap-3">
        <PButton
          v-if="pendingCount > 0"
          variant="secondary"
          @click="bevestigAll"
        >
          Alle bevestigen
        </PButton>
        <PButton variant="primary" @click="onConfirmPage">
          <Check class="h-3.5 w-3.5 mr-1" />
          Bevestig Individueel Keuzebudget
        </PButton>
      </div>
    </div>
  </div>
</template>
