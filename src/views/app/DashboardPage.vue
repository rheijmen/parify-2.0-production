<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMockDataStore } from '@/stores/mock-data'
import { useSmartFormStore } from '@/stores/smart-form'
import { useUiStore } from '@/stores/ui'
import PKpiCard from '@/components/dashboard/PKpiCard.vue'
import PStatusChart from '@/components/dashboard/PStatusChart.vue'
import PRecentActivityList from '@/components/dashboard/PRecentActivityList.vue'
import PCompanyTag from '@/components/ui/PCompanyTag.vue'
import PButton from '@/components/ui/PButton.vue'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PAvpCreationWizard from '@/components/avp-create/PAvpCreationWizard.vue'
import {
  Users, FileText, UserCheck, AlertTriangle,
  CheckCircle, Plus,
} from 'lucide-vue-next'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const data = useMockDataStore()
const smartForm = useSmartFormStore()
const ui = useUiStore()
const router = useRouter()

// Voor de demo hangt de assistent-route altijd aan ABC Metaal —
// de bestaande Smart Form-mock-data is daarop afgestemd. In productie
// komt het customerId uit de klantkiezer voor de route-keuze.
const DEMO_CLIENT_COMPANY_ID = 'cust-abc-metaal'

const role = computed(() => auth.currentRole)

// ─── AM-dashboard ────────────────────────────────────────────────
//
// Bewust kaal: één lijst van eigen actieve AVP's plus een primary
// CTA. KPI-cards, statusverdeling-chart, klantentabel en hardcoded
// recente-activiteit zijn weggelaten — die voegden in deze fase
// geen signaal toe en leidden af van waar de assistent-route-flow
// straks landt (route-keuze modal achter de '+ Nieuwe AVP'-knop).

// ─── '+ Nieuwe AVP-uitvraag' → unified wizard ────────────────────
//
// Eén modal-wizard handelt alle stappen af: bedrijf kiezen → wie
// vult → (heb je docs) → email-verzending of view-switch naar de
// klantomgeving. Demo gebruikt mock-customers voor de zoekfunctie;
// nieuwe-bedrijf-aanmaak schrijft NIET naar de store (wordt later
// gekoppeld aan de daadwerkelijke customer-create flow).

const wizardOpen = ref(false)

function onNewAvp() {
  wizardOpen.value = true
}

// Klant-vult-route: email is verstuurd in de wizard, hier alleen
// de bevestigings-toast en eventuele dossier-aanmaak (later).
function onKlantVultVerzonden(payload: { companyName: string }) {
  ui.showToast(
    `Tekenverzoek verzonden naar de contactpersoon van ${payload.companyName}.`,
    'success',
  )
}

// AM-route + Nee-opvragen: idem, alleen andere toast-tekst.
function onDocsOpgevraagd(payload: { companyName: string }) {
  ui.showToast(
    `Documentatie-verzoek verzonden naar de contactpersoon van ${payload.companyName}.`,
    'success',
  )
}

// AM-route + Ja-kan-starten + bevestigd: switch naar klantomgeving.
// Voor de demo gebruiken we de hardcoded ABC-Metaal-customer-id
// zodat de bestaande Smart Form mock-data correct laadt; bij een
// nieuw bedrijf zonder mock-data zou een echte aanmaak-flow nodig
// zijn (out of scope voor nu).
function onStartNamensKlant(payload: { companyName: string; companyId: string | null }) {
  const companyId = payload.companyId ?? DEMO_CLIENT_COMPANY_ID
  smartForm.enterAssistentRoute(companyId)
  // AM start in de Gather-fase (upload, CAO, pensioen, analyse) en
  // niet rechtstreeks op /p1. SmartFormGatherPage detecteert
  // flowMode='assistent' en slaat de intro + contactgegevens-stap
  // automatisch over.
  router.push('/portal/smart-form/gather')
}

// ─── Niet-AM dashboards (TM / HR-admin / Owner / Director) ──────
//
// Voorlopig ongewijzigd t.o.v. de eerdere demo-versie. Deze branches
// staan apart voor inhoudelijke focus per rol; ze worden in een
// latere fase opgeschoond zodra de AM-route stabiel is.

const statusSegments = computed(() => [
  { label: 'Getekend', value: data.avps.filter(a => a.status === 'getekend').length, color: 'bg-success' },
  { label: 'In behandeling', value: data.avps.filter(a => a.status === 'in-behandeling').length, color: 'bg-info' },
  { label: 'Uitvraag verstuurd', value: data.avps.filter(a => a.status === 'uitvraag-verstuurd').length, color: 'bg-warning' },
  { label: 'Concept', value: data.avps.filter(a => a.status === 'concept').length, color: 'bg-gray-400' },
  { label: 'Verlopen', value: data.avps.filter(a => a.status === 'verlopen').length, color: 'bg-danger' },
])

const recentActivity = [
  { title: 'AVP getekend', description: 'Leading Installatiemonteur B.V. — AVP v1.0 ondertekend door Pieter Achterberg', time: '2 uur geleden' },
  { title: 'M-AVP aangemaakt', description: 'Harm Dijkstra — Draaier bij Spermo B.V.', time: '4 uur geleden' },
  { title: 'AVP uitvraag verstuurd', description: 'Nolian Industrial Chemicals B.V. — CAO Chemische Industrie', time: 'Gisteren' },
  { title: 'Klant toegevoegd', description: 'Strukton Civiel B.V. — toegewezen aan Lloyd Ovinge', time: '2 dagen geleden' },
  { title: 'CAO update', description: 'CAO Metaal & Techniek — loonsverhoging 3,5% per 1 juli 2026', time: '4 dagen geleden' },
]

const topCustomers = computed(() =>
  data.customers
    .filter(c => c.status === 'actief')
    .slice(0, 8)
    .map(c => ({
      ...c,
      avpCount: data.avps.filter(a => a.customerId === c.id).length,
      mavpCount: data.mavps.filter(m => m.customerId === c.id).length,
    }))
)

const openActions = computed(() => {
  const items: Array<{ label: string, detail: string, urgency: 'high' | 'medium' | 'low', route: string }> = []
  data.avps.filter(a => a.status === 'verlopen').forEach(a => {
    items.push({ label: `AVP verlopen: ${a.customerName}`, detail: `Versie ${a.version} — verlopen ${a.expiresAt}`, urgency: 'high', route: '/app/avp-uitvraag' })
  })
  data.avps.filter(a => a.status === 'uitvraag-verstuurd').forEach(a => {
    items.push({ label: `Wacht op reactie: ${a.customerName}`, detail: `AVP uitvraag verstuurd ${a.createdAt}`, urgency: 'medium', route: '/app/avp-uitvraag' })
  })
  data.mavps.filter(m => m.status === 'wacht-op-bevestiging').forEach(m => {
    items.push({ label: `M-AVP bevestiging: ${m.workerName}`, detail: `${m.customerName} — ${m.workerFunction}`, urgency: 'medium', route: '/app/mavp-uitvraag' })
  })
  return items.slice(0, 8)
})
</script>

<template>
  <div>
    <!-- ── AM Dashboard (WIP — alleen entry-CTA voor demo) ─────────
         Inhoud is bewust minimaal: het portfolio-dashboard zelf is
         nog geen onderdeel van de demo. Enige werkende affordance
         is de '+ Nieuwe AVP'-knop die de assistent-route opent.
         Reviewers zien direct wat wél en wat (nog) niet werkt. -->
    <div v-if="role === 'am'">
      <PPageHeader
        title="Dashboard"
        :subtitle="`Welkom terug, ${auth.displayName}`"
      >
        <template #actions>
          <PButton variant="primary" @click="onNewAvp">
            <Plus :size="16" class="mr-1" /> Nieuwe AVP
          </PButton>
        </template>
      </PPageHeader>

      <div
        class="bg-white rounded-xl border border-dashed border-gray-300 p-10 text-center"
      >
        <p class="text-sm font-medium text-gray-700 mb-1">
          AM-dashboard — work in progress
        </p>
        <p class="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
          Het portfolio-overzicht (KPI's, openstaande acties,
          klantenlijst) komt na deze demo. Gebruik
          <strong class="text-gray-700">+ Nieuwe AVP</strong> rechtsboven
          om de assistent-route te starten.
        </p>
      </div>
    </div>

    <!-- ── TM / HR-admin / Owner Dashboard (legacy demo-build) ──── -->
    <div v-else-if="role === 'team-manager' || role === 'hr-admin' || role === 'owner'">
      <PPageHeader
        title="Dashboard"
        :subtitle="`Welkom terug, ${auth.displayName}`"
      />

      <!-- KPI Cards -->
      <div class="grid grid-cols-4 gap-4 mb-8">
        <PKpiCard title="Actieve klanten" :value="data.stats.activeCustomers" :change="8" change-direction="up" :icon="Users" color="primary" />
        <PKpiCard title="Actieve AVPs" :value="data.stats.activeAvps" :change="12" change-direction="up" :icon="FileText" color="success" />
        <PKpiCard title="Open M-AVPs" :value="data.stats.pendingMavps" :icon="UserCheck" color="warning" />
        <PKpiCard title="Verlopen AVPs" :value="data.stats.overdueAvps" :icon="AlertTriangle" color="danger" />
      </div>

      <!-- Status chart -->
      <div class="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h3 class="text-sm font-semibold text-gray-900 mb-4">AVP Statusverdeling</h3>
        <PStatusChart :segments="statusSegments" />
      </div>

      <!-- Two columns -->
      <div class="grid grid-cols-2 gap-6 mb-8">
        <!-- Clients -->
        <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-900">Alle klanten</h3>
            <PButton variant="ghost" @click="router.push('/app/klantbeheer')">Bekijk alle</PButton>
          </div>
          <div class="overflow-x-auto">
          <table class="w-full">
            <tbody>
              <tr v-for="c in topCustomers" :key="c.id" class="border-b border-gray-50 hover:bg-gray-50 cursor-pointer" @click="router.push('/app/klantbeheer')">
                <td class="px-4 py-3">
                  <span class="text-sm font-medium text-gray-900">{{ c.name }}</span>
                </td>
                <td class="px-4 py-3">
                  <PCompanyTag :company="c.company">{{ c.company === 'maintec' ? 'Maintec' : 'Tecforce' }}</PCompanyTag>
                </td>
                <td class="px-4 py-3 text-right">
                  <span class="text-xs text-gray-500">{{ c.avpCount }} AVP · {{ c.mavpCount }} M-AVP</span>
                </td>
              </tr>
            </tbody>
          </table>
          </div>
        </div>

        <!-- Open actions -->
        <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-100">
            <h3 class="text-sm font-semibold text-gray-900">Openstaande acties</h3>
          </div>
          <div class="divide-y divide-gray-50">
            <div v-for="(action, i) in openActions" :key="i" class="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-start gap-3" @click="router.push(action.route)">
              <div :class="['w-2 h-2 rounded-full mt-1.5 shrink-0', action.urgency === 'high' ? 'bg-danger' : action.urgency === 'medium' ? 'bg-warning' : 'bg-info']" />
              <div class="min-w-0">
                <p class="text-sm font-medium text-gray-900">{{ action.label }}</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ action.detail }}</p>
              </div>
            </div>
            <div v-if="openActions.length === 0" class="px-4 py-8 text-center text-sm text-gray-400">Geen openstaande acties</div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-lg border border-gray-200 p-6">
        <h3 class="text-sm font-semibold text-gray-900 mb-4">Recente activiteit</h3>
        <PRecentActivityList :items="recentActivity" />
      </div>
    </div>

    <!-- Director Dashboard -->
    <div v-else-if="role === 'director'">
      <PPageHeader
        title="Strategisch overzicht"
        subtitle="Compliance dashboard — read-only"
      />
      <div class="grid grid-cols-4 gap-4 mb-8">
        <PKpiCard title="Totaal klanten" :value="data.stats.totalCustomers" :icon="Users" color="primary" />
        <PKpiCard title="Compliance %" :value="'87%'" :change="3" change-direction="up" :icon="CheckCircle" color="success" />
        <PKpiCard title="Actieve AVPs" :value="data.stats.activeAvps" :icon="FileText" color="info" />
        <PKpiCard title="Risico items" :value="data.stats.overdueAvps + data.stats.pendingMavps" :icon="AlertTriangle" color="danger" />
      </div>
      <div class="grid grid-cols-2 gap-6">
        <div class="bg-white rounded-lg border border-gray-200 p-6">
          <h3 class="text-sm font-semibold text-gray-900 mb-4">AVP Statusverdeling</h3>
          <PStatusChart :segments="statusSegments" />
        </div>
        <div class="bg-white rounded-lg border border-gray-200 p-6">
          <h3 class="text-sm font-semibold text-gray-900 mb-4">Recente activiteit</h3>
          <PRecentActivityList :items="recentActivity.slice(0, 3)" />
        </div>
      </div>
    </div>

    <!-- Eén unified wizard die alle AVP-aanmaak-stappen afhandelt:
         bedrijf kiezen → wie vult → (heb je docs) → email/switch.
         Vervangt de losse PRouteChoiceModal, PDocsCheckModal,
         PNamensKlantConfirmModal en PEmailTemplateModal in deze flow. -->
    <PAvpCreationWizard
      :open="wizardOpen"
      @close="wizardOpen = false"
      @klant-vult-verzonden="onKlantVultVerzonden"
      @docs-opgevraagd="onDocsOpgevraagd"
      @start-namens-klant="onStartNamensKlant"
    />
  </div>
</template>
