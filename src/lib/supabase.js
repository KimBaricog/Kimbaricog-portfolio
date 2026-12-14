import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
// Supabase now calls this the "publishable key"; older projects call it the "anon key"
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

// null when the env vars aren't set — the site then runs on the starter data in src/data
export const supabase = url && key ? createClient(url, key) : null
export const hasSupabase = Boolean(supabase)
export const IMAGE_BUCKET = 'project-images'

// Paths inside the image bucket for a list of public URLs (used to clean up deleted images)
export function storagePaths(urls = []) {
  const marker = `/storage/v1/object/public/${IMAGE_BUCKET}/`
  return urls.filter((u) => u?.includes(marker)).map((u) => decodeURIComponent(u.split(marker)[1]))
}
