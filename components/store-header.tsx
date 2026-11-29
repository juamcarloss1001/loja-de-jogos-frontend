'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import useSWR from 'swr'
import { Gamepad2, Search, ShoppingBag, UserRound } from 'lucide-react'

const fetcher = (url: string) => fetch(url).then((response) => response.json())

function HeaderSearchFallback() {
  return (
    <form className="header-search" action="/catalog" method="get" role="search">
      <Search size={16} aria-hidden="true" />
      <label className="sr-only" htmlFor="store-search">Buscar jogos</label>
      <input id="store-search" name="q" placeholder="Buscar jogos, franquias..." />
    </form>
  )
}

function HeaderSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const target = query.trim() ? `/catalog?q=${encodeURIComponent(query.trim())}` : '/catalog'
    router.push(target)
  }

  return (
    <form className="header-search" onSubmit={submitSearch} role="search">
      <Search size={16} aria-hidden="true" />
      <label className="sr-only" htmlFor="store-search">Buscar jogos</label>
      <input id="store-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar jogos, franquias..." />
    </form>
  )
}

export function StoreHeader({ initialItemCount = 0 }: { initialItemCount?: number }) {
  const pathname = usePathname()
  const { data } = useSWR('/api/cart', fetcher, { revalidateOnFocus: false })
  const itemCount = Array.isArray(data?.items)
    ? data.items.reduce((total: number, line: { quantity: number }) => total + line.quantity, 0)
    : initialItemCount

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="NEXUS, página inicial">
          <span className="brand-mark"><Gamepad2 size={18} aria-hidden="true" /></span>
          <span>NEXUS<span className="brand-accent">.</span></span>
        </Link>
        <nav className="nav-links" aria-label="Navegação principal">
          <Link className={pathname === '/' ? 'active' : ''} href="/">Início</Link>
          <Link className={pathname.startsWith('/catalog') || pathname.startsWith('/jogos') ? 'active' : ''} href="/catalog">Jogos</Link>
          <a href="/#vantagens">Vantagens</a>
        </nav>
        <Suspense fallback={<HeaderSearchFallback />}>
          <HeaderSearch />
        </Suspense>
        <div className="header-actions">
          <Link href="/carrinho" className="icon-button" aria-label={`Carrinho, ${itemCount} itens`}>
            <ShoppingBag size={17} aria-hidden="true" />
            {itemCount > 0 && <span className="cart-count" aria-hidden="true">{itemCount > 99 ? '99+' : itemCount}</span>}
          </Link>
          <Link href="/conta" className="header-account"><UserRound size={15} aria-hidden="true" /> Minha conta</Link>
        </div>
      </div>
    </header>
  )
}

export function StoreFooter() {
  return (
    <footer className="site-footer">
      <div className="page-wrap footer-inner">
        <Link href="/" className="brand"><span className="brand-mark"><Gamepad2 size={17} /></span><span>NEXUS<span className="brand-accent">.</span></span></Link>
        <span>Jogos digitais, novas histórias. © {new Date().getFullYear()} NEXUS.</span>
        <nav className="project-demo-links" aria-label="Links da demonstração acadêmica"><Link href="/">Frontend</Link><a href="/backend" target="_blank" rel="noreferrer">Backend API</a><a href="/api/catalog" target="_blank" rel="noreferrer">Catálogo JSON</a><a href="/api/cart" target="_blank" rel="noreferrer">Carrinho JSON</a><Link href="/admin">Painel CRUD</Link></nav>
        <span>Pagamento processado com segurança.</span>
      </div>
    </footer>
  )
}
