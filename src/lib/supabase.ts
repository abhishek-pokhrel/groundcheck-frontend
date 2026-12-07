import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Supabase is used ONLY for authentication. All data goes through the backend API.
let client: SupabaseClient | undefined

export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY
    if (!url || !key) {
      throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local')
    }
    client = createClient(url, key)
  }
  return client
}

export async function getAccessToken(): Promise<string | null> {
  const { data } = await getSupabase().auth.getSession()
  return data.session?.access_token ?? null
}
