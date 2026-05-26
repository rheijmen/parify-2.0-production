<script setup lang="ts">
/**
 * DevJumpPanel — floating dev shortcut panel.
 *
 * Springt direct naar elke Smart Form pagina (en een paar andere
 * portal-routes) zonder de hele gather-flow door te lopen. Bij klik:
 *   - `store.completeGather()` zodat de SmartFormPageRouter-gate niet
 *     terug-redirect naar /gather
 *   - navigatie naar de gewenste route
 *
 * Zichtbaarheid:
 *   - dev (`npm run dev`) → altijd zichtbaar
 *   - Vercel preview/prod (`*.vercel.app`) → alleen als de gebruiker
 *     zich expliciet als developer heeft geactiveerd:
 *       a) URL bevat `?dev=1` (zet automatisch een localStorage-flag)
 *       b) localStorage-flag `parify-dev-jump` staat op `'1'`
 *   - Custom production domain → altijd verborgen
 *
 * Hierdoor zien anonieme bezoekers (zoals klanten via shareable
 * comment-link) het paneel niet, terwijl jij na één keer `?dev=1`
 * bezoeken altijd toegang hebt in jouw browser.
 *
 * Toggle met `Cmd+Shift+D` (of `Ctrl+Shift+D` op Windows/Linux).
 * "Verberg permanent" wist de localStorage-flag.
 */
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSmartFormStore } from '@/stores/smart-form'
import { useMockDataStore } from '@/stores/mock-data'
import { pageDefinitions } from '@/mock/page-definitions'

const router = useRouter()
const store = useSmartFormStore()
const mockStore = useMockDataStore()

const DEV_FLAG_KEY = 'parify-dev-jump'

const isVisibleEnv = computed(() => {
  // Lokaal altijd zichtbaar.
  if (import.meta.env.DEV) return true
  if (typeof window === 'undefined') return false

  // Productie: alleen op vercel.app-hosts (niet op custom domains).
  const isVercelHost = window.location.hostname.endsWith('.vercel.app')
  if (!isVercelHost) return false

  // ?dev=1 in URL → flag persistent zetten zodat 't ook bij volgende
  // bezoeken zichtbaar blijft, zonder dat je de URL hoeft te onthouden.
  const params = new URLSearchParams(window.location.search)
  if (params.get('dev') === '1') {
    try {
      window.localStorage.setItem(DEV_FLAG_KEY, '1')
    } catch {
      // Safari private mode ed. — gewoon negeren, paneel toont alsnog
      // voor deze sessie via de URL-check.
    }
    return true
  }

  // Anders alleen tonen als de flag al is gezet in een vorig bezoek.
  try {
    return window.localStorage.getItem(DEV_FLAG_KEY) === '1'
  } catch {
    return false
  }
})

function disablePermanently() {
  try {
    window.localStorage.removeItem(DEV_FLAG_KEY)
  } catch {
    /* noop */
  }
  // Reload zonder ?dev=1 zodat de check opnieuw evalueert en false geeft.
  const url = new URL(window.location.href)
  url.searchParams.delete('dev')
  window.location.assign(url.toString())
}

const isOpen = ref(false)

// Lijst van Smart Form-stap-ids volgt automatisch het aantal
// pageDefinitions — voorkomt dat een dev-shortcut nog naar een
// verwijderde pagina (bv. de oude p16) blijft verwijzen.
const smartFormPages = pageDefinitions.map((p) => p.id)

const otherRoutes: { label: string; path: string }[] = [
  { label: 'Dashboard', path: '/portal/dashboard' },
  { label: 'AVP-rapport', path: '/portal/smart-form/report' },
  { label: 'Dossiercentrum', path: '/portal/dossiercentrum' },
]

function enterKlantGather() {
  store.resetDemo()
  // flowMode is al 'klant' na resetDemo
  router.push('/portal/smart-form/gather')
}

function jumpToSmartFormPage(pageId: number) {
  // Zet flowMode op 'klant' zodat de klant-view wordt getoond
  // (niet de AM assistent-view met oranje banner).
  store.flowMode = 'klant'
  store.completeGather()
  router.push(`/portal/smart-form/p${pageId}`)
}

function jumpTo(path: string) {
  store.completeGather()
  router.push(path)
}

// ─── AM Assistent-route shortcuts ─────────────────────────────────
//
// Geven reviewers één klik om in elke fase van de assistent-flow te
// landen, met alle benodigde state-flags goed gezet. Hardcoded op
// ABC Metaal omdat dat de demo-klant van de Smart Form-mock-data is.

const AM_DEMO_CLIENT_ID = 'cust-abc-metaal'

function enterAmDashboard() {
  store.resetDemo()
  router.push('/app/dashboard')
}

function enterAmAssistentGather() {
  store.resetDemo()
  store.enterAssistentRoute(AM_DEMO_CLIENT_ID)
  // Nieuwe unified flow: AM gebruikt dezelfde /portal/smart-form/*
  // routes als de klant. PortalLayout detecteert flowMode='assistent'
  // en toont de oranje banner + customer-sidebar + klantnaam.
  router.push('/portal/smart-form/gather')
}

function enterAmAssistentForm() {
  store.resetDemo()
  store.enterAssistentRoute(AM_DEMO_CLIENT_ID)
  store.completeGather()
  router.push('/portal/smart-form/p1')
}

function enterAmAssistentReport() {
  store.resetDemo()
  store.enterAssistentRoute(AM_DEMO_CLIENT_ID)
  store.completeGather()
  // AvpReportPage toont in assistent-modus een vereenvoudigd
  // "AVP voltooid"-eindscherm met "Terug naar TecqGroep"-knop
  // (geen 3-kaarten-tekenkeuze meer; die verhuisde naar het dossier).
  router.push('/portal/smart-form/report')
}

function resetState() {
  store.resetDemo()
  // Hard reload zodat alle component-local state ook schoon is.
  window.location.assign('/portal/smart-form/gather')
}

function onKeydown(event: KeyboardEvent) {
  // Cmd+Shift+D (Mac) / Ctrl+Shift+D (Win/Linux)
  const isToggleCombo =
    event.shiftKey &&
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === 'd'
  if (isToggleCombo) {
    event.preventDefault()
    isOpen.value = !isOpen.value
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div v-if="isVisibleEnv" class="dev-jump-root">
    <!-- Tab om paneel te heropenen wanneer collapsed. -->
    <button
      v-if="!isOpen"
      type="button"
      class="dev-jump-tab"
      title="Dev Jump openen (Cmd+Shift+D)"
      @click="isOpen = true"
    >
      ⚙ Dev
    </button>

    <div v-else class="dev-jump-panel">
      <div class="dev-jump-header">
        <span class="dev-jump-title">Dev Jump</span>
        <button
          type="button"
          class="dev-jump-close"
          title="Verberg (Cmd+Shift+D)"
          @click="isOpen = false"
        >
          ×
        </button>
      </div>

      <div class="dev-jump-section-label">Klant vult zelf in</div>
      <div class="dev-jump-list">
        <button
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="enterKlantGather"
        >
          Gather (start)
        </button>
      </div>
      <div class="dev-jump-grid" style="margin-top: 4px;">
        <button
          v-for="id in smartFormPages"
          :key="id"
          type="button"
          class="dev-jump-btn"
          @click="jumpToSmartFormPage(id)"
        >
          p{{ id }}
        </button>
      </div>

      <div class="dev-jump-section-label">AM Assistent-route</div>
      <div class="dev-jump-list">
        <button
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="enterAmDashboard"
        >
          AM Dashboard
        </button>
        <button
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="enterAmAssistentGather"
        >
          Assistent · Gather
        </button>
        <button
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="enterAmAssistentForm"
        >
          Assistent · Smart Form (p1)
        </button>
        <button
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="enterAmAssistentReport"
        >
          Assistent · Eindscherm (rapport)
        </button>
      </div>

      <div class="dev-jump-section-label">Andere</div>
      <div class="dev-jump-list">
        <button
          v-for="route in otherRoutes"
          :key="route.path"
          type="button"
          class="dev-jump-btn dev-jump-btn--wide"
          @click="jumpTo(route.path)"
        >
          {{ route.label }}
        </button>
      </div>

      <div class="dev-jump-section-label">Medewerkers Demo</div>
      <div class="dev-jump-scenario-row">
        <button
          type="button"
          :class="['dev-jump-btn', 'dev-jump-btn--scenario', mockStore.demoScenario === 'A4' && 'dev-jump-btn--active']"
          @click="mockStore.setDemoScenario('A4')"
        >
          A4 (Default)
        </button>
        <button
          type="button"
          :class="['dev-jump-btn', 'dev-jump-btn--scenario', mockStore.demoScenario === 'B3' && 'dev-jump-btn--active']"
          @click="mockStore.setDemoScenario('B3')"
        >
          B3 (Major)
        </button>
      </div>

      <button
        type="button"
        class="dev-jump-reset"
        title="Wis store en ga terug naar gather"
        @click="resetState"
      >
        ↻ Reset state
      </button>

      <button
        type="button"
        class="dev-jump-disable"
        title="Wist de developer-flag uit deze browser. Daarna alleen weer terug via ?dev=1 in de URL."
        @click="disablePermanently"
      >
        Verberg permanent (deze browser)
      </button>
    </div>
  </div>
</template>

<style scoped>
.dev-jump-root {
  position: fixed;
  bottom: 12px;
  left: 12px;
  z-index: 99999;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

.dev-jump-tab {
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  background: rgba(17, 24, 39, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
.dev-jump-tab:hover {
  background: rgba(17, 24, 39, 0.95);
}

.dev-jump-panel {
  width: 240px;
  padding: 10px;
  background: rgba(17, 24, 39, 0.92);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
}

.dev-jump-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.dev-jump-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #d1d5db;
}
.dev-jump-close {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
  color: #9ca3af;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.dev-jump-close:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.dev-jump-section-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #9ca3af;
  margin: 6px 0 4px;
}

.dev-jump-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
.dev-jump-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dev-jump-btn {
  padding: 6px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #f3f4f6;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 5px;
  cursor: pointer;
  text-align: center;
  transition: background 80ms ease;
}
.dev-jump-btn:hover {
  background: rgba(99, 102, 241, 0.45);
  border-color: rgba(99, 102, 241, 0.6);
}
.dev-jump-btn--wide {
  text-align: left;
}

.dev-jump-reset {
  margin-top: 10px;
  width: 100%;
  padding: 6px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #fecaca;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 5px;
  cursor: pointer;
}
.dev-jump-reset:hover {
  background: rgba(239, 68, 68, 0.22);
  color: #fff;
}

.dev-jump-disable {
  margin-top: 6px;
  width: 100%;
  padding: 6px 8px;
  font-size: 10px;
  font-weight: 500;
  color: #9ca3af;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  cursor: pointer;
}
.dev-jump-disable:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
}

.dev-jump-scenario-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
}
.dev-jump-btn--scenario {
  text-align: center;
}
.dev-jump-btn--active {
  background: rgba(99, 102, 241, 0.5);
  border-color: rgba(99, 102, 241, 0.7);
  color: #fff;
}
</style>
