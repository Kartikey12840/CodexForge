import { Sparkles } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-border/40 mt-24">
      <div className="container mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          <span>© {new Date().getFullYear()} CodexForge. Forging trust in AI code.</span>
        </div>
        <div className="flex items-center gap-6 text-xs text-muted-foreground">
          <a className="hover:text-foreground transition" href="#">Privacy</a>
          <a className="hover:text-foreground transition" href="#">Terms</a>
          <a className="hover:text-foreground transition" href="#">Contact</a>
        </div>
      </div>
    </footer>
  )
}
