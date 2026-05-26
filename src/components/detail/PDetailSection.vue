<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    title: string
    collapsible?: boolean
    defaultOpen?: boolean
  }>(),
  {
    collapsible: false,
    defaultOpen: true,
  }
)

const isOpen = ref(props.defaultOpen)

function toggle() {
  if (props.collapsible) {
    isOpen.value = !isOpen.value
  }
}
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
    <div
      class="flex items-center justify-between px-6 py-4"
      :class="collapsible ? 'cursor-pointer hover:bg-gray-50 select-none' : ''"
      @click="toggle"
    >
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <h3 class="text-section-heading text-gray-900 truncate">{{ title }}</h3>
        <!-- Optionele meta-content naast de titel — bv. een
             POriginChip of statusbadge. Houdt de visuele hiërarchie
             "wat is dit + waar komt het vandaan" op één regel. -->
        <slot name="header-extra" />
      </div>
      
      <!-- Actions slot voor knoppen rechtsboven (Wijzig/Bevestig/etc.) -->
      <div v-if="$slots.actions" class="flex items-center gap-2 ml-4">
        <slot name="actions" />
      </div>
      
      <ChevronDown
        v-if="collapsible"
        :size="20"
        class="text-gray-400 transition-transform duration-200 shrink-0"
        :class="{ 'rotate-180': !isOpen }"
      />
    </div>
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="max-h-0 opacity-0"
      enter-to-class="max-h-[2000px] opacity-100"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="max-h-[2000px] opacity-100"
      leave-to-class="max-h-0 opacity-0"
    >
      <div v-show="isOpen" class="px-6 pb-6 overflow-hidden">
        <slot />
      </div>
    </Transition>
  </div>
</template>
