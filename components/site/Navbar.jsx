'use client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative">
            <div className="absolute inset-0 rounded-lg bg-primary/40 blur-md group-hover:bg-primary/60 transition" />
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight">CodexForge</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">AI Code Trust</span>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <Link href="/#features" className="hover:text-foreground transition">Features</Link>
          <Link href="/#how" className="hover:text-foreground transition">How it works</Link>
          <Link href="/#pricing" className="hover:text-foreground transition">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/evaluate">
            <Button size="sm" className="bg-gradient-to-r from-violet-500 to-blue-500 hover:opacity-90 border-0">
              Start Evaluation
            </Button>
          </Link>
        </div>
      </div>
    </motion.header>
  )
}
