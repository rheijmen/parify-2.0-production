<script setup lang="ts">
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import PParry from '@/components/ui/PParry.vue'

/**
 * PStepMessage — the single, canonical Parify UX component for
 * warning / error / instruction / success / info messages that need
 * to command the user's attention during a step.
 *
 * Visual baseline
 * ---------------
 * - Always a plain WHITE background.
 * - A subtle fine-line outline in a tone-specific colour:
 *     info / instruction / neutral → blue
 *     warning                      → orange
 *     danger (blocking)            → red
 *     success                      → green
 * - Parry anchors every message on the left. He stays still.
 * - A close (X) button sits in the top-right. Messages never auto-close.
 * - The eyebrow + title + description form a clear reading hierarchy.
 *
 * Pair a `danger`/`warning` tone with the `blocking` / `blockingWarning`
 * prop on the relevant <PFormField>/<PInput> so the user instantly
 * sees WHERE the problem is, not just that one exists.
 */

type Tone = 'info' | 'warning' | 'danger' | 'success' | 'neutral'

interface ToneStyle {
  /** Fine-line outline colour applied to the card border */
  border: string
  /** Eyebrow label colour */
  eyebrow: string
  /** Bullet colour for the optional issue list */
  bullet: string
}

const props = withDefaults(
  defineProps<{
    /** Optionele titel. Wanneer weggelaten rendert de message alleen
     *  de body-slot — handig voor korte instructie-banners (bv. p6
     *  Grondslagen, p9 Bijzondere uitkeringen) waar één paragraaf
     *  duidelijk genoeg is en een aparte titel ruis zou worden. */
    title?: string
    description?: string
    eyebrow?: string
    tone?: Tone
    align?: 'center' | 'start'
    items?: string[]
    /** Render the close (X) button. Defaults to true — messages never auto-close. */
    dismissable?: boolean
    animated?: boolean
    /** Hide the eyebrow line entirely. Defaults to `true` because in
     *  practice the title carries the tone (border-color + Parry +
     *  copy) well enough. Set explicitly to `false` when an eyebrow
     *  adds genuine context that the title can't (rare). */
    hideEyebrow?: boolean
  }>(),
  {
    tone: 'neutral',
    align: 'center',
    dismissable: true,
    animated: true,
    hideEyebrow: true,
  }
)

defineEmits<{
  close: []
}>()

const TONE_STYLES: Record<Tone, ToneStyle> = {
  // Regular / informational / instructional → subtle blue hairline
  info: {
    border: 'border-blue-300',
    eyebrow: 'text-blue-600',
    bullet: 'bg-blue-500',
  },
  neutral: {
    border: 'border-blue-300',
    eyebrow: 'text-blue-600',
    bullet: 'bg-blue-500',
  },
  // Warning → fine orange hairline
  warning: {
    border: 'border-orange-300',
    eyebrow: 'text-orange-600',
    bullet: 'bg-orange-500',
  },
  // Error / blocking → fine red hairline
  danger: {
    border: 'border-red-300',
    eyebrow: 'text-red-600',
    bullet: 'bg-red-500',
  },
  success: {
    border: 'border-emerald-300',
    eyebrow: 'text-emerald-600',
    bullet: 'bg-emerald-500',
  },
}

const toneStyle = computed<ToneStyle>(() => TONE_STYLES[props.tone])

const defaultEyebrow = computed(() => {
  if (props.eyebrow) return props.eyebrow
  switch (props.tone) {
    case 'warning': return 'Let op'
    case 'danger': return 'Blokkerend'
    case 'info': return 'Informatie'
    case 'success': return 'Klaar'
    default: return 'Instructie'
  }
})
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    :class="[
      'w-full',
      align === 'center' ? 'flex justify-center' : '',
    ]"
  >
    <div
      :class="[
        'relative w-full rounded-xl border bg-white shadow-sm',
        toneStyle.border,
        animated ? 'parify-step-message-enter' : '',
      ]"
    >
      <div
        :class="[
          'flex gap-5 p-6',
          dismissable ? 'pr-12' : '',
          align === 'center' ? 'items-center text-left' : 'items-start',
        ]"
      >
        <!-- Parry — still, no circle, anchors the message -->
        <PParry :size="align === 'center' ? 'lg' : 'md'" />

        <div class="flex-1 min-w-0">
          <p
            v-if="!hideEyebrow"
            :class="[
              'text-[11px] font-semibold uppercase tracking-wider mb-1',
              toneStyle.eyebrow,
            ]"
          >
            {{ defaultEyebrow }}
          </p>
          <h3
            v-if="title"
            class="text-base font-semibold text-gray-900 leading-snug text-balance"
          >
            {{ title }}
          </h3>
          <p
            v-if="description"
            class="mt-1.5 text-sm text-gray-600 leading-relaxed text-pretty"
          >
            {{ description }}
          </p>

          <!-- Concrete list of issues the user must resolve -->
          <ul v-if="items && items.length > 0" class="mt-3 space-y-1.5">
            <li
              v-for="(item, i) in items"
              :key="i"
              class="flex items-start gap-2 text-sm text-gray-700"
            >
              <span
                :class="['mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0', toneStyle.bullet]"
              />
              <span>{{ item }}</span>
            </li>
          </ul>

          <!-- Optional rich content — wordt gebruikt voor extra
               context die niet in `description` past (bv. een
               twee-koloms documenten-checklist op gather stap 1). -->
          <div v-if="$slots.default" class="text-sm text-gray-700">
            <slot />
          </div>

          <!-- Optional action buttons — e.g. "Ga naar veld", "Doorgaan" -->
          <div v-if="$slots.actions" class="mt-4 flex flex-wrap items-center gap-2">
            <slot name="actions" />
          </div>
        </div>

        <!-- Close button — top right. Messages never auto-close. -->
        <button
          v-if="dismissable"
          type="button"
          class="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-colors"
          aria-label="Sluit bericht"
          @click="$emit('close')"
        >
          <X :size="16" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
