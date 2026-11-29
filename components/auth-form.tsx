'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Gamepad2, LoaderCircle, Mail, ShieldCheck } from 'lucide-react'
import { createSupabaseBrowser } from '@/lib/supabase/client'

type Mode = 'login' | 'signup' | 'reset'
const copy = {
  login: { title: 'Boas-vindas de volta', description: 'Entre na sua conta para acompanhar seus pedidos e acessar seus jogos.', action: 'Entrar', alternate: 'Ainda não tem uma conta?', link: 'Criar conta', href: '/cadastro' },
  signup: { title: 'Crie sua conta', description: 'Acompanhe compras e encontre suas chaves digitais em um só lugar.', action: 'Criar conta', alternate: 'Já tem uma conta?', link: 'Entrar', href: '/entrar' },
  reset: { title: 'Recuperar acesso', description: 'Enviaremos um link para redefinir a senha do seu e-mail.', action: 'Enviar instruções', alternate: 'Lembrou a senha?', link: 'Voltar ao login', href: '/entrar' },
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const content = copy[mode]

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')
    const supabase = createSupabaseBrowser()
    if (!supabase) {
      setError('A autenticação Supabase não está configurada neste ambiente.')
      setBusy(false)
      return
    }
    try {
      if (mode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`}?next=/redefinir-senha` })
        if (resetError) throw resetError
        setNotice('Se esse e-mail estiver cadastrado, você receberá as instruções de recuperação.')
      } else if (mode === 'signup') {
        const fullName = String(form.get('fullName') ?? '').trim()
        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`}?next=/conta` },
        })
        if (signupError) throw signupError
        if (data.session) router.push('/conta')
        else setNotice('Confira seu e-mail para confirmar a conta antes de entrar.')
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
        if (loginError) throw loginError
        const next = searchParams.get('next')
        router.push(next?.startsWith('/') && !next.startsWith('//') ? next : '/conta')
        router.refresh()
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : ''
      setError(message.toLowerCase().includes('invalid login credentials') ? 'E-mail ou senha incorretos.' : message.toLowerCase().includes('already registered') ? 'Este e-mail já possui uma conta.' : 'Não foi possível concluir a solicitação. Confira os dados e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-wrap">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link href="/" className="brand"><span className="brand-mark"><Gamepad2 size={18} /></span><span>NEXUS<span className="brand-accent">.</span></span></Link>
        <h1 id="auth-title">{content.title}</h1>
        <p>{content.description}</p>
        {notice && <div className="notice" role="status">{notice}</div>}
        {error && <div className="notice error" role="alert">{error}</div>}
        <form className="form-stack" onSubmit={submit} style={{ marginTop: 20 }}>
          {mode === 'signup' && <div className="form-field"><label htmlFor="auth-name">Nome completo</label><input id="auth-name" name="fullName" autoComplete="name" required minLength={2} maxLength={120} /></div>}
          <div className="form-field"><label htmlFor="auth-email">E-mail</label><input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
          {mode !== 'reset' && <div className="form-field"><label htmlFor="auth-password">Senha</label><input id="auth-password" name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} />{mode === 'signup' && <span className="form-note">Use ao menos 8 caracteres.</span>}</div>}
          {mode === 'login' && <Link className="text-link" href="/recuperar-senha" style={{ justifyContent: 'flex-end' }}>Esqueci minha senha</Link>}
          <button className="primary-button" type="submit" disabled={busy} style={{ width: '100%', marginTop: 4 }}>{busy ? <LoaderCircle size={16} className="spin" /> : mode === 'reset' ? <Mail size={15} /> : <ShieldCheck size={15} />}{busy ? 'Aguarde…' : content.action}</button>
        </form>
        <div className="auth-divider"><span>{content.alternate}</span><Link href={content.href}>{content.link}</Link></div>
        <p className="form-note" style={{ marginTop: 18, textAlign: 'center' }}>Sua senha é protegida pelo Supabase Auth. Nunca solicitamos dados de cartão nesta página.</p>
      </section>
    </main>
  )
}
