<script setup lang="ts">
/**
 * Smart Form — Stap 4: Roosters
 *
 * Vier roostertypen als aparte blokken: Dagdienst, Tweeploegendienst,
 * Volcontinudienst, Consignatiedienst. Elk met citaat, Wijzig/Bevestig-knoppen
 * en bronvermelding.
 *
 * Sectie B: Impact op overwerk & verlof (één samenvattend blok).
 */
import { computed } from 'vue'
import { useSmartFormStore } from '@/stores/smart-form'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PButton from '@/components/ui/PButton.vue'
import PSourceBadge from '@/components/ui/PSourceBadge.vue'
import { Check, Trash2 } from 'lucide-vue-next'

const store = useSmartFormStore()

// ─── Roostertypen met status-tracking ───────────────────────────────

interface RoosterType {
  id: string
  title: string
  subtitle: string
  citaat: string
  bron: string
  bronDescription?: string
  editing: boolean
  editText: string
  editedBy: string
}

const roosterTypes: RoosterType[] = [
  {
    id: 'p4.roosterDagdienst',
    title: 'Dagdienst',
    subtitle: 'Maandag t/m vrijdag, vaste werktijden',
    citaat: 'Maandag t/m vrijdag, vaste werktijden tussen 06:00 en 18:00',
    bron: 'CAO M&T 2026 — art. 10',
    bronDescription: 'CAO Metaal & Techniek 2026, artikel 10\n\nDagdienst is de standaard roosterindeling: maandag t/m vrijdag, vaste werktijden tussen 06:00 en 18:00 uur. Deze rooster-indeling bepaalt aanspraken op overwerk en verlofregels.',
    editing: false,
    editText: '',
    editedBy: '',
  },
  {
    id: 'p4.roosterTweeploeg',
    title: 'Tweeploegendienst',
    subtitle: 'Wisseldienst ochtend/middag of middag/avond',
    citaat: 'Wisseldienst ochtend/middag of middag/avend, 88 ADV-uren per jaar',
    bron: 'CAO M&T 2026 — art. 11',
    bronDescription: 'CAO Metaal & Techniek 2026, artikel 11\n\nTweeploegendienst: werknemers werken in een wisseldienst ochtend/middag of middag/avond. Werknemers hebben aanspraak op 88 ADV-uren per jaar als compensatie voor onregelmatige werktijden.',
    editing: false,
    editText: '',
    editedBy: '',
  },
  {
    id: 'p4.roosterVolcontinudienst',
    title: 'Volcontinudienst (3-ploegen)',
    subtitle: 'Rond-de-klok diensten, alle dagen',
    citaat: 'Rond-de-klok diensten, alle dagen van de week. Werknemers hebben aanspraak op 96 ADV-uren per jaar',
    bron: 'CAO M&T 2026 — art. 12',
    bronDescription: 'CAO Metaal & Techniek 2026, artikel 12\n\nVolcontinudienst met 3 ploegen: werknemers werken rond-de-klok op alle dagen van de week. Werknemers hebben aanspraak op 96 ADV-uren per jaar als compensatie voor nacht- en weekendwerk.',
    editing: false,
    editText: '',
    editedBy: '',
  },
  {
    id: 'p4.roosterConsignatiedienst',
    title: 'Consignatiedienst',
    subtitle: 'Bereikbaarheid buiten reguliere uren',
    citaat: 'Werknemers in consignatiedienst zijn bereikbaar buiten reguliere uren. Vergoeding: € 2,50 per bereikbaarheidsuur',
    bron: 'CAO M&T 2026 — art. 13',
    bronDescription: 'CAO Metaal & Techniek 2026, artikel 13\n\nConsignatiedienst betekent bereikbaarheid buiten de reguliere werktijden. Werknemers ontvangen een vergoeding van € 2,50 per uur bereikbaarheid, ook als zij niet daadwerkelijk opgeroepen worden.',
    editing: false,
    editText: '',
    editedBy: '',
  },
]

function toggleEdit(rooster: RoosterType) {
  if (rooster.editing) {
    rooster.editing = false
    rooster.editText = ''
  } else {
    rooster.editText = rooster.citaat
    rooster.editing = true
  }
}

function bevestig(rooster: RoosterType) {
  if (rooster.editing) {
    rooster.citaat = rooster.editText
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    rooster.editedBy = `Bewerkt op ${dd}-${mm} door gebruiker`
  }
  rooster.editing = false
  rooster.editText = ''
  store.confirmField(rooster.id)
}

function removeRooster(rooster: RoosterType) {
  const idx = roosterTypes.indexOf(rooster)
  if (idx !== -1) {
    roosterTypes.splice(idx, 1)
  }
}

// Status per roostertype
function statusOf(fieldId: string): string {
  return store.fields[fieldId]?.status ?? 'unset'
}

// ─── Footer ───────────────────────────────────────────────────────

const allConfirmed = computed(() =>
  roosterTypes.every((r) => statusOf(r.id) === 'confirmed'),
)

const pendingCount = computed(() =>
  roosterTypes.filter((r) => statusOf(r.id) !== 'confirmed').length,
)

function bevestigAll() {
  for (const rooster of roosterTypes) {
    if (statusOf(rooster.id) !== 'confirmed') {
      bevestig(rooster)
    }
  }
}

function onConfirmPage() {
  store.confirmPage(4)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Roosters</h1>
      <p class="text-sm text-gray-600 mt-1">
        Welke roostertypen hanteert {{ store.fields['p1.companyName']?.value || 'uw bedrijf' }}?
      </p>
  </div>
  
  <!-- Perry-melding (vaste plek onder titel/subtitel) -->
  <PStepMessage
    tone="info"
    align="start"
    title="Roostertypen uit de CAO"
    description="Parify heeft vier roostertypen gevonden in de CAO Metaal &amp; Techniek. Controleer of deze overeenkomen met de roosters die binnen uw organisatie worden gehanteerd."
    :dismissable="false"
  />
  
  <!-- Sectie A: Roostertypen als aparte blokken -->
    <PDetailSection title="Roostertypen">
      <div class="space-y-4">
        <template v-for="rooster in roosterTypes" :key="rooster.id">
          <div class="rounded-xl border border-gray-200 bg-white p-5">
            <!-- Header + edit icon -->
            <div class="mb-3 flex items-start justify-between">
              <div>
                <p class="text-sm font-semibold text-gray-900">{{ rooster.title }}</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ rooster.subtitle }}</p>
              </div>
              <div class="flex items-center gap-2">
                <!-- Prullenbak rechtsboven bij edit-modus -->
                <button
                  v-if="rooster.editing"
                  type="button"
                  class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                  title="Verwijderen"
                  @click="removeRooster(rooster)"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
                <span
                  v-if="statusOf(rooster.id) === 'confirmed' && !rooster.editing"
                  class="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"
                >
                  <Check class="w-3 h-3" /> Bevestigd
                </span>
              </div>
            </div>

            <!-- Citaatblok: read-only of bewerkbaar -->
            <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
              <textarea
                v-if="rooster.editing"
                v-model="rooster.editText"
                rows="3"
                class="w-full bg-transparent text-sm text-gray-700 leading-relaxed italic resize-y focus:outline-none"
              />
              <p v-else class="text-sm text-gray-700 leading-relaxed italic">
                "{{ rooster.citaat }}"
              </p>
            </div>

            <!-- Actieknoppen + bronvermelding -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <PButton variant="secondary" size="standard" @click="toggleEdit(rooster)">
                  {{ rooster.editing ? 'Annuleren' : 'Wijzig' }}
                </PButton>
                <PButton
                  v-if="statusOf(rooster.id) !== 'confirmed' || rooster.editing"
                  variant="primary"
                  size="standard"
                  @click="bevestig(rooster)"
                >
                  Bevestig
                </PButton>
              </div>
            <PSourceBadge
              :label="rooster.editedBy || rooster.bron"
              :description="rooster.editedBy ? undefined : rooster.bronDescription"
            />
            </div>
          </div>
        </template>
      </div>
    </PDetailSection>

    <!-- Sectie B: Impact op overwerk & verlof -->
    <PDetailSection title="Impact op overwerk & verlof">
      <div class="rounded-xl border border-gray-200 bg-white p-5">
        <div class="mb-3">
          <p class="text-sm font-semibold text-gray-900">
            Hoe beïnvloeden deze roostertypen de overwerk- en verlofdefinities?
          </p>
          <p class="text-xs text-gray-500 mt-0.5">Cross-reference met ADV-uren en toeslag-regelingen</p>
        </div>

        <!-- Citaatblok -->
        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 mb-4">
          <p class="text-sm text-gray-700 leading-relaxed italic">
            "ADV-uren (Arbeidsduurverkorting), ploegentoeslag en consignatievergoedingen worden bepaald op basis van het roostertype. Tweeploegendienst: 88 uur/jaar. Volcontinudienst: 76 uur/jaar verwerkt in de rooster. Consignatiedienst: vaste vergoeding per bereikbaarheidshour."
          </p>
        </div>

        <!-- Actieknoppen -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <PButton variant="secondary" size="standard">Wijzig</PButton>
            <PButton variant="primary" size="standard">Bevestig</PButton>
          </div>
          <p class="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-1">
            CAO M&T 2026 — art. 15 & 18
          </p>
        </div>
      </div>
    </PDetailSection>

    <!-- Footer: teller + Alle bevestigen + primary confirm -->
    <div class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
      <div class="text-xs text-gray-500">
        <template v-if="allConfirmed">Alles bevestigd</template>
        <template v-else>
          {{ roosterTypes.length - pendingCount }} van
          {{ roosterTypes.length }} roostertypen &middot;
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
          Bevestig Roosters
        </PButton>
      </div>
    </div>
  </div>
</template>
