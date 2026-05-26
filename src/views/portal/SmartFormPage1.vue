<script setup lang="ts">
/**
 * Smart Form — Stap 1: Algemeen.
 *
 * Drie secties op één pagina, opgebouwd uit `<PDetailSection>`-blokken:
 *
 *   A. Arbeidsvoorwaardenregeling — naam + geldigheid van deze AVP.
 *   B. Opdrachtgever — bedrijfsidentificatie + read-only verwijzing
 *      naar de CAO die in G&A stap 5 al is bevestigd.
 *   C. Contactpersoon & ondertekenen — Susanna als read-only
 *      contact-card (haar gegevens zijn al bevestigd in G&A stap 1)
 *      en de tekenaar-keuze: zelf of een collega.
 *
 * Eén `<PStepMessage>` op de hele pagina: de magic-link-uitleg onder
 * de tekenaar-velden bij keuze "Een collega ondertekent". Susanna
 * verschijnt nooit als input — zij is ingelogd en heeft haar gegevens
 * al gezien tijdens G&A.
 *
 * Bevestig-contract: een veld is pas "klaar" als het status
 * `confirmed`, `edited` of `na` heeft. `prefilled` blijft pending
 * tot de gebruiker actief bevestigt — vandaar de "Bevestig alle
 * openstaande velden"-knop onderaan.
 */
import { computed, inject, ref } from 'vue'
import { useSmartFormNav } from '@/composables/useSmartFormNav'
import { Pencil } from 'lucide-vue-next'

import PDetailSection from '@/components/detail/PDetailSection.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'
import PDatePicker from '@/components/forms/PDatePicker.vue'
import PButton from '@/components/ui/PButton.vue'
import PTooltip from '@/components/ui/PTooltip.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'

import { useSmartFormStore } from '@/stores/smart-form'
import { smartFormFiller, smartFormSigner } from '@/mock/smart-form-persons'
import type { SourceId } from '@/types/smart-form'

const store = useSmartFormStore()
const nav = useSmartFormNav()

// Detecteer of we in assistent-modus zijn (AM vult in namens klant).
const isAssistentMode = computed(() => store.flowMode === 'assistent')

// Bridge geleverd door SmartFormPageRouter (klik op origin-chip → slide-over).
const openSource = inject<(p: { sourceId: SourceId; reference: string }) => void>(
  'openSource',
  () => {},
)

// ─── Field-helpers ────────────────────────────────────────────────────

function fieldValue(id: string): string {
  const v = store.fields[id]?.value
  return typeof v === 'string' ? v : ''
}

function originOf(id: string): { sourceId: SourceId; reference: string } | null {
  const o = store.fields[id]?.origin
  if (!o) return null
  return { sourceId: o.source, reference: o.ref }
}

function setField(id: string, value: string) {
  store.editField(id, value)
}

// ─── Identificatie-type ───────────────────────────────────────────────
//
// 99% van de Nederlandse bedrijven heeft een KvK-nummer. We bieden
// NvB/OIN/Anders aan voor de niche-gevallen (onderwijsinstellingen,
// stichtingen zonder KvK, internationale partijen).
const idTypeOptions = [
  { value: 'KvK', label: 'KvK' },
  { value: 'NvB', label: 'NvB' },
  { value: 'OIN', label: 'OIN' },
  { value: 'Anders', label: 'Anders' },
]

// ─── Tekenaar-keuze ───────────────────────────────────────────────────
//
// 'self'      = Susanna ondertekent zelf (customer-admin)
// 'colleague' = een collega met rol customer-signer (default voor demo)

const signerChoice = ref<'self' | 'colleague'>('colleague')

// Step-scoped melding onder de tekenaar-velden. Dismissable, omdat de
// uitleg na eenmaal lezen als bekend mag worden verondersteld.
const showSignerMessage = ref(true)

function onChangeSignerChoice(value: 'self' | 'colleague') {
  signerChoice.value = value
  if (value === 'self') {
    // Susanna tekent zelf — de magic-link-uitleg geldt niet meer.
    showSignerMessage.value = false
  } else {
    // Bij terugschakelen naar collega: melding weer tonen — de
    // gebruiker dacht eerst zelf te tekenen en stuit nu opnieuw op
    // de magic-link-flow.
    showSignerMessage.value = true
  }
}

// ─── Verplichte velden + canConfirm ──────────────────────────────────

const requiredFieldIds = computed(() => {
  const base = [
    'p1.avrName',
    'p1.avrValidFrom',
    'p1.companyName',
    'p1.companyKvk',
    'p1.companySector',
  ]
  if (signerChoice.value === 'colleague') {
    base.push('p1.signerName', 'p1.signerEmail', 'p1.signerJobTitle')
  }
  return base
})

const canConfirm = computed(() =>
  requiredFieldIds.value.every((id) => fieldValue(id).trim() !== ''),
)

// ─── Page-veld-overzicht voor voortgang + bulk-confirm ───────────────
//
// We tellen alleen de p1-velden die op deze pagina daadwerkelijk
// zichtbaar zijn. Bij keuze "self" tellen de tekenaar-velden niet
// mee — die worden automatisch geërfd van Susanna.

const visibleFieldIds = computed(() => {
  const ids = [
    'p1.avrName',
    'p1.avrValidFrom',
    'p1.avrValidUntil',
    'p1.companyName',
    'p1.companyKvk',
    'p1.companyIdType',
    'p1.companySector',
  ]
  if (signerChoice.value === 'colleague') {
    ids.push('p1.signerName', 'p1.signerEmail', 'p1.signerJobTitle')
  }
  return ids
})

/** Velden die nog actief op een keuze wachten (status = `prefilled`).
 *  `edited` en `confirmed` tellen als afgehandeld. */
const pendingFieldIds = computed(() =>
  visibleFieldIds.value.filter(
    (id) => store.fields[id]?.status === 'prefilled',
  ),
)

const pendingCount = computed(() => pendingFieldIds.value.length)

const progressLabel = computed(() => {
  if (pendingCount.value === 0) return 'Alle velden bevestigd'
  if (pendingCount.value === 1) return '1 openstaand'
  return `${pendingCount.value} openstaand`
})

/** Bulk-confirm: bevestig alle nog niet bevestigde velden in één klik.
 *  Werkt alleen voor velden die al een waarde hebben — leegte
 *  bevestigen we nooit zonder expliciete keuze. */
function confirmAllPending() {
  for (const id of pendingFieldIds.value) {
    if (fieldValue(id).trim() !== '') {
      store.confirmField(id)
    }
  }
}

// ─── Page-bevestiging ────────────────────────────────────────────────

function onConfirm() {
  if (!canConfirm.value) return

  // Eerst eventueel resterende prefilled velden op confirmed zetten —
  // de gebruiker heeft door op de primary-knop te klikken impliciet
  // alle voorstellen geaccordeerd.
  confirmAllPending()

  const signer =
    signerChoice.value === 'self'
      ? {
          name: smartFormFiller.name,
          email: smartFormFiller.email,
          role: smartFormFiller.jobTitle,
        }
      : {
          name: fieldValue('p1.signerName') || smartFormSigner.name,
          email: fieldValue('p1.signerEmail') || smartFormSigner.email,
          role: fieldValue('p1.signerJobTitle') || smartFormSigner.jobTitle,
        }

  store.setSigner(signer)
  store.confirmPage(1)
  nav.goToPage(2)
}

// ─── "Wijzig in voorbereiding"-helpers ────────────────────────────────
//
// De gather-route ondersteunt geen step-query, dus we sturen de
// gebruiker terug naar het begin van de gather-flow. Hij komt dan
// terecht bij stap 1 van G&A en kan via "Volgende" doorlopen naar
// de relevante stap.
function goToGather() {
  nav.goToGather()
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900 text-balance">
        Algemeen
      </h1>
      <p class="mt-1 text-sm text-gray-600 leading-relaxed text-pretty">
        Bevestig de basisgegevens van deze arbeidsvoorwaardenregeling: hoe
        heet hij, op welk bedrijf is hij van toepassing, en wie ondertekent.
      </p>
    </div>

    <!-- ──────────────────────────────────────────────────────────────
         Sectie A — Arbeidsvoorwaardenregeling
         ────────────────────────────────────────────────────────────── -->
    <PDetailSection title="Arbeidsvoorwaardenregeling">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <PFormField
          label="Naam van deze arbeidsvoorwaardenregeling"
          help-text="Wordt automatisch toegekend."
          class="md:col-span-2"
        >
          <PInput
            :model-value="fieldValue('p1.avrName')"
            disabled
            @update:model-value="() => {}"
          />
        </PFormField>

        <PFormField label="Geldig van">
          <PDatePicker
            :model-value="fieldValue('p1.avrValidFrom')"
            @update:model-value="(v: string) => setField('p1.avrValidFrom', v)"
          />
        </PFormField>

        <PFormField
          label="Geldig tot (optioneel)"
          help-text="Standaard tot einde lopende kalenderjaar."
        >
          <PDatePicker
            :model-value="fieldValue('p1.avrValidUntil')"
            @update:model-value="(v: string) => setField('p1.avrValidUntil', v)"
          />
        </PFormField>
      </div>
    </PDetailSection>

    <!-- ──────────────────────────────────────────────────────────────
         Sectie B — Opdrachtgever
         ────────────────────────────────────────────────────────────── -->
    <PDetailSection title="Opdrachtgever">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <PFormField
          label="Bedrijfsnaam"
          :origin="originOf('p1.companyName')"
          @open-source="openSource"
        >
          <PInput
            :model-value="fieldValue('p1.companyName')"
            @update:model-value="(v: string) => setField('p1.companyName', v)"
          />
        </PFormField>

        <PFormField
          label="KvK-nummer"
          :origin="originOf('p1.companyKvk')"
          @open-source="openSource"
        >
          <PInput
            :model-value="fieldValue('p1.companyKvk')"
            @update:model-value="(v: string) => setField('p1.companyKvk', v)"
          />
        </PFormField>

        <PFormField label="Type identificatienummer">
          <PSelect
            :model-value="fieldValue('p1.companyIdType')"
            :options="idTypeOptions"
            placeholder=""
            @update:model-value="(v: string) => setField('p1.companyIdType', v)"
          />
        </PFormField>

        <PFormField
          label="Sector"
          :origin="originOf('p1.companySector')"
          @open-source="openSource"
        >
          <PInput
            :model-value="fieldValue('p1.companySector')"
            @update:model-value="(v: string) => setField('p1.companySector', v)"
          />
        </PFormField>

        <!-- CAO read-only — bevestigd in G&A stap 5. We tonen de naam
             zodat de gebruiker context houdt, maar de input is niet
             bewerkbaar; de "Wijzig"-link voert terug naar de
             voorbereiding. Symmetrisch met hoe Susanna's contact in
             Sectie C als read-only wordt getoond. -->
        <PFormField
          label="Toepasselijke CAO"
          class="md:col-span-2"
          :origin="{ sourceId: 'cao-mt-2026', reference: 'titel' }"
          @open-source="openSource"
        >
          <div class="flex items-center gap-3">
            <PInput
              :model-value="'CAO Metaalbewerkingsbedrijf (Metaal & Techniek)'"
              disabled
              class="flex-1"
              @update:model-value="() => {}"
            />
            <button
              type="button"
              class="text-xs font-medium text-primary hover:text-primary-dark inline-flex items-center gap-1 whitespace-nowrap"
              @click="goToGather"
            >
              <Pencil :size="12" aria-hidden="true" />
              Wijzig in voorbereiding (stap 5)
            </button>
          </div>
        </PFormField>
      </div>
    </PDetailSection>

    <!-- ──────────────────────────────────────────────────────────────
         Sectie C — Contactpersoon & ondertekenen
         ────────────────────────────────────────────────────────────── -->
    <PDetailSection title="Contactpersoon & ondertekenen">
      <div class="space-y-5 pt-2">
        <!-- Read-only contact-card voor Susanna. Geen 4 inputs, want
             zij is ingelogd en heeft haar gegevens al bevestigd
             in G&A stap 1. -->
        <div
          class="rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Contactpersoon
              </p>
              <p class="mt-1 text-sm font-medium text-gray-900">
                {{ fieldValue('p1.contactName') }}
                <span class="font-normal text-gray-500">
                  ({{ fieldValue('p1.contactJobTitle') }})
                </span>
              </p>
              <p class="mt-0.5 text-sm text-gray-600">
                {{ fieldValue('p1.contactEmail') }}
                <span class="text-gray-300 mx-1.5">·</span>
                {{ fieldValue('p1.contactPhone') }}
              </p>
            </div>
            <button
              type="button"
              class="text-xs font-medium text-primary hover:text-primary-dark inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              @click="goToGather"
            >
              <Pencil :size="12" aria-hidden="true" />
              Wijzig in voorbereiding (stap 1)
            </button>
          </div>
        </div>

        <!-- Tekenaar-keuze: verborgen in assistent-modus.
             In assistent-modus verstuurt Rik (AM) automatisch een
             tekenverzoek naar Susanna (contactpersoon). -->
        <fieldset v-if="!isAssistentMode" class="space-y-3">
          <legend class="text-sm font-medium text-gray-700">
            Wie ondertekent dit AVP?
          </legend>

          <label
            class="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors"
            :class="
              signerChoice === 'self'
                ? 'border-primary bg-primary-extralight/40'
                : 'border-gray-200 hover:bg-gray-50'
            "
          >
            <input
              type="radio"
              name="signer-choice"
              value="self"
              class="mt-1 h-4 w-4 text-primary focus:ring-primary border-gray-300"
              :checked="signerChoice === 'self'"
              @change="onChangeSignerChoice('self')"
            />
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-900">
                Ik onderteken zelf
              </p>
              <p class="text-xs text-gray-500 mt-0.5">
                {{ smartFormFiller.name }} als tekenbevoegde.
              </p>
            </div>
          </label>

          <label
            class="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors"
            :class="
              signerChoice === 'colleague'
                ? 'border-primary bg-primary-extralight/40'
                : 'border-gray-200 hover:bg-gray-50'
            "
          >
            <input
              type="radio"
              name="signer-choice"
              value="colleague"
              class="mt-1 h-4 w-4 text-primary focus:ring-primary border-gray-300"
              :checked="signerChoice === 'colleague'"
              @change="onChangeSignerChoice('colleague')"
            />
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-900">
                Een collega ondertekent dit AVP
              </p>
              <p class="text-xs text-gray-500 mt-0.5">
                Bevestigt het AVP per e-mail aan het einde.
              </p>
            </div>
          </label>
        </fieldset>

        <!-- Info-block in assistent-modus: geen keuze nodig. -->
        <div v-if="isAssistentMode" class="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
          <p class="text-sm text-blue-900">
            Tekenverzoek gaat naar <strong>{{ fieldValue('p1.contactName') }}</strong> na voltooiing van dit AVP.
          </p>
        </div>

        <!-- Tekenaar-velden — alleen bij optie 'colleague' en niet in assistent-modus -->
        <Transition
          v-if="!isAssistentMode"
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-1"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-1"
        >
          <div v-if="signerChoice === 'colleague'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PFormField
                label="Naam tekenaar"
                :origin="originOf('p1.signerName')"
                @open-source="openSource"
              >
                <PInput
                  :model-value="fieldValue('p1.signerName')"
                  @update:model-value="(v: string) => setField('p1.signerName', v)"
                />
              </PFormField>

              <PFormField
                label="Functie"
                :origin="originOf('p1.signerJobTitle')"
                @open-source="openSource"
              >
                <PInput
                  :model-value="fieldValue('p1.signerJobTitle')"
                  @update:model-value="(v: string) => setField('p1.signerJobTitle', v)"
                />
              </PFormField>

              <PFormField
                label="E-mailadres"
                :origin="originOf('p1.signerEmail')"
                class="md:col-span-2"
                @open-source="openSource"
              >
                <PInput
                  type="email"
                  :model-value="fieldValue('p1.signerEmail')"
                  @update:model-value="(v: string) => setField('p1.signerEmail', v)"
                />
              </PFormField>
            </div>

            <!-- De enige Parry-melding op deze pagina: magic-link-uitleg. -->
            <PStepMessage
              v-if="showSignerMessage"
              tone="info"
              align="start"
              title="Tekenaar ontvangt aan het einde een e-mail met magic-link"
              description="Aan het einde van dit Smart Form bekijk je het volledige AVP-rapport. Daarna sturen we het per e-mail ter ondertekening naar deze persoon. Pas na ondertekening krijgt deze AVP versie v1.0 en wordt opgeslagen in jullie ABC-dashboard."
              dismissable
              @close="showSignerMessage = false"
            />
          </div>
        </Transition>
      </div>
    </PDetailSection>

    <!-- ──────────────────────────────────────────────────────────────
         Page-bevestiging
         ────────────────────────────────────────────────────────────── -->
    <div
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <p class="text-xs text-gray-500">{{ progressLabel }}</p>

      <div class="flex items-center gap-2">
        <PButton
          variant="secondary"
          :disabled="pendingCount === 0"
          @click="confirmAllPending"
        >
          Alle bevestigen
        </PButton>

        <PTooltip
          v-if="!canConfirm"
          text="Vul de openstaande velden in voordat je deze pagina kunt bevestigen."
          position="top"
          :max-width="280"
        >
          <PButton variant="primary" disabled>
            Bevestig Algemeen
          </PButton>
        </PTooltip>
        <PButton v-else variant="primary" @click="onConfirm">
          Bevestig Algemeen
        </PButton>
      </div>
    </div>
  </div>
</template>
