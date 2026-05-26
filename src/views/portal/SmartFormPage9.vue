<!--
  Smart Form — pagina 9: Bijzondere uitkeringen.

  Vereenvoudigd naar het Roosters/Vergoedingen-patroon:
  - Card per uitkering met volle bron-tekst op eerste niveau
  - Per-card het bekende bevestig/wijzig + bron pattern
  - Geen "niet gevonden" lijst
  - HT/EA-codes verborgen (alleen in data)
  - Geen verdiepingsniveau 2 (gaat naar M-AVP)
  - Enige "Voeg toe"-knop onderaan
-->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { useSmartFormStore } from '@/stores/smart-form'
import { bonusSeeds } from '@/mock/bonuses'

import PDetailSection from '@/components/detail/PDetailSection.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PSourceBadge from '@/components/ui/PSourceBadge.vue'
import PButton from '@/components/ui/PButton.vue'
import { Check, Plus, Trash2 } from 'lucide-vue-next'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// ─── Uitkeringen state ─────────────────────────────────────────────

interface Uitkering {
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

// Initialiseer uitkeringen vanuit bonusSeeds
const uitkeringen = reactive<Uitkering[]>(
  bonusSeeds.map((seed) => ({
    id: seed.id,
    title: seed.title,
    citaat: seed.summary,
    bron: seed.origin
      ? `${seed.origin.source === 'handboek-abc-2025' ? 'Personeelshandboek ABC' : 'CAO M&T 2026'} — ${seed.origin.ref}`
      : '',
    bronDescription: seed.sourceDescription,
    editing: false,
    editText: '',
    editedBy: '',
    custom: false,
  })),
)

const customUitkeringen = ref<Uitkering[]>([])

// ─── Status tracking ───────────────────────────────────────────────

// Initialiseer status voor alle bonusSeeds
const statusMap = reactive<Record<string, 'pending' | 'confirmed'>>(
  Object.fromEntries(bonusSeeds.map((seed) => [seed.id, 'pending'])),
)

function statusOf(id: string): 'pending' | 'confirmed' {
  return statusMap[id] ?? 'pending'
}

// ─── Bewerken ──────────────────────────────────────────────────────

function toggleEdit(u: Uitkering) {
  if (u.editing) {
    u.editing = false
    u.editText = ''
  } else {
    u.editText = u.citaat
    u.editing = true
  }
}

function bevestig(u: Uitkering) {
  if (u.editing) {
    u.citaat = u.editText
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    u.editedBy = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  u.editing = false
  u.editText = ''
  statusMap[u.id] = 'confirmed'
}

function removeUitkering(u: Uitkering) {
  const idx = uitkeringen.findIndex((item) => item.id === u.id)
  if (idx !== -1) {
    uitkeringen.splice(idx, 1)
    delete statusMap[u.id]
  }
}

// ─── Custom uitkeringen toevoegen ──────────────────────────────────

function addCustom() {
  const id = `custom-${Date.now()}`
  const newUitkering: Uitkering = {
    id,
    title: '',
    citaat: '',
    bron: '',
    editing: true,
    editText: '',
    editedBy: '',
    custom: true,
  }
  customUitkeringen.value.push(newUitkering)
  statusMap[id] = 'pending'
}

function deleteCustom(u: Uitkering) {
  const idx = customUitkeringen.value.findIndex((c) => c.id === u.id)
  if (idx !== -1) {
    customUitkeringen.value.splice(idx, 1)
    delete statusMap[u.id]
  }
}

// ─── Footer ────────────────────────────────────────────────────────

const allItems = computed(() => [...uitkeringen, ...customUitkeringen.value])

const allConfirmed = computed(() =>
  allItems.value.every((u) => statusOf(u.id) === 'confirmed'),
)

const pendingCount = computed(() =>
  allItems.value.filter((u) => statusOf(u.id) !== 'confirmed').length,
)

function bevestigAll() {
  for (const u of allItems.value) {
    if (statusOf(u.id) !== 'confirmed') {
      bevestig(u)
    }
  }
}

function onConfirmPage() {
  store.confirmPage(9)
  nav.goToPage(10)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Bijzondere uitkeringen</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Bevestig per uitkering of de regeling klopt voor ABC Metaal, wijzig waar
        nodig.
      </p>
  </div>
  
  <!-- Perry-melding (vaste plek onder titel/subtitel) -->
  <PStepMessage
    tone="info"
    align="start"
    title="Bijzondere uitkeringen gevonden"
    description="Parify heeft uitkeringen gevonden in het personeelshandboek en de CAO. Controleer per uitkering of de regeling van toepassing is."
    :dismissable="false"
  />
  
  <!-- ── Sectie A — Gevonden uitkeringen ────────────────────── -->
    <PDetailSection title="Gevonden uitkeringen">
      <div class="space-y-4 pt-2">
        <div
          v-for="u in uitkeringen"
          :key="u.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">{{ u.title }}</p>
            </div>
            <div class="flex items-center gap-2">
              <!-- Prullenbak rechtsboven bij edit-modus -->
              <button
                v-if="u.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeUitkering(u)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <div
                v-if="statusOf(u.id) === 'confirmed' && !u.editing"
                class="flex items-center gap-1 text-xs text-green-600"
              >
                <Check class="h-3.5 w-3.5" />
                Bevestigd
              </div>
            </div>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="u.editing"
              v-model="u.editText"
              rows="3"
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p
              v-else
              class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line"
            >
              "{{ u.citaat }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="toggleEdit(u)">
                {{ u.editing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                v-if="statusOf(u.id) !== 'confirmed' || u.editing"
                variant="primary"
                size="standard"
                @click="bevestig(u)"
              >
                Bevestig
              </PButton>
            </div>
            <PSourceBadge
              :label="u.editedBy || u.bron"
              :description="u.editedBy ? undefined : u.bronDescription"
            />
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Custom uitkeringen ──────────────────────── -->
    <PDetailSection title="Heb je nog andere uitkeringen?">
      <p class="text-sm text-gray-500 mb-3">
        Voeg eenmalige of voorwaardelijke uitkeringen toe die niet in de
        documenten staan.
      </p>

      <div v-if="customUitkeringen.length > 0" class="space-y-4 mb-4">
        <div
          v-for="u in customUitkeringen"
          :key="u.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header met delete knop -->
          <div class="mb-3 flex items-start justify-between">
            <div class="flex-1 mr-4">
              <input
                v-model="u.title"
                type="text"
                placeholder="Naam uitkering"
                class="w-full text-sm font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-primary focus:outline-none pb-1"
              />
            </div>
            <button
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Verwijderen"
              @click="deleteCustom(u)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-model="u.citaat"
              rows="2"
              placeholder="Beschrijving van de uitkering..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
          </div>

          <!-- Actieknoppen -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton
                v-if="statusOf(u.id) !== 'confirmed'"
                variant="primary"
                size="standard"
                @click="bevestig(u)"
              >
                Bevestig
              </PButton>
            </div>
            <div
              v-if="statusOf(u.id) === 'confirmed'"
              class="flex items-center gap-1 text-xs text-green-600"
            >
              <Check class="h-3.5 w-3.5" />
              Bevestigd
            </div>
          </div>
        </div>
      </div>

      <PButton variant="secondary" @click="addCustom">
        <Plus class="h-4 w-4 mr-1" /> Uitkering toevoegen
      </PButton>
    </PDetailSection>

    <!-- ── Footer ─────────────────────────────────────────────── -->
    <div class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
      <div class="text-xs text-gray-500">
        <template v-if="allConfirmed">Alles bevestigd</template>
        <template v-else>
          {{ allItems.length - pendingCount }} van {{ allItems.length }} uitkeringen
          · {{ pendingCount }} openstaand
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
          Bevestig Bijzondere uitkeringen
        </PButton>
      </div>
    </div>
  </div>
</template>
