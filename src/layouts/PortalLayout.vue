<script setup lang="ts">
import PMinWidthGuard from '@/components/layout/PMinWidthGuard.vue'
import PSidebar from '@/components/layout/PSidebar.vue'
import PTopbar from '@/components/layout/PTopbar.vue'
import PFooter from '@/components/layout/PFooter.vue'
import PAssistentBanner from '@/components/layout/PAssistentBanner.vue'
import PToastContainer from '@/components/ui/PToastContainer.vue'
import PDocumentUploadModal from '@/components/modals/PDocumentUploadModal.vue'
import PProfileModal from '@/components/modals/PProfileModal.vue'
import PSearchModal from '@/components/modals/PSearchModal.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useMockDataStore } from '@/stores/mock-data'
import { useSmartFormStore } from '@/stores/smart-form'
import { useClientDemoStore } from '@/stores/client-demo'
import { useRouter } from 'vue-router'
import { roleLabels, type SidebarSection } from '@/types'
import {
  Inbox,
  FileText,
  Users,
  FileCheck,
  Upload,
  FolderOpen,
  UserCog,
  HelpCircle,
  Search,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'

const auth = useAuthStore()
const ui = useUiStore()
const data = useMockDataStore()
const smartForm = useSmartFormStore()
const clientDemo = useClientDemoStore()
const router = useRouter()

// Profile modal state
const profileModalOpen = ref(false)

// Search modal state
const searchModalOpen = ref(false)

// Detecteer assistent-modus: AM vult namens klant. PortalLayout krijgt
// dan de oranje banner + customer-sidebar zodat de AM exact ziet wat
// de klant zou zien.
const isAssistentMode = computed(
  () => auth.currentRole === 'am' && smartForm.flowMode === 'assistent',
)

// Klantnaam — in assistent-modus uit smartForm.clientCompanyId, anders
// uit de ingelogde customer-user's organisatie.
const customerName = computed(() => {
  if (isAssistentMode.value && smartForm.clientCompanyId) {
    const match = data.customers.find(c => c.id === smartForm.clientCompanyId)
    if (match) return match.name
  }
  const orgId = auth.currentUser?.customerOrgId
  if (orgId) {
    const match = data.customers.find(c => c.id === orgId)
    if (match) return match.name
  }
  return data.customers[0]?.name ?? 'Klantportaal'
})

// Sidebar voor klant-modus: de gewenste structuur
// Gebruikersbeheer is alleen zichtbaar voor customer-admin
const customerSidebarSections = computed<SidebarSection[]>(() => {
  const isAdmin = auth.currentRole === 'customer-admin'
  
  const sections: SidebarSection[] = [
    {
      title: 'Werk',
      items: [
        { label: 'Inbox', icon: Inbox, route: '/portal/inbox' },
        { label: 'AVP', icon: FileText, route: '/portal/avp', tooltip: 'Arbeidsvoorwaardenprofiel' },
        { label: 'Plaatsingen', icon: Users, route: '/portal/plaatsingen' },
        { label: 'M-AVP', icon: FileCheck, route: '/portal/mavp' },
        { label: 'Aanleveren', icon: Upload, route: '/portal/aanleveren', tooltip: 'Documenten of wijzigingen aanleveren' },
      ],
    },
    {
      title: 'Documenten',
      items: [
        { label: 'Dossiercentrum', icon: FolderOpen, route: '/portal/dossiercentrum' },
      ],
    },
  ]
  
  // Alleen admin ziet Gebruikersbeheer
  if (isAdmin) {
    sections.push({
      title: 'Organisatie',
      items: [
        { label: 'Gebruikersbeheer', icon: UserCog, route: '/portal/gebruikersbeheer' },
      ],
    })
  }
  
  // Help is altijd zichtbaar
  sections.push({
    title: '',
    items: [
      { label: 'Zoeken', icon: Search, route: '#', action: 'open-search', tooltip: 'Zoeken (⌘K)' },
      { label: 'Help', icon: HelpCircle, route: '/portal/help' },
    ],
  })
  
  return sections
})

const roleName = computed(() => roleLabels[auth.currentRole as keyof typeof roleLabels] || auth.currentRole || '')

/**
 * Verrijk de sidebar-sections met dynamische status-badges.
 * Gebruikt de customerSidebarSections als basis.
 */
const decoratedSections = computed(() => {
  // In assistent-modus gebruiken we dezelfde customer sidebar
  const base = customerSidebarSections.value
  
  // Tel ongelezen inbox items
  const unreadInboxCount = clientDemo.unreadInboxCount
  
  return base.map(section => ({
    ...section,
    items: section.items.map(item => {
      // Inbox badge (oranje bolletje met aantal)
      if (item.route === '/portal/inbox' && unreadInboxCount > 0) {
        return { ...item, dotBadge: unreadInboxCount }
      }
      // AVP badge
      if (item.route === '/portal/avp' && smartForm.avpStarted) {
        return { ...item, dotBadge: 1 }
      }
      return item
    }),
  }))
})

function dismissSidebarChild(_parentRoute: string, _childRoute: string) {
  // Deze functie is nu niet meer nodig (Plaatsingen/M-AVPs zijn vaste items)
}

function handleSidebarAction(action: string) {
  if (action === 'open-document-upload') {
    ui.openModal('document-upload')
  } else if (action === 'open-search') {
    searchModalOpen.value = true
  }
}

// Topbar-info — in assistent-modus toon AM-naam, anders ingelogde user.
const topbarUserName = computed(() => auth.displayName)
const topbarUserInitials = computed(() => auth.initials)
const topbarUserEmail = computed(() => auth.currentUser?.email)
const topbarUserRole = computed(() =>
  isAssistentMode.value ? 'Accountmanager (namens klant)' : roleName.value,
)

// Admin status for profile modal
const isCurrentUserAdmin = computed(() => 
  auth.currentRole === 'customer-admin' || 
  roleName.value === 'Klant-admin'
)

// Check if this is the last admin (guardrail)
const isLastAdmin = computed(() => {
  // For demo purposes, Bart is always considered the last admin
  return isCurrentUserAdmin.value && auth.displayName === 'Bart de Vries'
})

function handleLogout() {
  // For demo, just close modal and show toast
  profileModalOpen.value = false
}

function switchRole() {
  // In assistent-modus: terug naar AM-dashboard (verlaat namens-klant).
  if (isAssistentMode.value) {
    smartForm.enterKlantRoute()
    router.push('/app/dashboard')
    return
  }
  auth.logout()
  router.push('/login')
}

function logout() {
  auth.logout()
  router.push('/login')
}

function openProfileModal() {
  profileModalOpen.value = true
}

function saveProfile(data: { name: string; email: string }) {
  // In a real app, this would update the user in the database
  console.log('[v0] Profile updated:', data)
  profileModalOpen.value = false
}
</script>

<template>
  <div :class="['min-h-screen', isAssistentMode ? 'has-namens-banner' : '']">
    <PMinWidthGuard />

    <!-- Oranje "namens klant"-banner — fixed bovenaan viewport,
         duwt sidebar/topbar/content 36px naar beneden via :deep() CSS. -->
    <PAssistentBanner
      v-if="isAssistentMode"
      :customer-name="customerName"
    />

    <PSidebar
      :sections="decoratedSections"
      :collapsed="ui.sidebarCollapsed"
      :user-name="topbarUserName"
      :user-initials="topbarUserInitials"
      :user-email="topbarUserEmail"
      :user-role="topbarUserRole"
      :is-admin="auth.currentRole === 'customer-admin'"
      @update:collapsed="ui.toggleSidebar"
      @switch-role="switchRole"
      @logout="logout"
      @dismiss-child="dismissSidebarChild"
      @item-action="handleSidebarAction"
      @open-profile="openProfileModal"
    />
    <PTopbar
      :title="customerName"
      :sidebar-collapsed="ui.sidebarCollapsed"
      hide-notifications
      show-search-button
      @open-search="searchModalOpen = true"
    />
    <PFooter :sidebar-collapsed="ui.sidebarCollapsed" />

    <main
      :class="[
        'pb-16 transition-all duration-200',
        ui.sidebarCollapsed ? 'ml-16' : 'ml-64',
        isAssistentMode ? 'pt-[5.75rem]' : 'pt-14',
      ]"
    >
      <div class="p-6">
        <router-view />
      </div>
    </main>

    <!-- Toast notificaties -->
    <PToastContainer />

    <!-- Document upload modal -->
    <PDocumentUploadModal />
    <PProfileModal
      :open="profileModalOpen"
      :user-name="topbarUserName"
      :user-email="topbarUserEmail || ''"
      :user-role="topbarUserRole"
      :is-admin="isCurrentUserAdmin"
      :is-last-admin="isLastAdmin"
      @update:open="profileModalOpen = $event"
      @save="saveProfile"
      @logout="handleLogout"
    />
    <PSearchModal
      :open="searchModalOpen"
      @update:open="searchModalOpen = $event"
    />
  </div>
</template>

<style scoped>
/* Wanneer de has-namens-banner klasse actief is, schuiven we de
   fixed sidebar en topbar 36px (h-9) naar beneden zodat de oranje
   banner er bovenuit steekt. :deep() doorbreekt scoped CSS zodat
   we de daadwerkelijke fixed elementen BINNEN de child-components
   kunnen stijlen. */
.has-namens-banner :deep(aside.fixed) {
  top: 2.25rem !important;
  height: calc(100vh - 2.25rem) !important;
}
.has-namens-banner :deep(header.fixed) {
  top: 2.25rem !important;
}
</style>
