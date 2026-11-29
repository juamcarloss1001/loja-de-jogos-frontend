'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowser } from '@/lib/supabase/client'

export function StoreRealtimeSync() {
  const router = useRouter()

  useEffect(() => {
    const supabase = createSupabaseBrowser()
    if (!supabase) return
    let refreshTimer: ReturnType<typeof setTimeout> | undefined
    const refresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => router.refresh(), 250)
    }
    const tables = ['products', 'categories']
    let channel = supabase.channel('nexus-storefront-updates')
    for (const table of tables) channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, refresh)
    channel.subscribe()
    return () => {
      if (refreshTimer) clearTimeout(refreshTimer)
      void supabase.removeChannel(channel)
    }
  }, [router])

  return null
}
