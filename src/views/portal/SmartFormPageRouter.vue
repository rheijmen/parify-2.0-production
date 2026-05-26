<script setup lang="ts">
/**
 * Page-router voor de Smart Form-flow.
 *
 * Verantwoordelijk voor:
 *  - seeden van de Pinia-store bij eerste mount
 *  - syncen van URL-param `pageId` met `currentPageId` in de store
 *  - renderen van de verticale wizard-shell met 16 stappen
 *  - exposeren van een globale POriginChip → SourceSlideOver-bridge
 *
 * De page-content per stap wordt in prompts 01–15 toegevoegd. Voor nu
 * krijgt elke stap een neutrale placeholder.
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSmartFormStore } from '@/stores/smart-form'
import { useUiStore } from '@/stores/ui'
import PWizardShellVertical, {
  type VerticalStep,
} from '@/components/wizard/PWizardShellVertical.vue'
import SourceSlideOver from './SourceSlideOver.vue'
import SmartFormPage1 from './SmartFormPage1.vue'
import SmartFormPage2 from './SmartFormPage2.vue'
import SmartFormPage3 from './SmartFormPage3.vue'
import SmartFormPage4 from './SmartFormPage4.vue'
import SmartFormPage5 from './SmartFormPage5.vue'
import SmartFormPage6 from './SmartFormPage6.vue'
import SmartFormPage7 from './SmartFormPage7.vue'
import SmartFormPage8 from './SmartFormPage8.vue'
import SmartFormPage9 from './SmartFormPage9.vue'
import SmartFormPage10 from './SmartFormPage10.vue'
import SmartFormPage11 from './SmartFormPage11.vue'
import SmartFormPage12 from './SmartFormPage12.vue'
import SmartFormPage13 from './SmartFormPage13.vue'
import SmartFormPage14 from './SmartFormPage14.vue'
import SmartFormPage15 from './SmartFormPage15.vue'
import type { SourceId } from '@/types/smart-form'

const store = useSmartFormStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

// Pad-prefix volgt de mount: customer-side blijft /portal/smart-form,
// AM-side gebruikt /app/avp-assistent. Door de prefix uit de huidige
// route af te leiden hoeven de Smart Form-pages niets te weten van
// hun mount-context.
const smartFormBasePath = computed(() =>
  route.path.startsWith('/app/avp-assistent')
    ? '/app/avp-assistent'
    : '/portal/smart-form',
)

// Demo-default voor de assistent-route. In productie komt dit uit de
// klantkiezer voor de '+ Nieuwe AVP'-knop; voor deeplinks via Dev
// Jump of de springboard houden we ABC Metaal aan zodat de bestaande
// Smart Form-mock-data klopt.
const ASSISTENT_DEMO_CLIENT_ID = 'cust-abc-metaal'

// ---- seed + URL ↔ store sync ----

onMounted(() => {
  store.seedPages()
  // Deeplink-bewuste flowMode-init: wanneer iemand rechtstreeks op
  // /app/avp-assistent/* binnenkomt (springboard, devjump,
  // bookmark) maar de store nog op flowMode='klant' staat, schakelen
  // we automatisch om. Voorkomt dat de assistent-banner niet
  // verschijnt bij een directe deeplink.
  if (
    smartFormBasePath.value === '/app/avp-assistent' &&
    store.flowMode !== 'assistent'
  ) {
    store.enterAssistentRoute(ASSISTENT_DEMO_CLIENT_ID)
  }
  // Pre-fase verplicht: zonder gather geen wizard. Dit voorkomt dat
  // iemand via een directe URL de uitvraag instapt zonder dat de
  // bedrijfsgegevens zijn herkend. Bij een AM-flow (oude
  // /app/avp-assistent route OF nieuwe assistent-flow via
  // /portal/smart-form) markeren we gather alvast als afgerond — de
  // AM heeft de docs-check al gepasseerd in de wizard-modal.
  if (!store.gatherCompleted) {
    const isAssistentFlow =
      smartFormBasePath.value === '/app/avp-assistent' ||
      store.flowMode === 'assistent'
    if (isAssistentFlow) {
      store.completeGather()
    } else {
      router.replace(`${smartFormBasePath.value}/gather`)
      return
    }
  }
  syncPageFromRoute()
  // De wizard heeft zelf al een verticale 16-stappen-nav. Klap het
  // hoofd-portaalmenu in zodat de form-content alle ruimte krijgt.
  // De gebruiker kan het altijd weer uitklappen via de toggle in de
  // sidebar zelf.
  ui.sidebarCollapsed = true
})

function syncPageFromRoute() {
  const raw = route.params.pageId
  const id = typeof raw === 'string' ? Number.parseInt(raw, 10) : NaN
  // Bovengrens komt uit het aantal page-definitions, niet uit een
  // hardcoded waarde — zo blijft de wizard kloppen wanneer we
  // pages toevoegen of samenvoegen.
  if (!Number.isNaN(id) && id >= 1 && id <= store.pages.length) {
    store.goToPage(id)
  }
}

/**
 * Scroll de viewport naar boven bij elke page-wissel. Voorkomt dat
 * de gebruiker na een "Bevestig X"-klik onderaan de volgende
 * pagina belandt — visueel verwarrend en breekt de mentale flow.
 *
 * `behavior: 'smooth'` op desktop geeft een rustige glide; op
 * `prefers-reduced-motion` valt de browser zelf terug op instant.
 *
 * Wordt na de eerste tick uitgevoerd zodat de nieuwe page-content
 * al gerendered is op het moment dat we naar boven scrollen — anders
 * scrollen we technisch in de oude pagina.
 */
watch(
  () => route.params.pageId,
  () => {
    syncPageFromRoute()
    // requestAnimationFrame zodat de DOM is bijgewerkt voor we scrollen.
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  },
)

function onStepChange(stepId: number | string) {
  const id = typeof stepId === 'number' ? stepId : Number.parseInt(stepId, 10)
  if (!Number.isNaN(id)) {
    router.push(`${smartFormBasePath.value}/p${id}`)
  }
}

// ---- step-list afgeleid uit store ----

const steps = computed<VerticalStep[]>(() =>
  store.pages.map((p) => ({
    id: p.id,
    // Geen "1. " prefix — de bol naast het label toont al het stapnummer.
    label: p.title,
    status: p.status,
    openItems: p.openItemIds.length,
  }))
)

// ---- POriginChip ↔ SourceSlideOver bridge ----

const sourceOpen = ref(false)
const activeSourceId = ref<SourceId | null>(null)
const activeReference = ref<string | null>(null)

function openSource(payload: { sourceId: SourceId; reference: string }) {
  activeSourceId.value = payload.sourceId
  activeReference.value = payload.reference
  sourceOpen.value = true
}

function closeSource() {
  sourceOpen.value = false
}

// Provideer de bridge aan eventuele descendants in latere prompts.
// (Gebruik in pages: `inject('openSource')` als helper.)
import { provide } from 'vue'
provide('openSource', openSource)
</script>

<template>
  <div>
    <!-- De assistent-banner zit op layout-niveau (PortalLayout),
         niet hier — anders krijg je een dubbele banner. -->

    <PWizardShellVertical
      :steps="steps"
      :current-step-id="store.currentPageId"
      @update:current-step-id="onStepChange"
    >
      <!-- Page-content per stap — totaal 15 pages.
           Na herschikking:
           - Roosters pagina (SmartFormPage7 getransformeerd) → pageId 4
           - Vakantiebijslag verwijderd
           - Alle pagina's daarna hernummerd:
             pageId 5 → SmartFormPage4 (Functie-toewijzing)
             pageId 6 → SmartFormPage11 (Verlof & Vakanties)
             pageId 7 → SmartFormPage5 (Toeslagen)
             etc.
      -->
      <SmartFormPage1 v-if="store.currentPageId === 1" />
      <SmartFormPage2 v-else-if="store.currentPageId === 2" />
      <SmartFormPage3 v-else-if="store.currentPageId === 3" />
      <SmartFormPage4 v-else-if="store.currentPageId === 4" />
      <SmartFormPage7 v-else-if="store.currentPageId === 5" />
      <SmartFormPage11 v-else-if="store.currentPageId === 6" />
      <SmartFormPage5 v-else-if="store.currentPageId === 7" />
      <SmartFormPage8 v-else-if="store.currentPageId === 8" />
      <SmartFormPage9 v-else-if="store.currentPageId === 9" />
      <SmartFormPage10 v-else-if="store.currentPageId === 10" />
      <SmartFormPage12 v-else-if="store.currentPageId === 11" />
      <SmartFormPage13 v-else-if="store.currentPageId === 12" />
      <SmartFormPage14 v-else-if="store.currentPageId === 13" />
      <SmartFormPage15 v-else-if="store.currentPageId === 14" />
      <SmartFormPage6 v-else-if="store.currentPageId === 15" />
      <SmartFormPage6 v-else-if="store.currentPageId === 15" />
      <div v-else class="bg-white border border-gray-200 rounded-lg p-8">
        <!-- "Stap X van Y" zit nu als chip bovenaan de sidebar; geen
             dubbele counter meer hier. -->
        <h1 class="text-2xl font-bold text-gray-900 mb-2">
          {{ store.currentPage?.title ?? '' }}
        </h1>
        <p class="text-sm text-gray-500 mb-6">
          De inhoud van deze stap wordt in een volgende prompt-iteratie
          uitgewerkt.
        </p>

        <div class="rounded-md bg-gray-50 border border-gray-200 p-4 text-sm text-gray-600">
          Foundation OK — deze pagina rendert binnen
          <code class="text-xs bg-white px-1 py-0.5 rounded border border-gray-200">PortalLayout</code>
          en gebruikt de Pinia-store
          <code class="text-xs bg-white px-1 py-0.5 rounded border border-gray-200">useSmartFormStore</code>.
          De volgende prompts vullen de velden, origin-chips en bevestig-acties in.
        </div>
      </div>
    </PWizardShellVertical>

    <SourceSlideOver
      :open="sourceOpen"
      :source-id="activeSourceId"
      :reference="activeReference"
      @close="closeSource"
    />
  </div>
</template>
