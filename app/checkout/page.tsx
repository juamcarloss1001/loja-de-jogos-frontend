import type { Metadata } from 'next'
import { CheckoutExperience } from '@/components/checkout-experience'
import { StoreFooter, StoreHeader } from '@/components/store-header'

export const metadata: Metadata = { title: 'Compra demonstrativa' }
export default function CheckoutPage() { return <div className="store-shell"><StoreHeader /><main style={{ padding: '36px 0 0' }}><CheckoutExperience /></main><StoreFooter /></div> }
