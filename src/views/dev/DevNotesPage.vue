<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useDevNotes } from '@/composables/useDevNotes'
import type { DevNote } from '@/composables/useDevNotes'

const { status, notes, toggle, remove } = useDevNotes()

const groups = computed(() => {
  const byPath = new Map<string, DevNote[]>()
  for (const n of notes.value) {
    const arr = byPath.get(n.page_path) ?? []
    arr.push(n)
    byPath.set(n.page_path, arr)
  }

  const result = Array.from(byPath.entries())
    .map(([path, items]) => ({
      path,
      items: items.sort(
        (a, b) =>
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
      ),
    }))
    .sort((a, b) => a.path.localeCompare(b.path))

  return result
})

const openCount = computed(() =>
  notes.value.filter((n) => !n.done).length
)
</script>

<template>
  <div class="mx-auto max-w-4xl px-6 py-12">
    <h1 class="text-3xl font-bold">Developer Notes</h1>
    <p class="mt-2 text-gray-600">
      All feedback and to-dos across the app. Synced in real-time.
    </p>

    <!-- Status -->
    <div class="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div class="flex items-center gap-3">
        <svg class="h-5 w-5 text-yellow-600" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
        </svg>
        <span>
          <template v-if="status === 'loading'">
            Loading…
          </template>
          <template v-else-if="status === 'setup-required'">
            Setup required
          </template>
          <template v-else-if="status === 'error'">
            Error
          </template>
          <template v-else>
            {{ openCount }} open · {{ notes.length }} total · {{ groups.length }} pages
          </template>
        </span>
      </div>
    </div>

    <!-- Groups -->
    <div class="mt-8 space-y-8">
      <div v-for="g in groups" :key="g.path" class="border-t pt-6">
        <div class="mb-4 flex items-center justify-between gap-4">
          <h2 class="font-mono text-sm font-semibold">{{ g.path }}</h2>
          <RouterLink
            :to="g.path"
            class="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            Open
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
        <ul class="space-y-2">
          <li
            v-for="note in g.items"
            :key="note.id"
            class="group flex items-start gap-3 rounded-lg p-3 hover:bg-gray-50"
          >
            <button
              type="button"
              @click="toggle(note.id, !note.done)"
              :class="[
                'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                note.done
                  ? 'border-gray-300 bg-gray-300'
                  : 'border-gray-300 bg-white',
              ]"
            >
              <svg
                v-if="note.done"
                class="h-3 w-3 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
            <p
              :class="[
                'flex-1 text-sm',
                note.done && 'line-through opacity-50',
              ]"
            >
              {{ note.text }}
            </p>
            <button
              type="button"
              @click="remove(note.id)"
              class="shrink-0 opacity-0 hover:text-red-600 group-hover:opacity-100"
            >
              <svg
                class="h-4 w-4"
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
    </div>
  </div>
</template>
