import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
}

export interface RecentEmployee {
  id: string
  name: string
}

export const useUiStore = defineStore('ui', () => {
  // Sidebar opens expanded by default so first-time users immediately see
  // navigation labels. Users can still collapse it via the toggle button.
  const sidebarCollapsed = ref(false)
  const activeModal = ref<string | null>(null)
  const modalData = ref<Record<string, unknown>>({})
  const toasts = ref<Toast[]>([])
  
  // Laatst geopende medewerker (voor sidebar sub-item)
  const lastOpenedEmployee = ref<RecentEmployee | null>(null)

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function openModal(id: string, data?: Record<string, unknown>) {
    activeModal.value = id
    modalData.value = data ?? {}
  }

  function closeModal() {
    activeModal.value = null
    modalData.value = {}
  }

  function showToast(message: string, type: Toast['type'] = 'success') {
    const id = `toast-${Date.now()}`
    toasts.value.push({ id, message, type })
    setTimeout(() => {
      toasts.value = toasts.value.filter(t => t.id !== id)
    }, 4000)
  }

  function setLastOpenedEmployee(employee: RecentEmployee | null) {
    lastOpenedEmployee.value = employee
  }

  return {
    sidebarCollapsed, activeModal, modalData, toasts, lastOpenedEmployee,
    toggleSidebar, openModal, closeModal, showToast, setLastOpenedEmployee,
  }
})
