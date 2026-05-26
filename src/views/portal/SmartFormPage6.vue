<script setup lang="ts">
/**
 * Smart Form — Stap 15: Grondslagen (verplaatst naar het einde)
 *
 * Voor de drie grondslag-types (Pensioen / Vakantiegeld / Ziektegeld)
 * stelt de klant vast welke loon-componenten meetellen. De pagina is
 * opgebouwd uit drie identieke `PDetailSection`-blokken die de
 * `GrondslagState` uit de store renderen.
 *
 * Componentenlijst:
 *   - Vaste basis: Bruto basisloon (locked), Vakantiegeld (8%), Eindejaarsuitkering
 *   - Dynamisch: bevestigde toeslagen van p6 (Ploegendienst, Overwerk, etc.)
 *
 * Anti-circulariteitsregel:
 *   - Pensioengrondslag → geen "Pensioen" als optie
 *   - Vakantiegeldgrondslag → geen "Vakantiegeld (8%)" als optie
 *   - Ziektegrondslag → geen "Ziektegeld" als optie
 *
 * Peildatum is verwijderd — default is AVP-startdatum.
 *
 * Wijziging = impliciete bevestiging (`edited`). Bevestigen zonder
 * wijziging = `confirmed`.
 */
import { computed, inject } from 'vue'

import { useSmartFormStore } from '@/stores/smart-form'
import type { GrondslagId } from '@/mock/grondslagen'
import { grondslagSeeds } from '@/mock/grondslagen'
import type { SourceId } from '@/types/smart-form'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PCheckbox from '@/components/forms/PCheckbox.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import POriginChip from '@/components/ui/POriginChip.vue'
import { Check, Info, Lock } from 'lucide-vue-next'

const store = useSmartFormStore()

// Bridge naar de POriginChip → SourceSlideOver-handler (zit op de
// router; alle pages tappen er hetzelfde in).
const openSource =
  inject<(payload: { sourceId: SourceId; reference: string }) => void>(
    'openSource',
  )

// ─── Componenten-overzicht (basis + p5-toeslagen) ──────────────────

const components = computed(() => store.grondslagComponents)

// ─── Grondslag-blok helpers ────────────────────────────────────────

function isIncluded(id: GrondslagId, componentId: string): boolean {
  return store.grondslagen[id]?.includedComponentIds.includes(componentId) ?? false
}

function onToggleComponent(id: GrondslagId, componentId: string) {
  const seed = components.value.find((c) => c.id === componentId)
  // Bruto basisloon kan niet worden uitgevinkt — UI-bewaking, store
  // bewaakt hier niets om de actie zo simpel mogelijk te houden.
  if (seed?.alwaysIncluded) return
  store.toggleGrondslagComponent(id, componentId)
}

function onConfirm(id: GrondslagId) {
  store.confirmGrondslag(id)
}

// ─── Anti-circulariteits filter per grondslag-blok ─────────────────
//
// Elk grondslag-blok mag zichzelf niet als component-optie tonen:
// - Pensioengrondslag → geen "Pensioen" als optie
// - Vakantiegeldgrondslag → geen "Vakantiegeld (8%)" als optie
// - Ziektegrondslag → geen "Ziektegeld" als optie
const EXCLUDED_COMPONENT_IDS: Record<GrondslagId, string[]> = {
  pension: [], // Pensioen is geen apart component in de lijst
  vacation: ['base.vakantiegeld'], // Vakantiegeld (8%) uitsluiten
  sickness: [], // Ziektegeld is geen apart component in de lijst
}

function componentsFor(grondslagId: GrondslagId) {
  const excluded = EXCLUDED_COMPONENT_IDS[grondslagId] ?? []
  return components.value.filter((c) => !excluded.includes(c.id))
}

// ─── Status helpers ────────────────────────────────────────────────

function statusOf(id: GrondslagId) {
  return store.grondslagen[id]?.status ?? 'pending'
}

function statusBadge(id: GrondslagId) {
  const s = statusOf(id)
  if (s === 'confirmed')
    return { label: 'Bevestigd', tone: 'success' as const }
  if (s === 'edited') return { label: 'Aangepast', tone: 'info' as const }
  if (s === 'na')
    return { label: 'Niet van toepassing', tone: 'neutral' as const }
  return { label: 'Wacht op bevestiging', tone: 'warning' as const }
}

// ─── Footer-state ──────────────────────────────────────────────────

const totalGrondslagen = computed(() => Object.keys(store.grondslagen).length)
const resolvedGrondslagen = computed(
  () =>
    Object.values(store.grondslagen).filter(
      (g) => g.status === 'confirmed' || g.status === 'edited' || g.status === 'na',
    ).length,
)
const pendingCount = computed(() => store.pendingGrondslagenCount)
const allResolved = computed(() => store.allGrondslagenResolved)

function onConfirmAllOpen() {
  for (const g of Object.values(store.grondslagen)) {
    if (g.status === 'pending') {
      store.confirmGrondslag(g.id)
    }
  }
}

function onConfirmPage() {
  store.confirmPage(15)
  // Grondslagen is nu de laatste pagina — geen volgende stap.
  // Gebruiker blijft hier of wordt elders doorgestuurd (bijv. overzicht).
}

// ─── Sectie-rendering helpers ──────────────────────────────────────

const sections = computed<
  Array<{
    id: GrondslagId
    title: string
    description: string
    origin: { source: SourceId; ref: string }
    hint?: string
  }>
>(() =>
  grondslagSeeds.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    origin: s.origin,
    hint: s.hint,
  })),
)
</script>

<template>
  <div class="space-y-6">
    <!-- ── Header ─────────────────────────────────────────────── -->
    <header>
      <h1 class="text-2xl font-bold text-gray-900 mb-1">
        Grondslagen
      </h1>
      <p class="text-sm text-gray-600">
        Bevestig welke loon-componenten meetellen voor de drie
        grondslagen.
      </p>
    </header>

    <!-- ── Centrale uitleg ────────────────────────────────────── -->
    <PStepMessage tone="info">
      <p>
        Voor pensioen, vakantiegeld en loondoorbetaling bij ziekte
        moet vastliggen <em>waarover</em> deze worden berekend. We
        hebben per grondslag een suggestie gedaan op basis van de CAO
        en het PMT-reglement — bevestig of pas aan.
      </p>
    </PStepMessage>

    <!-- ── Grondslag-secties ──────────────────────────────────── -->
    <PDetailSection
      v-for="section in sections"
      :key="section.id"
      :title="section.title"
    >
      <!-- Origin-chip + status-badge naast de titel — gebruikt de
           nieuwe `header-extra` slot van PDetailSection zodat de
           "wat + waar komt het vandaan"-info op één regel zit. -->
      <template #header-extra>
        <POriginChip
          :source-id="section.origin.source"
          :reference="section.origin.ref"
          @open-source="openSource?.($event)"
        />
        <PBadge
          :variant="statusBadge(section.id).tone"
          :label="statusBadge(section.id).label"
        />
      </template>

      <div class="flex flex-col gap-4">
        <!-- Bovenste rij: omschrijving (status + bron staan nu naast titel) -->
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1 min-w-0">
            <p class="text-sm text-gray-600 leading-relaxed">
              {{ section.description }}
            </p>
            <div
              v-if="section.hint"
              class="mt-2 flex items-start gap-1.5 text-xs text-gray-500"
            >
              <Info class="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{{ section.hint }}</span>
            </div>
          </div>
        </div>

        <!-- Componenten-checkbox-groep -->
        <div class="rounded-lg border border-gray-200 bg-gray-50/50 p-4">
          <p class="text-sm font-medium text-gray-700 mb-3">
            Welke loon-componenten tellen mee?
          </p>
          <div v-if="componentsFor(section.id).length === 0" class="text-sm text-gray-500 italic">
            Er zijn nog geen toeslagen bevestigd op stap 5. Bevestig
            eerst de relevante toeslagen, dan verschijnen ze hier
            automatisch als kandidaat-component.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2.5">
            <div
              v-for="component in componentsFor(section.id)"
              :key="component.id"
              class="flex items-center"
            >
              <!-- Verplichte component (bv. Bruto basisloon): rendert
                   als gevulde primary-checkbox met slot-icoon. Geen
                   <PCheckbox> met `disabled` — die geeft via
                   opacity-50 ten onrechte de indruk dat de optie
                   niet meegenomen wordt. -->
              <template v-if="component.alwaysIncluded">
                <span
                  class="inline-flex items-center gap-2 text-sm text-gray-700"
                  :title="'Bruto basisloon telt altijd mee voor deze grondslag — kan niet worden uitgevinkt.'"
                >
                  <span
                    class="inline-flex h-4 w-4 items-center justify-center rounded border border-primary bg-primary"
                    aria-hidden="true"
                  >
                    <Check class="h-3 w-3 text-white" />
                  </span>
                  <span>{{ component.title }}</span>
                  <Lock class="h-3 w-3 text-gray-400" aria-hidden="true" />
                </span>
              </template>
              <PCheckbox
                v-else
                :model-value="isIncluded(section.id, component.id)"
                :label="component.title"
                @update:model-value="onToggleComponent(section.id, component.id)"
              />
            </div>
          </div>
        </div>

        <!-- Action-bar per grondslag -->
        <div class="flex items-center justify-end gap-2 pt-1">
          <PButton
            v-if="statusOf(section.id) !== 'confirmed'"
            variant="primary"
            @click="onConfirm(section.id)"
          >
            <Check class="h-3.5 w-3.5 mr-1" />
            Bevestigen
          </PButton>
        </div>
      </div>
    </PDetailSection>

    <!-- ── Footer ───────────────────────────────────────────── -->
    <footer
      class="flex items-center justify-between gap-3 pt-4 border-t border-gray-200"
    >
      <p class="text-sm text-gray-600">
        <template v-if="allResolved">Alles bevestigd</template>
        <template v-else>
          <strong>{{ resolvedGrondslagen }}</strong> van
          {{ totalGrondslagen }} grondslagen
          <span class="text-gray-500">· {{ pendingCount }} openstaand</span>
        </template>
      </p>
      <div class="flex items-center gap-2">
        <PButton
          variant="secondary"
          :disabled="pendingCount === 0"
          @click="onConfirmAllOpen"
        >
          Alle bevestigen
        </PButton>
        <PButton
          variant="primary"
          :disabled="!allResolved"
          @click="onConfirmPage"
        >
          Bevestig Grondslagen
        </PButton>
      </div>
    </footer>
  </div>
</template>
