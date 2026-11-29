import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin-dashboard'
import { requireStoreAdmin } from '@/lib/admin'
import type { Category } from '@/lib/store-types'

export const metadata: Metadata = { title: 'Administração da loja' }
export const dynamic = 'force-dynamic'
export default async function AdminPage() {
  const { service } = await requireStoreAdmin()
  const { data } = await service.from('categories').select('id,name,slug').eq('is_active', true).order('name')
  return <AdminDashboard categories={(data ?? []) as Category[]} />
}
