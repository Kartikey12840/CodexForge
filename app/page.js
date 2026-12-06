'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ShieldCheck, Gauge, Brain, Sparkles, Zap, Code2, LineChart, Lock,
  ArrowRight, CheckCircle2, Bot, FileWarning
} from 'lucide-react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'

const features = [
  { icon: ShieldCheck, title: 'Security Score', desc: 'Detect insecure patterns, unsafe deserialization, hardcoded secrets and injection risks — instantly.', tint: 'from-emerald-500/20 to-emerald-500/5', ring: 'ring-emerald-500/30' },
  { icon: Brain, title: 'Hallucination Risk', desc: 'Catch AI-fabricated APIs, non-existent imports, and phantom method calls before they ship.', tint: 'from-fuchsia-500/20 to-fuchsia-500/5', ring: 'ring-fuchsia-500/30' },
  { icon: Gauge, title: 'Performance Analysis', desc: 'Spot O(n²) traps, redundant loops, memory leaks and blocking calls with actionable fixes.', tint: 'from-blue-500/20 to-blue-500/5', ring: 'ring-blue-500/30' },
  { icon: Code2, title: 'Code Quality', desc: 'Measure readability, complexity, and maintainability against modern engineering standards.', tint: 'from-violet-500/20 to-violet-500/5', ring: 'ring-violet-500/30' },
  { icon: LineChart, title: 'Trust Score', desc: 'One composite metric your team can trust — combining safety, correctness and craftsmanship.', tint: 'from-amber-500/20 to-amber-500/5', ring: 'ring-amber-500/30' },
  { icon: Bot, title: 'AI Summary', desc: 'Human-readable review notes: what to fix, why it matters, and how to make it production-ready.', tint: 'from-cyan-500/20 to-cyan-500/5', ring: 'ring-cyan-500/30' },
]

const steps = [
  { icon: Code2, title: 'Paste your code', desc: 'Drop in AI-generated Python or JavaScript.' },
  { icon: Zap, title: 'Run evaluation', desc: 'CodexForge scans across 8 trust dimensions.' },
  { icon: FileWarning, title: 'Review findings', desc: 'Actionable issues with severity and fixes.' },
  { icon: CheckCircle2, title: 'Ship confidently', desc: 'Merge with a verified trust score.' },
]

const stats = [
  { value: '8', label: 'Trust dimensions' },
  { value: '<3s', label: 'Avg. evaluation time' },
  { value: '2', label: 'Languages supported' },
  { value: '100%', label: 'Private by default' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <div className="absolute inset-0 bg-gradient-radial" />
        <div className="container mx-auto px-4 pt-20 pb-28 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl mx-auto text-center"
          >
            <Badge variant="outline" className="mb-6 border-primary/40 bg-primary/10 text-primary px-3 py-1">
              <Sparkles className="h-3 w-3 mr-2" /> New — Hallucination detection for AI code
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]">
              Forge <span className="text-gradient">trust</span><br />
              in AI-generated code.
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              CodexForge evaluates code from Copilot, Cursor, Claude and GPT across security,
              quality, hallucination risk and performance — so your team can ship AI code with confidence.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/evaluate">
                <Button size="lg" className="h-12 px-6 bg-gradient-to-r from-violet-500 to-blue-500 hover:opacity-90 border-0 glow">
                  Start Evaluation <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/#features">
                <Button size="lg" variant="outline" className="h-12 px-6 border-border/60">
                  See how it works
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex items-center justify-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><Lock className="h-3.5 w-3.5" /> No signup required</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5" /> Private by default</div>
              <div className="flex items-center gap-2"><Zap className="h-3.5 w-3.5" /> Under 3 seconds</div>
            </div>
          </motion.div>

          {/* Preview card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative max-w-5xl mx-auto mt-16"
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/30 via-blue-500/30 to-emerald-500/30 blur-3xl opacity-40" />
            <div className="relative rounded-2xl border border-border/60 glass overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/60 bg-black/20">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
                <div className="ml-4 text-xs text-muted-foreground font-mono">codexforge — evaluation.py</div>
              </div>
              <div className="grid md:grid-cols-2">
                <pre className="p-6 text-xs md:text-sm font-mono text-slate-300 bg-black/30 overflow-x-auto">
<code>{`# AI-generated snippet
import pickle, requests

def load_user(url):
    data = requests.get(url).content
    # ⚠ unsafe deserialization
    return pickle.loads(data)

def auth(user, pwd):
    if pwd == "admin123":  # ⚠ hardcoded
        return True
    return False`}</code>
                </pre>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Trust Score</span>
                    <span className="text-2xl font-bold text-amber-400">42</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: 'Security', val: 28, color: 'bg-rose-500' },
                      { label: 'Quality', val: 61, color: 'bg-amber-500' },
                      { label: 'Hallucination Risk', val: 18, color: 'bg-emerald-500' },
                      { label: 'Performance', val: 74, color: 'bg-blue-500' },
                    ].map((m, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{m.label}</span>
                          <span className="font-mono">{m.val}</span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${m.val}%` }}
                            transition={{ duration: 1, delay: 0.4 + i * 0.15 }}
                            className={`h-full ${m.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-border/50 text-xs text-muted-foreground">
                    <span className="text-rose-400">●</span> 2 critical issues — unsafe pickle load, hardcoded credentials
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl border border-border/50 bg-card/40 p-5 text-center"
              >
                <div className="text-3xl font-bold text-gradient">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge variant="outline" className="mb-4">Capabilities</Badge>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Every angle. One score.</h2>
          <p className="mt-4 text-muted-foreground">Eight complementary evaluators run in parallel to give you a complete picture — not just a linter.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="h-full border-border/50 bg-card/40 hover:bg-card/60 transition group relative overflow-hidden">
                <div className={`absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-br ${f.tint} blur-2xl opacity-70 group-hover:opacity-100 transition`} />
                <CardContent className="p-6 relative">
                  <div className={`h-11 w-11 rounded-xl bg-secondary flex items-center justify-center ring-1 ${f.ring} mb-4`}>
                    <f.icon className="h-5 w-5 text-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge variant="outline" className="mb-4">Workflow</Badge>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">From paste to production.</h2>
          <p className="mt-4 text-muted-foreground">Four steps. Zero setup. No account required.</p>
        </div>
        <div className="grid md:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative"
            >
              <Card className="h-full border-border/50 bg-card/40">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500/30 to-blue-500/30 flex items-center justify-center">
                      <s.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-3xl font-bold text-muted-foreground/30">0{i+1}</span>
                  </div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="relative rounded-3xl border border-border/60 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/30 via-blue-600/20 to-emerald-500/20" />
          <div className="absolute inset-0 grid-pattern opacity-40" />
          <div className="relative p-12 md:p-16 text-center">
            <h3 className="text-4xl md:text-5xl font-bold tracking-tight">Ready to trust your AI code?</h3>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Free during beta. Paste a snippet, get a full trust report in seconds.
            </p>
            <Link href="/evaluate">
              <Button size="lg" className="mt-8 h-12 px-7 bg-white text-black hover:bg-white/90 border-0">
                Start Evaluation <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
