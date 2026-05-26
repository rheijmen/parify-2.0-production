<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { mockScenarios } from '@/mock/scenarios'
import type { UserRole } from '@/types'
import { roleLabels, roleDescriptions } from '@/types'
import {
  LayoutDashboard, Users, FileText, UserCheck, FileSignature,
  Calculator, FolderOpen, Inbox, Settings, Shield, SlidersHorizontal,
  Building2, Server, UsersRound, BarChart3, Wand2, HelpCircle,
  Crown, Briefcase, ShieldCheck, ScrollText, PenLine,
} from 'lucide-vue-next'
const router = useRouter()
const auth = useAuthStore()

// Build timestamp injected by Vite at compile time (see vite.config.ts)
declare const __BUILD_TIME__: string
const buildDate = new Date(__BUILD_TIME__)
const buildLabel = buildDate.toLocaleDateString('nl-NL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
}) + ' ' + buildDate.toLocaleTimeString('nl-NL', {
  hour: '2-digit',
  minute: '2-digit',
})

// DEMO GATE: enkel deze scenarios zijn af genoeg om te tonen aan het dev team.
// Andere blijven zichtbaar maar disabled zodat de scope duidelijk is.
const ENABLED_SCENARIO_IDS = new Set<string>([
  // Smart Form-flows (klant en AM-assistent)
  'cu-smart-form',
  'cs-smart-form-inbox',
  'am-dashboard',
  'am-getekend',
  'am-assistent-gather',
  'am-assistent-form',
  'am-assistent-finish',

  // Client demo — 3 states (concept, pending-send, signed)
  'cu-dashboard-concept',
  'cu-dashboard-pending',
  'cu-dashboard-signed',

  // TecqGroep praatstuk: lifecycle springboards (Klant + Karim, fase-aware)
  'am-klant-springboard',
  'am-karim-fase0-klantbreed',
  'am-karim-fase0-basis',
  'am-karim-fase1-mavp',
  'am-karim-fase1-cw',
  'am-karim-fase2-bevestiging',
  'am-karim-fase2-startdatum',
  'am-karim-fase3-dossier',
  'am-karim-fase3-tap',
  'am-karim-fase4-uitdienst',
  'am-karim-fase4-uit',
])

const selectedRole = ref<UserRole | null>('customer-user')

// Volgorde van laag-naar-hoog: dagelijks gebruik bovenaan, platform onderaan.
const roles: UserRole[] = [
  'am',
  'customer-user',
  'customer-admin',
  'customer-signer',
  'team-manager',
  'hr-admin',
  'director',
  'owner',
  'platform-admin',
  'system-admin',
]

function isScenarioEnabled(id: string): boolean {
  return ENABLED_SCENARIO_IDS.has(id)
}

function isRoleEnabled(role: UserRole): boolean {
  return mockScenarios.some(s => s.role === role && ENABLED_SCENARIO_IDS.has(s.id))
}

const roleIcons: Record<UserRole, typeof LayoutDashboard> = {
  am: Users,
  'customer-user': UserCheck,
  'customer-admin': Briefcase,
  'customer-signer': PenLine,
  'team-manager': BarChart3,
  'hr-admin': Settings,
  director: LayoutDashboard,
  owner: Crown,
  'platform-admin': Building2,
  'system-admin': Server,
}

const roleColors: Record<UserRole, string> = {
  am: 'border-primary bg-primary-extralight',
  'customer-user': 'border-success bg-success-light',
  'customer-admin': 'border-success bg-success-light',
  'customer-signer': 'border-success bg-success-light',
  'team-manager': 'border-warning bg-warning-light',
  'hr-admin': 'border-info bg-info-light',
  director: 'border-info bg-info-light',
  owner: 'border-info bg-info-light',
  'platform-admin': 'border-danger bg-danger-light',
  'system-admin': 'border-danger bg-danger-light',
}

const iconMap: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard, Users, FileText, UserCheck, FileSignature,
  Calculator, FolderOpen, Inbox, Settings, Shield, SlidersHorizontal,
  Building2, Server, UsersRound, BarChart3, Wand2, HelpCircle,
  ShieldCheck, ScrollText,
}

const scenariosForRole = computed(() =>
  selectedRole.value
    ? mockScenarios.filter(s => s.role === selectedRole.value)
    : []
)

function selectScenario(scenarioId: string) {
  if (!isScenarioEnabled(scenarioId)) return
  const scenario = mockScenarios.find(s => s.id === scenarioId)
  if (!scenario) return

  auth.login(scenarioId)

  const query = scenario.queryParams ?? {}
  router.push({ path: scenario.route, query })
}

function handleRoleClick(role: UserRole) {
  if (!isRoleEnabled(role)) return
  selectedRole.value = role
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-8 bg-gray-50">
    <!-- Header -->
    <div class="text-center mb-10">
      <img src="/PARIFY_logo_SVG.svg" alt="Parify" class="h-14 mx-auto mb-4" />
      <h1 class="text-2xl font-bold text-gray-900">Parify 2.0 Demo</h1>
      <p class="text-sm text-gray-500 mt-1">Kies een rol en scenario om direct in de applicatie te springen</p>
    </div>

    <div class="w-full max-w-5xl flex gap-8">
      <!-- Left: Role cards -->
      <div class="w-1/2">
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Kies een rol</h2>
        <div class="grid grid-cols-2 gap-2 max-h-[480px] overflow-y-auto pr-1">
          <template v-for="role in roles" :key="role">
            <button
              v-if="isRoleEnabled(role)"
              @click="handleRoleClick(role)"
              :class="[
                'relative p-4 rounded-lg border-2 text-left transition-all',
                selectedRole === role
                  ? roleColors[role] + ' ring-2 ring-primary/30 cursor-pointer'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm cursor-pointer',
              ]"
            >
              <component :is="roleIcons[role]" :size="24" class="text-gray-700 mb-2" />
              <h3 class="text-sm font-semibold text-gray-900">{{ roleLabels[role] }}</h3>
              <p class="text-xs text-gray-500 mt-1 line-clamp-2">{{ roleDescriptions[role] }}</p>
            </button>
          </template>
        </div>
      </div>

      <!-- Right: Scenario cards -->
      <div class="w-1/2">
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
          {{ selectedRole ? `Scenario's voor ${roleLabels[selectedRole]}` : 'Selecteer eerst een rol' }}
        </h2>

        <div v-if="!selectedRole" class="flex items-center justify-center h-64 text-gray-400">
          <p class="text-sm">&larr; Klik op een rol om scenario's te zien</p>
        </div>

        <div v-else class="space-y-2 max-h-[480px] overflow-y-auto pr-1">
          <template v-for="scenario in scenariosForRole" :key="scenario.id">
            <button
              v-if="isScenarioEnabled(scenario.id)"
              @click="selectScenario(scenario.id)"
              class="relative w-full p-4 rounded-lg border border-gray-200 bg-white text-left transition-all group hover:border-primary hover:shadow-sm cursor-pointer"
            >
              <div class="flex items-start gap-3">
                <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors bg-primary-extralight group-hover:bg-primary group-hover:text-white">
                  <component :is="iconMap[scenario.icon] || LayoutDashboard" :size="18" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-sm font-semibold transition-colors text-gray-900 group-hover:text-primary">
                    {{ scenario.label }}
                  </h3>
                  <p class="text-xs text-gray-500 mt-0.5">{{ scenario.description }}</p>
                </div>
              </div>
            </button>
          </template>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-10 text-center">
      <p class="text-xs text-gray-400">
        Parify 2.0 &mdash; Demo Build &mdash; {{ buildLabel }}
      </p>
    </div>
  </div>
</template>
