import { createBrowserClient } from '@supabase/ssr'

let _instance: ReturnType<typeof createBrowserClient> | null = null

export function getSupabaseBrowserClient() {
  if (!_instance) {
    const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string
    const key = import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
    
    if (!url || !key) {
      console.error('[v0] Missing Supabase env vars! Check that NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.')
    }
    
    _instance = createBrowserClient(url, key)
  }
  return _instance
}
