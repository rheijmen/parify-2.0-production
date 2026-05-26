<script setup lang="ts">
/**
 * PSelect — Dropdown met ingebouwde zoekbalk.
 *
 * Altijd een zoekbalk tonen (ook bij < 5 items) voor consistentie.
 * Direct filteren terwijl de gebruiker typt.
 * Keyboard navigatie: ArrowUp/Down, Enter, Escape.
 * Volledig backwards compatible met de bestaande `<PSelect>` interface.
 */
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { ChevronDown, Search, Check } from 'lucide-vue-next'

export interface SelectOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: SelectOption[]
    placeholder?: string
    disabled?: boolean
    blocking?: boolean
    blockingWarning?: boolean
  }>(),
  {
    placeholder: 'Selecteer...',
    disabled: false,
    blocking: false,
    blockingWarning: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// ── State ──────────────────────────────────────────────────────────────
const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(-1)
const triggerRef = ref<HTMLButtonElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const dropdownRef = ref<HTMLDivElement | null>(null)

// ── Derived ────────────────────────────────────────────────────────────
const selectedOption = computed(() =>
  props.options.find((o) => o.value === props.modelValue) ?? null
)

const filteredOptions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((o) => o.label.toLowerCase().includes(q))
})

const displayLabel = computed(() =>
  selectedOption.value ? selectedOption.value.label : props.placeholder
)

// ── Open / Close ───────────────────────────────────────────────────────
function open() {
  if (props.disabled) return
  isOpen.value = true
  searchQuery.value = ''
  highlightedIndex.value = -1
  nextTick(() => searchRef.value?.focus())
}

function close() {
  isOpen.value = false
  searchQuery.value = ''
  highlightedIndex.value = -1
  triggerRef.value?.focus()
}

function toggle() {
  isOpen.value ? close() : open()
}

// ── Selection ─────────────────────────────────────────────────────────
function select(option: SelectOption) {
  emit('update:modelValue', option.value)
  close()
}

// ── Keyboard navigation ───────────────────────────────────────────────
function onKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    highlightedIndex.value = Math.min(
      highlightedIndex.value + 1,
      filteredOptions.value.length - 1
    )
    scrollHighlightedIntoView()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
    scrollHighlightedIntoView()
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const opt = filteredOptions.value[highlightedIndex.value]
    if (opt) select(opt)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}

function scrollHighlightedIntoView() {
  nextTick(() => {
    const list = dropdownRef.value?.querySelector('[data-options-list]')
    const item = list?.querySelectorAll('[data-option]')[highlightedIndex.value]
    item?.scrollIntoView({ block: 'nearest' })
  })
}

// Reset highlight wanneer de zoekquery verandert
watch(searchQuery, () => {
  highlightedIndex.value = filteredOptions.value.length > 0 ? 0 : -1
})

// ── Click outside ─────────────────────────────────────────────────────
function onClickOutside(event: MouseEvent) {
  if (!dropdownRef.value?.contains(event.target as Node)) {
    close()
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<template>
  <div ref="dropdownRef" class="relative" @keydown="onKeydown">
    <!-- Trigger button -->
    <button
      ref="triggerRef"
      type="button"
      :disabled="disabled"
      :aria-haspopup="'listbox'"
      :aria-expanded="isOpen"
      :aria-invalid="blocking ? 'true' : undefined"
      :class="[
        'w-full h-10 px-3 pr-10 rounded-lg border text-sm text-left transition-colors focus:outline-none focus:ring-2 flex items-center',
        isOpen
          ? 'border-primary ring-2 ring-primary/30'
          : blocking
            ? 'border-danger focus:ring-danger/30'
            : blockingWarning
              ? 'border-warning focus:ring-warning/30'
              : 'border-gray-300 focus:ring-primary/30 focus:border-primary',
        disabled
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'bg-white text-gray-900 cursor-pointer',
        blocking ? 'parify-blocking' : '',
        blockingWarning && !blocking ? 'parify-blocking-warning' : '',
      ]"
      @click="toggle"
    >
      <span
        :class="[
          'flex-1 truncate',
          !selectedOption ? 'text-gray-400' : 'text-gray-900',
        ]"
      >
        {{ displayLabel }}
      </span>
    </button>

    <!-- Chevron icon -->
    <ChevronDown
      :class="[
        'absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150',
        isOpen ? 'rotate-180 text-primary' : 'text-gray-400',
      ]"
      :size="16"
    />

    <!-- Dropdown panel -->
    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0 scale-y-95 -translate-y-1"
      enter-to-class="opacity-100 scale-y-100 translate-y-0"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100 scale-y-100 translate-y-0"
      leave-to-class="opacity-0 scale-y-95 -translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-dropdown overflow-hidden origin-top"
      >
        <!-- Zoekbalk — altijd zichtbaar -->
        <div class="px-3 pt-2.5 pb-2 border-b border-gray-100">
          <div class="relative">
            <Search
              class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              :size="13"
            />
            <input
              ref="searchRef"
              v-model="searchQuery"
              type="text"
              placeholder="Zoeken..."
              class="w-full h-8 pl-8 pr-3 text-sm bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary placeholder-gray-400"
            />
          </div>
        </div>

        <!-- Opties lijst -->
        <ul
          data-options-list
          role="listbox"
          class="max-h-52 overflow-y-auto py-1"
        >
          <li
            v-for="(option, index) in filteredOptions"
            :key="option.value"
            data-option
            role="option"
            :aria-selected="option.value === modelValue"
            :class="[
              'flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer select-none transition-colors',
              highlightedIndex === index
                ? 'bg-primary-extralight text-primary'
                : option.value === modelValue
                  ? 'bg-gray-50 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-50',
            ]"
            @mouseenter="highlightedIndex = index"
            @click="select(option)"
          >
            <Check
              :class="[
                'flex-shrink-0 transition-opacity',
                option.value === modelValue ? 'opacity-100 text-primary' : 'opacity-0',
              ]"
              :size="14"
            />
            <span class="flex-1 truncate">{{ option.label }}</span>
          </li>

          <!-- Geen resultaten -->
          <li
            v-if="filteredOptions.length === 0"
            class="px-3 py-4 text-sm text-gray-400 text-center"
          >
            Geen resultaten voor &ldquo;{{ searchQuery }}&rdquo;
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>
