import { computed, ref, watch, type Ref, type ComputedRef, isRef, unref } from 'vue'
import { getSupabaseBrowserClient } from '@/lib/supabase-client'

export type DevNote = {
  id: string
  page_path: string
  text: string
  done: boolean
  created_at: string
}

export type DevNotesStatus = 'loading' | 'ready' | 'setup-required' | 'error'

type MaybeRef<T> = T | Ref<T> | ComputedRef<T> | (() => T)

function toValue<T>(source: MaybeRef<T>): T {
  if (typeof source === 'function') {
    return (source as () => T)()
  }
  return unref(source)
}

/**
 * Composable for managing dev notes.
 * Pass `pagePath` to scope to one page, or omit for the global overview.
 * Accepts string, ref, computed, or getter function for reactivity.
 */
export function useDevNotes(pagePathSource?: MaybeRef<string | undefined>) {
  const status = ref<DevNotesStatus>('loading')
  const error = ref<string | null>(null)
  const notes = ref<DevNote[]>([])
  const isSubmitting = ref(false)

  const openCount = computed(() => notes.value.filter((n) => !n.done).length)
  const totalCount = computed(() => notes.value.length)

  // Get current path value
  const getPagePath = () => toValue(pagePathSource)

  const load = async () => {
    const pagePath = getPagePath()

    const supabase = getSupabaseBrowserClient()
    status.value = status.value === 'ready' ? 'ready' : 'loading'

    let query = supabase
      .from('dev_notes')
      .select('id,page_path,text,done,created_at')
      .order('created_at', { ascending: true })

    // Only filter by path if one is provided; otherwise load ALL notes (global view)
    if (pagePath) {
      query = query.eq('page_path', pagePath)
    }

    const { data, error: err } = await query

    if (err) {
      const missing =
        err.code === '42P01' ||
        /relation.*dev_notes.*does not exist/i.test(err.message)
      if (missing) {
        status.value = 'setup-required'
        error.value = null
      } else {
        status.value = 'error'
        error.value = err.message
      }
      return
    }

    notes.value = (data ?? []) as DevNote[]
    status.value = 'ready'
    error.value = null
  }

  // Load on mount
  load()
  
  // Watch for pagePath changes if it's reactive
  if (isRef(pagePathSource) || typeof pagePathSource === 'function') {
    watch(
      typeof pagePathSource === 'function' ? pagePathSource : () => pagePathSource?.value,
      () => load(),
      { immediate: false }
    )
  }

  const add = async (text: string) => {
    const trimmed = text.trim()
    const pagePath = getPagePath()
    if (!trimmed || !pagePath) return

    isSubmitting.value = true
    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error: err } = await supabase
        .from('dev_notes')
        .insert({ page_path: pagePath, text: trimmed, done: false })
        .select('id,page_path,text,done,created_at')
        .single()

      if (err) {
        error.value = err.message
        return
      }

      if (data) {
        notes.value.push(data as DevNote)
      }
    } finally {
      isSubmitting.value = false
    }
  }

  const toggle = async (id: string, done: boolean) => {
    // Optimistic update
    const idx = notes.value.findIndex((n) => n.id === id)
    if (idx !== -1) {
      const prev = notes.value[idx].done
      notes.value[idx].done = done

      const supabase = getSupabaseBrowserClient()
      const { error: err } = await supabase
        .from('dev_notes')
        .update({ done })
        .eq('id', id)

      if (err) {
        error.value = err.message
        // Revert
        notes.value[idx].done = prev
      }
    }
  }

  const remove = async (id: string) => {
    const prevList = [...notes.value]
    notes.value = notes.value.filter((n) => n.id !== id)

    const supabase = getSupabaseBrowserClient()
    const { error: err } = await supabase.from('dev_notes').delete().eq('id', id)

    if (err) {
      error.value = err.message
      notes.value = prevList
    }
  }

  return {
    status,
    error,
    notes,
    openCount,
    totalCount,
    isSubmitting,
    load,
    add,
    toggle,
    remove,
  }
}
