'use client'

import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import type { Category, Product } from '@/lib/store-types'
import { ProductCard } from '@/components/product-card'

export function CatalogExperience({ products, categories, initialQuery = '', initialCategoryId }: { products: Product[]; categories: Category[]; initialQuery?: string; initialCategoryId?: string }) {
  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategoryId ?? 'all')
  const [platform, setPlatform] = useState('all')
  const [sort, setSort] = useState('featured')

  const platforms = useMemo(() => Array.from(new Set(products.map((product) => product.platform).filter(Boolean)).values()).sort(), [products])
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR')
    const result = products.filter((product) => {
      const matchesQuery = !normalizedQuery || `${product.title} ${product.description} ${product.platform} ${product.categories?.name ?? ''}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
      return matchesQuery && (category === 'all' || product.category_id === category) && (platform === 'all' || product.platform === platform)
    })
    if (sort === 'price-asc') return result.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return result.sort((a, b) => b.price - a.price)
    if (sort === 'newest') return result.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return result.sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
  }, [products, query, category, platform, sort])

  return (
    <>
      <div className="catalog-toolbar" aria-label="Filtros do catálogo">
        <label className="header-search" style={{ flex: '1 1 240px' }}>
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Buscar no catálogo</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome, gênero ou franquia" />
        </label>
        <label>
          <span className="sr-only">Filtrar por categoria</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Categoria">
            <option value="all">Todas as categorias</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Filtrar por plataforma</span>
          <select value={platform} onChange={(event) => setPlatform(event.target.value)} aria-label="Plataforma">
            <option value="all">Todas as plataformas</option>
            {platforms.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Ordenar catálogo</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar">
            <option value="featured">Destaques</option>
            <option value="newest">Mais recentes</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
          </select>
        </label>
        <span className="form-note"><SlidersHorizontal size={14} aria-hidden="true" /> {filtered.length} jogos</span>
      </div>
      {filtered.length ? (
        <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <div className="empty-state">
          <div><h3>{products.length ? 'Nenhum jogo encontrado' : 'Novas aventuras chegando'}</h3><p>{products.length ? 'Tente alterar sua busca ou os filtros selecionados.' : 'Estamos preparando o catálogo. Volte em breve para descobrir os próximos lançamentos.'}</p></div>
        </div>
      )}
    </>
  )
}
