import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { User, UserRole, SidebarSection } from '@/types'
import { rolePermissions, STAFF_ROLES, CUSTOMER_ROLES } from '@/types'
import { mockUsers } from '@/mock/users'
import { mockScenarios } from '@/mock/scenarios'
import {
  Users, FileText, UserCheck, FileSignature, Calculator,
  FolderOpen, HelpCircle, Settings, Shield, LayoutDashboard,
  Building2, Server, UsersRound, ShieldCheck, ScrollText,
  SlidersHorizontal, Database,
} from 'lucide-vue-next'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(null)
  const isAuthenticated = ref(false)
  const currentScenario = ref<any>(null)

  const currentRole = computed<UserRole | null>(() => currentUser.value?.role ?? null)
  const permissions = computed(() => currentRole.value ? rolePermissions[currentRole.value] : null)
  const displayName = computed(() => currentUser.value?.name ?? '')
  const initials = computed(() => currentUser.value?.initials ?? '')

  /**
   * Sidebar wordt rol-gericht opgebouwd. De `/app`-rollen (Owner /
   * Directie / HR Admin / Team Manager / AM) delen één basis-set
   * "Overzicht"-items; alleen de "Beheer"-sectie verschilt per rol.
   *
   * Volgorde van rechten (Roles & Rights §5):
   *   - Verzekeringsmonitor — Team Manager, HR Admin, Directie, Owner
   *   - Override-goedkeuringen — Team Manager, HR Admin
   *   - Gebruikersbeheer — HR Admin
   *   - Audit trail — HR Admin, Directie, Owner
   *   - Instellingen — HR Admin
   */
  const sidebarSections = computed<SidebarSection[]>(() => {
    if (!currentRole.value) return []
    const role = currentRole.value

    // /app — alle interne TecqGroep-rollen
    if (STAFF_ROLES.includes(role)) {
      const overzicht = {
        title: 'Overzicht',
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, route: '/app/dashboard' },
          { label: 'Klantbeheer', icon: Users, route: '/app/klantbeheer' },
          { label: 'AVP uitvraag', icon: FileText, route: '/app/avp-uitvraag' },
          { label: 'M-AVP uitvraag', icon: UserCheck, route: '/app/mavp-uitvraag' },
          { label: 'Getekende AVP / M-AVP\'s', icon: FileSignature, route: '/app/getekend' },
          { label: 'Componentenwijzer', icon: Calculator, route: '/app/componentenwijzer' },
          { label: 'AV documentatie klant', icon: FolderOpen, route: '/app/documenten' },
          { label: 'Help', icon: HelpCircle, route: '/app/help' },
        ],
      }

      const beheerItems: SidebarSection['items'] = []

      // Verzekeringsmonitor — Team Manager, HR Admin, Directie, Owner
      if (role === 'team-manager' || role === 'hr-admin' || role === 'director' || role === 'owner') {
        beheerItems.push({ label: 'Verzekeringsmonitor', icon: Shield, route: '/app/verzekeringen' })
      }

      // Override-goedkeuringen — Team Manager, HR Admin
      if (role === 'team-manager' || role === 'hr-admin') {
        beheerItems.push({ label: 'Override-goedkeuringen', icon: ShieldCheck, route: '/app/override-approvals' })
      }

      // Gebruikersbeheer — HR Admin
      if (role === 'hr-admin') {
        beheerItems.push({ label: 'Gebruikersbeheer', icon: Settings, route: '/app/gebruikersbeheer' })
      }

      // Audit trail — HR Admin, Directie, Owner
      if (role === 'hr-admin' || role === 'director' || role === 'owner') {
        beheerItems.push({ label: 'Audit trail', icon: ScrollText, route: '/app/audit-trail' })
      }

      // Instellingen — HR Admin
      if (role === 'hr-admin') {
        beheerItems.push({ label: 'Instellingen', icon: SlidersHorizontal, route: '/app/instellingen' })
      }

      return beheerItems.length > 0
        ? [overzicht, { title: 'Beheer', items: beheerItems }]
        : [overzicht]
    }

    // /portal — alle drie klant-sub-rollen
    if (CUSTOMER_ROLES.includes(role)) {
      const sections: SidebarSection[] = [
        {
          title: 'Overzicht',
          items: [
            { label: 'Inbox', icon: LayoutDashboard, route: '/portal/dashboard' },
            { label: 'Arbeidsvoorwaardenprofiel', icon: FileText, route: '/portal/avp' },
            { label: 'Medewerkers', icon: Users, route: '/portal/medewerkers' },
          ],
        },
        {
          title: 'Documenten',
          items: [
            { label: 'Dossiercentrum', icon: FolderOpen, route: '/portal/dossiercentrum' },
          ],
        },
      ]

      // Organisatie — alleen Customer Admin
      if (role === 'customer-admin') {
        sections.push({
          title: 'Organisatie',
          items: [
            { label: 'Contactpersonen', icon: Settings, route: '/portal/contactpersonen' },
          ],
        })
      }

      sections.push({
        title: '',
        items: [
          { label: 'Help & Contact', icon: HelpCircle, route: '/portal/help' },
        ],
      })

      return sections
    }

    // /platform-admin
    if (role === 'platform-admin') {
      return [
        {
          title: 'Platform',
          items: [
            { label: 'Tenants', icon: Building2, route: '/platform-admin/tenants' },
            { label: 'Configuratie', icon: Server, route: '/platform-admin/configuratie' },
            { label: 'Gebruikers', icon: UsersRound, route: '/platform-admin/users' },
          ],
        },
      ]
    }

    if (role === 'system-admin') {
      return [
        {
          title: 'Platform',
          items: [
            { label: 'Configuratie', icon: Server, route: '/platform-admin/configuratie' },
            { label: 'Base values', icon: Database, route: '/platform-admin/base-values' },
            { label: 'Integraties', icon: Server, route: '/platform-admin/integraties' },
          ],
        },
      ]
    }

    return []
  })

  function login(scenarioId: string) {
    const scenario = mockScenarios.find(s => s.id === scenarioId)
    if (!scenario) return

    // Pinned user heeft voorrang: zo kan een demo-scenario aan een
    // specifieke persona hangen (bv. Susanna bij ABC Metaal) zonder
    // afhankelijk te zijn van de volgorde in mockUsers.
    let user = scenario.userId
      ? mockUsers.find(u => u.id === scenario.userId)
      : undefined
    if (!user) {
      const roleUsers = mockUsers.filter(u => u.role === scenario.role)
      user = roleUsers[0] ?? mockUsers[0]
    }
    currentUser.value = user
    currentScenario.value = scenario
    isAuthenticated.value = true
  }

  function loginAsRole(role: UserRole) {
    const user = mockUsers.find(u => u.role === role)
    if (user) {
      currentUser.value = user
      isAuthenticated.value = true
    }
  }

  function logout() {
    currentUser.value = null
    isAuthenticated.value = false
  }

  return {
    currentUser,
    currentRole,
    currentScenario,
    isAuthenticated,
    permissions,
    displayName,
    initials,
    sidebarSections,
    login,
    loginAsRole,
    logout,
  }
})
