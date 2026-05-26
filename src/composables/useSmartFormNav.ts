import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * useSmartFormNav — pad-prefix-bewust naar het Smart Form navigeren.
 *
 * Het Smart Form wordt op twee plekken gemount:
 *  - klant-route:   `/portal/smart-form/...`  (PortalLayout)
 *  - assistent-AM:  `/app/avp-assistent/...`  (AppLayout)
 *
 * Beide mounts delen exact dezelfde page-components. In plaats van
 * elke pagina te laten weten waar hij hangt, leiden we het pad-prefix
 * af uit de actuele URL en bieden helpers voor de meest voorkomende
 * navigatie-acties.
 *
 * Pages gebruiken `goToPage(7)` of `goToReport()` in plaats van
 * `router.push('/portal/smart-form/p7')` — daarmee blijft het
 * 'klant + assistent gebruiken dezelfde basis'-contract intact.
 */
export function useSmartFormNav() {
  const route = useRoute()
  const router = useRouter()

  const basePath = computed(() =>
    route.path.startsWith('/app/avp-assistent')
      ? '/app/avp-assistent'
      : '/portal/smart-form',
  )

  function goToPage(pageId: number) {
    return router.push(`${basePath.value}/p${pageId}`)
  }

  function goToGather() {
    return router.push(`${basePath.value}/gather`)
  }

  function goToReport() {
    return router.push(`${basePath.value}/report`)
  }

  return {
    basePath,
    goToPage,
    goToGather,
    goToReport,
  }
}
