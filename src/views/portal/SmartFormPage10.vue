<script setup lang="ts">
/**
 * Smart Form — Stap 10: Loondoorbetaling bij ziekte
 *
 * Nieuwe opbouw na feedback:
 *   1. Loondoorbetalingstabel (salaristabel-stijl) — bewerkbare periodes
 *      + percentages, uitbreidbaar tot max 2 jaar
 *   2. Wachtdagen — tekst-quote uit document, bewerkbaar
 *   3. Vrij notitie-veld — voor uitzonderingen
 *   4. Referentie naar pagina Grondslagen
 *
 * Weg:
 *   - "Na 2 jaar — conform WIA/UWV" blok
 *   - Compensatie wachtdag veld
 *   - Re-integratiebepalingen sectie
 */
import { computed, reactive, ref } from 'vue'

import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { useSmartFormStore } from '@/stores/smart-form'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PButton from '@/components/ui/PButton.vue'
import { Check, Plus, Trash2, Info, Pencil, Save } from 'lucide-vue-next'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// ─── Loondoorbetalingstabel ────────────────────────────────────────

interface PeriodeRij {
  id: string
  periode: string
  standaardPct: string
  voorwaardePct: string
  voorwaarde: string
}

const periodeRijen = reactive<PeriodeRij[]>([
  { id: 'p1', periode: 'Eerste 26 weken', standaardPct: '100', voorwaardePct: '', voorwaarde: '' },
  { id: 'p2', periode: 'Week 27 – einde jaar 1', standaardPct: '90', voorwaardePct: '100', voorwaarde: 'gewerkte uren bij gedeeltelijke werkhervatting' },
  { id: 'p3', periode: 'Jaar 2', standaardPct: '70', voorwaardePct: '80', voorwaarde: 'actief meewerken aan re-integratie' },
])

const tabelEditing = ref(false)
const tabelHintDismissed = ref(false)

function addPeriodeRij() {
  const newId = `p${Date.now()}`
  periodeRijen.push({ id: newId, periode: '', standaardPct: '', voorwaardePct: '', voorwaarde: '' })
}

function removePeriodeRij(id: string) {
  const idx = periodeRijen.findIndex((r) => r.id === id)
  if (idx !== -1 && periodeRijen.length > 1) {
    periodeRijen.splice(idx, 1)
  }
}

// ─── Wachtdagen (tekst-quote) ──────────────────────────────────────

const wachtdagenCitaat = ref(
  'Er kan een wachtdag worden ingehouden bij de eerste ziekmelding per kalenderjaar. Vanaf de derde ziekmelding per jaar kan per ziekmelding één wachtdag worden ingehouden.',
)
const wachtdagenBron = 'CAO M&T 2026 — art. 67'
const wachtdagenEditing = ref(false)
const wachtdagenEditText = ref('')
const wachtdagenStatus = ref<'pending' | 'confirmed'>('pending')

function startEditWachtdagen() {
  wachtdagenEditText.value = wachtdagenCitaat.value
  wachtdagenEditing.value = true
}

function cancelEditWachtdagen() {
  wachtdagenEditing.value = false
  wachtdagenEditText.value = ''
}

function bevestigWachtdagen() {
  if (wachtdagenEditing.value) {
    wachtdagenCitaat.value = wachtdagenEditText.value
  }
  wachtdagenEditing.value = false
  wachtdagenStatus.value = 'confirmed'
}

// ─── Notitie-veld ──────────────────────────────────────────────────

const notitie = ref('')

// ─── Status tracking ───────────────────────────────────────────────

const tabelStatus = ref<'pending' | 'confirmed'>('pending')

function bevestigTabel() {
  tabelStatus.value = 'confirmed'
}

const allConfirmed = computed(
  () => tabelStatus.value === 'confirmed' && wachtdagenStatus.value === 'confirmed',
)

const pendingCount = computed(() => {
  let count = 0
  if (tabelStatus.value !== 'confirmed') count++
  if (wachtdagenStatus.value !== 'confirmed') count++
  return count
})

function bevestigAll() {
  if (tabelStatus.value !== 'confirmed') bevestigTabel()
  if (wachtdagenStatus.value !== 'confirmed') bevestigWachtdagen()
}

function onConfirmPage() {
  store.confirmPage(10)
  nav.goToPage(11)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">
        Loondoorbetaling bij ziekte
      </h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed max-w-2xl">
        Definieer de periodes en percentages voor loondoorbetaling bij
        ziekte. De staffel kan tot maximaal 104 weken (2 jaar) lopen.
      </p>
  </div>
  
  <!-- Perry-melding (vaste plek onder titel/subtitel) -->
  <PStepMessage
    tone="info"
    align="start"
    title="Loondoorbetaling uit personeelshandboek"
    description="Parify heeft de loondoorbetalingsstaffel gevonden in het personeelshandboek. Pas de periodes en percentages aan indien nodig."
    :dismissable="false"
  />
  
  <!-- ── Sectie A — Loondoorbetalingstabel ─────────────────── -->
    <PDetailSection title="Loondoorbetalingstabel">
      <template #actions>
        <template v-if="tabelStatus !== 'confirmed'">
          <PButton
            v-if="!tabelEditing"
            variant="secondary"
            size="sm"
            @click="tabelEditing = true"
          >
            <Pencil class="h-3.5 w-3.5 mr-1" />
            Wijzig
          </PButton>
          <PButton
            v-if="tabelEditing"
            variant="secondary"
            size="sm"
            @click="tabelEditing = false"
          >
            <Save class="h-3.5 w-3.5 mr-1" />
            Opslaan
          </PButton>
          <PButton
            variant="primary"
            size="sm"
            @click="bevestigTabel"
          >
            Bevestig
          </PButton>
        </template>
        <span
          v-else
          class="inline-flex items-center gap-1 text-xs text-emerald-600"
        >
          <Check class="h-3.5 w-3.5" />
          Bevestigd
        </span>
      </template>

      <div class="pt-2">
        <!-- Hint-banner -->
        <div
          v-if="!tabelHintDismissed && tabelEditing"
          class="mb-4 flex items-center gap-3 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800"
        >
          <Info :size="14" class="text-amber-500 shrink-0" />
          <span class="flex-1">
            Klik in een cel om de waarde te bewerken. Voeg periodes toe met de knop onderaan.
          </span>
          <button
            type="button"
            class="text-amber-600 hover:text-amber-800 font-medium"
            @click="tabelHintDismissed = true"
          >
            Begrepen
          </button>
        </div>

        <!-- Tabel -->
        <div 
          class="border rounded-lg overflow-hidden transition-colors"
          :class="tabelEditing ? 'border-primary/50 ring-2 ring-primary/10' : 'border-gray-200'"
        >
          <table class="w-full text-sm">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="text-left px-4 py-2.5 font-medium text-gray-700">
                  Periode
                </th>
                <th class="text-left px-4 py-2.5 font-medium text-gray-700 w-28">
                  Standaard %
                </th>
                <th class="text-left px-4 py-2.5 font-medium text-gray-700 w-28">
                  Onder voorwaarde %
                </th>
                <th class="text-left px-4 py-2.5 font-medium text-gray-700">
                  Voorwaarde
                </th>
                <th v-if="tabelEditing" class="w-10"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr
                v-for="rij in periodeRijen"
                :key="rij.id"
                class="group"
                :class="tabelEditing ? 'hover:bg-primary/5' : 'hover:bg-gray-50/50'"
              >
                <td class="px-4 py-2.5">
                  <input
                    v-if="tabelEditing"
                    v-model="rij.periode"
                    type="text"
                    placeholder="bijv. Eerste 26 weken"
                    class="w-full bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <span v-else class="text-gray-900">{{ rij.periode || '—' }}</span>
                </td>
                <td class="px-4 py-2.5">
                  <div class="flex items-center gap-1">
                    <input
                      v-if="tabelEditing"
                      v-model="rij.standaardPct"
                      type="text"
                      placeholder="100"
                      class="w-16 bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary tabular-nums"
                    />
                    <span v-else class="text-gray-900 tabular-nums">{{ rij.standaardPct || '—' }}</span>
                    <span class="text-gray-500">%</span>
                  </div>
                </td>
                <td class="px-4 py-2.5">
                  <div class="flex items-center gap-1">
                    <input
                      v-if="tabelEditing"
                      v-model="rij.voorwaardePct"
                      type="text"
                      placeholder="—"
                      class="w-16 bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary tabular-nums"
                    />
                    <span v-else class="text-gray-900 tabular-nums">{{ rij.voorwaardePct || '—' }}</span>
                    <span v-if="rij.voorwaardePct" class="text-gray-500">%</span>
                  </div>
                </td>
                <td class="px-4 py-2.5">
                  <input
                    v-if="tabelEditing"
                    v-model="rij.voorwaarde"
                    type="text"
                    placeholder="bijv. actief meewerken aan re-integratie"
                    class="w-full bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <span v-else class="text-gray-600 text-xs">{{ rij.voorwaarde || '—' }}</span>
                </td>
                <td v-if="tabelEditing" class="px-2 py-2.5">
                  <button
                    v-if="periodeRijen.length > 1"
                    type="button"
                    class="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                    title="Verwijder periode"
                    @click="removePeriodeRij(rij.id)"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Rij toevoegen (alleen in edit mode) -->
          <button
            v-if="tabelEditing"
            type="button"
            class="w-full px-4 py-3 text-sm text-primary font-medium hover:bg-primary/5 border-t border-gray-200 flex items-center justify-center gap-2 transition-colors"
            @click="addPeriodeRij"
          >
            <Plus class="h-4 w-4" />
            Periode toevoegen
          </button>
        </div>

        <!-- Bron -->
        <div class="mt-3 flex items-center gap-2">
          <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
            Personeelshandboek ABC — §3.3
          </span>
          <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
            CAO M&amp;T 2026 — art. 67
          </span>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie B — Wachtdagen (tekst-quote) ───────────────── -->
    <PDetailSection title="Wachtdagen">
      <div class="pt-2 max-w-2xl space-y-4">
        <!-- Citaatblok -->
        <div
          class="relative bg-gray-50 border border-gray-200 rounded-lg p-4"
        >
          <template v-if="!wachtdagenEditing">
            <p class="text-sm text-gray-700 italic leading-relaxed">
              {{ wachtdagenCitaat }}
            </p>
          </template>
          <template v-else>
            <textarea
              v-model="wachtdagenEditText"
              rows="3"
              class="w-full bg-white border border-gray-300 rounded-md p-3 text-sm text-gray-900 focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              placeholder="Beschrijf de wachtdagenregeling..."
            />
          </template>
        </div>

        <!-- Knoppen + Bron -->
        <div class="flex items-center justify-between">
          <span class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
            {{ wachtdagenBron }}
          </span>

          <div class="flex items-center gap-2">
            <template v-if="!wachtdagenEditing">
              <PButton
                v-if="wachtdagenStatus !== 'confirmed'"
                variant="secondary"
                size="sm"
                @click="startEditWachtdagen"
              >
                Wijzig
              </PButton>
              <PButton
                v-if="wachtdagenStatus !== 'confirmed'"
                variant="primary"
                size="sm"
                @click="bevestigWachtdagen"
              >
                Bevestig
              </PButton>
              <span
                v-if="wachtdagenStatus === 'confirmed'"
                class="inline-flex items-center gap-1 text-xs text-emerald-600"
              >
                <Check class="h-3.5 w-3.5" />
                Bevestigd
              </span>
            </template>
            <template v-else>
              <PButton
                variant="secondary"
                size="sm"
                @click="cancelEditWachtdagen"
              >
                Annuleren
              </PButton>
              <PButton
                variant="primary"
                size="sm"
                @click="bevestigWachtdagen"
              >
                Opslaan
              </PButton>
            </template>
          </div>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Sectie C — Notities ───────────────────────────────── -->
    <PDetailSection title="Opmerkingen">
      <div class="pt-2 max-w-2xl">
        <p class="text-xs text-gray-500 mb-2">
          Ruimte voor uitzonderingen die niet in de tabel passen, zoals
          "verhoogd naar 80% bij gedeeltelijke re-integratie".
        </p>
        <textarea
          v-model="notitie"
          rows="3"
          class="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
          placeholder="Optionele opmerkingen..."
        />
      </div>
    </PDetailSection>

    <!-- ── Sectie D — Referentie naar Grondslagen ────────────── -->
    <PDetailSection title="Ziektegrondslag">
      <div class="pt-2 max-w-2xl">
        <p class="text-sm text-gray-600 leading-relaxed">
          Welke looncomponenten meetellen voor de ziektegrondslag wordt
          bepaald op de pagina
          <button
            type="button"
            class="text-primary hover:underline font-medium"
            @click="nav.goToPage(15)"
          >
            Grondslagen
          </button>.
        </p>
      </div>
    </PDetailSection>

    <!-- ── Footer ───────────────────────────────────────────── -->
    <div class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
      <div class="text-xs text-gray-500">
        <template v-if="allConfirmed">Alles bevestigd</template>
        <template v-else>
          {{ 2 - pendingCount }} van 2 secties &middot;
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
          Bevestig Loondoorbetaling bij ziekte
        </PButton>
      </div>
    </div>
  </div>
</template>
