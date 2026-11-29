import Link from 'next/link'
import { ArrowRight, BadgeCheck, Headphones, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { CatalogExperience } from '@/components/catalog-experience'
import { ProductCard } from '@/components/product-card'
import { StoreFooter, StoreHeader } from '@/components/store-header'
import { getStoreCatalog } from '@/lib/store-data'

export default async function HomePage() {
  const { products, categories, bestSellers = [], connected } = await getStoreCatalog()
  const featured = products.filter((product) => product.is_featured).slice(0, 5)
  const newest = [...products].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5)

  return (
    <div className="store-shell">
      <StoreHeader />
      <main>
        <div className="page-wrap">
          <section className="hero" style={{ backgroundImage: 'url(/nebula-hero.png)' }} aria-labelledby="hero-title">
            <div className="hero-content">
              <span className="eyebrow"><span className="eyebrow-dot" /> O próximo nível começa aqui</span>
              <h1 id="hero-title">Sua próxima<br />grande <span>aventura.</span></h1>
              <p>Jogos digitais para quem vive cada partida. Explore o catálogo, simule uma compra e receba sua chave online — sem cobrança real neste ambiente.</p>
              <div className="hero-actions">
                <Link href="/catalog" className="primary-button">Explorar jogos <ArrowRight size={16} aria-hidden="true" /></Link>
                <a href="#destaques" className="secondary-button">Ver destaques</a>
              </div>
            </div>
          </section>
          <section className="trust-strip" id="vantagens" aria-label="Vantagens da NEXUS">
            <div className="trust-item"><span className="trust-icon"><Zap size={19} /></span><div><strong>Entrega digital</strong><span>Seus jogos no seu ritmo</span></div></div>
            <div className="trust-item"><span className="trust-icon"><ShieldCheck size={19} /></span><div><strong>Compra simulada</strong><span>Sem cobrança ou gateway de pagamento</span></div></div>
            <div className="trust-item"><span className="trust-icon"><Headphones size={19} /></span><div><strong>Suporte de verdade</strong><span>Atendimento em português</span></div></div>
          </section>
          {categories.length > 0 && <section className="section" aria-labelledby="category-title">
            <div className="section-heading"><div><span className="eyebrow">Descubra seu estilo</span><h2 id="category-title">Explore por categoria</h2></div></div>
            <div className="category-chips">{categories.map((category) => <Link key={category.id} className="category-chip" href={`/catalog?categoria=${encodeURIComponent(category.slug)}`}><Sparkles size={14} aria-hidden="true" />{category.name}<ArrowRight size={13} aria-hidden="true" /></Link>)}</div>
          </section>}
          {featured.length > 0 && <section className="section" id="destaques" aria-labelledby="featured-title">
            <div className="section-heading"><div><span className="eyebrow">Escolhas da equipe</span><h2 id="featured-title">Em destaque</h2><p>Jogos selecionados para sua próxima sessão.</p></div><Link href="/catalog" className="text-link">Ver catálogo completo <ArrowRight size={14} /></Link></div>
            <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          </section>}
          {bestSellers.length > 0 && <section className="section" aria-labelledby="best-title">
            <div className="section-heading"><div><span className="eyebrow"><BadgeCheck size={13} /> Favoritos dos jogadores</span><h2 id="best-title">Mais vendidos</h2></div><Link href="/catalog" className="text-link">Explorar todos <ArrowRight size={14} /></Link></div>
            <div className="product-grid">{bestSellers.slice(0, 5).map((product) => <ProductCard key={product.id} product={product} />)}</div>
          </section>}
          {newest.length > 0 && <section className="section" aria-labelledby="newest-title">
            <div className="section-heading"><div><span className="eyebrow">Acabaram de chegar</span><h2 id="newest-title">Novidades na loja</h2></div><Link href="/catalog" className="text-link">Ver novidades <ArrowRight size={14} /></Link></div>
            <div className="product-grid">{newest.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          </section>}
          <section className="section" aria-labelledby="catalog-title">
            <div className="section-heading"><div><span className="eyebrow">Catálogo completo</span><h2 id="catalog-title">Encontre seu próximo jogo</h2><p>Filtre por plataforma, categoria ou faixa de preço.</p></div></div>
            {!connected && <div className="notice error">Não foi possível conectar ao catálogo. Confira a configuração do Supabase no ambiente do projeto.</div>}
            <CatalogExperience products={products} categories={categories} />
          </section>
        </div>
      </main>
      <StoreFooter />
    </div>
  )
}
