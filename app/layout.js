import './globals.css'

import { Inter } from 'next/font/google'
import Script from 'next/script'
import { Toaster } from '@/components/ui/sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'CodexForge — AI Code Evaluation',
  description:
    'Forge trust in AI-generated code. Evaluate security, quality, hallucination risk, and performance in seconds.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta
          name="google-adsense-account"
          content="ca-pub-6551680836130602"
        />
      </head>

      <body
        className={`${inter.className} bg-background text-foreground antialiased`}
      >
        {children}

        <Toaster richColors position="top-center" />

        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6551680836130602"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  )
}
