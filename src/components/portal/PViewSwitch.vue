<script setup lang="ts">
defineProps<{
  activeView: 'mavps' | 'plaatsingen'
}>()

defineEmits<{
  'update:activeView': ['mavps' | 'plaatsingen']
}>()
</script>

<template>
  <div class="flex items-center gap-1 bg-gray-50 p-1 rounded-lg w-fit">
    <button
      type="button"
      :class="[
        'px-4 py-2 rounded-md font-medium text-sm transition-all',
        activeView === 'mavps'
          ? 'bg-white text-primary shadow-sm'
          : 'text-gray-600 hover:text-gray-900',
      ]"
      @click="$emit('update:activeView', 'mavps')"
    >
      M-AVPs
    </button>
    <button
      type="button"
      :class="[
        'px-4 py-2 rounded-md font-medium text-sm transition-all',
        activeView === 'plaatsingen'
          ? 'bg-white text-primary shadow-sm'
          : 'text-gray-600 hover:text-gray-900',
      ]"
      @click="$emit('update:activeView', 'plaatsingen')"
    >
      Plaatsingen
    </button>
  </div>
</template>
