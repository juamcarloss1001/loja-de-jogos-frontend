'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { ArrowLeft, CheckCircle2, KeyRound, PackageCheck, ShieldCheck } from 'lucide-react'
import { formatBRL } from '@/lib/store-types'
import type { CartLine } from '@/lib/store-types'

const fetcher = async (url: string) => {
  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Não foi possível carregar o checkout.')
  return data
}

type CheckoutOrder = {
  orderId: string
  totalAmount: number | string
  idempotencyKey: string
}

export function CheckoutExperience() {
  const { data: cart, isLoading: cartLoading } = useSWR('/api/cart', fetcher)
  const { data: checkout, isLoading: checkoutLoading } = useSWR('/api/checkout', fetcher)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<CheckoutOrder | null>(null)
  const items: CartLine[] = cart?.items ?? []

  async function confirmPurchase() {
    if (!checkout?.idempotencyKey || busy) return
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmed: true, idempotencyKey: checkout.idempotencyKey }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Não foi possível concluir a compra demonstrativa.')
      setCompletedOrder(result)
      await mutate('/api/cart')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível concluir a compra demonstrativa.')
    } finally {
      setBusy(false)
    }
  }

  if (completedOrder) {
    return (
      <section className="page-wrap">
        <div className="panel-card" style={{ maxWidth: 620, margin: '28px auto', padding: 'clamp(22px, 6vw, 38px)', textAlign: 'center' }}>
          <span className="trust-icon" style={{ margin: '0 auto 16px' }}><CheckCircle2 size={24} aria-hidden="true" /></span>
          <span className="eyebrow">Pedido #{completedOrder.orderId.slice(0, 8).toUpperCase()}</span>
          <h1 className="page-title" style={{ marginTop: 10 }}>Compra demonstrativa concluída</h1>
          <p className="page-subtitle" style={{ margin: '0 auto 22px' }}>Nenhuma cobrança real foi feita. As chaves foram separadas do estoque e estão disponíveis na sua conta.</p>
          <div className="summary-total" style={{ marginBottom: 22 }}><span>Total simulado</span><strong>{formatBRL(Number(completedOrder.totalAmount))}</strong></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <Link href="/conta" className="primary-button"><KeyRound size={15} aria-hidden="true" /> Ver minhas chaves</Link>
            <Link href="/catalog" className="secondary-button">Voltar à loja</Link>
          </div>
        </div>
      </section>
    )
  }

  if (cartLoading || checkoutLoading) return <div className="page-wrap empty-state"><p>Carregando seu pedido…</p></div>
  if (!items.length) return <div className="page-wrap empty-state"><div><h3>Seu carrinho está vazio</h3><p>Adicione jogos antes de confirmar a compra demonstrativa.</p><Link href="/catalog" className="primary-button" style={{ marginTop: 16 }}>Explorar catálogo</Link></div></div>

  return (
    <section className="page-wrap">
      <Link href="/carrinho" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Voltar ao carrinho</Link>
      <h1 className="page-title">Confirmar compra</h1>
      <p className="page-subtitle">Confira os itens e confirme para concluir a demonstração.</p>
      <div className="notice" role="note" style={{ marginTop: 16 }}>
        Esta é uma compra simulada: não há cobrança real, cartão, Pix ou integração com gateway. Ao confirmar, uma chave disponível será marcada como entregue e sairá do estoque.
      </div>
      {!checkout?.simulationEnabled && <div className="notice error" role="status" style={{ marginTop: 12 }}>A compra demonstrativa está desativada fora do ambiente de desenvolvimento e preview.</div>}
      {notice && <div className="notice error" role="alert" style={{ marginTop: 12 }}>{notice}</div>}
      <div className="cart-layout">
        <div className="panel-card" style={{ padding: 'clamp(18px, 3vw, 24px)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13 }}>
            <span className="trust-icon" aria-hidden="true"><PackageCheck size={20} /></span>
            <div>
              <h2 style={{ margin: '1px 0 6px', fontSize: 17 }}>Entrega digital de demonstração</h2>
              <p className="form-note" style={{ margin: 0 }}>A confirmação reserva e entrega automaticamente as chaves do estoque para este pedido.</p>
            </div>
          </div>
          <div className="notice" style={{ display: 'flex', gap: 9, alignItems: 'flex-start', marginTop: 20 }}>
            <ShieldCheck size={16} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: 1 }} />
            <span>Sem cobrança real. O valor abaixo serve apenas para demonstração e não será enviado a um provedor de pagamento.</span>
          </div>
          <button
            type="button"
            className="primary-button"
            disabled={busy || !checkout?.simulationEnabled || !checkout?.idempotencyKey}
            onClick={() => void confirmPurchase()}
            style={{ width: '100%', minHeight: 48, justifyContent: 'center', marginTop: 20 }}
          >
            {busy ? 'Concluindo compra…' : 'Confirmar compra simulada'}
          </button>
          <p className="form-note" style={{ display: 'flex', gap: 7, alignItems: 'center', justifyContent: 'center', margin: '12px 0 0', textAlign: 'center' }}><CheckCircle2 size={14} aria-hidden="true" /> Estoque validado no servidor antes da entrega.</p>
        </div>
        <aside className="summary-card">
          <h2 style={{ margin: 0, fontSize: 17 }}>Resumo do pedido</h2>
          {items.map((item) => <div className="summary-row" key={item.product.id}><span>{item.product.title} × {item.quantity}</span><strong>{formatBRL(Number(item.product.price) * item.quantity)}</strong></div>)}
          <div className="summary-total"><span>Total simulado</span><strong>{formatBRL(Number(cart?.subtotal ?? 0))}</strong></div>
          <p className="form-note" style={{ marginTop: 14 }}>A compra só é confirmada após a validação final de estoque e a entrega das chaves.</p>
        </aside>
      </div>
    </section>
  )
}
