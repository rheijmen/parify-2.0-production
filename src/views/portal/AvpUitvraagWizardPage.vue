<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDocumentEngineStore } from '@/stores/document-engine'
import { mockClientContacts } from '@/mock/client-portal'
import { FileText } from 'lucide-vue-next'
import PButton from '@/components/ui/PButton.vue'
import PInput from '@/components/forms/PInput.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PFileUpload from '@/components/forms/PFileUpload.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PIntroModal from '@/components/engine/PIntroModal.vue'
import PDocumentValidationTable from '@/components/engine/PDocumentValidationTable.vue'
import PAnalysisScreen from '@/components/engine/PAnalysisScreen.vue'
import PSugbVersionCheck from '@/components/engine/PSugbVersionCheck.vue'
import PCaoConfirmation from '@/components/engine/PCaoConfirmation.vue'
import PPensionCheck from '@/components/engine/PPensionCheck.vue'
import PFinalConfirmationModal from '@/components/engine/PFinalConfirmationModal.vue'
import { useWizard } from '@/composables/useWizard'
import { useUiStore } from '@/stores/ui'
import type { CaoMatch } from '@/types/domain'

const router = useRouter()
const store = useDocumentEngineStore()
const ui = useUiStore()

const totalSteps = 8
const { currentStep, next, prev, goToStep, markCompleted } = useWizard(totalSteps)

const stepTitles = [
  'Introductie',
  'Gegevens bevestigen',
  'Documenten uploaden',
  'Documenten controleren',
  'Documentanalyse',
  'CAO bevestigen',
  'Pensioenregeling',
  'Smart Form starten',
]

// Step 0 – intro modal
const showIntro = ref(true)

function onIntroComplete() {
  showIntro.value = false
  markCompleted(0)
  goToStep(1)
}

// Step 1 – contact pre-fill
const contact = mockClientContacts[0]
const nameParts = contact.name.split(' ')
const contactEmail = ref(contact.email)
const contactFirstName = ref(nameParts[0] ?? '')
const contactLastName = ref(nameParts.slice(1).join(' '))

// Step 2 – file upload
interface UploadedFile {
  id: string
  name: string
  size: string
}

const uploadedFiles = ref<UploadedFile[]>([])

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function handleUpload(files: FileList) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const doc = store.addDocument(file.name)
    uploadedFiles.value.push({
      id: doc.id,
      name: file.name,
      size: formatSize(file.size),
    })
  }
}

function removeFile(id: string) {
  store.removeDocument(id)
  uploadedFiles.value = uploadedFiles.value.filter(f => f.id !== id)
}

const hasFiles = computed(() => uploadedFiles.value.length > 0)

const requiredDocuments = [
  'SUGB formulier (standaard uitvraag Gelijk Belonen)',
  'CAO (Collectieve Arbeidsovereenkomst)',
  'Personeelshandboek',
  'Pensioenregeling',
]

const optionalDocuments = [
  'Standaard arbeidsovereenkomst',
  'Functiehuis',
  'Leaseovereenkomst',
  'Salarishuis',
  'Thuiswerk beleid',
  'Andere relevante documenten',
]

// Step 3 – document validation
const confirmedIds = ref<string[]>([])

function onUpdateType(id: string, type: string) {
  store.updateDocument(id, { type })
}

function onUpdateStartDate(id: string, date: string) {
  store.updateDocument(id, { validFrom: date })
}

function onUpdateDate(id: string, date: string) {
  store.updateDocument(id, { validUntil: date })
}

function onConfirm(id: string) {
  store.updateDocument(id, { analysisStatus: 'classified' })
}

function onConfirmAll() {
  store.documents.forEach(doc => {
    store.updateDocument(doc.id, { analysisStatus: 'classified' })
  })
}

function onRemoveDocument(id: string) {
  store.removeDocument(id)
  uploadedFiles.value = uploadedFiles.value.filter(f => f.id !== id)
}

// Step 3 → 4: run analysis when moving to step 4
function onValidationNext() {
  store.runDocumentAnalysis()
  next()
}

// Step 4 – SUGB version check
const showExternalFlow = ref(false)

function onChooseExternal() {
  showExternalFlow.value = true
}

function openWijzerbelonen() {
  window.open('https://standaard-uitvraag.wijzerbelonen.nl/', '_blank')
}

function onChooseParify() {
  next() // → step 5 (CAO)
}

// Step 5 – CAO confirmation
function onCaoConfirmed(cao: CaoMatch) {
  store.confirmCao(cao)
  next() // → step 6 (pension)
}

// Step 6 – Pension check
function onPensionUpload(files: FileList) {
  for (let i = 0; i < files.length; i++) {
    store.addDocument(files[i].name)
  }
  store.setPensionChoice('uploaded')
  next() // → step 7
}

function onPensionSelected(name: string) {
  store.setPensionChoice('selected', name)
  next()
}

function onPensionNone() {
  store.setPensionChoice('none')
  next()
}

// Step 7 – Final confirmation
const showFinalModal = ref(false)

function onAnalysisComplete() {
  showFinalModal.value = true
}

function onFinalConfirm() {
  store.confirmFinal()
  store.completeDossier()
  router.push('/app/avp-uitvraag/avp-001/wizard')
}

function onFinalUploadMore() {
  showFinalModal.value = false
  goToStep(2) // back to upload step
}

// Disabled hint for navigation buttons — shown as a centered PStepMessage
// at the top of the current step.
//
// Parify UX rule: a blocking message is SCOPED to the step where it was
// raised. It never auto-closes via a timer. Instead it disappears when:
//   1. The user explicitly dismisses it via the close (X) button, OR
//   2. The user navigates to a different step, OR
//   3. The underlying condition is resolved (e.g. a document is uploaded
//      while the "upload first" hint was showing).
// This keeps the user informed without leaving stale messages behind.
interface BlockingHint {
  title: string
  description: string
  /** The step this hint belongs to. Hint is cleared when we leave it. */
  step: number
  /** While this returns `true` the hint remains relevant. When it flips
   *  to `false` the hint auto-dismisses because the user resolved it. */
  isStillBlocking: () => boolean
}
const blockingHint = ref<BlockingHint | null>(null)

function showDisabledHint(hint: BlockingHint) {
  blockingHint.value = hint
}

function dismissHint() {
  blockingHint.value = null
}

// Auto-dismiss when the step changes — a hint on step 2 is irrelevant
// on step 3, so we always clear.
watch(currentStep, () => {
  blockingHint.value = null
})

// Auto-dismiss the moment the underlying blocker is resolved. This is
// what gives the user the satisfying "I fixed it, the warning went
// away" feeling without ever leaving a stale message visible.
watch(
  () => blockingHint.value && blockingHint.value.isStillBlocking(),
  (stillBlocking) => {
    if (blockingHint.value && !stillBlocking) {
      blockingHint.value = null
    }
  }
)

function handleNextClick() {
  if (currentStep.value === 2 && !hasFiles.value) {
    showDisabledHint({
      step: 2,
      title: 'Upload eerst een document',
      description: 'We hebben minimaal één arbeidsvoorwaardendocument nodig voordat we verder kunnen. Sleep een bestand in het uploadveld of klik om te selecteren.',
      isStillBlocking: () => !hasFiles.value,
    })
    return
  }
  if (currentStep.value === 3 && !store.allClassified) {
    showDisabledHint({
      step: 3,
      title: 'Bevestig eerst alle documenten',
      description: 'Selecteer per document het juiste type en bevestig de rij. Zo weten we zeker dat we met de juiste stukken gaan analyseren.',
      isStillBlocking: () => !store.allClassified,
    })
    return
  }
  if (currentStep.value === 3) {
    onValidationNext()
  } else {
    next()
  }
}

// Init
onMounted(() => {
  store.initDossier('c-001')
})
</script>

<template>
  <!-- Intro modal (step 0) -->
  <PIntroModal
    :open="showIntro"
    @close="showIntro = false"
    @complete="onIntroComplete"
  />

  <!-- Final confirmation modal -->
  <PFinalConfirmationModal
    :open="showFinalModal"
    :missing-documents="store.analysisFlow.sugbAnalysis?.missingDocuments ?? []"
    @close="showFinalModal = false"
    @upload-more="onFinalUploadMore"
    @confirm="onFinalConfirm"
  />

  <!-- Wizard shell — normal document flow, nav is fixed -->
  <div>

    <!-- Step indicator -->
    <div v-if="currentStep >= 1" class="bg-white border-b border-gray-200 px-6 py-4 -mx-6 -mt-6">
      <div class="w-full">
        <p class="text-sm font-medium text-gray-700 mb-2">
          Stap {{ currentStep }} van {{ totalSteps }}: {{ stepTitles[currentStep] }}
        </p>
        <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            class="h-full bg-primary rounded-full transition-all duration-500"
            :style="{ width: `${(currentStep / totalSteps) * 100}%` }"
          />
        </div>
      </div>
    </div>

    <!-- Step content — padding-bottom for fixed nav on steps 1-3 -->
    <div :class="currentStep >= 1 && currentStep <= 3 ? 'pb-20' : ''">

      <!-- Canonical step message — appears centered at the top of the
           step, anchored by Parry. This is the Parify standard: whenever
           something blocks the user, we tell them with this component. -->
      <div
        v-if="blockingHint && currentStep >= 1 && currentStep <= 3"
        class="pt-6"
      >
        <PStepMessage
          tone="warning"
          eyebrow="Let op"
          :title="blockingHint.title"
          :description="blockingHint.description"
          dismissable
          @close="dismissHint"
        />
      </div>

      <!-- Step 1: Gegevens bevestigen -->
      <div v-if="currentStep === 1" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Bevestig je gegevens</h1>
        <p class="text-sm text-gray-500 mb-8">
          Controleer en bevestig hieronder je gegevens. Je kunt eventuele correcties aanbrengen voordat je verder gaat.
        </p>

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

      <!-- Step 2: Documenten uploaden -->
      <div v-else-if="currentStep === 2" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Arbeidsvoorwaarden documentatie uploaden</h1>
        <p class="text-sm text-gray-500 mb-6">
          Upload alle arbeidsvoorwaarden documentatie van jouw organisatie.
        </p>

        <!-- Document lists -->
        <div class="grid grid-cols-2 gap-8 mb-8">
          <div>
            <p class="text-sm font-semibold text-gray-900 mb-2">Benodigde documenten:</p>
            <ul class="space-y-1">
              <li
                v-for="doc in requiredDocuments"
                :key="doc"
                class="text-sm text-gray-600 flex items-baseline gap-2"
              >
                <span class="text-gray-400">&bull;</span>
                {{ doc }}
              </li>
            </ul>
          </div>
          <div>
            <p class="text-sm font-semibold text-gray-900 mb-2">Optionele documenten:</p>
            <ul class="space-y-1">
              <li
                v-for="doc in optionalDocuments"
                :key="doc"
                class="text-sm text-gray-600 flex items-baseline gap-2"
              >
                <span class="text-gray-400">&bull;</span>
                {{ doc }}
              </li>
            </ul>
          </div>
        </div>

        <PFileUpload accept="*" @upload="handleUpload" />

        <!-- Uploaded files list -->
        <div v-if="uploadedFiles.length > 0" class="mt-6">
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
        </div>
      </div>

      <!-- Step 3: Documenten controleren -->
      <div v-else-if="currentStep === 3" class="w-full py-8">
          <h1 class="text-xl font-bold text-gray-900 mb-1">Documenten controleren en valideren</h1>
          <p class="text-sm text-gray-500 mb-6">
            Controleer de hieronder geüploade arbeidsvoorwaarden documentatie. Selecteer het documenttype en voer datums
            in (indien van toepassing). Selecteer rijen om te bevestigen of verwijderen.
          </p>

          <PDocumentValidationTable
            v-model:confirmed-ids="confirmedIds"
            :documents="store.documents"
            @update-type="onUpdateType"
            @update-start-date="onUpdateStartDate"
            @update-date="onUpdateDate"
            @confirm="onConfirm"
            @confirm-all="onConfirmAll"
            @remove="onRemoveDocument"
          />
      </div>

      <!-- Step 4: SUGB Versie Check (Documentanalyse) -->
      <div v-else-if="currentStep === 4" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Documentanalyse</h1>
        <p class="text-sm text-gray-500 mb-8">
          We hebben je documenten geanalyseerd. Hieronder vind je onze bevindingen.
        </p>

        <!-- Externe flow uitleg -->
        <div v-if="showExternalFlow" class="space-y-4">
          <div class="bg-white border border-gray-200 rounded-lg p-6">
            <h3 class="text-sm font-bold text-gray-900 mb-3">Nieuw SUGB formulier invullen</h3>
            <ol class="space-y-3 text-sm text-gray-600">
              <li class="flex gap-3">
                <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">1</span>
                <span>Ga naar <a href="https://standaard-uitvraag.wijzerbelonen.nl/" target="_blank" rel="noopener" class="text-primary underline font-medium">standaard-uitvraag.wijzerbelonen.nl</a></span>
              </li>
              <li class="flex gap-3">
                <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">2</span>
                <span>Vul het webformulier in met alle arbeidsvoorwaarden van jouw organisatie</span>
              </li>
              <li class="flex gap-3">
                <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Sla het formulier op als <strong>JSON</strong> of <strong>PDF</strong></span>
              </li>
              <li class="flex gap-3">
                <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">4</span>
                <span>Je ontvangt een e-mail van Parify met een link om terug te keren en het nieuwe formulier te uploaden</span>
              </li>
            </ol>
          </div>
          <div class="flex gap-3">
            <PButton variant="primary" @click="openWijzerbelonen">
              Open wijzerbelonen.nl
            </PButton>
            <PButton variant="secondary" @click="showExternalFlow = false">
              Toch doorgaan binnen Parify
            </PButton>
          </div>
        </div>

        <!-- Normale flow: SUGB check -->
        <PSugbVersionCheck
          v-else
          :detected-version="store.analysisFlow.sugbAnalysis?.version ?? 'unknown'"
          @choose-external="onChooseExternal"
          @choose-parify="onChooseParify"
        />
      </div>

      <!-- Step 5: CAO Herkenning -->
      <div v-else-if="currentStep === 5" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">CAO bevestigen</h1>
        <p class="text-sm text-gray-500 mb-8">
          Bevestig de geïdentificeerde CAO zodat we de meest actuele arbeidsvoorwaarden
          kunnen inladen voor de gelijkwaardige beloning berekening.
        </p>
        <PCaoConfirmation
          v-if="store.analysisFlow.selectedCao"
          :detected-cao="store.analysisFlow.selectedCao"
          @confirm="onCaoConfirmed"
        />
      </div>

      <!-- Step 6: Pensioen Check -->
      <div v-else-if="currentStep === 6" class="w-full py-8">
        <h1 class="text-xl font-bold text-gray-900 mb-1">Pensioenregeling</h1>
        <p class="text-sm text-gray-500 mb-8">
          Controleer of er een pensioenregeling van toepassing is op jouw organisatie.
        </p>
        <PPensionCheck
          @upload="onPensionUpload"
          @select-pension="onPensionSelected"
          @confirm-no-pension="onPensionNone"
        />
      </div>

      <!-- Step 7: Analyse spinner → Final confirmation modal -->
      <div v-else-if="currentStep === 7" class="flex items-center justify-center min-h-[400px]">
        <PAnalysisScreen @complete="onAnalysisComplete" />
      </div>

    </div>

    <!-- Navigation — fixed above footer, steps 1-3 only -->
    <div
      v-if="currentStep >= 1 && currentStep <= 3"
      class="fixed bottom-[51px] right-0 z-10 border-t border-gray-200 bg-white px-6 py-4 transition-all duration-200"
      :class="ui.sidebarCollapsed ? 'left-16' : 'left-64'"
    >
      <div class="flex items-center" :class="currentStep === 1 ? 'justify-end' : 'justify-between'">
        <PButton v-if="currentStep > 1" variant="secondary" @click="prev">
          &larr; Vorige
        </PButton>
        <PButton variant="primary" @click="handleNextClick">
          Volgende &rarr;
        </PButton>
      </div>
    </div>

  </div>
</template>
