'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { Activity, Archive, Boxes, ChartNoAxesCombined, CirclePlus, CreditCard, KeyRound, LayoutDashboard, Pencil, Plus, RefreshCw, ShieldCheck, Tags, Trash2, Users, X } from 'lucide-react'
import type { Category, Product } from '@/lib/store-types'
import { formatBRL } from '@/lib/store-types'
import { createSupabaseBrowser } from '@/lib/supabase/client'

const fetcher = (url: string) => fetch(url).then(async (response) => {
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Falha ao carregar dados.')
  return data
})
type AdminOrder = { id: string; customer_name: string; customer_email: string; customer_phone?: string | null; status: string; payment_status: string; payment_method: string; total_amount: number; created_at: string; order_items: { id: string; product_title: string; platform: string; quantity: number; line_total: number }[]; payments?: { provider: string; provider_payment_id: string | null; preference_id: string | null; status: string; raw_status: string | null }[] }
type AdminKey = { id: string; product_id: string; key_value: string; status: string; reserved_order_id: string | null; order_item_id: string | null; created_at: string; products?: { title: string } | null }
type AdminCustomer = { id: string; full_name: string | null; phone: string | null; email: string; created_at: string; count: number; spent: number; latestOrder: string | null }
type AdminActivity = { id: string; action: string; entity_type: string; entity_id: string | null; details: Record<string, unknown>; actor_name: string; created_at: string }
type AdminCategory = Category & { is_active: boolean; created_at: string }
type ProductFormValues = { title: string; slug: string; description: string; platform: string; category_id: string; price: string; compare_at_price: string; cover_url: string; is_featured: boolean; is_active: boolean }
const emptyProduct: ProductFormValues = { title: '', slug: '', description: '', platform: 'PC', category_id: '', price: '', compare_at_price: '', cover_url: '', is_featured: false, is_active: true }
const toSlug = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const label = (value: string) => ({ pending: 'Pendente', approved: 'Aprovado', rejected: 'Recusado', fulfilled: 'Concluído', awaiting_payment: 'Aguardando pagamento', cancelled: 'Cancelado', inventory_issue: 'Em análise', refunded: 'Reembolsado', available: 'Disponível', reserved: 'Reservada', delivered: 'Entregue', revoked: 'Revogada' }[value] ?? value)

function ProductEditor({ product, categories, onClose, onSaved }: { product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const [values, setValues] = useState<ProductFormValues>(product ? {
    title: product.title, slug: product.slug, description: product.description ?? '', platform: product.platform,
    category_id: product.category_id ?? '', price: String(product.price), compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
    cover_url: product.cover_url ?? '', is_featured: product.is_featured, is_active: product.is_active,
  } : emptyProduct)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function change(key: keyof ProductFormValues, value: string | boolean) {
    setValues((current) => ({ ...current, [key]: value, ...(key === 'title' && !product ? { slug: toSlug(String(value)) } : {}) }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    form.set('is_featured', String(values.is_featured))
    try {
      const response = product
        ? await fetch('/api/admin/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: product.id, values: { title: values.title, slug: values.slug, description: values.description, platform: values.platform, category_id: values.category_id || null, price: Number(values.price), compare_at_price: values.compare_at_price ? Number(values.compare_at_price) : null, cover_url: values.cover_url || null, is_featured: values.is_featured, is_active: values.is_active } }) })
        : await fetch('/api/admin/products', { method: 'POST', body: form })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Não foi possível salvar o produto.')
      onSaved()
      onClose()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível salvar o produto.')
    } finally {
      setBusy(false)
    }
  }

  return <form className="admin-form" onSubmit={submit}>
    <div className="admin-form-heading"><div><strong>{product ? 'Editar produto' : 'Novo produto'}</strong><span>O estoque de chaves é cadastrado separadamente.</span></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar formulário"><X size={15} /></button></div>
    <div className="form-field"><label htmlFor="product-title">Título</label><input id="product-title" name="title" value={values.title} onChange={(event) => change('title', event.target.value)} minLength={2} maxLength={140} required /></div>
    <div className="form-field"><label htmlFor="product-slug">Slug da página</label><input id="product-slug" name="slug" value={values.slug} onChange={(event) => change('slug', event.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></div>
    <div className="form-field"><label htmlFor="product-platform">Plataforma</label><input id="product-platform" name="platform" value={values.platform} onChange={(event) => change('platform', event.target.value)} placeholder="PC, PlayStation 5..." required /></div>
    <div className="form-field"><label htmlFor="product-category">Categoria</label><select id="product-category" name="category_id" value={values.category_id} onChange={(event) => change('category_id', event.target.value)}><option value="">Sem categoria</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
    <div className="form-field"><label htmlFor="product-price">Preço (BRL)</label><input id="product-price" name="price" type="number" min="0.01" max="99999.99" step="0.01" value={values.price} onChange={(event) => change('price', event.target.value)} required /></div>
    <div className="form-field"><label htmlFor="product-compare-price">Preço anterior (opcional)</label><input id="product-compare-price" name="compare_at_price" type="number" min="0.01" step="0.01" value={values.compare_at_price} onChange={(event) => change('compare_at_price', event.target.value)} /></div>
    <div className="form-field full"><label htmlFor="product-description">Descrição</label><textarea id="product-description" name="description" maxLength={5000} value={values.description} onChange={(event) => change('description', event.target.value)} /></div>
    {product ? <div className="form-field full"><label htmlFor="product-cover-url">URL da capa</label><input id="product-cover-url" value={values.cover_url} onChange={(event) => change('cover_url', event.target.value)} placeholder="https://..." /></div> : <div className="form-field full"><label htmlFor="product-cover">Capa do jogo (até 5 MB)</label><input id="product-cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></div>}
    <div className="form-checks"><label><input type="checkbox" name="is_featured" checked={values.is_featured} onChange={(event) => change('is_featured', event.target.checked)} /> Destacar na vitrine</label>{product && <label><input type="checkbox" checked={values.is_active} onChange={(event) => change('is_active', event.target.checked)} /> Produto ativo</label>}</div>
    {!product && <input type="hidden" name="is_featured" value={String(values.is_featured)} />}
    {error && <div className="notice error form-field full" role="alert">{error}</div>}
    <div className="admin-form-actions"><button className="admin-button" type="button" onClick={onClose}>Cancelar</button><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Salvando…' : product ? 'Salvar alterações' : 'Criar produto'}</button></div>
  </form>
}

export function AdminDashboard({ categories }: { categories: Category[] }) {
  const [tab, setTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'keys' | 'customers' | 'activity'>('overview')
  const [editing, setEditing] = useState<Product | null | 'new'>(null)
  const [selectedProduct, setSelectedProduct] = useState('')
  const [keyText, setKeyText] = useState('')
  const [notice, setNotice] = useState('')
  const [working, setWorking] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [categorySlug, setCategorySlug] = useState('')
  const { data: overview, mutate: refreshOverview } = useSWR('/api/admin/overview', fetcher, { refreshInterval: 20000 })
  const { data: products = [], mutate: refreshProducts } = useSWR<Product[]>(tab === 'products' || tab === 'keys' ? '/api/admin/products' : null, fetcher)
  const { data: orders = [], mutate: refreshOrders } = useSWR<AdminOrder[]>(tab === 'orders' ? '/api/admin/orders' : null, fetcher, { refreshInterval: 30000 })
  const { data: keys = [], mutate: refreshKeys } = useSWR<AdminKey[]>(tab === 'keys' && selectedProduct ? `/api/admin/keys?productId=${encodeURIComponent(selectedProduct)}` : null, fetcher)
  const { data: customers = [], mutate: refreshCustomers } = useSWR<AdminCustomer[]>(tab === 'customers' ? '/api/admin/customers' : null, fetcher)
  const { data: activities = [], mutate: refreshActivities } = useSWR<AdminActivity[]>(tab === 'activity' ? '/api/admin/activity' : null, fetcher)
  const { data: managedCategories = [], mutate: refreshCategories } = useSWR<AdminCategory[]>(tab === 'categories' || tab === 'products' ? '/api/admin/categories' : null, fetcher)
  const activeCategories = managedCategories.filter((category) => category.is_active)
  const selectedProductName = useMemo(() => products.find((product) => product.id === selectedProduct)?.title ?? '', [products, selectedProduct])

  useEffect(() => {
    const supabase = createSupabaseBrowser()
    if (!supabase) return
    const refresh = () => { void refreshOverview(); void refreshProducts(); void refreshOrders(); void refreshKeys(); void refreshCustomers(); void refreshActivities(); void refreshCategories() }
    let channel = supabase.channel('nexus-admin-dashboard')
    for (const table of ['products', 'categories', 'orders', 'order_items', 'payments', 'profiles', 'activity_logs']) channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, refresh)
    channel.subscribe()
    return () => { void supabase.removeChannel(channel) }
  }, [refreshActivities, refreshCategories, refreshCustomers, refreshKeys, refreshOrders, refreshOverview, refreshProducts])

  async function archiveProduct(product: Product) {
    if (!window.confirm(`Arquivar “${product.title}”? O item deixa de aparecer na vitrine, mas o histórico dos pedidos é preservado.`)) return
    setWorking(true)
    try {
      const response = await fetch('/api/admin/products', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: product.id }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setNotice('Produto arquivado. O histórico de pedidos foi preservado.')
      await Promise.all([refreshProducts(), refreshOverview()])
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Falha ao arquivar o produto.') }
    setWorking(false)
  }

  async function saveKeys(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const batch = [...new Set(keyText.split(/\r?\n/).map((key) => key.trim()).filter(Boolean))]
    if (!selectedProduct || !batch.length) return
    setWorking(true)
    try {
      const response = await fetch('/api/admin/keys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: selectedProduct, keys: batch }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setKeyText('')
      setNotice(`${result.added} chave(s) adicionada(s) ao estoque.`)
      await Promise.all([refreshKeys(), refreshOverview(), refreshProducts()])
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Falha ao importar as chaves.') }
    setWorking(false)
  }

  async function deleteKey(key: AdminKey) {
    if (!window.confirm('Remover esta chave disponível do estoque?')) return
    setWorking(true)
    try {
      const response = await fetch('/api/admin/keys', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: key.id }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      await Promise.all([refreshKeys(), refreshOverview(), refreshProducts()])
      setNotice('Chave removida do estoque.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Falha ao remover a chave.') }
    setWorking(false)
  }

  async function cancelOrder(order: AdminOrder) {
    if (!window.confirm(`Cancelar o pedido ${order.id.slice(0, 8)} e liberar as chaves reservadas?`)) return
    setWorking(true)
    try {
      const response = await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: order.id, status: 'cancelled' }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      await Promise.all([refreshOrders(), refreshOverview()])
      setNotice('Pedido cancelado e estoque liberado.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Falha ao cancelar pedido.') }
    setWorking(false)
  }

  async function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking(true)
    const response = await fetch('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: categoryName, slug: categorySlug }) })
    const result = await response.json()
    if (!response.ok) setNotice(result.error ?? 'Não foi possível criar a categoria.')
    else { setCategoryName(''); setCategorySlug(''); setNotice('Categoria criada.'); await refreshCategories() }
    setWorking(false)
  }

  async function toggleCategory(category: AdminCategory) {
    setWorking(true)
    const response = await fetch('/api/admin/categories', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: category.id, values: { is_active: !category.is_active } }) })
    const result = await response.json()
    if (!response.ok) setNotice(result.error ?? 'Não foi possível atualizar a categoria.')
    else { setNotice(category.is_active ? 'Categoria arquivada.' : 'Categoria reativada.'); await refreshCategories() }
    setWorking(false)
  }

  const navItems = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'products', label: 'Produtos', icon: Boxes },
    { id: 'categories', label: 'Categorias', icon: Tags },
    { id: 'orders', label: 'Pedidos de demonstração', icon: CreditCard },
    { id: 'keys', label: 'Chaves digitais', icon: KeyRound },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'activity', label: 'Atividade', icon: Activity },
  ] as const
  const metrics = overview?.metrics

  return <div className="admin-shell"><aside className="admin-sidebar"><a href="/" className="brand"><span className="brand-mark"><ShieldCheck size={17} /></span><span>NEXUS<span className="brand-accent">.</span></span></a><nav className="admin-nav" aria-label="Administração">{navItems.map(({ id, label: title, icon: Icon }) => <button type="button" key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setNotice('') }}><Icon size={15} />{title}</button>)}</nav><div className="admin-sidebar-bottom"><span className="status-pill success"><span className="online-dot" /> Painel administrativo</span><a className="form-note" href="/">Voltar à loja</a></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">NEXUS · CONTROLE DA LOJA</span><h1>{navItems.find((item) => item.id === tab)?.label}</h1></div><button className="admin-button" type="button" onClick={() => { void refreshOverview(); void refreshProducts(); void refreshOrders(); void refreshKeys(); void refreshCustomers(); void refreshActivities() }}><RefreshCw size={14} /> Atualizar</button></header>
      {notice && <div className="notice admin-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Fechar aviso"><X size={13} /></button></div>}
      {tab === 'overview' && <><div className="metric-grid">{[
        { label: 'Volume simulado', value: formatBRL(Number(metrics?.simulatedVolume ?? 0)), icon: ChartNoAxesCombined },
        { label: 'Pedidos', value: String(metrics?.totalOrders ?? '—'), icon: CreditCard },
        { label: 'Pedidos pendentes', value: String(metrics?.pendingOrders ?? '—'), icon: CreditCard },
        { label: 'Compras concluídas', value: String(metrics?.completedOrders ?? '—'), icon: ShieldCheck },
        { label: 'Produtos ativos', value: `${metrics?.activeProducts ?? '—'} / ${metrics?.totalProducts ?? '—'}`, icon: Boxes },
        { label: 'Clientes', value: String(metrics?.totalCustomers ?? '—'), icon: Users },
        { label: 'Chaves disponíveis', value: String(metrics?.availableKeys ?? '—'), icon: KeyRound },
      ].map((item) => <div className="metric-card" key={item.label}><span><item.icon size={15} /> {item.label}</span><strong>{item.value}</strong></div>)}</div>
        <section className="admin-section"><div className="admin-section-header"><h2>Pedidos recentes</h2><button className="text-link" onClick={() => setTab('orders')} type="button">Ver pedidos</button></div><OrderTable orders={(overview?.orders ?? []) as AdminOrder[]} onCancel={cancelOrder} working={working} /></section>
        <section className="admin-section"><div className="admin-section-header"><h2>Atividade recente</h2><button className="text-link" type="button" onClick={() => setTab('activity')}>Ver histórico</button></div><ActivityList activities={(overview?.activities ?? []) as AdminActivity[]} /></section>
      </>}
      {tab === 'products' && <section className="admin-section"><div className="admin-section-header"><div><h2>Catálogo e inventário</h2><span className="form-note">Crie, edite ou arquive produtos; o estoque de chaves é gerenciado à parte.</span></div><button type="button" className="primary-button" onClick={() => setEditing('new')}><CirclePlus size={15} /> Novo produto</button></div>{editing !== null && <ProductEditor product={editing === 'new' ? null : editing} categories={activeCategories.length ? activeCategories : categories} onClose={() => setEditing(null)} onSaved={() => { void refreshProducts(); void refreshOverview(); setNotice('Produto salvo no catálogo.') }} />}<ProductTable products={products} onEdit={(product) => setEditing(product)} onKeys={(product) => { setSelectedProduct(product.id); setTab('keys') }} onArchive={archiveProduct} onRestore={async (product) => { const response = await fetch('/api/admin/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: product.id, values: { is_active: true } }) }); if (response.ok) { void refreshProducts(); void refreshOverview(); setNotice('Produto reativado.') } }} working={working} /></section>}
      {tab === 'categories' && <section className="admin-section"><div className="admin-section-header"><div><h2>Categorias da loja</h2><span className="form-note">Categorias arquivadas continuam vinculadas ao histórico dos produtos.</span></div></div><form className="category-form" onSubmit={addCategory}><div className="form-field"><label htmlFor="category-name">Nome</label><input id="category-name" value={categoryName} onChange={(event) => { setCategoryName(event.target.value); setCategorySlug(toSlug(event.target.value)) }} minLength={2} maxLength={80} required /></div><div className="form-field"><label htmlFor="category-slug">Slug</label><input id="category-slug" value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></div><button className="primary-button" type="submit" disabled={working}><Plus size={14} /> Criar categoria</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Categoria</th><th>Slug</th><th>Status</th><th>Ações</th></tr></thead><tbody>{managedCategories.map((category) => <tr key={category.id}><td><strong>{category.name}</strong></td><td><code>/{category.slug}</code></td><td><span className={`status-pill ${category.is_active ? 'success' : 'warning'}`}>{category.is_active ? 'Ativa' : 'Arquivada'}</span></td><td><button className="admin-button" type="button" disabled={working} onClick={() => void toggleCategory(category)}>{category.is_active ? 'Arquivar' : 'Reativar'}</button></td></tr>)}{managedCategories.length === 0 && <tr><td colSpan={4}>Ainda não há categorias. Crie uma para classificar os jogos.</td></tr>}</tbody></table></div></section>}
      {tab === 'orders' && <section className="admin-section"><div className="admin-section-header"><div><h2>Pedidos demonstrativos</h2><span className="form-note">As compras são simuladas e não geram cobranças reais.</span></div><span className="status-pill">{orders.length} registros</span></div><OrderTable orders={orders} onCancel={cancelOrder} working={working} /></section>}
      {tab === 'keys' && <section className="admin-section"><div className="admin-section-header"><div><h2>Chaves digitais</h2><span className="form-note">O conteúdo é exibido somente para administradores e clientes de compras concluídas.</span></div></div><div className="key-toolbar"><label htmlFor="key-product">Jogo</label><select id="key-product" value={selectedProduct} onChange={(event) => setSelectedProduct(event.target.value)}><option value="">Selecione um jogo</option>{products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}</select></div>{selectedProduct && <><form className="key-import" onSubmit={saveKeys}><div className="form-field"><label htmlFor="keys-batch">Adicionar chaves em lote (uma por linha)</label><textarea id="keys-batch" value={keyText} onChange={(event) => setKeyText(event.target.value)} placeholder="Cole as chaves digitais aqui" rows={4} maxLength={100000} /></div><button className="primary-button" type="submit" disabled={working || !keyText.trim()}><Plus size={14} /> Importar chaves</button></form><p className="form-note">{selectedProductName}: as novas chaves ficam disponíveis imediatamente e nunca aparecem na vitrine.</p><KeyTable keys={keys} onDelete={deleteKey} working={working} /></>}</section>}
      {tab === 'customers' && <section className="admin-section"><div className="admin-section-header"><div><h2>Clientes cadastrados</h2><span className="form-note">Dados e histórico resumido; nenhum segredo de autenticação é exibido.</span></div><span className="status-pill">{customers.length} clientes</span></div><CustomerTable customers={customers} /></section>}
      {tab === 'activity' && <section className="admin-section"><div className="admin-section-header"><div><h2>Histórico administrativo</h2><span className="form-note">Ações importantes, confirmações e entregas registradas pela loja.</span></div></div><ActivityList activities={activities} /></section>}
    </main>
  </div>
}

function ProductTable({ products, onEdit, onKeys, onArchive, onRestore, working }: { products: Product[]; onEdit: (product: Product) => void; onKeys: (product: Product) => void; onArchive: (product: Product) => void; onRestore: (product: Product) => void; working: boolean }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Produto</th><th>Plataforma</th><th>Preço</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><strong>{product.title}</strong><span className="table-sub">/{product.slug}</span></td><td>{product.platform}</td><td>{formatBRL(Number(product.price))}</td><td>{product.available_count ?? 0}</td><td><span className={`status-pill ${product.is_active ? 'success' : 'warning'}`}>{product.is_active ? 'Ativo' : 'Arquivado'}</span></td><td><div className="admin-actions"><button className="admin-button" type="button" onClick={() => onEdit(product)}><Pencil size={13} /> Editar</button><button className="admin-button" type="button" onClick={() => onKeys(product)}><KeyRound size={13} /> Chaves</button>{product.is_active ? <button className="admin-button danger" type="button" onClick={() => onArchive(product)} disabled={working}><Archive size={13} /> Arquivar</button> : <button className="admin-button" type="button" onClick={() => onRestore(product)}>Reativar</button>}</div></td></tr>)}{products.length === 0 && <tr><td colSpan={6}>Ainda não há produtos cadastrados.</td></tr>}</tbody></table></div>
}

function OrderTable({ orders, onCancel, working }: { orders: AdminOrder[]; onCancel: (order: AdminOrder) => void; working: boolean }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Pagamento</th><th>Itens</th><th>Total</th><th>Data</th><th>Ações</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>#{order.id.slice(0, 8).toUpperCase()}</strong><span className={`status-pill ${order.payment_status === 'approved' ? 'success' : order.payment_status === 'pending' ? 'warning' : 'danger'}`}>{label(order.status)}</span></td><td>{order.customer_name}<span className="table-sub">{order.customer_email}</span></td><td>{label(order.payment_status)}<span className="table-sub">{order.payment_method === 'simulation' ? 'Simulação · sem cobrança real' : 'Pedido anterior · pagamento externo'}</span></td><td>{order.order_items?.map((item) => <span className="table-sub" key={item.id}>{item.product_title} × {item.quantity}</span>)}</td><td>{formatBRL(Number(order.total_amount))}</td><td>{new Date(order.created_at).toLocaleDateString('pt-BR')}</td><td>{order.payment_status === 'pending' && <button className="admin-button danger" type="button" onClick={() => onCancel(order)} disabled={working}><X size={13} /> Cancelar</button>}</td></tr>)}{orders.length === 0 && <tr><td colSpan={7}>Nenhum pedido registrado.</td></tr>}</tbody></table></div>
}

function KeyTable({ keys, onDelete, working }: { keys: AdminKey[]; onDelete: (key: AdminKey) => void; working: boolean }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Chave</th><th>Status</th><th>Pedido de entrega</th><th>Data de cadastro</th><th>Ações</th></tr></thead><tbody>{keys.map((key) => <tr key={key.id}><td><code className="key-code">{key.key_value}</code></td><td><span className={`status-pill ${key.status === 'available' ? 'success' : key.status === 'reserved' ? 'warning' : ''}`}>{label(key.status)}</span></td><td>{key.reserved_order_id ? <code>#{key.reserved_order_id.slice(0, 8).toUpperCase()}</code> : '—'}</td><td>{new Date(key.created_at).toLocaleDateString('pt-BR')}</td><td>{key.status === 'available' && <button className="admin-button danger" type="button" onClick={() => onDelete(key)} disabled={working}><Trash2 size={13} /> Remover</button>}</td></tr>)}{keys.length === 0 && <tr><td colSpan={5}>Nenhuma chave cadastrada para este jogo.</td></tr>}</tbody></table></div>
}

function CustomerTable({ customers }: { customers: AdminCustomer[] }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Cliente</th><th>Contato</th><th>Cadastro</th><th>Pedidos</th><th>Volume simulado</th><th>Compra recente</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td><strong>{customer.full_name || 'Sem nome'}</strong><code className="table-sub">{customer.id.slice(0, 8)}</code></td><td>{customer.email}<span className="table-sub">{customer.phone || 'Telefone não informado'}</span></td><td>{new Date(customer.created_at).toLocaleDateString('pt-BR')}</td><td>{customer.count}</td><td>{formatBRL(customer.spent)}</td><td>{customer.latestOrder ? new Date(customer.latestOrder).toLocaleDateString('pt-BR') : '—'}</td></tr>)}{customers.length === 0 && <tr><td colSpan={6}>Nenhum cliente cadastrado ainda.</td></tr>}</tbody></table></div>
}

function ActivityList({ activities }: { activities: AdminActivity[] }) {
  return <div className="activity-list">{activities.map((activity) => <article className="activity-row" key={activity.id}><span className="activity-icon"><Activity size={15} /></span><div><strong>{activity.action.replaceAll('_', ' ')}</strong><span>{activity.actor_name} · {activity.entity_type}{activity.entity_id ? ` · ${activity.entity_id.slice(0, 8)}` : ''}</span>{Object.keys(activity.details ?? {}).length > 0 && <code>{JSON.stringify(activity.details)}</code>}</div><time dateTime={activity.created_at}>{new Date(activity.created_at).toLocaleString('pt-BR')}</time></article>)}{activities.length === 0 && <div className="empty-state"><p>As atividades importantes aparecerão aqui.</p></div>}</div>
}
