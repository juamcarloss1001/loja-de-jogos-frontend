import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuthForm } from '@/components/auth-form'
export const metadata: Metadata = { title: 'Recuperar senha' }
export default function RecoverPage() { return <Suspense><AuthForm mode="reset" /></Suspense> }
