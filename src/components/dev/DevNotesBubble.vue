<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useDevNotes } from '@/composables/useDevNotes'
import DevNotesPanel from './DevNotesPanel.vue'

const route = useRoute()
const open = ref(false)
const draft = ref('')

// Determine scoped path (don't scope to /dev-notes itself)
const scopedPath = computed(() => {
  const path = route.path
  if (path.startsWith('/dev-notes')) return null
  return path
})

// Pass scopedPath as a getter function for reactivity
const { status, error, notes, openCount, add, toggle, remove } = useDevNotes(
  () => scopedPath.value ?? undefined
)

// Never render on the overview page
const shouldRender = computed(() => scopedPath.value !== null)

const onSubmit = async (e: Event) => {
  e.preventDefault()
  const text = draft.value.trim()
  if (!text) return
  await add(text)
  draft.value = ''
}
</script>

<template>
  <div
    v-if="shouldRender"
    class="fixed bottom-6 right-6 z-50"
    role="complementary"
    aria-label="Developer notes"
  >
    <DevNotesPanel
      v-if="open"
      :page-path="scopedPath || ''"
      :status="status"
      :error="error"
      :notes="notes"
      :draft="draft"
      :is-submitting="false"
      @update:draft="draft = $event"
      @submit="onSubmit"
      @toggle="toggle"
      @remove="remove"
      @close="open = false"
    />
    <button
      v-else
      type="button"
      @click="open = true"
      :aria-label="`Open developer notes (${openCount} open)`"
      class="group relative flex h-12 w-12 items-center justify-center border-2 border-dashed border-[#f4c430] bg-[#fef3c7] text-[#0f172a] shadow-lg transition-transform hover:-translate-y-0.5"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
        <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8z" />
        <path d="M15 3v4" />
      </svg>
      <span
        v-if="openCount > 0"
        aria-hidden
        class="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0f172a] px-1 font-mono text-[10px] font-bold text-white"
      >
        {{ openCount }}
      </span>
    </button>
  </div>
</template>
