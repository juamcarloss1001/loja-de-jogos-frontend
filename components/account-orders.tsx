'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { KeyRound, PackageCheck, RefreshCw } from 'lucide-react'
import { formatBRL } from '@/lib/store-types'

const fetcher = (url: string) => fetch(url).then((response) => response.json())
type Order = { id: string; status: string; payment_status: string; payment_method: string; total_amount: number; created_at: string; order_items: { id: string; product_title: string; platform: string; quantity: number; line_total: number }[] }

const statusLabel: Record<string, string> = { awaiting_payment: 'Aguardando confirmação', fulfilled: 'Compra concluída', inventory_issue: 'Em análise', cancelled: 'Cancelado', refunded: 'Reembolsado', approved: 'Compra confirmada', rejected: 'Compra recusada', pending: 'Aguardando confirmação' }

export function AccountOrders() {
  const { data, error, isLoading, mutate } = useSWR('/api/account/orders', fetcher, { refreshInterval: 15000, revalidateOnFocus: true })
  const [revealed, setRevealed] = useState<Record<string, { keys?: { id: string; key_value: string; order_items: { product_title: string; platform: string } | null }[]; error?: string; loading?: boolean }>>({})
  const orders: Order[] = data?.orders ?? []

  async function reveal(orderId: string) {
    setRevealed((current) => ({ ...current, [orderId]: { loading: true } }))
    const response = await fetch(`/api/account/keys?orderId=${encodeURIComponent(orderId)}`)
    const result = await response.json()
    setRevealed((current) => ({ ...current, [orderId]: response.ok ? { keys: result.keys } : { error: result.error } }))
  }

  return (
    <section className="page-wrap">
      <div className="account-heading"><div><span className="eyebrow">Seu espaço na NEXUS</span><h1 className="page-title">Minha conta</h1><p className="page-subtitle">Acompanhe seus pedidos e acesse as chaves digitais entregues.</p></div><button className="admin-button" onClick={() => mutate()} type="button"><RefreshCw size={14} /> Atualizar</button></div>
      {error && <div className="notice error" role="alert">Não foi possível carregar seus pedidos.</div>}
      {isLoading ? <div className="empty-state"><p>Carregando seus pedidos…</p></div> : orders.length === 0 ? <div className="empty-state"><div><PackageCheck size={30} color="#b49aff" /><h3 style={{ marginTop: 12 }}>Nenhum pedido por aqui</h3><p>Quando você fizer uma compra, ela aparecerá nesta página.</p></div></div> : <div className="order-list">{orders.map((order) => {
        const paymentPaid = order.payment_status === 'approved' && order.status === 'fulfilled'
        const state = revealed[order.id]
        return <article className="panel-card order-card" key={order.id}>
          <div className="order-header"><div><strong>Pedido #{order.id.slice(0, 8).toUpperCase()}</strong><span>{new Date(order.created_at).toLocaleString('pt-BR')}</span></div><span className={`status-pill ${paymentPaid ? 'success' : order.payment_status === 'pending' ? 'warning' : 'danger'}`}>{statusLabel[order.status] ?? order.status}</span></div>
          <div className="order-items">{order.order_items.map((item) => <div className="summary-row" key={item.id}><span>{item.product_title} · {item.platform} × {item.quantity}</span><span>{formatBRL(Number(item.line_total))}</span></div>)}</div>
          <div className="order-footer"><strong>Total {formatBRL(Number(order.total_amount))}</strong>{paymentPaid ? <button className="admin-button" type="button" onClick={() => reveal(order.id)} disabled={state?.loading}><KeyRound size={14} />{state?.loading ? 'Carregando…' : 'Ver chave(s)'}</button> : <span className="form-note">A compra ainda aguarda confirmação.</span>}</div>
          {state?.error && <p className="notice error" role="alert" style={{ marginTop: 12 }}>{state.error}</p>}
          {state?.keys && <div className="delivered-keys" aria-live="polite">{state.keys.map((key) => <div className="key-row" key={key.id}><div><span className="product-category">{key.order_items?.product_title ?? 'Jogo digital'}</span><code>{key.key_value}</code></div><button className="admin-button" type="button" onClick={() => navigator.clipboard.writeText(key.key_value)}>Copiar</button></div>)}</div>}
        </article>
      })}</div>}
    </section>
  )
}
