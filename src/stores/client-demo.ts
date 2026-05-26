import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'
import { mockPortalInbox, type PortalInboxItem } from '@/mock/client-portal'

export type ClientDemoState = 'concept' | 'pending-send' | 'signed'

/**
 * Client Demo Store — State snapshots voor klant-gebruiker demo flow.
 * Drie states:
 *   - concept: AVP is in bewerking (16 stappen)
 *   - pending-send: AVP concept klaar, wacht op verzending naar tekenbevoegd
 *   - signed: AVP getekend + gearchiveerd
 *
 * Detecteert automatisch scenario ID en synchroniseert state.
 * In productie leeft dit in Smart Form Store en wordt het persistent gemaakt.
 */
export const useClientDemoStore = defineStore('client-demo', () => {
  const currentState = ref<ClientDemoState>('concept')
  const authStore = useAuthStore()
  
  // Inbox state
  const inboxItems = ref<PortalInboxItem[]>([...mockPortalInbox])
  
  /** Ongelezen inbox items (niet done) */
  const unreadInboxCount = computed(() => 
    inboxItems.value.filter(i => !i.done).length
  )
  
  /** Meest urgente inbox item (laagste priority, niet done) */
  const mostUrgentItem = computed(() => {
    const undone = inboxItems.value.filter(i => !i.done)
    if (undone.length === 0) return null
    return undone.reduce((a, b) => (a.priority ?? 99) < (b.priority ?? 99) ? a : b)
  })
  
  /** Markeer inbox item als done/undone */
  function toggleInboxItem(id: string) {
    const item = inboxItems.value.find(i => i.id === id)
    if (item) {
      item.done = !item.done
    }
  }

  /**
   * Auto-detect demo state van huidige scenario.
   * Returns de state gebaseerd op scenario ID (cu-dashboard-concept, etc)
   * Of geeft de manually-set state terug als fallback.
   */
  const detectedState = computed((): ClientDemoState => {
    // Check if there's an active scenario that matches a demo state
    const scenarioId = authStore.currentScenario?.id
    if (scenarioId === 'cu-dashboard-concept') return 'concept'
    if (scenarioId === 'cu-dashboard-pending') return 'pending-send'
    if (scenarioId === 'cu-dashboard-signed') return 'signed'
    // Fallback to manually set state
    return currentState.value
  })

  /**
   * Expose the current state — auto-detected or manual
   */
  const effectiveState = computed(() => detectedState.value)

  // Mock state snapshots
  const stateSnapshot = computed(() => {
    switch (effectiveState.value) {
      case 'concept':
        return {
          gatherCompleted: false,
          formProgress: 3,
          totalPages: 15,
          lastPageViewed: 3,
          hasUnsavedChanges: true,
          signedAt: null,
          signedBy: null,
        }
      case 'pending-send':
        return {
          gatherCompleted: true,
          formProgress: 15,
          totalPages: 15,
          lastPageViewed: 15,
          hasUnsavedChanges: false,
          signedAt: null,
          signedBy: null,
        }
      case 'signed':
        return {
          gatherCompleted: true,
          formProgress: 15,
          totalPages: 15,
          lastPageViewed: 15,
          hasUnsavedChanges: false,
          signedAt: '2026-05-19T14:30:00Z',
          signedBy: {
            name: 'Tonnie van den Berg',
            email: 'tonnie@abcmetaal.nl',
          },
        }
    }
  })

  function setState(newState: ClientDemoState) {
    currentState.value = newState
  }

  function nextState() {
    const states: ClientDemoState[] = ['concept', 'pending-send', 'signed']
    const currentIndex = states.indexOf(effectiveState.value)
    if (currentIndex < states.length - 1) {
      currentState.value = states[currentIndex + 1]
    }
  }

  function previousState() {
    const states: ClientDemoState[] = ['concept', 'pending-send', 'signed']
    const currentIndex = states.indexOf(effectiveState.value)
    if (currentIndex > 0) {
      currentState.value = states[currentIndex - 1]
    }
  }

  return {
    currentState: effectiveState,
    stateSnapshot,
    setState,
    nextState,
    previousState,
    // Inbox
    inboxItems,
    unreadInboxCount,
    mostUrgentItem,
    toggleInboxItem,
  }
})
