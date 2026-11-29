'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowser } from '@/lib/supabase/client'

export function ResetPassword() {
  const router = useRouter()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setError('')
    setBusy(true)
    const password = String(new FormData(event.currentTarget).get('password') ?? '')
    const supabase = createSupabaseBrowser()
    if (!supabase) { setError('A autenticação não está configurada.'); setBusy(false); return }
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) setError('O link pode ter expirado. Solicite uma nova recuperação de senha.')
    else { setNotice('Senha atualizada. Você já pode entrar na sua conta.'); router.push('/conta'); router.refresh() }
    setBusy(false)
  }

  return <main className="auth-wrap"><section className="auth-card"><Link href="/" className="brand">NEXUS<span className="brand-accent">.</span></Link><h1>Defina uma nova senha</h1><p>Escolha uma senha forte para proteger sua conta.</p>{error && <div className="notice error" role="alert">{error}</div>}{notice && <div className="notice" role="status">{notice}</div>}<form className="form-stack" onSubmit={submit}><div className="form-field"><label htmlFor="new-password">Nova senha</label><input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></div><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Atualizar senha'}</button></form></section></main>
}
