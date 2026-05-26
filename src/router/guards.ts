import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDemoControlStore } from '@/stores/demo-control'
import type { UserRole } from '@/types'

export function setupGuards(router: Router) {
  router.beforeEach((to, _from, next) => {
    const auth = useAuthStore()
    const demo = useDemoControlStore()

    // Auto-login if not authenticated — initialize demo state from URL params
    if (!auth.isAuthenticated) {
      // Pass router and current route to initialize (lazy injection pattern)
      demo.initialize(router, to)
    }

    // Role-based access control
    const matchedRoles = to.matched
      .flatMap(record => (record.meta.roles as UserRole[] | undefined) ?? [])

    if (matchedRoles.length > 0 && auth.currentRole && !matchedRoles.includes(auth.currentRole)) {
      const defaultRoute = auth.permissions?.defaultRoute ?? '/portal/inbox'
      return next(defaultRoute)
    }

    next()
  })
}
