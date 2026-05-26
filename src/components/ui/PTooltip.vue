<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, useTemplateRef } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    position?: 'top' | 'bottom' | 'left' | 'right'
    /**
     * Optional max width in pixels. When set, the tooltip wraps onto
     * multiple lines instead of overflowing horizontally. Default
     * behaviour (unset) keeps the tooltip as a single line.
     */
    maxWidth?: number
    /**
     * Hover delay in ms before showing. Prevents flicker on quick
     * mouse passes and follows platform conventions (~100-200ms).
     */
    delay?: number
  }>(),
  {
    position: 'top',
    delay: 120,
  }
)

const triggerRef = useTemplateRef<HTMLElement>('trigger')
const tooltipRef = useTemplateRef<HTMLElement>('tooltip')
const isVisible = ref(false)
const coords = ref<{ left: number; top: number; transform: string }>({
  left: 0,
  top: 0,
  transform: '',
})
let showTimer: ReturnType<typeof setTimeout> | null = null

/**
 * We render the tooltip via `<Teleport to="body">` and position it
 * with `position: fixed`. This guarantees it can never be clipped by
 * an ancestor with `overflow: hidden` (cards, sidebars) and always
 * stacks above the rest of the chrome — solving the "tooltip valt
 * achter navigatie weg"-issue.
 */
function updatePosition() {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const offset = 8 // gap between trigger and tooltip in px

  switch (props.position) {
    case 'top':
      coords.value = {
        left: rect.left + rect.width / 2,
        top: rect.top - offset,
        transform: 'translate(-50%, -100%)',
      }
      break
    case 'bottom':
      coords.value = {
        left: rect.left + rect.width / 2,
        top: rect.bottom + offset,
        transform: 'translate(-50%, 0)',
      }
      break
    case 'left':
      coords.value = {
        left: rect.left - offset,
        top: rect.top + rect.height / 2,
        transform: 'translate(-100%, -50%)',
      }
      break
    case 'right':
      coords.value = {
        left: rect.right + offset,
        top: rect.top + rect.height / 2,
        transform: 'translate(0, -50%)',
      }
      break
  }
}

/**
 * Klem het zojuist gepositioneerde tooltip-element binnen het viewport
 * met een marge van 8px. Wordt aangeroepen ná `isVisible = true` zodat
 * we de werkelijke gerenderde afmetingen kunnen meten — pure berekening
 * uit de trigger-rect is niet voldoende omdat de breedte afhangt van de
 * tekst en eventuele `maxWidth`.
 */
function clampToViewport() {
  if (!tooltipRef.value) return
  const rect = tooltipRef.value.getBoundingClientRect()
  const margin = 8
  const vw = window.innerWidth
  const vh = window.innerHeight
  let { left, top } = coords.value
  let dx = 0
  let dy = 0

  if (rect.right > vw - margin) dx = vw - margin - rect.right
  else if (rect.left < margin) dx = margin - rect.left

  if (rect.bottom > vh - margin) dy = vh - margin - rect.bottom
  else if (rect.top < margin) dy = margin - rect.top

  if (dx !== 0 || dy !== 0) {
    coords.value = { ...coords.value, left: left + dx, top: top + dy }
  }
}

function show() {
  if (showTimer) clearTimeout(showTimer)
  showTimer = setTimeout(async () => {
    updatePosition()
    isVisible.value = true
    await nextTick()
    clampToViewport()
  }, props.delay)
}

function hide() {
  if (showTimer) {
    clearTimeout(showTimer)
    showTimer = null
  }
  isVisible.value = false
}

onUnmounted(() => {
  if (showTimer) clearTimeout(showTimer)
})

const wrapClasses = computed(() =>
  props.maxWidth ? 'whitespace-normal leading-snug' : 'whitespace-nowrap'
)

const tooltipStyle = computed(() => ({
  left: `${coords.value.left}px`,
  top: `${coords.value.top}px`,
  transform: coords.value.transform,
  ...(props.maxWidth ? { maxWidth: `${props.maxWidth}px` } : {}),
}))
</script>

<template>
  <!-- Trigger blijft inline-flex zodat de tooltip naadloos om elk
       child wikkelt zonder de layout te beïnvloeden. Focus-events
       zorgen voor keyboard-toegankelijkheid (tab + tooltip zichtbaar). -->
  <div
    ref="trigger"
    class="inline-flex"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
  </div>

  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-150"
      leave-active-class="transition-opacity duration-100"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isVisible"
        ref="tooltip"
        role="tooltip"
        :class="[
          'fixed z-[100] pointer-events-none px-2.5 py-1.5',
          'bg-white border border-gray-200 rounded-md shadow-md',
          'text-xs text-gray-900',
          wrapClasses,
        ]"
        :style="tooltipStyle"
      >
        <span class="whitespace-pre-line">{{ text }}</span>
      </div>
    </Transition>
  </Teleport>
</template>
