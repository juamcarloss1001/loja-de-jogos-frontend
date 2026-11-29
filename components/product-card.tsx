'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR from 'swr'
import { Check, Gamepad2, Plus } from 'lucide-react'
import type { Product } from '@/lib/store-types'
import { formatBRL } from '@/lib/store-types'

const fetcher = (url: string) => fetch(url).then((response) => response.json())

export function AddToCartButton({ productId, disabled = false, compact = false }: { productId: string; disabled?: boolean; compact?: boolean }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const { mutate } = useSWR('/api/cart', fetcher)

  async function addToCart(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    if (busy || disabled) return
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Não foi possível adicionar este jogo.')
      setMessage('Adicionado ao carrinho')
      await mutate(result, false)
      window.setTimeout(() => setMessage(''), 2200)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível adicionar.')
      window.setTimeout(() => setMessage(''), 3200)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className={compact ? 'add-button' : 'primary-button'} onClick={addToCart} disabled={disabled || busy} aria-label={disabled ? 'Sem estoque disponível' : 'Adicionar ao carrinho'}>
        {busy ? <span aria-hidden="true">…</span> : disabled ? <Check size={15} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
        {!compact && (disabled ? 'Indisponível' : busy ? 'Adicionando…' : 'Adicionar ao carrinho')}
      </button>
      {message && <span className="sr-only" role="status" aria-live="polite">{message}</span>}
    </>
  )
}

export function ProductCard({ product }: { product: Product }) {
  const stock = product.available_count ?? 0
  return (
    <article className="product-card">
      <Link href={`/jogos/${product.slug}`} className="product-cover" aria-label={`Ver detalhes de ${product.title}`}>
        {product.cover_url ? <img src={product.cover_url} alt={`Capa de ${product.title}`} loading="lazy" /> : <span className="cover-fallback"><Gamepad2 size={42} aria-hidden="true" /></span>}
        <span className="cover-platform">{product.platform}</span>
        <span className="cover-stock">{stock > 0 ? `${stock} ${stock === 1 ? 'unidade' : 'unidades'}` : 'Esgotado'}</span>
      </Link>
      <div className="product-info">
        <span className="product-category">{product.categories?.name ?? 'Jogo digital'}</span>
        <Link href={`/jogos/${product.slug}`} className="product-title">{product.title}</Link>
        <div className="product-bottom">
          <div>
            {product.compare_at_price && product.compare_at_price > product.price && <span className="product-old-price">{formatBRL(product.compare_at_price)}</span>}
            <span className="product-price">{formatBRL(product.price)}</span>
          </div>
          <AddToCartButton productId={product.id} disabled={stock < 1} compact />
        </div>
      </div>
    </article>
  )
}
