import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { StoreRealtimeSync } from '@/components/store-realtime-sync'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'NEXUS — Jogos digitais', template: '%s | NEXUS' },
  description: 'Sua próxima aventura começa aqui. Explore jogos digitais, simule uma compra e receba chaves disponíveis sem cobrança real.',
  applicationName: 'NEXUS',
  keywords: ['jogos digitais', 'games', 'PC', 'PlayStation', 'Xbox', 'Brasil'],
  openGraph: { title: 'NEXUS — Jogos digitais', description: 'Explore jogos, simule uma compra e receba chaves digitais sem cobrança real.', locale: 'pt_BR', type: 'website' },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="antialiased">
        <StoreRealtimeSync />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
