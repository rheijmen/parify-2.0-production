<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  Check,
  CheckCircle2,
  Circle,
  FileSearch,
  ListChecks,
  Loader2,
  Sparkles,
} from 'lucide-vue-next'
import PParry from '@/components/ui/PParry.vue'
import { useDocumentEngineStore } from '@/stores/document-engine'
import { pageDefinitions } from '@/mock/page-definitions'
import { salaryTables } from '@/mock/salary-tables'
import { abcCompany } from '@/mock/abc-company'
import { smartFormFiller } from '@/mock/smart-form-persons'

/**
 * PAnalysisScreen — toont de simulatie van de AI-analyse en, bij
 * voltooiing, een afsluitend "klaar voor het Smart Form"-moment.
 *
 * Loop-state: rustig analyse-paneel met progress-bar en checklist.
 *
 * Voltooid-state: hero met Parry + persoonlijke samenvatting, drie
 * stat-tegels en een concrete "wat staat er voor je klaar"-checklist.
 * Geen eigen CTA: de globale "Start Smart Form"-knop in de
 * wizard-footer neemt de overgang voor zijn rekening — daarom
 * verwijst de copy daar ook naartoe en niet meer naar "Volgende".
 *
 * Cijfers
 * -------
 * Voor de stats lezen we direct uit fixtures (`pageDefinitions`,
 * `salaryTables`) en uit de document-engine store. We lezen
 * **niet** uit de smart-form store: die wordt pas geseed wanneer
 * de gebruiker daadwerkelijk in p1 belandt, dus tijdens deze fase
 * zou hij nog leeg zijn en zouden de cijfers nul tonen.
 */

defineProps<{
  /** v-model — true zodra alle analysefasen klaar zijn. De pagina
   *  luistert hierop om de globale "Volgende"-knop te enablen. */
  modelValue?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const docEngine = useDocumentEngineStore()

// ─── Cijfers voor de voltooi-samenvatting ─────────────────────────

/** Aantal door de gebruiker geüploade documenten in deze sessie. */
const documentCount = computed(() => docEngine.documents.length)

/**
 * Aantal velden dat we al voor de gebruiker hebben ingevuld op basis
 * van de bron-documenten. Direct uit de page-definitions zodat het
 * cijfer ook tijdens de gather-fase klopt — de smart-form store
 * wordt pas geseed bij het binnenkomen op p1.
 */
const prefilledCount = computed(() =>
  pageDefinitions.reduce(
    (sum, p) =>
      sum + p.fields.filter((f) => f.status === 'prefilled').length,
    0
  )
)

/** Vaste constanten op basis van de demo-fixtures. */
const TOTAL_FUNCTIONS = 7
const totalPages = pageDefinitions.length
const totalSalaryTables = salaryTables.length

/**
 * Aantal items dat de gebruiker straks in het Smart Form moet
 * bevestigen of invullen. Dit zijn velden met `gap`/`unset` plus de
 * 12 salaristabellen en de 7 functie-koppelingen die op p4 en p5
 * actief beoordeeld moeten worden.
 */
const itemsToConfirm = computed(() => {
  const fieldGaps = pageDefinitions.reduce(
    (sum, p) =>
      sum +
      p.fields.filter((f) => f.status === 'gap' || f.status === 'unset')
        .length,
    0
  )
  return fieldGaps + totalSalaryTables + TOTAL_FUNCTIONS
})

const caoName = computed(
  () => docEngine.analysisFlow.selectedCao?.name ?? abcCompany.cao
)
const firstName = computed(() => smartFormFiller.name.split(' ')[0])

// ─── Animatie-state ───────────────────────────────────────────────

const progress = ref(0)
const currentStepIndex = ref(0)
const isComplete = ref(false)
const statusText = ref('Documenten worden voorbereid...')

const steps = [
  { label: 'Inhoud ophalen en valideren' },
  { label: 'Arbeidsvoorwaarden elementen identificeren' },
  { label: 'Analyse arbeidsvoorwaarden' },
  { label: 'Bevindingen worden verwerkt in smart form' },
]

const phaseStatusTexts = [
  'Inhoud wordt opgehaald en gevalideerd...',
  'Arbeidsvoorwaarden elementen worden geidentificeerd...',
  'Arbeidsvoorwaarden worden geanalyseerd...',
  'Bevindingen worden verwerkt in het smart form...',
  'Analyse voltooid',
]

function animateTo(
  targetProgress: number,
  stepIndex: number,
  statusIndex: number,
  duration: number
): Promise<void> {
  return new Promise((resolve) => {
    const start = progress.value
    const startTime = performance.now()

    currentStepIndex.value = stepIndex
    statusText.value = phaseStatusTexts[statusIndex]

    function tick(now: number) {
      const elapsed = now - startTime
      const fraction = Math.min(elapsed / duration, 1)
      progress.value = Math.round(start + (targetProgress - start) * fraction)

      if (fraction < 1) {
        requestAnimationFrame(tick)
      } else {
        progress.value = targetProgress
        resolve()
      }
    }

    requestAnimationFrame(tick)
  })
}

onMounted(async () => {
  await animateTo(25, 0, 0, 2000)
  await animateTo(50, 1, 1, 2000)
  await animateTo(85, 2, 2, 3000)
  await animateTo(100, 3, 3, 2000)

  isComplete.value = true
  currentStepIndex.value = steps.length
  statusText.value = phaseStatusTexts[4]
  emit('update:modelValue', true)
})
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <!-- ──────────────────────────────────────────────────────────
         Voltooid: hero + stats + checklist
         ────────────────────────────────────────────────────────── -->
    <template v-if="isComplete">
      <!-- Hero — persoonlijke handover met Parry. Neutrale grijze
           hairline; we gebruiken nooit groen voor outlines of
           accent-tekst. -->
      <div
        class="relative w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8"
      >
        <div class="flex flex-col sm:flex-row gap-6 items-start">
          <PParry size="xl" class="flex-shrink-0" />
          <div class="flex-1 min-w-0">
            <p
              class="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1"
            >
              Analyse voltooid
            </p>
            <h2
              class="text-2xl font-bold text-gray-900 leading-tight text-balance"
            >
              Klaar voor het Smart Form, {{ firstName }}?
            </h2>
            <p
              class="mt-2 text-sm text-gray-600 leading-relaxed text-pretty max-w-2xl"
            >
              We hebben zoveel mogelijk voor je ingevuld, zodat je in
              15 minuten het Smart Form kunt doornemen, eventueel iets
              aan te passen en te bevestigen.
            </p>
          </div>
        </div>
      </div>

      <!-- Stat-tegels — drie korte cijfers die laten zien hoeveel
           de analyse heeft opgeleverd. Plat, inhoudelijk, geen
           confetti. -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
        >
          <div
            class="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary flex-shrink-0"
          >
            <FileSearch :size="20" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p
              class="text-2xl font-bold text-gray-900 tabular-nums leading-none"
            >
              {{ documentCount }}
            </p>
            <p class="mt-1.5 text-sm text-gray-600 leading-snug">
              documenten geanalyseerd
            </p>
          </div>
        </div>

        <div
          class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
        >
          <div
            class="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary flex-shrink-0"
          >
            <Sparkles :size="20" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p
              class="text-2xl font-bold text-gray-900 tabular-nums leading-none"
            >
              {{ prefilledCount }}
            </p>
            <p class="mt-1.5 text-sm text-gray-600 leading-snug">
              velden alvast ingevuld
            </p>
          </div>
        </div>

        <div
          class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
        >
          <div
            class="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary flex-shrink-0"
          >
            <ListChecks :size="20" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p
              class="text-2xl font-bold text-gray-900 tabular-nums leading-none"
            >
              {{ itemsToConfirm }}
            </p>
            <p class="mt-1.5 text-sm text-gray-600 leading-snug">
              items om te bevestigen
            </p>
          </div>
        </div>
      </div>

      <!-- Wat staat er klaar — concrete checklist zodat de gebruiker
           ziet welk denkwerk er al gebeurd is. Checks in primary
           (geen groen — groen is niet onderdeel van het palet). -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h3 class="text-sm font-semibold text-gray-900 mb-4">
          Wat staat er voor je klaar
        </h3>
        <ul class="flex flex-col gap-3">
          <li class="flex items-start gap-3">
            <CheckCircle2
              :size="18"
              class="text-primary flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p class="text-sm text-gray-700 leading-relaxed">
              Bedrijfsgegevens van
              <span class="font-medium text-gray-900">{{ abcCompany.name }}</span>
              herkend uit het KvK-uittreksel en het personeelshandboek
            </p>
          </li>
          <li class="flex items-start gap-3">
            <CheckCircle2
              :size="18"
              class="text-primary flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p class="text-sm text-gray-700 leading-relaxed">
              <span class="font-medium text-gray-900">
                {{ TOTAL_FUNCTIONS }} functies
              </span>
              ge&euml;xtraheerd uit het personeelshandboek (van Service Monteur
              tot Algemeen Directeur)
            </p>
          </li>
          <li class="flex items-start gap-3">
            <CheckCircle2
              :size="18"
              class="text-primary flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p class="text-sm text-gray-700 leading-relaxed">
              <span class="font-medium text-gray-900">
                {{ totalSalaryTables }} salaristabellen
              </span>
              gekoppeld aan
              <span class="font-medium text-gray-900">CAO {{ caoName }}</span>,
              klaar om te bevestigen
            </p>
          </li>
          <li class="flex items-start gap-3">
            <CheckCircle2
              :size="18"
              class="text-primary flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p class="text-sm text-gray-700 leading-relaxed">
              <span class="font-medium text-gray-900">
                {{ totalPages }} Smart Form-pagina&apos;s
              </span>
              voorbereid met herkomst-verwijzingen — klik op een
              document-icoon en je springt direct naar de bron
            </p>
          </li>
        </ul>
      </div>
    </template>

    <!-- ──────────────────────────────────────────────────────────
         Loopt: rustig analyse-paneel met primary-progressie
         ────────────────────────────────────────────────────────── -->
    <div
      v-else
      class="w-full bg-white rounded-lg border border-gray-200 p-6 flex flex-col gap-6"
    >
      <div class="flex items-center gap-3">
        <Loader2 :size="20" class="text-primary animate-spin flex-shrink-0" />
        <h2 class="text-base font-semibold text-gray-900">
          AI analyseert je documenten
        </h2>
      </div>

      <p class="text-sm text-gray-600">{{ statusText }}</p>

      <!-- Progress bar in primary -->
      <div class="flex flex-col gap-2">
        <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            class="h-full bg-primary rounded-full transition-all duration-300 ease-out"
            :style="{ width: `${progress}%` }"
          />
        </div>
        <p class="text-xs text-gray-500 tabular-nums">{{ progress }}% voltooid</p>
      </div>

      <!-- Checklist — neutrale stappen, geen groene success-vlakken.
           De huidige stap krijgt een lichte primary-achtergrond, de
           voltooide stappen blijven plat met een primary check. -->
      <ul class="flex flex-col gap-1">
        <li
          v-for="(step, index) in steps"
          :key="index"
          class="flex items-center gap-3 px-3 py-2 rounded-md transition-colors"
          :class="{
            'bg-primary-extralight': index === currentStepIndex,
            'bg-transparent': index !== currentStepIndex,
          }"
        >
          <Check
            v-if="index < currentStepIndex"
            :size="16"
            class="text-primary flex-shrink-0"
          />
          <Loader2
            v-else-if="index === currentStepIndex"
            :size="16"
            class="text-primary animate-spin flex-shrink-0"
          />
          <Circle v-else :size="16" class="text-gray-300 flex-shrink-0" />

          <span
            class="text-sm"
            :class="{
              'text-gray-900 font-medium': index === currentStepIndex,
              'text-gray-700': index < currentStepIndex,
              'text-gray-400': index > currentStepIndex,
            }"
          >
            {{ step.label }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>
