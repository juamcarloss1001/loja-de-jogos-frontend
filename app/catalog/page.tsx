import type { Metadata } from 'next'
import { CatalogExperience } from '@/components/catalog-experience'
import { StoreFooter, StoreHeader } from '@/components/store-header'
import { getStoreCatalog } from '@/lib/store-data'

export const metadata: Metadata = { title: 'Catálogo de jogos', description: 'Busque jogos digitais por categoria e plataforma na NEXUS.' }

type CatalogPageProps = { searchParams: Promise<{ q?: string; categoria?: string }> }

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const [params, catalog] = await Promise.all([searchParams, getStoreCatalog()])
  const category = catalog.categories.find((item) => item.slug === params.categoria)
  return (
    <div className="store-shell">
      <StoreHeader />
      <main className="page-wrap catalog-page">
        <span className="eyebrow">Todos os mundos em um só lugar</span>
        <h1 className="page-title">Catálogo de jogos</h1>
        <p className="page-subtitle">Escolha sua plataforma, encontre sua próxima história e receba digitalmente.</p>
        <CatalogExperience products={catalog.products} categories={catalog.categories} initialQuery={params.q ?? ''} initialCategoryId={category?.id} />
      </main>
      <StoreFooter />
    </div>
  )
}
