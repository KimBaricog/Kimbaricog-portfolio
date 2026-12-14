import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, hasSupabase } from '../lib/supabase'
import { seedProjects } from '../data/projects'
import { normalizeProject, sortProjects } from '../lib/utils'

const DataContext = createContext(null)
const seed = seedProjects.map(normalizeProject)

export function DataProvider({ children }) {
  const [allProjects, setAllProjects] = useState(hasSupabase ? [] : seed)
  const [loading, setLoading] = useState(hasSupabase)
  const [error, setError] = useState(null)
  const [source, setSource] = useState(hasSupabase ? 'supabase' : 'seed')

  const refresh = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('projects').select('*').order('sort_order').order('created_at')
    if (error) {
      console.warn('[portfolio] Could not load projects from Supabase, showing starter data.', error.message)
      setError(error.message)
      setAllProjects(seed)
      setSource('seed')
    } else {
      setError(null)
      setAllProjects(data.map(normalizeProject))
      setSource('supabase')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!supabase) return
    refresh()
    // Live updates: any insert/update/delete on projects reloads the list
    const channel = supabase
      .channel('projects-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => refresh())
      .subscribe()
    // Logging in/out changes what RLS lets us see (admins also see drafts)
    const { data: auth } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') refresh()
    })
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    return () => {
      supabase.removeChannel(channel)
      auth.subscription.unsubscribe()
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  const value = useMemo(() => {
    const sorted = sortProjects(allProjects)
    const projects = sorted.filter((p) => p.published)
    return {
      projects, // what the public site shows
      allProjects: sorted, // includes drafts (admin)
      loading,
      error,
      source,
      refresh,
      getProject: (slug) => projects.find((p) => p.slug === slug),
    }
  }, [allProjects, loading, error, source, refresh])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
