'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut, Save, ShieldCheck } from 'lucide-react'
import { createSupabaseBrowser } from '@/lib/supabase/client'

export function AccountSettings({ userId, email, fullName, phone, isAdmin }: { userId: string | null; email?: string; fullName?: string; phone?: string; isAdmin?: boolean }) {
  const router = useRouter()
  const [name, setName] = useState(fullName ?? '')
  const [phoneNumber, setPhoneNumber] = useState(phone ?? '')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setError('')
    const supabase = createSupabaseBrowser()
    if (!supabase || !userId) return
    setBusy(true)
    const { error: updateError } = await supabase.from('profiles').update({ full_name: name.trim(), phone: phoneNumber.trim() || null, updated_at: new Date().toISOString() }).eq('id', userId)
    setBusy(false)
    if (updateError) setError('Não foi possível salvar seu perfil. Tente novamente.')
    else { setNotice('Perfil atualizado.'); router.refresh() }
  }

  async function signOut() {
    const supabase = createSupabaseBrowser()
    if (supabase) await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return <section className="panel-card account-settings">
    <div className="admin-section-header"><div><h2>Seus dados</h2><span className="form-note">{email ?? 'Comprando como visitante'}</span></div>{isAdmin && <Link href="/admin" className="admin-button"><ShieldCheck size={14} /> Administração</Link>}</div>
    {userId ? <>
      <form className="form-grid" onSubmit={saveProfile}>
        <div className="form-field"><label htmlFor="profile-full-name">Nome completo</label><input id="profile-full-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required /></div>
        <div className="form-field"><label htmlFor="profile-phone">Telefone</label><input id="profile-phone" autoComplete="tel" type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} maxLength={40} /></div>
        {notice && <p className="notice form-field full" role="status">{notice}</p>}{error && <p className="notice error form-field full" role="alert">{error}</p>}
        <div className="account-settings-actions form-field full"><button className="primary-button" type="submit" disabled={busy}><Save size={14} />{busy ? 'Salvando…' : 'Salvar perfil'}</button><button className="admin-button" type="button" onClick={signOut}><LogOut size={14} /> Sair da conta</button></div>
      </form>
    </> : <div className="account-guest-note"><p>Comprou como visitante? Acesse este dispositivo para acompanhar o pedido e ver suas chaves após a confirmação da compra.</p><div><Link className="primary-button" href="/entrar?next=/conta">Entrar</Link><Link className="secondary-button" href="/cadastro">Criar conta</Link></div></div>}
  </section>
}
