import type { Metadata } from 'next'
import { CartExperience } from '@/components/cart-experience'
import { StoreFooter, StoreHeader } from '@/components/store-header'
import { getCartPayload } from '@/lib/cart-server'

export const metadata: Metadata = { title: 'Carrinho de compras' }
export default async function CartPage() {
  const initialCart = await getCartPayload()
  return <div className="store-shell"><StoreHeader initialItemCount={initialCart.itemCount} /><main style={{ padding: '36px 0 0' }}><CartExperience initialCart={initialCart} /></main><StoreFooter /></div>
}
