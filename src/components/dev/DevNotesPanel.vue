<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { DevNote, DevNotesStatus } from '@/composables/useDevNotes'

const props = defineProps<{
  pagePath: string
  status: DevNotesStatus
  error: string | null
  notes: DevNote[]
  draft: string
  isSubmitting: boolean
}>()

const emit = defineEmits<{
  'update:draft': [value: string]
  submit: [e: Event]
  toggle: [id: string, done: boolean]
  remove: [id: string]
  close: []
}>()

const collapsedBody = ref(false)

const openCount = computed(() => props.notes.filter((n) => !n.done).length)
const totalCount = computed(() => props.notes.length)
</script>

<template>
  <div
    class="flex w-[min(24rem,calc(100vw-3rem))] flex-col border-2 border-dashed border-[#f4c430] bg-[#fef3c7] text-[#0f172a] shadow-xl"
  >
    <!-- Header -->
    <div
      class="flex items-center justify-between gap-2 border-b border-dashed border-[#f4c430] px-3 py-2"
    >
      <div class="flex min-w-0 items-center gap-2">
        <svg
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          stroke-width="1.75"
        >
          <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
        </svg>
        <span class="truncate font-mono text-[11px] uppercase tracking-[0.12em]">
          Dev notes · {{ pagePath }}
        </span>
      </div>
      <div class="flex items-center gap-1">
        <button
          type="button"
          @click="collapsedBody = !collapsedBody"
          :aria-label="collapsedBody ? 'Expand notes' : 'Collapse notes'"
          class="inline-flex h-5 w-5 items-center justify-center border border-[#f4c430] bg-[#fef3c7]/60 transition-colors hover:bg-[#fef3c7]"
        >
          <svg
            v-if="collapsedBody"
            class="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
          <svg
            v-else
            class="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        <button
          type="button"
          @click="emit('close')"
          aria-label="Close notes"
          class="inline-flex h-5 w-5 items-center justify-center border border-[#f4c430] bg-[#fef3c7]/60 transition-colors hover:bg-[#fef3c7]"
        >
          <svg
            class="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>

    <template v-if="!collapsedBody">
      <!-- List -->
      <div class="max-h-[50vh] overflow-y-auto">
        <div v-if="status === 'loading'" class="flex items-center gap-2 px-3 py-4 text-xs">
          <svg class="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="1" />
            <path d="M12 2v4M12 16v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M2 12h4M16 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
          </svg>
          Loading…
        </div>
        <div v-else-if="status === 'setup-required'" class="px-3 py-4 text-xs">
          <p class="font-semibold">Setup required</p>
          <p class="mt-1 opacity-80">
            The <code>dev_notes</code> table doesn&apos;t exist yet. Run the SQL setup script.
          </p>
        </div>
        <div v-else-if="status === 'error'" class="px-3 py-4 text-xs">
          <p class="font-semibold">Error</p>
          <p class="mt-1 opacity-80">{{ error }}</p>
        </div>
        <p v-else-if="notes.length === 0" class="px-3 py-4 text-xs italic">
          No notes yet. Add one below.
        </p>
        <ul v-else class="flex flex-col gap-1.5 px-3 py-3 text-xs leading-relaxed">
          <li v-for="(note, i) in notes" :key="note.id" class="group flex items-start gap-2">
            <span class="shrink-0 font-mono text-[10px] font-semibold tracking-[0.12em] opacity-70">
              {{ String(i + 1).padStart(2, '0') }}
            </span>
            <button
              type="button"
              role="checkbox"
              :aria-checked="note.done"
              @click="emit('toggle', note.id, !note.done)"
              :class="[
                'mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[#f4c430] transition-colors',
                note.done ? 'bg-[#f4c430]' : 'bg-[#fef3c7]',
              ]"
            >
              <svg
                v-if="note.done"
                class="h-2.5 w-2.5 text-[#0f172a]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
            <span
              :class="['flex-1', note.done && 'opacity-50 line-through']"
            >
              {{ note.text }}
            </span>
            <button
              type="button"
              @click="emit('remove', note.id)"
              aria-label="Delete note"
              class="mt-0.5 shrink-0 opacity-0 transition-opacity hover:opacity-100 focus:opacity-100 group-hover:opacity-70"
            >
              <svg
                class="h-3 w-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
              </svg>
            </button>
          </li>
        </ul>
      </div>

      <!-- Add input -->
      <form
        v-if="status === 'ready' || status === 'loading'"
        @submit="emit('submit', $event)"
        class="flex items-center gap-1.5 border-t border-dashed border-[#f4c430] px-3 py-2"
      >
        <svg
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <input
          type="text"
          :value="draft"
          @input="emit('update:draft', ($event.target as HTMLInputElement).value)"
          placeholder="Add a note…"
          class="flex-1 bg-transparent py-1 font-mono text-[11px] outline-none placeholder:text-[#0f172a]/60"
        />
        <button
          type="submit"
          :disabled="!draft.trim() || isSubmitting"
          aria-label="Add note"
          class="inline-flex h-6 items-center justify-center gap-1 border border-[#f4c430] bg-[#fef3c7]/60 px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-[#fef3c7] disabled:opacity-40"
        >
          <svg
            v-if="isSubmitting"
            class="h-3 w-3 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="1" />
            <path d="M12 2v4M12 16v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M2 12h4M16 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
          </svg>
          Add
        </button>
      </form>

      <!-- Footer -->
      <div
        class="flex items-center justify-between gap-2 border-t border-dashed border-[#f4c430] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em]"
      >
        <span class="opacity-75">
          {{ openCount }} open · {{ totalCount }} total
        </span>
        <RouterLink
          to="/dev-notes"
          class="inline-flex items-center gap-1 underline-offset-2 hover:underline"
        >
          See all
          <svg
            class="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </RouterLink>
      </div>
    </template>
  </div>
</template>
