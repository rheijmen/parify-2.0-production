<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDocumentEngineStore } from '@/stores/document-engine'
import { useSmartFormStore } from '@/stores/smart-form'
import { useUiStore } from '@/stores/ui'
import { useWizard } from '@/composables/useWizard'
import { smartFormFiller } from '@/mock/smart-form-persons'
import { abcCompany } from '@/mock/abc-company'
import { FileText, Upload } from 'lucide-vue-next'
import PButton from '@/components/ui/PButton.vue'
import PInput from '@/components/forms/PInput.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PFileUpload from '@/components/forms/PFileUpload.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PIntroModal from '@/components/engine/PIntroModal.vue'
import PDocumentValidationTable from '@/components/engine/PDocumentValidationTable.vue'
import PAnalysisScreen from '@/components/engine/PAnalysisScreen.vue'
import PSugbVersionCheck from '@/components/engine/PSugbVersionCheck.vue'
import PMissingAttachmentCheck from '@/components/engine/PMissingAttachmentCheck.vue'
import PCaoConfirmation from '@/components/engine/PCaoConfirmation.vue'
import PPensionCheck from '@/components/engine/PPensionCheck.vue'
import type { CaoMatch } from '@/types/domain'

/**
 * SmartFormGatherPage — pre-fase van het Smart Form.
 *
 * Hergebruikt 1-op-1 de canonieke 8-stappen-flow uit
 * AvpUitvraagWizardPage.vue (PIntroModal -> contact -> upload ->
 * documenten controleren -> SUGB-versiecheck -> CAO -> pensioen ->
 * analyse -> FinalConfirmationModal). Verschil: bij "Bevestigen" in
 * de FinalConfirmationModal markeren we niet het oude AVP-dossier
 * als compleet, maar zetten we `gatherCompleted = true` op de
 * smart-form-store en navigeren naar /portal/smart-form/p1.
 *
 * Bedrijfsgegevens (KvK, sector, adres, CAO, pensioen) komen daarmee
 * uit deze fase i.p.v. uit stap 1 van de wizard zelf.
 */

const router = useRouter()
const route = useRoute()

// Pad-prefix volgt de mount: customer = /portal/smart-form, AM-
// assistent = /app/avp-assistent. Hierdoor blijft dezelfde gather-
// page bruikbaar onder beide routes zonder dat de inhoud verandert.
function smartFormBase(): string {
  return route.path.startsWith('/app/avp-assistent')
    ? '/app/avp-assistent'
    : '/portal/smart-form'
}
const docEngine = useDocumentEngineStore()
const smartForm = useSmartFormStore()
const ui = useUiStore()

// Aantal indices waar de wizard tussen kan navigeren. 0 = intro,
// 1..7 = de zichtbare voorbereidingsstappen, 8 = analyse-scherm.
// Dit MOET gelijk zijn aan stepTitles.length, anders blokkeert
// useWizard de overgang naar de analysefase (canGoNext = false).
const wizardSize = 9

// Hoeveel stappen telt de gebruiker-zichtbare voortgang? Dat zijn de
// stappen 1..7 (analyse is een verborgen processing-stap die geen
// nummer in de header-counter krijgt).
const totalSteps = 8

const { currentStep, next, prev, goToStep, markCompleted } = useWizard(wizardSize)

const stepTitles = [
  'Introductie',
  'Contactgegevens bevestigen',
  'Documenten uploaden',
  'Documenten controleren',
  'CAO bevestigen',
  'Documentanalyse (1/2)',
  'Documentanalyse (2/2)',
  'Pensioenregeling',
  'Documentanalyse',
]

// -- Step 0 -- Intro modal ---------------------------------------
const showIntro = ref(true)
function onIntroComplete() {
  showIntro.value = false
  markCompleted(0)
  goToStep(1)
}

// -- Step 1 -- Contactgegevens bevestigen ------------------------
// Alleen de contactpersoon-gegevens (Susanna). De bedrijfsgegevens
// zijn verhuisd naar SmartFormPage1 (onder "Wie ondertekent dit
// AVP?") zodat we deze stap kort en focused houden.
const nameParts = smartFormFiller.name.split(' ')
const contactFirstName = ref(nameParts[0] ?? '')
const contactLastName = ref(nameParts.slice(1).join(' '))
const contactEmail = ref(smartFormFiller.email)

// -- Step 2 -- Documenten uploaden -------------------------------
interface UploadedFile {
  id: string
  name: string
  size: string
}

const uploadedFiles = ref<UploadedFile[]>([])

// Verborgen file-input voor de compacte "Nog meer bestanden
// toevoegen?"-dropzone die we tonen zodra er minimaal één bestand
// staat. Drag-state hieronder geeft visuele feedback bij hover/drop.
const inlineFileInput = ref<HTMLInputElement | null>(null)
const isExtraDragging = ref(false)

function openInlinePicker() {
  inlineFileInput.value?.click()
}
function onInlineFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    handleUpload(target.files)
    // Reset zodat hetzelfde bestand opnieuw te kiezen is.
    target.value = ''
  }
}
function onExtraDrop(event: DragEvent) {
  isExtraDragging.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) handleUpload(files)
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function handleUpload(files: FileList) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const doc = docEngine.addDocument(file.name)
    uploadedFiles.value.push({
      id: doc.id,
      name: file.name,
      size: formatSize(file.size),
    })
  }
  // Eerste daadwerkelijke actie van de gebruiker: markeer de AVP als
  // gestart en trigger de auto-save-indicator. Dit zorgt voor de
  // groene status-dot in het linker-menu en de "Opgeslagen"-tekst
  // in de topbar, ook al persisten we lokaal.
  smartForm.markDirty()
}

function removeFile(id: string) {
  docEngine.removeDocument(id)
  uploadedFiles.value = uploadedFiles.value.filter(f => f.id !== id)
  smartForm.markDirty()
}

const hasFiles = computed(() => uploadedFiles.value.length > 0)

const requiredDocuments = [
  'CAO (Collectieve Arbeidsovereenkomst)',
  'Personeelshandboek',
  'Arbeidsvoorwaardenregeling',
]

const optionalDocuments = [
  'Functiehuis',
  'Leaseovereenkomst',
  'Salarishuis',
  'Thuiswerk beleid',
  'Andere relevante documenten',
]

const alreadyFilledDocuments = [
  'Standaard Uitvraag-formulier (SUGB)',
]

// -- Step 3 -- Documenten controleren ----------------------------
const confirmedIds = ref<string[]>([])

function onUpdateType(id: string, type: string) {
  docEngine.updateDocument(id, { type })
}
function onUpdateStartDate(id: string, date: string) {
  docEngine.updateDocument(id, { validFrom: date })
}
function onUpdateDate(id: string, date: string) {
  docEngine.updateDocument(id, { validUntil: date })
}
function onConfirm(id: string) {
  docEngine.updateDocument(id, { analysisStatus: 'classified' })
}
function onConfirmAll() {
  docEngine.documents.forEach(doc => {
    docEngine.updateDocument(doc.id, { analysisStatus: 'classified' })
  })
}
function onRemoveDocument(id: string) {
  docEngine.removeDocument(id)
  uploadedFiles.value = uploadedFiles.value.filter(f => f.id !== id)
}

function onValidationNext() {
  docEngine.runDocumentAnalysis()
  // Demo-vangnet: voor ABC Metaal staat de CAO altijd op
  // Metaal & Techniek. Als de heuristiek geen CAO uit een
  // bestandsnaam haalt (bv. omdat er geen SUGB-document is geupload),
  // zetten we hem hier alsnog zodat stap 4 nooit leeg is.
  if (!docEngine.analysisFlow.selectedCao) {
    docEngine.analysisFlow.selectedCao = {
      id: 'cao-metaal',
      name: 'Metaal & Techniek (2025-2026)',
      validFrom: '2025-01-01',
      validUntil: '2026-12-31',
      source: 'sugb-detected',
    }
  }
  next()
}

// -- Step 4 -- CAO bevestigen ------------------------------------
// Het CAO-component handelt zelf de bevestiging af zodra de globale
// "Volgende"-knop wordt geklikt (via `caoRef.tryProceed()`). Dit
// listener-paar zorgt voor de store-update zonder direct te
// navigeren — het navigeren gebeurt centraal in `handleNextClick`.
function onCaoConfirmed(cao: CaoMatch) {
  docEngine.confirmCao(cao)
}

/** Wordt gebruikt door de defensieve fallback (geen CAO herkend).
 *  Anders dan de gewone CAO-flow heeft die geen globale Volgende-knop
 *  in beeld, dus moeten we hier zélf bevestigen én navigeren. */
function confirmFallbackCao(cao: CaoMatch) {
  docEngine.confirmCao(cao)
  next()
}

/** Bron-document waaruit de CAO is gehaald. We tonen dit als
 *  expliciete attributie in `PCaoConfirmation`. Hetzelfde
 *  detectie-pad als in `document-engine.runDocumentAnalysis`. */
const caoSourceDocument = computed(() => {
  const docs = docEngine.documents
  const sugbDoc = docs.find(
    d =>
      d.type.toLowerCase().includes('sugb') ||
      d.fileName.toLowerCase().includes('sugb') ||
      d.fileName.toLowerCase().includes('uitvraag')
  )
  return sugbDoc?.fileName
})

/** Volledige attributie-tekst voor de CAO. Wanneer een SUGB-document
 *  is geüpload tonen we dat expliciet ("Herkend uit het SUGB-formulier:
 *  ..."), anders vallen we terug op een sector-gebaseerd voorstel
 *  zodat het scherm nooit zonder bron staat. */
const caoSourceLabel = computed(() => {
  if (caoSourceDocument.value) {
    return `SUGB-formulier — ${caoSourceDocument.value}`
  }
  return `Standaardvoorstel voor sector ${abcCompany.sector}`
})

/** Label voor de globale "Volgende"-knop. Op stappen waar het
 *  klikken een expliciete bevestiging inhoudt (CAO confirm, einde
 *  flow) hernoemen we de knop zodat de gebruiker direct ziet wát
 *  er bevestigd wordt. */
const nextButtonLabel = computed(() => {
  if (currentStep.value === 4) return 'Bevestig CAO'
  if (currentStep.value === 8) return 'Start Smart Form'
  return 'Volgende'
})

// -- Step 5 -- SUGB-versiecheck ----------------------------------
function onChooseParify() {
  next()
}

/** Wanneer de gebruiker via de eerste kaart kiest om alsnog een
 *  nieuwere SUGB-versie te uploaden (bv. omdat hij abusievelijk een
 *  oudere versie had geupload). We voegen het bestand toe aan de
 *  documentenstroom en gaan direct door naar de volgende stap. */
function onUploadNewerSugb(file: File) {
  docEngine.addDocument(file.name)
  next()
}

// -- Step 6 -- Ontbrekende bijlage-check -------------------------
// Wanneer de gebruiker doorgaat zonder te uploaden, slaat de store
// de reden op.
function onMissingAttachmentUpload(file: File) {
  docEngine.addDocument(file.name)
  next()
}
function onMissingAttachmentSkip(reason: string) {
  // Store de reden (indien nodig voor latere rapportage)
  console.log('[v0] Missing attachment skipped with reason:', reason)
  next()
}

// -- Step 7 -- Pensioencheck -------------------------------------
// De handlers updaten alleen de store; de pagina navigeert pas op
// het `proceed`-event zodat zowel de globale Volgende-knop als een
// directe interactie binnen het component dezelfde route volgen.
function onPensionUpload(files: FileList) {
  for (let i = 0; i < files.length; i++) {
    docEngine.addDocument(files[i].name)
  }
  docEngine.setPensionChoice('uploaded')
}
function onPensionNone() {
  docEngine.setPensionChoice('none')
}

// -- Step 8 -- Analyse ------------------------------------------
// PAnalysisScreen heeft geen eigen "Ga door"-knop meer; de globale
// Vorige/Volgende-bar onderaan neemt de navigatie over zodra de
// analyse compleet is. We luisteren via v-model op de complete-state
// zodat we de Volgende-knop tijdens het laden disabled kunnen tonen.
const analysisCompleted = ref(false)

function onAnalysisComplete() {
  console.log('[v0] onAnalysisComplete called — start transition to p1')
  markCompleted(8)
  docEngine.confirmFinal()
  smartForm.completeGather()
  console.log('[v0] gatherCompleted set to:', smartForm.gatherCompleted)
  const target = `${smartFormBase()}/p1`
  router.push(target).then(() => {
    console.log('[v0] router.push to', target, 'resolved')
  }).catch((err) => {
    console.log('[v0] router.push FAILED:', err)
  })
}

// -- PStepMessage blocking hints (Parify UX-baseline) ------------
interface BlockingHint {
  title: string
  description: string
  step: number
  isStillBlocking: () => boolean
}
const blockingHint = ref<BlockingHint | null>(null)

// Ref naar het validation-table component zodat we vanuit de globale
// "Volgende"-knop de validatieflow van de tabel kunnen aansturen
// (datum-check + impliciete confirm-all) zonder een tweede warning
// op pagina-niveau te tonen.
const validationTableRef = ref<InstanceType<typeof PDocumentValidationTable> | null>(null)

// Ref naar het CAO-confirmatie component. De globale "Volgende"-knop
// roept `tryProceed()` aan; het component emit dan `confirm` (→
// `onCaoConfirmed`, store-update) en de pagina navigeert verder.
const caoRef = ref<InstanceType<typeof PCaoConfirmation> | null>(null)

// Ref naar de pensioencheck. Zelfde patroon: globale Volgende roept
// `tryProceed()` aan; het component emit `proceed` zodra de keuze
// volledig en geldig is, waarna de pagina naar de volgende stap gaat.
const pensionRef = ref<InstanceType<typeof PPensionCheck> | null>(null)

function showDisabledHint(hint: BlockingHint) {
  blockingHint.value = hint
}
function dismissHint() {
  blockingHint.value = null
}

// Stap-wissel: oude blokkade is irrelevant, weg ermee.
watch(currentStep, () => {
  blockingHint.value = null
})

// Auto-dismiss zodra de gebruiker de blokkade oplost.
watch(
  () => blockingHint.value && blockingHint.value.isStillBlocking(),
  (stillBlocking) => {
    if (blockingHint.value && !stillBlocking) {
      blockingHint.value = null
    }
  }
)

function handleNextClick() {
  console.log(
    '[v0] handleNextClick — step:',
    currentStep.value,
    'analysisCompleted:',
    analysisCompleted.value,
  )
  if (currentStep.value === 2 && !hasFiles.value) {
    showDisabledHint({
      step: 2,
      title: 'Upload eerst een document',
      description:
        'We hebben minimaal een arbeidsvoorwaardendocument nodig voordat we verder kunnen. Sleep een bestand in het uploadveld of klik om te selecteren.',
      isStillBlocking: () => !hasFiles.value,
    })
    return
  }
  if (currentStep.value === 3) {
    // Eén warning-systeem voor stap 3: de tabel weet zelf wat er
    // ontbreekt (datums) en toont indien nodig zijn eigen melding
    // met inline highlight op de juiste velden. Type is altijd al
    // pre-filled door de analyse, dus expliciet bevestigen is geen
    // aparte blokkade meer — Volgende = impliciete bevestiging.
    const ok = validationTableRef.value?.tryProceed()
    if (ok) onValidationNext()
    return
  }
  if (currentStep.value === 4 && docEngine.analysisFlow.selectedCao) {
    // CAO bevestigen via het component zelf: emit `confirm` →
    // `onCaoConfirmed` (store-update). Pas daarna navigeren we.
    const ok = caoRef.value?.tryProceed()
    if (ok) next()
    return
  }
  if (currentStep.value === 7) {
    // Pensioenkeuze valideren via het component. Het emit
    // `confirm-no-pension`/`select-pension`/`upload` (store-update)
    // én `proceed`. We navigeren zodra de keuze geldig is. Bij een
    // incomplete keuze toont het component zelf een inline melding.
    const ok = pensionRef.value?.tryProceed()
    if (ok) next()
    return
  }
  if (currentStep.value === 8) {
    // Stap 8 = Documentanalyse. We wachten tot de analyse compleet
    // is (zie `analysisCompleted`); de Volgende-knop is in de
    // tussentijd disabled, dus dit pad wordt alleen geraakt zodra
    // de analyse echt klaar is.
    if (!analysisCompleted.value) return
    onAnalysisComplete()
    return
  }
  next()
}

// -- Init --------------------------------------------------------
onMounted(() => {
  // Deeplink-bewuste flowMode-init: AM die rechtstreeks op
  // /app/avp-assistent/gather binnenkomt (springboard / devjump)
  // moet meteen de assistent-banner zien. We zetten dezelfde demo-
  // klant als de '+ Nieuwe AVP'-flow.
  if (
    smartFormBase() === '/app/avp-assistent' &&
    smartForm.flowMode !== 'assistent'
  ) {
    smartForm.enterAssistentRoute('cust-abc-metaal')
  }
  // Schone start: vorige demo-runs niet meeslepen.
  docEngine.initDossier(abcCompany.id)
  docEngine.resetAnalysisFlow()
  uploadedFiles.value = []
  // Smart Form heeft veel ruimte nodig; klap het portaalmenu in.
  ui.sidebarCollapsed = true

  // Assistent-modus: AM heeft de bedrijfs-/contactgegevens al in de
  // wizard-modal ingevoerd en heeft geen klant-introductie nodig.
  // We slaan de intro (stap 0) en contactgegevens-stap (stap 1) over
  // en starten direct bij de upload-stap (stap 2). Stappen 2..7 zijn
  // identiek voor klant en AM.
  //
  // De useWizard-guard staat alleen jumps van max +1 toe (of naar een
  // completed step). Daarom navigeren we stapsgewijs: 0 → 1 → 2.
  if (smartForm.flowMode === 'assistent') {
    showIntro.value = false
    markCompleted(0)
    goToStep(1)
    markCompleted(1)
    goToStep(2)
  }
})
</script>

<template>
  <PIntroModal
    :open="showIntro"
    @close="showIntro = false"
    @complete="onIntroComplete"
  />

  <div>
    <!-- Step indicator. Stap 7 (Documentanalyse) is een verborgen
         processing-stap; die heeft een eigen titel binnen de pagina
         en hoort niet in de "stap N van 6"-counter. -->
    <div v-if="currentStep >= 1 && currentStep <= totalSteps - 1" class="bg-white border-b border-gray-200 px-6 py-4 -mx-6 -mt-6">
      <div class="w-full">
        <p class="text-sm font-medium text-gray-700 mb-2">
          Voorbereiding &mdash; stap {{ currentStep }} van {{ totalSteps - 1 }}: {{ stepTitles[currentStep] }}
        </p>
        <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            class="h-full bg-primary rounded-full transition-all duration-500"
            :style="{ width: `${(currentStep / (totalSteps - 1)) * 100}%` }"
          />
        </div>
      </div>
    </div>

    <div :class="currentStep >= 1 && currentStep <= 7 ? 'pb-20' : ''">
      <!-- Centrale blokkerende melding (Parify UX-baseline). Volle
           breedte (align="start") en zonder "Let op"-eyebrow — de
           titel zegt zelf al wat er aan de hand is. -->
      <div
        v-if="blockingHint && currentStep >= 1 && currentStep <= 3"
        class="pt-6"
      >
        <PStepMessage
          tone="warning"
          align="start"
          :title="blockingHint.title"
          :description="blockingHint.description"
          dismissable
          @close="dismissHint"
        />
      </div>

      <!-- Step 1 -- Contactgegevens bevestigen.
           Bedrijfsgegevens zijn verplaatst naar Smart Form stap 1
           (onder "Wie ondertekent dit AVP?") — daar staan ze samen
           met de tekenaar-keuze, wat logischer is qua flow. -->
      <div v-if="currentStep === 1" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Bevestig je contactgegevens</h1>
        <p class="text-sm text-gray-500 mb-8">
          Hieronder zie je wat we al van jou weten. Pas aan waar nodig en ga
          daarna verder met het uploaden van de arbeidsvoorwaardendocumentatie.
        </p>

        <h2 class="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
          Jouw gegevens
        </h2>
        <div class="grid grid-cols-2 gap-5">
          <PFormField label="Voornaam">
            <PInput v-model="contactFirstName" />
          </PFormField>
          <PFormField label="Achternaam">
            <PInput v-model="contactLastName" />
          </PFormField>
          <div class="col-span-2">
            <PFormField label="E-mailadres">
              <PInput v-model="contactEmail" type="email" />
            </PFormField>
          </div>
        </div>
      </div>

      <!-- Step 2 -- Documenten uploaden.
           Boven de dropzone staat een Parry-melding met de checklist
           van benodigde + optionele documenten, zodat de gebruiker
           hier — vlak voor de upload-actie — nog kan checken of hij
           de juiste files bij de hand heeft. Zodra er bestanden
           geüpload zijn zakt de dropzone in tot een compacte "Nog
           meer bestanden toevoegen?"-zone onder de bestandenlijst. -->
      <div v-else-if="currentStep === 2" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-6">Arbeidsvoorwaardendocumentatie</h1>

        <!-- Parry-melding met checklist. We tonen hem alleen vóór de
             eerste upload én als er géén blokkerende waarschuwing
             actief is — zo voorkomen we dat er twee Parry-meldingen
             tegelijk op de pagina staan. De waarschuwing wint altijd:
             daarvoor klikt de gebruiker juist op "Volgende". -->
        <PStepMessage
          v-if="!hasFiles && !blockingHint"
          tone="info"
          align="start"
          title="Hoe meer documenten je uploadt, hoe beter"
          :dismissable="false"
          class="mb-6"
        >
          <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-primary/10">
            <div>
              <p class="text-sm font-semibold text-gray-900 mb-2">Lever minimaal één van deze aan:</p>
              <ul class="space-y-1">
                <li
                  v-for="doc in requiredDocuments"
                  :key="doc"
                  class="text-sm text-gray-700 flex items-baseline gap-2"
                >
                  <span class="text-gray-400">&bull;</span>
                  {{ doc }}
                </li>
              </ul>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900 mb-2">Optioneel</p>
              <ul class="space-y-1">
                <li
                  v-for="doc in optionalDocuments"
                  :key="doc"
                  class="text-sm text-gray-700 flex items-baseline gap-2"
                >
                  <span class="text-gray-400">&bull;</span>
                  {{ doc }}
                </li>
              </ul>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900 mb-2">Indien al ingevuld:</p>
              <ul class="space-y-1">
                <li
                  v-for="doc in alreadyFilledDocuments"
                  :key="doc"
                  class="text-sm text-gray-700 flex items-baseline gap-2"
                >
                  <span class="text-gray-400">&bull;</span>
                  {{ doc }}
                </li>
              </ul>
            </div>
          </div>
        </PStepMessage>

        <!-- Grote dropzone: alleen vóór de eerste upload. -->
        <div v-if="!hasFiles" class="w-full">
          <PFileUpload accept="*" @upload="handleUpload" />
        </div>

        <!-- Geüploade bestanden — één rij per file, met verwijder-knop. -->
        <div v-if="uploadedFiles.length > 0">
          <p class="text-sm font-semibold text-gray-700 mb-3">
            Geüploade bestanden ({{ uploadedFiles.length }})
          </p>

          <div class="flex flex-col gap-2">
            <div
              v-for="file in uploadedFiles"
              :key="file.id"
              class="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3"
            >
              <FileText :size="18" class="text-gray-400 flex-shrink-0" />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ file.name }}</p>
                <p class="text-xs text-gray-500">{{ file.size }}</p>
              </div>
              <PButton variant="secondary" size="standard" @click="removeFile(file.id)">
                Verwijder
              </PButton>
            </div>
          </div>

          <!-- Compacte secundaire dropzone met label zoals in het
               nieuwe ontwerp. We gebruiken een lichtere padding dan
               de hoofd-dropzone omdat hij visueel ondergeschikt is
               aan de file-lijst erboven. -->
          <p class="text-sm font-semibold text-gray-700 mt-6 mb-3">
            Nog meer bestanden toevoegen?
          </p>
          <div
            class="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors"
            :class="
              isExtraDragging
                ? 'border-primary bg-primary-extralight'
                : 'border-gray-300 hover:border-gray-400'
            "
            @click="openInlinePicker"
            @drop.prevent="onExtraDrop"
            @dragover.prevent="isExtraDragging = true"
            @dragleave="isExtraDragging = false"
          >
            <input
              ref="inlineFileInput"
              type="file"
              multiple
              class="hidden"
              @change="onInlineFileChange"
            />
            <Upload :size="32" class="mx-auto text-gray-400" />
            <p class="mt-2 text-sm text-gray-600">
              Sleep bestanden hierheen of klik om te uploaden
            </p>
          </div>
        </div>
      </div>

      <!-- Step 3 -- Documenten controleren -->
      <div v-else-if="currentStep === 3" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Documenten controleren en valideren</h1>
        <p class="text-sm text-gray-500 mb-6">
          Selecteer per document het juiste type en bevestig de rij. Zo weten we zeker dat we
          met de juiste stukken gaan analyseren.
        </p>

        <!-- Géén losse PStepMessage hier: de validatie-tabel toont
             zelf al een contextuele Parry-melding (bv. "Niet alle
             datums zijn ingevuld"). Twee Parry-blokken op één scherm
             is een no-go in onze UX-baseline. -->
        <PDocumentValidationTable
          ref="validationTableRef"
          v-model:confirmed-ids="confirmedIds"
          :documents="docEngine.documents"
          @update-type="onUpdateType"
          @update-start-date="onUpdateStartDate"
          @update-date="onUpdateDate"
          @confirm="onConfirm"
          @confirm-all="onConfirmAll"
          @remove="onRemoveDocument"
          @proceed="onValidationNext"
        />
      </div>

      <!-- Step 4 -- CAO bevestigen -->
      <div v-else-if="currentStep === 4" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-8">CAO bevestigen</h1>

        <!-- Parry context — leg uit waar deze CAO vandaan komt en wat
             er straks nog verfijnd kan worden. Voorkomt verwarring
             over of dit "de definitieve CAO-toepassing" is. -->
        <div
          v-if="docEngine.analysisFlow.selectedCao"
          class="mb-6"
        >
          <PStepMessage
            tone="info"
            align="start"
            title="Bevestig nu de juiste CAO voor ABC Metaal"
            description="Hoe deze CAO precies van toepassing is op ABC Metaal — bijvoorbeeld welke functiegroepen meelopen of welke afwijkingen er zijn — leg je later vast in het Smart Form."
            :dismissable="false"
          />
        </div>

        <PCaoConfirmation
          ref="caoRef"
          v-if="docEngine.analysisFlow.selectedCao"
          :detected-cao="docEngine.analysisFlow.selectedCao"
          :source-label="caoSourceLabel"
          @confirm="onCaoConfirmed"
        />
        <!-- Defensief vangnet: als om welke reden dan ook de CAO niet
             gezet is (zou nu niet meer moeten kunnen, zie
             onValidationNext), tonen we i.p.v. een lege pagina een
             korte melding met een actie om alsnog door te gaan. -->
        <PStepMessage
          v-else
          tone="warning"
          eyebrow="Geen CAO herkend"
          title="We konden geen CAO uit jouw documenten halen"
          description="Geen probleem - je kunt verder met de standaard CAO Metaal & Techniek (2025-2026) en die later aanpassen in het Smart Form."
        >
          <template #actions>
            <PButton
              variant="primary"
              @click="confirmFallbackCao({
                id: 'cao-metaal',
                name: 'Metaal & Techniek (2025-2026)',
                validFrom: '2025-01-01',
                validUntil: '2026-12-31',
                source: 'manual',
              })"
            >
              Verder met Metaal &amp; Techniek
            </PButton>
          </template>
        </PStepMessage>
      </div>

      <!-- Step 5 -- Documentanalyse (1/2): SUGB-versiecheck -->
      <div v-else-if="currentStep === 5" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Documentanalyse (1/2)</h1>
        <p class="text-sm text-gray-500 mb-8">
          We hebben je documenten geanalyseerd. Hieronder vind je onze bevindingen.
        </p>

        <PSugbVersionCheck
          :detected-version="docEngine.analysisFlow.sugbAnalysis?.version ?? 'unknown'"
          @upload-newer="onUploadNewerSugb"
          @choose-parify="onChooseParify"
        />
      </div>

      <!-- Step 6 -- Documentanalyse (2/2): Ontbrekende bijlage -->
      <div v-else-if="currentStep === 6" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Documentanalyse (2/2)</h1>
        <p class="text-sm text-gray-500 mb-8">
          We hebben je documenten geanalyseerd. Hieronder vind je onze bevindingen.
        </p>

        <PMissingAttachmentCheck
          attachment-name="Bijlage #6: Aanvullende voorwaarden Reiskosten"
          source-document="CAO ABC Metaal"
          @upload="onMissingAttachmentUpload"
          @skip="onMissingAttachmentSkip"
        />
      </div>

      <!-- Step 7 -- Pensioenregeling -->
      <div v-else-if="currentStep === 7" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Pensioenregeling</h1>
        <p class="text-sm text-gray-500 mb-8">
          Controleer of er een pensioenregeling van toepassing is op {{ abcCompany.name }}.
        </p>
        <PPensionCheck
          ref="pensionRef"
          @upload="onPensionUpload"
          @confirm-no-pension="onPensionNone"
        />
      </div>

      <!-- Step 8 -- Analyse. Volle breedte, gelijk aan de andere
           stappen. PAnalysisScreen syncht zijn complete-state via
           v-model; de globale Volgende onderaan navigeert door.
           Tijdens de analyse tonen we een page-header. Zodra de
           analyse klaar is, neemt PAnalysisScreen het over met een
           grotere hero — de page-header verbergen we dan zodat we
           niet twee keer "Documentanalyse" tonen. -->
      <div v-else-if="currentStep === 8" class="w-full py-8">
        <template v-if="!analysisCompleted">
          <h1 class="text-xl font-bold text-gray-900 mb-1">Documentanalyse</h1>
          <p class="text-sm text-gray-500 mb-6">
            We analyseren je documenten en bereiden het smart form voor.
          </p>
        </template>
        <PAnalysisScreen v-model="analysisCompleted" />
      </div>
    </div>

    <!-- Navigation -- vast onderaan voor alle stappen 1-8. De globale
         Vorige/Volgende blijft zichtbaar zodat de gebruiker overal
         dezelfde handelingen heeft. Inline keuzes binnen sub-componenten
         (SUGB-versiecheck, pensioencheck, analysescherm) blijven werken
         en zijn semantisch gelijk aan op Volgende klikken. -->
    <div
      v-if="currentStep >= 1 && currentStep <= 8"
      class="fixed bottom-[60px] right-0 z-10 border-t border-gray-200 bg-white px-6 py-4 transition-all duration-200"
      :class="ui.sidebarCollapsed ? 'left-16' : 'left-64'"
    >
      <div
        class="flex items-center"
        :class="currentStep === 1 ? 'justify-end' : 'justify-between'"
      >
        <PButton v-if="currentStep > 1" variant="secondary" @click="prev">
          &larr; Vorige
        </PButton>
        <PButton
          variant="primary"
          :disabled="currentStep === 8 && !analysisCompleted"
          @click="handleNextClick"
        >
          {{ nextButtonLabel }} &rarr;
        </PButton>
      </div>
    </div>
  </div>
</template>
