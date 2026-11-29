import type { Metadata } from 'next'
import { Suspense } from 'react'
import { StoreFooter, StoreHeader } from '@/components/store-header'
import { AccountOrders } from '@/components/account-orders'
import { AccountSettings } from '@/components/account-settings'
import { createSupabaseServer } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Minha conta' }
export default async function AccountPage() {
  const supabase = await createSupabaseServer()
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } }
  const { data: profile } = supabase && user ? await supabase.from('profiles').select('full_name,phone,role').eq('id', user.id).maybeSingle() : { data: null }
  return <div className="store-shell"><StoreHeader /><main style={{ paddingTop: 35 }}><div className="page-wrap account-greeting"><p className="form-note">{user ? `Conectado como ${user.email}` : 'Acompanhe suas compras feitas neste navegador.'}</p></div><div className="page-wrap account-page-layout"><AccountSettings userId={user?.id ?? null} email={user?.email} fullName={profile?.full_name ?? user?.user_metadata?.full_name ?? ''} phone={profile?.phone ?? ''} isAdmin={profile?.role === 'admin'} /><Suspense fallback={<div className="empty-state"><p>Carregando seus pedidos…</p></div>}><AccountOrders /></Suspense></div></main><StoreFooter /></div>
}
