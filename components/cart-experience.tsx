'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR from 'swr'
import { ArrowRight, Gamepad2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import type { CartLine } from '@/lib/store-types'
import { formatBRL } from '@/lib/store-types'

const fetcher = (url: string) => fetch(url).then((response) => response.json())
type CartSnapshot = { items: CartLine[]; subtotal: number; itemCount: number }

export function CartExperience({ initialCart }: { initialCart: CartSnapshot }) {
  const { data, error, mutate, isLoading } = useSWR('/api/cart', fetcher, { fallbackData: initialCart, revalidateOnFocus: true })
  const [notice, setNotice] = useState('')
  const [busyProduct, setBusyProduct] = useState('')
  const items: CartLine[] = data?.items ?? []

  async function update(productId: string, quantity?: number) {
    setBusyProduct(productId)
    setNotice('')
    try {
      const response = await fetch('/api/cart', {
        method: quantity === undefined ? 'DELETE' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quantity === undefined ? { productId } : { productId, quantity }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Não foi possível atualizar o carrinho.')
      await mutate(result, false)
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : 'Não foi possível atualizar o carrinho.')
    } finally {
      setBusyProduct('')
    }
  }

  return (
    <section className="page-wrap">
      <span className="eyebrow">Sua seleção</span>
      <h1 className="page-title">Seu carrinho</h1>
      <p className="page-subtitle">Revise seus jogos antes de confirmar a compra demonstrativa.</p>
      {error && <div className="notice error" role="alert">Não foi possível carregar o carrinho.</div>}
      {notice && <div className="notice error" role="alert">{notice}</div>}
      {isLoading && !data ? <div className="empty-state"><p>Carregando seu carrinho…</p></div> : items.length === 0 ? (
        <div className="empty-state"><div><span className="trust-icon" style={{ margin: '0 auto 14px' }}><ShoppingBag size={20} /></span><h3>Seu carrinho está vazio</h3><p>Explore o catálogo para encontrar sua próxima aventura.</p><Link href="/catalog" className="primary-button" style={{ marginTop: 18 }}>Explorar jogos <ArrowRight size={15} /></Link></div></div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list" aria-label="Itens no carrinho">
            {items.map((line) => <article className="cart-line" key={line.id}>
              <Link href={`/jogos/${line.product.slug}`} className="cart-thumb" aria-label={`Ver ${line.product.title}`}>
                {line.product.cover_url ? <img src={line.product.cover_url} alt={`Capa de ${line.product.title}`} /> : <span className="cover-fallback"><Gamepad2 size={25} /></span>}
              </Link>
              <div><span className="product-category">{line.product.platform}</span><Link href={`/jogos/${line.product.slug}`} className="product-title">{line.product.title}</Link><span className="form-note">{line.available_count > 0 ? `${line.available_count} disponível(is)` : 'Estoque esgotado'}</span></div>
              <div className="cart-line-end"><div className="quantity-control" aria-label={`Quantidade: ${line.quantity}`}>
                <button type="button" onClick={() => line.quantity > 1 ? update(line.product.id, line.quantity - 1) : update(line.product.id)} aria-label="Diminuir quantidade" disabled={busyProduct === line.product.id}><Minus size={13} /></button>
                <span style={{ minWidth: 16, textAlign: 'center', fontSize: 12 }}>{line.quantity}</span>
                <button type="button" onClick={() => update(line.product.id, line.quantity + 1)} aria-label="Aumentar quantidade" disabled={busyProduct === line.product.id || line.quantity >= Math.min(20, line.available_count)}><Plus size={13} /></button>
              </div><strong>{formatBRL(Number(line.product.price) * line.quantity)}</strong><button className="icon-button" type="button" onClick={() => update(line.product.id)} aria-label={`Remover ${line.product.title}`} disabled={busyProduct === line.product.id}><Trash2 size={14} /></button></div>
            </article>)}
          </div>
          <aside className="summary-card"><h2 style={{ margin: 0, fontSize: 17 }}>Resumo do pedido</h2><div className="summary-row"><span>Subtotal</span><span>{formatBRL(Number(data?.subtotal ?? 0))}</span></div><div className="summary-row"><span>Entrega</span><span>Digital</span></div><div className="summary-total"><span>Total</span><span>{formatBRL(Number(data?.subtotal ?? 0))}</span></div><p className="form-note" style={{ margin: '15px 0' }}>O estoque e o valor final serão validados novamente antes de concluir.</p><Link href="/checkout" className="primary-button" style={{ width: '100%' }}>Continuar para compra simulada <ArrowRight size={15} /></Link><Link href="/catalog" className="text-link" style={{ justifyContent: 'center', width: '100%', marginTop: 15 }}>Continuar comprando</Link></aside>
        </div>
      )}
    </section>
  )
}
