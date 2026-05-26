<!--
  Smart Form — pagina 14: Duurzaam werken en leven.
  Herschreven naar het simpele card-patroon (zoals Vergoedingen, Roosters, etc.)
-->
<script setup lang="ts">
import { computed, reactive } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { useSmartFormStore } from '@/stores/smart-form'
import { sustainabilitySeeds } from '@/mock/sustainability'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PSourceBadge from '@/components/ui/PSourceBadge.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PButton from '@/components/ui/PButton.vue'
import { Check, Plus, Trash2 } from 'lucide-vue-next'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// ─── Regelingen state ──────────────────────────────────────────────

interface Regeling {
  id: string
  category: string
  title: string
  citaat: string
  bron: string
  bronDescription?: string
  editing: boolean
  editText: string
  editedBy: string
  custom: boolean
}

// Initialiseer regelingen vanuit seeds (alleen 'found' items)
const regelingen = reactive<Regeling[]>(
  sustainabilitySeeds
    .filter((seed) => seed.initialVariant === 'found')
    .map((seed) => ({
      id: seed.id,
      category: seed.category,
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

// ─── Status tracking ───────────────────────────────────────────────

const statusMap = reactive<Record<string, 'pending' | 'confirmed'>>(
  Object.fromEntries(regelingen.map((r) => [r.id, 'pending'])),
)

function statusOf(id: string) {
  return statusMap[id] ?? 'pending'
}

// ─── Edit & confirm logic ──────────────────────────────────────────

function startEdit(regeling: Regeling) {
  if (regeling.editing) {
    regeling.editing = false
    regeling.editText = ''
  } else {
    regeling.editText = regeling.citaat
    regeling.editing = true
  }
}

function bevestig(regeling: Regeling) {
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

function removeRegeling(regeling: Regeling) {
  const idx = regelingen.findIndex((r) => r.id === regeling.id)
  if (idx !== -1) {
    regelingen.splice(idx, 1)
    delete statusMap[regeling.id]
  }
}

// ─── Custom regelingen ─────────────────────────────────────────────

function addCustomRegeling() {
  const newId = `duurzaam-custom-${Date.now()}`
  regelingen.push({
    id: newId,
    category: 'custom',
    title: 'Nieuwe duurzaamheidsregeling',
    citaat: '',
    bron: 'Toegevoegd door gebruiker',
    editing: true,
    editText: '',
    editedBy: '',
    custom: true,
  })
  statusMap[newId] = 'pending'
}

// ─── Category helpers ──────────────────────────────────────────────

const inzetbaarheidRegelingen = computed(() =>
  regelingen.filter((r) => r.category === 'inzetbaarheid'),
)
const vitaliteitRegelingen = computed(() =>
  regelingen.filter((r) => r.category === 'vitaliteit'),
)
const samenlevingRegelingen = computed(() =>
  regelingen.filter((r) => r.category === 'samenleving'),
)
const customRegelingen = computed(() =>
  regelingen.filter((r) => r.custom),
)

// ─── Counts for footer ─────────────────────────────────────────────

const confirmedCount = computed(
  () => Object.values(statusMap).filter((s) => s === 'confirmed').length,
)
const totalCount = computed(() => regelingen.length)
const pendingCount = computed(() => totalCount.value - confirmedCount.value)

function confirmAllPending() {
  for (const regeling of regelingen) {
    if (statusMap[regeling.id] === 'pending') {
      statusMap[regeling.id] = 'confirmed'
    }
  }
}

function onConfirmPage() {
  store.confirmPage(14)
  nav.goToPage(15)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Duurzaam werken en leven</h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Bevestig per regeling de gevonden informatie of pas aan waar nodig.
      </p>
    </div>

    <!-- Perry-melding (vaste plek onder titel/subtitel) -->
    <PStepMessage
      tone="info"
      align="start"
      title="Duurzaamheidsregelingen gevonden"
      description="Parify heeft duurzaamheidsregelingen gevonden in het personeelshandboek en de CAO. Controleer en bevestig per regeling."
      :dismissable="false"
    />

    <!-- ── Sectie A — Duurzame inzetbaarheid ──────────────────── -->
    <PDetailSection
      v-if="inzetbaarheidRegelingen.length > 0"
      title="Duurzame inzetbaarheid"
    >
      <div class="space-y-4 pt-2">
        <div
          v-for="regeling in inzetbaarheidRegelingen"
          :key="regeling.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header -->
          <div class="mb-3 flex items-start justify-between">
            <p class="text-sm font-semibold text-gray-900">{{ regeling.title }}</p>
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
              <span
                v-if="statusOf(regeling.id) === 'confirmed' && !regeling.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
            </div>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="regeling.editing"
              v-model="regeling.editText"
              rows="3"
              placeholder="Vul de regeling in..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ regeling.citaat }}"
            </p>
          </div>

          <!-- Knoppen + bron -->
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

    <!-- ── Sectie B — Vitaliteit en gezondheid ─────────────────── -->
    <PDetailSection
      v-if="vitaliteitRegelingen.length > 0"
      title="Vitaliteit en gezondheid"
    >
      <div class="space-y-4 pt-2">
        <div
          v-for="regeling in vitaliteitRegelingen"
          :key="regeling.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <div class="mb-3 flex items-start justify-between">
            <p class="text-sm font-semibold text-gray-900">{{ regeling.title }}</p>
            <div class="flex items-center gap-2">
              <button
                v-if="regeling.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeRegeling(regeling)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <span
                v-if="statusOf(regeling.id) === 'confirmed' && !regeling.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
            </div>
          </div>
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="regeling.editing"
              v-model="regeling.editText"
              rows="3"
              placeholder="Vul de regeling in..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ regeling.citaat }}"
            </p>
          </div>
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
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ regeling.editedBy || regeling.bron }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie C — Duurzame samenleving ─────────────────────── -->
    <PDetailSection
      v-if="samenlevingRegelingen.length > 0"
      title="Duurzame samenleving"
    >
      <div class="space-y-4 pt-2">
        <div
          v-for="regeling in samenlevingRegelingen"
          :key="regeling.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <div class="mb-3 flex items-start justify-between">
            <p class="text-sm font-semibold text-gray-900">{{ regeling.title }}</p>
            <div class="flex items-center gap-2">
              <button
                v-if="regeling.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeRegeling(regeling)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <span
                v-if="statusOf(regeling.id) === 'confirmed' && !regeling.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
            </div>
          </div>
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="regeling.editing"
              v-model="regeling.editText"
              rows="3"
              placeholder="Vul de regeling in..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ regeling.citaat }}"
            </p>
          </div>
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
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ regeling.editedBy || regeling.bron }}
            </p>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie D — Voeg regeling toe ────────────────────────── -->
    <PDetailSection title="Heb je nog andere duurzaamheidsregelingen?">
      <p class="text-sm text-gray-500 mb-3">
        Voeg regelingen toe die niet in de bovenstaande categorieën staan.
      </p>

      <!-- Custom regelingen -->
      <div v-if="customRegelingen.length > 0" class="space-y-4 mb-4">
        <div
          v-for="regeling in customRegelingen"
          :key="regeling.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <div class="mb-3 flex items-start justify-between">
            <div class="flex-1 mr-3">
              <input
                v-if="regeling.editing"
                v-model="regeling.title"
                type="text"
                placeholder="Naam regeling"
                class="w-full text-sm font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-primary focus:outline-none pb-1"
              />
              <p v-else class="text-sm font-semibold text-gray-900">{{ regeling.title }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button
                v-if="regeling.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeRegeling(regeling)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <span
                v-if="statusOf(regeling.id) === 'confirmed' && !regeling.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
            </div>
          </div>
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="regeling.editing"
              v-model="regeling.editText"
              rows="3"
              placeholder="Beschrijf de regeling..."
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
              "{{ regeling.citaat || 'Geen beschrijving' }}"
            </p>
          </div>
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
            <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
              {{ regeling.editedBy || regeling.bron }}
            </p>
          </div>
        </div>
      </div>

      <PButton variant="secondary" @click="addCustomRegeling">
        <Plus class="h-4 w-4 mr-1" /> Regeling toevoegen
      </PButton>
    </PDetailSection>

    <!-- ── Footer ─────────────────────────────────────────────── -->
    <footer class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
      <p class="text-sm text-gray-600">
        {{ confirmedCount }} van {{ totalCount }} regelingen
        <span v-if="pendingCount > 0" class="text-gray-500">· {{ pendingCount }} openstaand</span>
      </p>
      <div class="flex items-center gap-2">
        <PButton
          variant="secondary"
          :disabled="pendingCount === 0"
          @click="confirmAllPending"
        >
          Alle bevestigen
        </PButton>
        <PButton variant="primary" @click="onConfirmPage">
          <Check class="h-4 w-4 mr-1" /> Bevestig Duurzaam werken
        </PButton>
      </div>
    </footer>
  </div>
</template>
