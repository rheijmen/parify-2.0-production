<script setup lang="ts">
/**
 * PBadge — status-indicator.
 *
 * Gebruik PBadge ALLEEN voor statussen (succes/waarschuwing/fout/info/
 * neutraal). Voor categorie-labels (document-type, rol, sector) gebruik
 * je `PTag`. Het verschil: een status heeft tonaliteit (groen voor
 * "alles oké", rood voor "actie nodig"), een categorie niet.
 *
 * Beschikbare varianten:
 *   - success — actief, getekend, goed
 *   - warning — wacht-op-actie, te bevestigen
 *   - danger  — verlopen, geweigerd
 *   - info    — uitvraag verstuurd, in behandeling
 *   - neutral — concept, geen status, wachten op iets externals
 */
import { CheckCircle, Send, CircleDot, XCircle, Clock } from 'lucide-vue-next'

defineProps<{
  variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  label: string
  icon?: 'check' | 'send' | 'active' | 'inactive' | 'clock'
}>()

const iconMap = {
  check: CheckCircle,
  send: Send,
  active: CircleDot,
  inactive: XCircle,
  clock: Clock,
}

const variantClasses = {
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
  neutral: 'bg-gray-100 text-gray-600',
}
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      variantClasses[variant],
    ]"
  >
    <component v-if="icon && iconMap[icon]" :is="iconMap[icon]" :size="12" />
    {{ label }}
  </span>
</template>
