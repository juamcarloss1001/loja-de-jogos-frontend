import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CheckCircle2, Gamepad2, ShieldCheck, Zap } from 'lucide-react'
import { AddToCartButton } from '@/components/product-card'
import { StoreFooter, StoreHeader } from '@/components/store-header'
import { createSupabaseServer } from '@/lib/supabase/server'
import { formatBRL } from '@/lib/store-types'
import type { Product } from '@/lib/store-types'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createSupabaseServer()
  if (!supabase) return { title: 'Jogo digital' }
  const { data } = await supabase.from('products').select('title,description').eq('slug', slug).eq('is_active', true).maybeSingle()
  return { title: data?.title ?? 'Jogo digital', description: data?.description?.slice(0, 155) }
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params
  const supabase = await createSupabaseServer()
  if (!supabase) notFound()
  const [{ data: rawProduct }, { data: stock }] = await Promise.all([
    supabase.from('products').select('id,category_id,title,slug,description,platform,price,compare_at_price,cover_url,is_featured,is_active,created_at,categories(name,slug)').eq('slug', slug).eq('is_active', true).maybeSingle(),
    supabase.rpc('store_available_stock'),
  ])
  if (!rawProduct) notFound()
  const product = rawProduct as unknown as Product
  product.price = Number(product.price)
  product.available_count = Number(stock?.find((row: { product_id: string }) => row.product_id === product.id)?.available_count ?? 0)
  return (
    <div className="store-shell"><StoreHeader /><main className="page-wrap">
      <div style={{ paddingTop: 28 }}><Link href="/catalog" className="text-link"><ArrowLeft size={14} /> Voltar ao catálogo</Link></div>
      <article className="product-detail">
        <div className="detail-cover">{product.cover_url ? <img src={product.cover_url} alt={`Capa de ${product.title}`} /> : <div className="cover-fallback"><Gamepad2 size={64} aria-hidden="true" /></div>}</div>
        <div className="detail-copy">
          <span className="eyebrow">{product.categories?.name ?? 'Jogo digital'} · {product.platform}</span>
          <h1>{product.title}</h1>
          <p>{product.description || 'Explore este jogo digital e prepare-se para a próxima aventura.'}</p>
          <div className="detail-tags"><span className="detail-tag">{product.platform}</span><span className="detail-tag">Entrega digital</span><span className="detail-tag">{product.available_count > 0 ? `${product.available_count} disponíveis` : 'Sem estoque'}</span></div>
          <div className="detail-price">{formatBRL(product.price)}</div>
          <AddToCartButton productId={product.id} disabled={product.available_count < 1} />
          <div className="trust-strip" style={{ gridTemplateColumns: '1fr', paddingTop: 22 }}>
            <div className="trust-item"><span className="trust-icon"><Zap size={18} /></span><div><strong>Entrega digital simulada</strong><span>Ao confirmar, uma chave é entregue e removida do estoque disponível.</span></div></div>
            <div className="trust-item"><span className="trust-icon"><ShieldCheck size={18} /></span><div><strong>Sem cobrança real</strong><span>Esta demonstração não processa Pix, cartão ou outros pagamentos.</span></div></div>
            <div className="trust-item"><span className="trust-icon"><CheckCircle2 size={18} /></span><div><strong>Estoque validado</strong><span>Preço e disponibilidade são conferidos no servidor.</span></div></div>
          </div>
        </div>
      </article>
    </main><StoreFooter /></div>
  )
}
