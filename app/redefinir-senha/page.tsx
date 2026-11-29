import type { Metadata } from 'next'
import { ResetPassword } from '@/components/reset-password'
export const metadata: Metadata = { title: 'Redefinir senha' }
export default function ResetPage() { return <ResetPassword /> }
