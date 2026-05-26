<script setup lang="ts">
/**
 * PAvpCreationWizard — unified modal-wizard voor het aanmaken van
 * een nieuwe AVP-uitvraag vanuit het TecqGroep-dashboard.
 *
 * Vervangt de losse PRouteChoiceModal, PDocsCheckModal en
 * PNamensKlantConfirmModal. Eén PModal met vaste max-width (lg)
 * en vaste content-hoogte (min-h-[280px]) zodat hij niet "springt"
 * tussen stappen.
 *
 * Stappen (interne state-machine via `step`):
 *   1. 'company'       — kies bestaand bedrijf of voer nieuwe naam in
 *   2. 'company-create' — vul gegevens nieuw bedrijf in
 *   3. 'who-fills'     — Klant vult Smart Form OF Ik vul Smart Form
 *   4. 'have-docs'     — (alleen bij 'Ik vul') Ja, kan starten / Nee, opvragen
 *   5. 'email-preview' — (bij 'Klant vult' of 'Nee, opvragen') email-template + verzenden
 *   6. 'confirm-switch'— (bij 'Ja, kan starten') waarschuwing voor view-switch naar klant-omgeving
 *
 * Design-keuzes:
 * - Parry-md links, vraag/body rechts (zelfde patroon als PIntroModal).
 * - Geen kaarten met iconen voor keuzes — simpele tekst-knoppen die
 *   verticaal stacken. Voorkomt visuele ruis en houdt focus op de keuze.
 * - Footer met [Annuleren] [Volgende/OK] in elke stap. Annuleren sluit
 *   altijd, Volgende/OK is contextueel actief op basis van validity.
 */

import { computed, ref, watch } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'
import PParry from '@/components/ui/PParry.vue'
import PInput from '@/components/forms/PInput.vue'
import PFormField from '@/components/forms/PFormField.vue'
import { useMockDataStore } from '@/stores/mock-data'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  /** AM kiest "Klant vult zelf" → email is verstuurd, demo eindigt op dashboard */
  'klant-vult-verzonden': [{ companyName: string }]
  /** AM kiest "Ik vul" + "Nee, opvragen" → email is verstuurd, demo eindigt op dashboard */
  'docs-opgevraagd': [{ companyName: string }]
  /** AM kiest "Ik vul" + "Ja, kan starten" + bevestigt switch → switch naar klant-omgeving */
  'start-namens-klant': [{ companyName: string; companyId: string | null }]
}>()

const data = useMockDataStore()

type Step =
  | 'company'
  | 'company-create'
  | 'who-fills'
  | 'have-docs'
  | 'email-preview'
  | 'confirm-switch'

const step = ref<Step>('company')

// Bedrijfs-state
const companyQuery = ref('')
const selectedCompanyId = ref<string | null>(null)
const newCompanyName = ref('')
const newContactName = ref('')
const newContactEmail = ref('')

// Flow-state (welke route is gekozen)
const fillRoute = ref<'klant' | 'am' | null>(null)
const docsRoute = ref<'have' | 'request' | null>(null)

// Reset alles wanneer de modal sluit/opent
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      step.value = 'company'
      companyQuery.value = ''
      selectedCompanyId.value = null
      newCompanyName.value = ''
      newContactName.value = ''
      newContactEmail.value = ''
      fillRoute.value = null
      docsRoute.value = null
    }
  },
)

// Filter customers op basis van zoek-query (case-insensitive contains)
const matchingCustomers = computed(() => {
  const q = companyQuery.value.trim().toLowerCase()
  if (!q) return []
  return data.customers
    .filter((c) => c.name.toLowerCase().includes(q))
    .slice(0, 5)
})

// Exact match? (zelfde naam in mock-store)
const exactMatch = computed(() => {
  const q = companyQuery.value.trim().toLowerCase()
  if (!q) return null
  return data.customers.find((c) => c.name.toLowerCase() === q) ?? null
})

// Effectieve klantnaam voor downstream slides
const effectiveCompanyName = computed(() => {
  if (selectedCompanyId.value) {
    return data.customers.find((c) => c.id === selectedCompanyId.value)?.name ?? ''
  }
  return newCompanyName.value
})

// Effectieve contactpersoon-naam voor email-preview. Voor bestaande
// klanten valt het terug op een placeholder; bij nieuw bedrijf
// gebruiken we de zojuist ingevoerde naam.
const effectiveContactName = computed(() => {
  if (selectedCompanyId.value) {
    return '[%clientContactName%]'
  }
  return newContactName.value || '[%clientContactName%]'
})

// ─── Handlers ──────────────────────────────────────────────────────

function selectExistingCompany(companyId: string, companyName: string) {
  selectedCompanyId.value = companyId
  companyQuery.value = companyName
}

function startNewCompany() {
  // Pre-fill nieuwe-bedrijfs-naam met de query, ga naar create-stap
  newCompanyName.value = companyQuery.value.trim()
  selectedCompanyId.value = null
  step.value = 'company-create'
}

function continueFromCompany() {
  // Bestaand bedrijf → direct door naar wie-vult
  if (selectedCompanyId.value) {
    step.value = 'who-fills'
  }
}

function continueFromCompanyCreate() {
  // Nieuw bedrijf gegevens compleet → door naar wie-vult
  step.value = 'who-fills'
}

function chooseFillRoute(route: 'klant' | 'am') {
  fillRoute.value = route
  if (route === 'klant') {
    step.value = 'email-preview'
  } else {
    step.value = 'have-docs'
  }
}

function chooseDocsRoute(route: 'have' | 'request') {
  docsRoute.value = route
  if (route === 'request') {
    step.value = 'email-preview'
  } else {
    step.value = 'confirm-switch'
  }
}

function sendEmail() {
  if (fillRoute.value === 'klant') {
    emit('klant-vult-verzonden', { companyName: effectiveCompanyName.value })
  } else {
    emit('docs-opgevraagd', { companyName: effectiveCompanyName.value })
  }
  emit('close')
}

function confirmSwitch() {
  emit('start-namens-klant', {
    companyName: effectiveCompanyName.value,
    companyId: selectedCompanyId.value,
  })
  emit('close')
}

function cancel() {
  emit('close')
}

// ─── Validity per stap (voor primary-button disable) ─────────────

const canContinueFromCompany = computed(() => selectedCompanyId.value !== null)

const canContinueFromCompanyCreate = computed(
  () =>
    newCompanyName.value.trim().length > 0 &&
    newContactName.value.trim().length > 0 &&
    newContactEmail.value.trim().length > 0,
)

// De email-preview rendert sinds de redesign rich HTML inline in
// de template (Parify-stijl). De oude string-based emailSubject /
// emailBody computed properties zijn niet meer nodig.
</script>

<template>
  <PModal
    :open="open"
    title="Arbeidsvoorwaarden uitvraag"
    max-width="xxl"
    @close="cancel"
  >
    <!-- Stabiele content-hoogte zodat de modal niet "springt" tussen
         stappen, maar gecapt op ~80% viewport-hoogte (minus header/footer
         van de PModal) zodat hij op kleinere schermen niet uitsteekt. -->
    <div class="flex gap-5 min-h-[440px] max-h-[calc(80vh-140px)]">
      <!-- Parry links: anchor voor alle stappen -->
      <div class="shrink-0 pt-1">
        <PParry size="md" variant="cool" />
      </div>

      <!-- Body rechts: stap-specifieke content -->
      <div class="flex-1 min-w-0">
        <!-- Stap 1: bedrijf zoeken/kiezen ─────────────────────────── -->
        <div v-if="step === 'company'">
          <h4 class="text-base font-semibold text-gray-900 mb-4">
            Voor welk bedrijf start je deze AVP uitvraag?
          </h4>

          <PInput
            v-model="companyQuery"
            placeholder="Voer bedrijfsnaam in"
            type="text"
          />

          <!-- Match-lijst: bestaande bedrijven die matchen op de query -->
          <div v-if="matchingCustomers.length > 0" class="mt-3 space-y-1">
            <button
              v-for="customer in matchingCustomers"
              :key="customer.id"
              type="button"
              class="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-50 border transition-colors"
              :class="
                selectedCompanyId === customer.id
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 text-gray-700'
              "
              @click="selectExistingCompany(customer.id, customer.name)"
            >
              {{ customer.name }}
            </button>
          </div>

          <!-- Nieuw bedrijf-optie: tonen als query niet exact matcht -->
          <div
            v-if="companyQuery.trim().length > 0 && !exactMatch"
            class="mt-3"
          >
            <button
              type="button"
              class="w-full text-left px-3 py-2 rounded-md text-sm border border-dashed border-gray-300 text-gray-600 hover:border-primary hover:text-primary transition-colors"
              @click="startNewCompany"
            >
              + Nieuw bedrijf aanmaken: <strong>{{ companyQuery.trim() }}</strong>
            </button>
          </div>
        </div>

        <!-- Stap 1b: nieuw bedrijf aanmaken ────────────────────────── -->
        <div v-else-if="step === 'company-create'">
          <h4 class="text-base font-semibold text-gray-900 mb-4">
            Nieuw bedrijf aanmaken
          </h4>

          <div class="space-y-3">
            <PFormField label="Bedrijfsnaam" required>
              <PInput v-model="newCompanyName" type="text" />
            </PFormField>
            <PFormField label="Contactpersoon" required>
              <PInput v-model="newContactName" type="text" placeholder="Voornaam Achternaam" />
            </PFormField>
            <PFormField label="E-mailadres" required>
              <PInput v-model="newContactEmail" type="email" placeholder="naam@bedrijf.nl" />
            </PFormField>
          </div>
        </div>

        <!-- Stap 2: wie vult ─────────────────────────────────────── -->
        <div v-else-if="step === 'who-fills'">
          <h4 class="text-base font-semibold text-gray-900 mb-4">
            Wie bereidt het AVP voor?
          </h4>

          <div class="space-y-2">
            <button
              type="button"
              class="w-full text-left px-4 py-3 rounded-lg border border-gray-300 hover:border-primary hover:bg-primary/5 transition-colors"
              @click="chooseFillRoute('klant')"
            >
              <div class="font-medium text-gray-900">Klant vult Smart Form</div>
            </button>
            <button
              type="button"
              class="w-full text-left px-4 py-3 rounded-lg border border-gray-300 hover:border-primary hover:bg-primary/5 transition-colors"
              @click="chooseFillRoute('am')"
            >
              <div class="font-medium text-gray-900">Ik vul Smart Form</div>
            </button>
          </div>
        </div>

        <!-- Stap 3: heb je docs ─────────────────────────────────── -->
        <div v-else-if="step === 'have-docs'">
          <h4 class="text-base font-semibold text-gray-900 mb-4">
            Heb je de arbeidsvoorwaarden in je bezit?
          </h4>

          <div class="space-y-2">
            <button
              type="button"
              class="w-full text-left px-4 py-3 rounded-lg border border-gray-300 hover:border-primary hover:bg-primary/5 transition-colors"
              @click="chooseDocsRoute('have')"
            >
              <div class="font-medium text-gray-900">Ja, ik kan starten</div>
            </button>
            <button
              type="button"
              class="w-full text-left px-4 py-3 rounded-lg border border-gray-300 hover:border-primary hover:bg-primary/5 transition-colors"
              @click="chooseDocsRoute('request')"
            >
              <div class="font-medium text-gray-900">Nee, ik moet ze opvragen</div>
            </button>
          </div>
        </div>

        <!-- Stap 4: email-preview ───────────────────────────────── -->
        <div v-else-if="step === 'email-preview'">
          <p class="text-sm font-semibold text-gray-900 mb-1">E-mail bericht:</p>
          <p class="text-xs text-gray-500 mb-3">
            Je kunt deze e-mail bewerken om persoonlijker te maken:
          </p>

          <!-- Mail-preview card met dashed border, scrollbaar -->
          <div
            class="rounded-md border border-dashed border-gray-300 bg-white max-h-[560px] overflow-y-auto"
          >
            <!-- Mail body -->
            <div class="px-8 py-6 border-b border-dashed border-gray-300">
              <!-- Parify logo -->
              <img
                src="/PARIFY_logo_SVG.svg"
                alt="Parify"
                class="h-12 mb-6"
              />

              <p class="font-semibold text-gray-900 mb-3">
                Beste {{ effectiveContactName }},
              </p>

              <!-- Klant-vult-route -->
              <template v-if="fillRoute === 'klant'">
                <p class="text-sm text-gray-700 leading-relaxed mb-4">
                  Zoals besproken starten we graag met het opstellen van het
                  Arbeidsvoorwaardenprofiel (AVP) voor
                  <strong>{{ effectiveCompanyName }}</strong> in Parify, powered by
                  TecqGroep. Via onderstaande beveiligde link upload je eenvoudig
                  jouw arbeidsvoorwaarden documentatie waarna je het overzicht
                  hiervan kunt controleren en aanvullen. Deze gegevens vormen de
                  basis voor onze verdere samenwerking.
                </p>

                <button
                  type="button"
                  class="bg-primary text-white font-semibold px-5 py-2.5 rounded-md text-sm pointer-events-none"
                >
                  Beveiligde link openen
                </button>

                <p class="text-xs text-gray-500 mt-4 mb-1">
                  Of gebruik de beveiligde link hieronder:
                </p>
                <p class="text-sm text-blue-600 underline mb-4">
                  [%url%]
                </p>

                <p class="text-sm text-gray-700 leading-relaxed mb-4">
                  Voordat je met de uitvraag start is het handig om actuele en
                  volledige informatie rondom arbeidsvoorwaarden binnen jouw
                  organisatie bij de hand te hebben, zoals de geldende CAO,
                  salarishuis, pensioenregeling en aanvullende interne afspraken.
                  Dankzij Parify duurt deze uitvraag naar verwachting slechts 30
                  minuten.
                </p>
              </template>

              <!-- AM-vult + Nee-opvragen-route -->
              <template v-else>
                <p class="text-sm text-gray-700 leading-relaxed mb-4">
                  We zijn bezig met het opstellen van het Arbeidsvoorwaardenprofiel
                  (AVP) voor <strong>{{ effectiveCompanyName }}</strong>.
                  Om dit accuraat te doen hebben we een aantal documenten van jullie
                  nodig: de geldende CAO, het personeelshandboek, salaristabellen
                  en — indien beschikbaar — de pensioenregeling.
                </p>

                <p class="text-sm text-gray-700 leading-relaxed mb-4">
                  Je kunt deze documenten als reactie op deze e-mail meesturen.
                  Hoe meer documentatie wij ontvangen, hoe sneller en accurater
                  het AVP wordt.
                </p>
              </template>

              <p class="text-sm text-gray-700 mb-1">Met vriendelijke groet,</p>
              <p class="font-semibold text-gray-900">[%name%]</p>
            </div>

            <!-- Mail footer met logos -->
            <div class="bg-[#1e2a4a] px-8 py-5">
              <!-- Oranje accent-streep -->
              <div class="h-1 bg-[#ff8902] -mx-8 -mt-5 mb-4"></div>
              <div class="flex items-center justify-around gap-4">
                <img src="/tecqgroep-logo.png" alt="TecqGroep" class="h-7 brightness-0 invert" />
                <img src="/maintec-logo.png" alt="Maintec" class="h-6 brightness-0 invert" />
                <img src="/tecforce-logo.png" alt="Tecforce" class="h-6 brightness-0 invert" />
              </div>
            </div>
          </div>
        </div>

        <!-- Stap 5: confirm switch ──────────────────────────────── -->
        <div v-else-if="step === 'confirm-switch'">
          <h4 class="text-base font-semibold text-gray-900 mb-1">
            Je verlaat het TecqGroep dashboard
          </h4>
          <p class="text-sm text-gray-600">
            Je gaat door naar de klantomgeving van
            <strong>{{ effectiveCompanyName }}</strong>.
          </p>
        </div>
      </div>
    </div>

    <!-- Footer: contextuele primary-button per stap ───────────────── -->
    <template #footer>
      <div class="flex items-center justify-between">
        <PButton variant="secondary" @click="cancel">Annuleren</PButton>

        <!-- Stap 1: Volgende (alleen actief bij selectie bestaand bedrijf) -->
        <PButton
          v-if="step === 'company'"
          variant="primary"
          :disabled="!canContinueFromCompany"
          @click="continueFromCompany"
        >
          Volgende
        </PButton>

        <!-- Stap 1b: Volgende (alleen actief als alle velden ingevuld) -->
        <PButton
          v-else-if="step === 'company-create'"
          variant="primary"
          :disabled="!canContinueFromCompanyCreate"
          @click="continueFromCompanyCreate"
        >
          Volgende
        </PButton>

        <!-- Stap 2 en 3: geen primary-button (keuze is direct via blokken) -->
        <div v-else-if="step === 'who-fills' || step === 'have-docs'" />

        <!-- Stap 4: Verzenden -->
        <PButton
          v-else-if="step === 'email-preview'"
          variant="primary"
          @click="sendEmail"
        >
          Verzend uitvraag
        </PButton>

        <!-- Stap 5: OK (start switch) -->
        <PButton
          v-else-if="step === 'confirm-switch'"
          variant="primary"
          @click="confirmSwitch"
        >
          OK, start invullen
        </PButton>
      </div>
    </template>
  </PModal>
</template>
