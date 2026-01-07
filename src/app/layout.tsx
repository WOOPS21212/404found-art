import { type Metadata } from 'next'

import '@/styles/tailwind.css'
import { AuthRedirectHandler } from '@/components/AuthRedirectHandler'

export const metadata: Metadata = {
  title: {
    template: '%s - Portfolio Blog',
    default: 'Portfolio & Blog Platform - AI-Powered README Processor',
  },
  description: 'Transform your project README files into beautifully formatted portfolio content using AI-powered extraction',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full text-base antialiased">
      <body className="flex min-h-full flex-col bg-white">
        <AuthRedirectHandler />
        {children}
      </body>
    </html>
  )
}
