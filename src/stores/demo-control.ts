import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAuthStore } from './auth'
import { mockUsers, DEFAULT_DEMO_USER } from '@/mock/users'
import type { UserRole } from '@/types'
import type { Router, RouteLocationNormalizedLoaded } from 'vue-router'

export type Environment = 'customer' | 'internal'
export type Role =
  | 'customer-user'
  | 'customer-admin'
  | 'customer-signer'
  | 'am'
  | 'team-manager'
  | 'hr-admin'
  | 'director'

export type Scenario =
  // Customer scenarios (per docs/2026-05-26-inlener-demo-scenarios.md)
  | 'avp-request-open'
  | 'avp-ready-for-signing'
  | 'signer-action'
  | 'avp-signed'
  | 'mavps-open'
  | 'karim-mavp-signed'         // NEW: Karim's M-AVP signed
  | 'karim-start-placement'      // NEW: Karim starts placement
  | 'karim-placement-active'     // NEW: Karim's placement is active
  | 'karim-end-placement'        // NEW: Karim's placement ending
  | 'document-under-review'
  | 'all-clear'
  // Internal scenarios
  | 'am-assisted'
  | 'cao-change'
  | 'hr-review'
  | 'tm-fiat'
  | 'cw-mapping'

// Default values
const DEFAULT_ENV: Environment = 'customer'
const DEFAULT_ROLE: Record<Environment, Role> = {
  customer: 'customer-user',
  internal: 'am',
}
const DEFAULT_SCENARIO: Scenario = 'avp-request-open'

/**
 * Demo Control Store — centralized demo context
 * 
 * IMPORTANT: This store does NOT use useRoute/useRouter at definition time.
 * Instead, router is injected lazily via initialize() from components.
 */
export const useDemoControlStore = defineStore('demo-control', () => {
  // State - initialized with defaults, updated via initialize()
  const environment = ref<Environment>(DEFAULT_ENV)
  const role = ref<Role>(DEFAULT_ROLE[DEFAULT_ENV])
  const scenario = ref<Scenario>(DEFAULT_SCENARIO)
  const isDemoBarOpen = ref(false)
  const isInitialized = ref(false)

  // Lazy router reference - set via initialize()
  let _router: Router | null = null
  let _route: RouteLocationNormalizedLoaded | null = null

  // Roles per environment
  const customerRoles: Role[] = ['customer-user', 'customer-admin', 'customer-signer']
  const internalRoles: Role[] = ['am', 'team-manager', 'hr-admin', 'director']

  const availableRoles = computed(() => {
    return environment.value === 'customer' ? customerRoles : internalRoles
  })

  // Scenarios per environment
  const customerScenarios: Scenario[] = [
    'avp-request-open',
    'avp-ready-for-signing',
    'signer-action',
    'avp-signed',
    'mavps-open',
    'karim-mavp-signed',
    'karim-start-placement',
    'karim-placement-active',
    'karim-end-placement',
    'document-under-review',
    'all-clear',
  ]
  const internalScenarios: Scenario[] = [
    'am-assisted',
    'cao-change',
    'hr-review',
    'tm-fiat',
    'cw-mapping',
    'all-clear',
  ]

  const availableScenarios = computed(() => {
    return environment.value === 'customer' ? customerScenarios : internalScenarios
  })

  // Labels
  const environmentLabel = computed(() => {
    return environment.value === 'customer' ? 'Customer environment' : 'TecqGroep internal'
  })

  const roleLabels: Record<Role, string> = {
    'customer-user': 'Customer user',
    'customer-admin': 'Customer admin',
    'customer-signer': 'Signing authority',
    'am': 'Account manager',
    'team-manager': 'Team manager',
    'hr-admin': 'HR admin',
    director: 'Director',
  }

  const roleLabel = computed(() => roleLabels[role.value] || role.value)

  const scenarioLabels: Record<Scenario, string> = {
    'avp-request-open': 'AVP request open',
    'avp-ready-for-signing': 'AVP ready for signing',
    'signer-action': 'Signer action',
    'avp-signed': 'AVP signed',
    'mavps-open': 'M-AVPs open',
    'karim-mavp-signed': 'Karim M-AVP signed',
    'karim-start-placement': 'Karim start placement',
    'karim-placement-active': 'Karim placement active',
    'karim-end-placement': 'Karim end placement',
    'document-under-review': 'Document under review',
    'all-clear': 'All clear',
    'am-assisted': 'AM Assisted',
    'cao-change': 'CAO change',
    'hr-review': 'HR review',
    'tm-fiat': 'TM fiat',
    'cw-mapping': 'CW mapping',
  }

  const scenarioDescriptions: Record<Scenario, string> = {
    'avp-request-open': 'M-AVPs are not available until the AVP is signed.',
    'avp-ready-for-signing': 'The AVP is ready for Tonnie van Dijk to sign.',
    'signer-action': 'Tonnie sees the signing request.',
    'avp-signed': 'AVP is signed and active. M-AVPs available.',
    'mavps-open': 'M-AVPs with different statuses.',
    'karim-mavp-signed': 'Karim\'s M-AVP is signed. Shows placement context.',
    'karim-start-placement': 'Karim\'s placement is starting on 2026-02-01.',
    'karim-placement-active': 'Karim\'s placement is active (38 hours/week).',
    'karim-end-placement': 'Karim\'s placement is ending.',
    'document-under-review': 'Customer document under review.',
    'all-clear': 'No pending actions.',
    'am-assisted': 'AM fills in AVP on behalf of customer.',
    'cao-change': 'CAO updates require review.',
    'hr-review': 'HR Admin review needed.',
    'tm-fiat': 'TM approval required.',
    'cw-mapping': 'CW mapping in progress.',
  }

  const scenarioLabel = computed(() => scenarioLabels[scenario.value] || scenario.value)
  const scenarioDescription = computed(() => scenarioDescriptions[scenario.value] || '')

  const collapsedLabel = computed(() => {
    return `${environmentLabel.value} · ${roleLabel.value} · ${scenarioLabel.value}`
  })

  // Get user for current role
  const currentDemoUser = computed(() => {
    const roleMap: Record<Role, UserRole> = {
      'customer-user': 'customer-user',
      'customer-admin': 'customer-admin',
      'customer-signer': 'customer-signer',
      'am': 'am',
      'team-manager': 'team-manager',
      'hr-admin': 'hr-admin',
      'director': 'director',
    }
    const userRole = roleMap[role.value]
    return mockUsers.find(u => u.role === userRole) ?? DEFAULT_DEMO_USER
  })

  /**
   * Initialize demo state - MUST be called from a component with router context
   */
  function initialize(router: Router, route: RouteLocationNormalizedLoaded) {
    if (isInitialized.value) return

    _router = router
    _route = route

    // Read from URL params
    const urlEnv = route.query.env as Environment
    const urlRole = route.query.role as Role
    const urlScenario = route.query.scenario as Scenario

    if (urlEnv && (urlEnv === 'customer' || urlEnv === 'internal')) {
      environment.value = urlEnv
    }
    if (urlRole) {
      role.value = urlRole
    }
    if (urlScenario) {
      scenario.value = urlScenario
    }

    // Login the user
    const authStore = useAuthStore()
    authStore.currentUser = currentDemoUser.value
    authStore.isAuthenticated = true

    isInitialized.value = true
  }

  function setEnvironment(env: Environment) {
    environment.value = env
    role.value = DEFAULT_ROLE[env]
    scenario.value = DEFAULT_SCENARIO
    applyDemoState()
  }

  function setRole(newRole: Role) {
    role.value = newRole
    applyDemoState()
  }

  function setScenario(newScenario: Scenario) {
    scenario.value = newScenario
    // Don't navigate - user stays on current page
    const authStore = useAuthStore()
    authStore.currentUser = currentDemoUser.value
    authStore.isAuthenticated = true
    syncUrlParams()
  }

  function applyDemoState() {
    const authStore = useAuthStore()
    authStore.currentUser = currentDemoUser.value
    authStore.isAuthenticated = true
    syncUrlParams()
    navigateForScenario()
  }

  function navigateForScenario() {
    if (!_router || !_route) return

    const currentPath = _route.path
    const isCustomerPath = currentPath.startsWith('/portal')
    const isInternalPath = currentPath.startsWith('/app')

    if (scenario.value === 'am-assisted' && environment.value === 'internal') {
      _router.push('/app/avp-assistent/gather')
      return
    }

    // Only redirect if user is on wrong environment path
    // Stay on current page when just switching scenario
    if (environment.value === 'customer' && isInternalPath) {
      _router.push('/portal/inbox')
    } else if (environment.value === 'internal' && isCustomerPath) {
      _router.push('/app/dashboard')
    }
  }

  function toggleDemoBar() {
    isDemoBarOpen.value = !isDemoBarOpen.value
  }

  function closeDemoBar() {
    isDemoBarOpen.value = false
  }

  function syncUrlParams() {
    if (!_router || !_route) return

    const query = {
      ..._route.query,
      env: environment.value,
      role: role.value,
      scenario: scenario.value,
    }
    _router.replace({ query })
  }

  function refreshDemo() {
    window.location.reload()
  }

  return {
    environment,
    role,
    scenario,
    isDemoBarOpen,
    isInitialized,
    availableRoles,
    availableScenarios,
    environmentLabel,
    roleLabel,
    scenarioLabel,
    scenarioDescription,
    collapsedLabel,
    currentDemoUser,
    initialize,
    setEnvironment,
    setRole,
    setScenario,
    toggleDemoBar,
    closeDemoBar,
    applyDemoState,
    syncUrlParams,
    refreshDemo,
  }
})
