import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Customer, AVP, MAVP, SalaryComponent, Notification, EmployeeDossier, CustomerUpload } from '@/types'
import { mockCustomers } from '@/mock/customers'
import { mockAvps } from '@/mock/avps'
import { mockMavps } from '@/mock/mavps'
import { mockComponents } from '@/mock/components'
import { mockNotifications } from '@/mock/notifications'
import { mockEmployeeDossiers } from '@/mock/client-portal'

/** Demo scenario voor klantportaal medewerkers */
export type DemoScenario = 'A4' | 'B3'

/** A4 base statussen (default state) */
const a4Statuses: Record<string, EmployeeDossier['mavpStatus']> = {
  'ed-001': 'niet-getekend',    // Karim
  'ed-002': 'niet-geopend',     // Anouk
  'ed-003': 'getekend',         // Bram
  'ed-004': 'getekend',         // Nolian
  'ed-005': 'niet-geopend',     // Yasmine
}

/** B3 statussen (Major AVP-wijziging) */
const b3Statuses: Record<string, EmployeeDossier['mavpStatus']> = {
  'ed-001': 'opnieuw-valideren', // Karim — geraakt door wijziging
  'ed-002': 'opnieuw-valideren', // Anouk — geraakt
  'ed-003': 'opnieuw-valideren', // Bram — geraakt
  'ed-004': 'getekend',          // Nolian — door AM uit impact-set gehaald
  'ed-005': 'opnieuw-valideren', // Yasmine — geraakt
}

export const useMockDataStore = defineStore('mock-data', () => {
  const customers = ref<Customer[]>([...mockCustomers])
  const avps = ref<AVP[]>([...mockAvps])
  const mavps = ref<MAVP[]>([...mockMavps])
  const components = ref<SalaryComponent[]>([...mockComponents])
  const notifications = ref<Notification[]>([...mockNotifications])

  // ─── Klant-uploads (voor AM inbox) ─────────────────────────────────────
  const customerUploads = ref<CustomerUpload[]>([])

  // ─── Demo scenario state ───────────────────────────────────────────────
  const demoScenario = ref<DemoScenario>('A4')

  /** Employee dossiers met status gebaseerd op actief scenario */
  const employeeDossiers = computed<EmployeeDossier[]>(() => {
    const statusMap = demoScenario.value === 'B3' ? b3Statuses : a4Statuses
    return mockEmployeeDossiers.map(e => ({
      ...e,
      mavpStatus: statusMap[e.id] ?? e.mavpStatus,
    }))
  })

  function setDemoScenario(scenario: DemoScenario) {
    demoScenario.value = scenario
  }

  // Customer getters
  const activeCustomers = computed(() => customers.value.filter(c => c.status === 'actief'))
  const customersByAM = computed(() => (amId: string) => customers.value.filter(c => c.assignedAM === amId))
  const customerById = computed(() => (id: string) => customers.value.find(c => c.id === id))

  // AVP getters
  const avpsByCustomer = computed(() => (customerId: string) => avps.value.filter(a => a.customerId === customerId))
  const avpById = computed(() => (id: string) => avps.value.find(a => a.id === id))
  const activeAvps = computed(() => avps.value.filter(a => a.status !== 'verlopen'))
  const overdueAvps = computed(() => avps.value.filter(a => a.status === 'verlopen'))
  const avpsByStatus = computed(() => (status: string) => avps.value.filter(a => a.status === status))

  // M-AVP getters
  const mavpsByAvp = computed(() => (avpId: string) => mavps.value.filter(m => m.avpId === avpId))
  const mavpsByCustomer = computed(() => (customerId: string) => mavps.value.filter(m => m.customerId === customerId))
  const mavpById = computed(() => (id: string) => mavps.value.find(m => m.id === id))
  const activeMavps = computed(() => mavps.value.filter(m => m.status === 'actief' || m.status === 'getekend'))

  // Component getters
  const componentsByCategory = computed(() => (category: string) => components.value.filter(c => c.category === category))
  const componentById = computed(() => (id: string) => components.value.find(c => c.id === id))

  // Notification getters
  const unreadNotifications = computed(() => notifications.value.filter(n => !n.read))
  const unreadCount = computed(() => unreadNotifications.value.length)

  // Stats
  const stats = computed(() => ({
    totalCustomers: customers.value.length,
    activeCustomers: activeCustomers.value.length,
    totalAvps: avps.value.length,
    activeAvps: activeAvps.value.length,
    signedAvps: avps.value.filter(a => a.status === 'getekend').length,
    totalMavps: mavps.value.length,
    activeMavps: activeMavps.value.length,
    overdueAvps: overdueAvps.value.length,
    conceptAvps: avps.value.filter(a => a.status === 'concept').length,
    pendingMavps: mavps.value.filter(m => m.status === 'wacht-op-bevestiging').length,
  }))

  // Actions
  function updateAvpStatus(avpId: string, status: AVP['status']) {
    const avp = avps.value.find(a => a.id === avpId)
    if (avp) avp.status = status
  }

  function updateMavpStatus(mavpId: string, status: MAVP['status']) {
    const mavp = mavps.value.find(m => m.id === mavpId)
    if (mavp) mavp.status = status
  }

  function markNotificationRead(notificationId: string) {
    const notification = notifications.value.find(n => n.id === notificationId)
    if (notification) notification.read = true
  }

  function markAllNotificationsRead() {
    notifications.value.forEach(n => n.read = true)
  }

  function addCustomerUpload(upload: Omit<CustomerUpload, 'id' | 'uploadDate' | 'status'>) {
    customerUploads.value.push({
      ...upload,
      id: `cu-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
      status: 'pending',
    })
  }

  return {
    customers, avps, mavps, components, notifications, customerUploads,
    demoScenario, employeeDossiers, setDemoScenario,
    activeCustomers, customersByAM, customerById,
    avpsByCustomer, avpById, activeAvps, overdueAvps, avpsByStatus,
    mavpsByAvp, mavpsByCustomer, mavpById, activeMavps,
    componentsByCategory, componentById,
    unreadNotifications, unreadCount,
    stats,
    updateAvpStatus, updateMavpStatus, markNotificationRead, markAllNotificationsRead,
    addCustomerUpload,
  }
})
