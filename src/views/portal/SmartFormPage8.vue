<script setup lang="ts">
/**
 * Smart Form — Page 8: Vergoedingen.
 *
 * Refactored naar het Roosters-patroon:
 *   - Elke vergoeding als apart blok: Vraag → Citaat → Wijzig/Bevestig → Bron
 *   - Geen HT/EA-codes in UI (blijven in datalaag)
 *   - Geen "Niet van toepassing" optie
 *   - Geen verdiepende vragen / details
 *   - Onderaan: "Heb je nog andere vergoedingen?" + Voeg toe-knop
 */
import { computed, ref } from 'vue'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PSourceBadge from '@/components/ui/PSourceBadge.vue'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PButton from '@/components/ui/PButton.vue'

import { Plus, Check, Trash2 } from 'lucide-vue-next'

import { useSmartFormStore } from '@/stores/smart-form'
import { compensationSeeds } from '@/mock/compensations'

const store = useSmartFormStore()

// ─── Vergoedingen data ───────────────────────────────────────────────
// Alleen de "found" vergoedingen tonen als citaat-blokken

interface VergoedingBlock {
  id: string
  title: string
  subtitle?: string
  citaat: string
  bron: string
  bronDescription?: string
  editing: boolean
  editText: string
  editedBy: string
}

const foundSeeds = compensationSeeds.filter((s) => s.initialVariant === 'found')

const vergoedingen = ref<VergoedingBlock[]>(
  foundSeeds.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.defaults?.conditions ? 'Voorwaarden en tarief' : undefined,
    citaat: s.summary || s.defaults?.conditions || '',
    bron: s.origin
      ? `${s.origin.source === 'handboek-abc-2025' ? 'ABC Personeelshandboek' : s.origin.source === 'cao-mt-2026' ? 'CAO Metaal & Techniek 2026' : s.origin.source} — ${s.origin.ref}`
      : 'Handmatig toegevoegd',
    bronDescription: s.sourceDescription,
    editing: false,
    editText: '',
    editedBy: '',
  })),
)

// ─── Status tracking per vergoeding ──────────────────────────────────

const statusMap = ref<Record<string, 'pending' | 'confirmed' | 'edited'>>(
  Object.fromEntries(vergoedingen.value.map((v) => [v.id, 'pending'])),
)

function statusOf(id: string): 'pending' | 'confirmed' | 'edited' {
  return statusMap.value[id] ?? 'pending'
}

// ─── Edit / Bevestig per blok ────────────────────────────────────────

function toggleEdit(v: VergoedingBlock) {
  if (v.editing) {
    v.editing = false
    v.editText = ''
  } else {
    v.editText = v.citaat
    v.editing = true
  }
}

function bevestig(v: VergoedingBlock) {
  if (v.editing) {
    v.citaat = v.editText
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    v.editedBy = `Bewerkt op ${dd}-${mm} door gebruiker`
    statusMap.value[v.id] = 'edited'
  } else {
    statusMap.value[v.id] = 'confirmed'
  }
  v.editing = false
  v.editText = ''
}

function removeVergoeding(id: string) {
  const idx = vergoedingen.value.findIndex((v) => v.id === id)
  if (idx !== -1) {
    vergoedingen.value.splice(idx, 1)
    delete statusMap.value[id]
  }
}

// ─── Eigen vergoedingen toevoegen ────────────────────────────────────

interface CustomVergoeding {
  id: string
  title: string
  citaat: string
  editing: boolean
  editText: string
}

const customVergoedingen = ref<CustomVergoeding[]>([])

function addCustomVergoeding() {
  const id = `custom-${Date.now()}`
  customVergoedingen.value.push({
    id,
    title: 'Nieuwe vergoeding',
    citaat: '',
    editing: true,
    editText: '',
  })
}

function deleteCustomVergoeding(id: string) {
  customVergoedingen.value = customVergoedingen.value.filter((c) => c.id !== id)
}

function toggleCustomEdit(c: CustomVergoeding) {
  if (c.editing) {
    c.editing = false
    c.editText = ''
  } else {
    c.editText = c.citaat
    c.editing = true
  }
}

function bevestigCustom(c: CustomVergoeding) {
  if (c.editing) {
    c.citaat = c.editText
  }
  c.editing = false
  c.editText = ''
  statusMap.value[c.id] = 'confirmed'
}

// ─── Footer ──────────────────────────────────────────────────────────

const allConfirmed = computed(() =>
  vergoedingen.value.every((v) => statusOf(v.id) !== 'pending') &&
  customVergoedingen.value.every((c) => statusOf(c.id) === 'confirmed'),
)

const pendingCount = computed(() =>
  vergoedingen.value.filter((v) => statusOf(v.id) === 'pending').length +
  customVergoedingen.value.filter((c) => statusOf(c.id) !== 'confirmed').length,
)

const totalCount = computed(() =>
  vergoedingen.value.length + customVergoedingen.value.length,
)

function bevestigAll() {
  for (const v of vergoedingen.value) {
    if (statusOf(v.id) === 'pending') {
      bevestig(v)
    }
  }
  for (const c of customVergoedingen.value) {
    if (statusOf(c.id) !== 'confirmed') {
      bevestigCustom(c)
    }
  }
}

function onConfirmPage() {
  store.confirmPage(8)
}
</script>

<template>
  <div class="space-y-6">
    <!-- ── Pagina-titel ─────────────────────────────────────── -->
    <header>
      <h1 class="text-2xl font-bold text-gray-900">Vergoedingen</h1>
      <p class="mt-1 text-sm text-gray-500">
        Bevestig welke reis-, zorg-, mobiliteits- en onkostenvergoedingen
        van toepassing zijn.
      </p>
    </header>

    <!-- ── Parry-melding ──────────────────────────────────────── -->
    <PStepMessage tone="info">
      We hebben deze vergoedingen voor jullie verzameld. Bevestig per
      regeling of wijzig waar nodig.
    </PStepMessage>

    <!-- ── Sectie A — Gevonden vergoedingen ─────────────────── -->
    <PDetailSection title="Vergoedingen">
      <div class="space-y-4 pt-2">
        <!-- Per vergoeding een citaat-blok -->
        <div
          v-for="v in vergoedingen"
          :key="v.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header -->
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">{{ v.title }}</p>
              <p v-if="v.subtitle" class="text-xs text-gray-500 mt-0.5">
                {{ v.subtitle }}
              </p>
            </div>
            <!-- Prullenbak rechtsboven bij edit-modus -->
            <div class="flex items-center gap-2">
              <button
                v-if="v.editing"
                type="button"
                class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Verwijderen"
                @click="removeVergoeding(v.id)"
              >
                <Trash2 class="w-4 h-4" />
              </button>
              <!-- Status indicator -->
              <span
                v-if="statusOf(v.id) === 'confirmed' && !v.editing"
                class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
              >
                <Check class="w-3 h-3" /> Bevestigd
              </span>
              <span
                v-else-if="statusOf(v.id) === 'edited' && !v.editing"
                class="inline-flex items-center gap-1 text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full"
              >
                Gewijzigd
              </span>
            </div>
          </div>

          <!-- Citaatblok: read-only of bewerkbaar -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="v.editing"
              v-model="v.editText"
              rows="3"
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ v.citaat }}"
            </p>
          </div>

          <!-- Actieknoppen + bronvermelding -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <PButton variant="secondary" size="standard" @click="toggleEdit(v)">
                {{ v.editing ? 'Annuleren' : 'Wijzig' }}
              </PButton>
              <PButton
                v-if="statusOf(v.id) !== 'confirmed' || v.editing"
                variant="primary"
                size="standard"
                @click="bevestig(v)"
              >
                Bevestig
              </PButton>
            </div>
            <PSourceBadge
              :label="v.editedBy || v.bron"
              :description="v.editedBy ? undefined : v.bronDescription"
            />
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Eigen vergoedingen toevoegen ─────────── -->
    <PDetailSection title="Heb je nog andere vergoedingen?">
      <p class="text-sm text-gray-500 mb-3">
        Voeg vergoedingen toe die niet in de bovenstaande lijst staan.
      </p>

      <!-- Custom vergoedingen -->
      <div v-if="customVergoedingen.length > 0" class="space-y-4 mb-4">
        <div
          v-for="c in customVergoedingen"
          :key="c.id"
          class="rounded-xl border border-gray-200 bg-white p-5"
        >
          <!-- Header met delete -->
          <div class="mb-3 flex items-start justify-between">
            <div class="flex-1">
              <input
                v-if="c.editing"
                v-model="c.title"
                type="text"
                class="text-sm font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:outline-none focus:border-primary w-full"
                placeholder="Naam van de vergoeding"
              />
              <p v-else class="text-sm font-semibold text-gray-900">{{ c.title }}</p>
            </div>
            <button
              type="button"
              class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors ml-2"
              title="Verwijderen"
              @click="deleteCustomVergoeding(c.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <!-- Citaatblok -->
          <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
            <textarea
              v-if="c.editing"
              v-model="c.editText"
              rows="3"
              class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
              placeholder="Beschrijving van de vergoeding..."
            />
            <p v-else class="text-sm text-gray-700 leading-relaxed italic">
              "{{ c.citaat || 'Nog geen beschrijving' }}"
            </p>
          </div>

          <!-- Actieknoppen -->
          <div class="flex items-center gap-2">
            <PButton variant="secondary" size="standard" @click="toggleCustomEdit(c)">
              {{ c.editing ? 'Annuleren' : 'Wijzig' }}
            </PButton>
            <PButton variant="primary" size="standard" @click="bevestigCustom(c)">
              Bevestig
            </PButton>
          </div>
        </div>
      </div>

      <PButton variant="secondary" @click="addCustomVergoeding">
        <Plus class="h-4 w-4 mr-1" /> Vergoeding toevoegen
      </PButton>
    </PDetailSection>

    <!-- ── Footer ──────────────────────────────────────────── -->
    <div class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
      <div class="text-xs text-gray-500">
        <template v-if="allConfirmed">Alles bevestigd</template>
        <template v-else>
          {{ totalCount - pendingCount }} van {{ totalCount }} vergoedingen
          &middot; {{ pendingCount }} openstaand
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
          Bevestig Vergoedingen
        </PButton>
      </div>
    </div>
  </div>
</template>
