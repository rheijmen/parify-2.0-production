<script setup lang="ts">
import { ref } from 'vue'
import { Upload, X, ShieldCheck } from 'lucide-vue-next'
import PBadge from '@/components/ui/PBadge.vue'
import PFileUpload from '@/components/forms/PFileUpload.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import type { SourceId } from '@/types/smart-form'

/**
 * Pensioencheck — canoniek wizard-stap-component.
 *
 * Twee modi:
 *
 * 1. **Interactief** (default, in G&A stap 6): drie keuze-cards
 *    (geen regeling / upload / kies bekende). Gebruikt door
 *    `SmartFormGatherPage` en `AvpUitvraagWizardPage`. Volgt hetzelfde
 *    patroon als `PCaoConfirmation` — geen eigen "Verder"-knop, de
 *    globale Volgende-bar roept `tryProceed()` aan.
 *
 * 2. **Read-only** (op p13 Pensioen, na voltooiing G&A): toont de
 *    bevestigde keuze als samenvatting met conflict-historie. Geen
 *    interactie meer mogelijk; de gebruiker kan alleen via de
 *    "Wijzig in voorbereiding (stap 6)"-link terug. Belangrijk voor
 *    transparantie: als het document iets anders zei dan wat uiteindelijk
 *    is bevestigd (zoals BPF Bouw vs PMT) moet die geschiedenis
 *    zichtbaar blijven, niet verstopt.
 */

type Mode = 'none' | 'upload' | null

interface DocumentMention {
  source: SourceId
  ref: string
  /** De waarde zoals die in het document stond — dus de "verkeerde"
   *  pensioenfonds-naam waar in G&A overheen is gestapt. */
  value: string
}

withDefaults(
  defineProps<{
    /** Render het component in read-only samenvattings-modus. */
    readOnly?: boolean
    /** De bevestigde pensioenfonds-naam (alleen relevant bij readOnly). */
    pensionFund?: string
    /** De sector-gebaseerde suggestie (uit document-analysis) — wordt
     *  als context getoond zodat de gebruiker ziet waar de keuze op
     *  is gebaseerd. */
    sectorSuggestion?: string
    /** Wat het bron-document als pensioenfonds vermeldde (kan
     *  conflicten met de uiteindelijke keuze). */
    documentMention?: DocumentMention | null
    /** True wanneer er een conflict was tussen `documentMention` en
     *  `pensionFund` dat in G&A is opgelost. */
    conflictResolved?: boolean
    /** Korte string die uitlegt waar het conflict is opgelost
     *  (bv. "G&A stap 6"). */
    resolvedBy?: string
  }>(),
  {
    readOnly: false,
    pensionFund: '',
    sectorSuggestion: '',
    documentMention: null,
    conflictResolved: false,
    resolvedBy: '',
  },
)

const emit = defineEmits<{
  upload: [files: FileList]
  'confirm-no-pension': []
  /** Vuurt direct nadat een keuze succesvol is bevestigd; de pagina
   *  hangt hier de wizard-overgang aan via `next()`. */
  proceed: []
  /** Open SourceSlideOver voor de document-mention origin. Alleen
   *  in read-only mode — de interactieve flow heeft geen origins. */
  'open-source': [payload: { sourceId: SourceId; reference: string }]
}>()

const mode = ref<Mode>(null)
const uploadedFiles = ref<FileList | null>(null)

/** Vlag om kort een inline error onder de cards te tonen
 *  als de gebruiker op Volgende klikt zonder een complete keuze. */
const validationError = ref('')

function setMode(m: Mode) {
  mode.value = mode.value === m ? null : m
  validationError.value = ''
}

function onUpload(files: FileList) {
  uploadedFiles.value = files
  validationError.value = ''
}

/**
 * Aangeroepen vanuit de globale "Volgende"-knop. Klikken op een card
 * is op zich al de keuze; we vragen geen tweede bevestiging meer
 * (één klik = één bevestiging, conform de canonieke Parify-flow).
 * Voor 'upload' en 'select' moet er wél respectievelijk een bestand
 * of optie geselecteerd zijn — anders zou de keuze leeg blijven.
 */
function tryProceed(): boolean {
  if (mode.value === null) {
    validationError.value = 'Kies een van de twee mogelijkheden om door te gaan.'
    return false
  }
  if (mode.value === 'none') {
    emit('confirm-no-pension')
    emit('proceed')
    return true
  }
  if (mode.value === 'upload') {
    if (!uploadedFiles.value || uploadedFiles.value.length === 0) {
      validationError.value = 'Upload eerst een pensioenregeling-document.'
      return false
    }
    emit('upload', uploadedFiles.value)
    emit('proceed')
    return true
  }
  return false
}

defineExpose({ tryProceed })
</script>

<template>
  <!-- Read-only samenvattings-mode (p13 Pensioen). -->
  <div v-if="readOnly" class="space-y-3">
    <div
      class="flex items-start gap-3 rounded-lg border border-success/30 bg-success-light/40 p-4"
    >
      <ShieldCheck class="text-success flex-shrink-0 mt-0.5" :size="20" />
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium uppercase tracking-wide text-success">
          Pensioenregeling bevestigd
        </p>
        <p class="mt-1 text-sm font-semibold text-gray-900 text-balance">
          {{ pensionFund }}
        </p>
        <p
          v-if="sectorSuggestion && sectorSuggestion !== pensionFund"
          class="mt-1 text-xs text-gray-600"
        >
          Sector-suggestie op basis van CAO-koppeling: {{ sectorSuggestion }}.
        </p>
      </div>
    </div>


  </div>

  <!-- Interactieve flow (G&A stap 6) -->
  <div v-else class="space-y-6">
    <!-- Canonical warning-message met Parry, gelijk aan andere stappen -->
    <PStepMessage
      tone="warning"
      align="start"
      title="Geen pensioenregeling gevonden"
      description="In je geüploade documenten is geen pensioenregeling aangetroffen. Pensioen is een belangrijk onderdeel van gelijkwaardige beloning, dus geef hieronder aan hoe we hiermee omgaan."
      :dismissable="false"
    />

    <!-- Twee keuze-cards naast elkaar: upload links (aanbevolen), geen rechts -->
    <div class="space-y-3">
      <p class="text-sm font-medium text-gray-700">
        Kies hoe je verder wilt:
      </p>

      <div class="grid grid-cols-2 gap-4">
        <!-- Links: Pensioenregeling uploaden (aanbevolen) -->
        <div
          class="relative rounded-xl p-5 cursor-pointer transition-colors"
          :class="mode === 'upload'
            ? 'border-2 border-primary bg-primary-extralight/40'
            : 'border-2 border-primary/50 bg-primary-extralight/20 hover:bg-primary-extralight/30'"
          @click="setMode('upload')"
        >
          <div class="flex flex-col h-full">
            <div class="flex items-center gap-2 mb-2">
              <Upload :size="20" class="text-primary" />
              <h3 class="text-base font-semibold text-gray-900">
                Pensioenregeling uploaden
              </h3>
            </div>
            <PBadge variant="info" label="Aanbevolen" class="self-start mb-3" />
            <p class="text-sm text-gray-600 flex-1">
              Upload het pensioenreglement voor een complete analyse.
            </p>

            <!-- Upload dropzone wanneer geselecteerd -->
            <div v-if="mode === 'upload'" class="mt-4 pt-4 border-t border-primary/20" @click.stop>
              <PFileUpload
                accept=".pdf,.docx,.xlsx"
                label="Sleep pensioenregeling hierheen of klik om te uploaden"
                @upload="onUpload"
              />
              <p v-if="uploadedFiles && uploadedFiles.length > 0" class="text-xs text-gray-500 mt-2">
                {{ uploadedFiles.length }} bestand(en) geselecteerd.
              </p>
            </div>
          </div>
        </div>

        <!-- Rechts: Ik heb het niet (alternatief) -->
        <div
          class="relative rounded-xl border p-5 cursor-pointer transition-colors"
          :class="mode === 'none'
            ? 'border-2 border-primary bg-white'
            : 'border border-gray-200 bg-white hover:border-gray-300'"
          @click="setMode('none')"
        >
          <div class="flex flex-col h-full">
            <div class="flex items-center gap-2 mb-2">
              <X :size="20" class="text-gray-400" />
              <h3 class="text-base font-semibold text-gray-900">
                Ik heb het niet
              </h3>
            </div>
            <p class="text-sm text-gray-600 flex-1">
              We registreren dat je dit document niet hebt. Je kunt later alsnog een pensioenregeling toevoegen.
            </p>
            <p v-if="mode === 'none'" class="text-xs text-primary mt-4 pt-4 border-t border-gray-100">
              Klik op Volgende om door te gaan.
            </p>
          </div>
        </div>
      </div>

      <!-- Inline validatie-feedback voor wie op Volgende klikt zonder
           complete invulling. Subtiel, geen losse alert-card. -->
      <p v-if="validationError" class="text-sm text-warning pt-1">
        {{ validationError }}
      </p>
    </div>
  </div>
</template>
