'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Sparkles, Code2, Zap, Loader2, FileCode, Wand2, ShieldCheck, Brain, CheckCircle2 } from 'lucide-react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'

const LOADING_STEPS = [
  'Analyzing correctness…',
  'Reviewing security…',
  'Checking maintainability…',
  'Detecting hallucinated APIs…',
  'Calculating Trust Score…',
  'Generating production report…',
]

const DEMO_SAMPLES = {
  excellent: {
    label: 'Excellent',
    sublabel: 'Ready for production',
    emoji: '🟢',
    language: 'python',
    code: `"""User signature verification and safe helpers.

Designed for production: fully typed, validated, constant-time.
"""
from __future__ import annotations

import hashlib
import hmac
from typing import Iterable


def verify_signature(payload: bytes, signature: str, secret: bytes) -> bool:
    """Return True if the HMAC-SHA256 signature is valid for the payload.

    Uses constant-time comparison to defeat timing attacks.
    Raises TypeError/ValueError on malformed input.
    """
    if not isinstance(payload, (bytes, bytearray)):
        raise TypeError("payload must be bytes")
    if not isinstance(secret, (bytes, bytearray)) or not secret:
        raise ValueError("secret must be non-empty bytes")
    if not isinstance(signature, str) or not signature:
        raise ValueError("signature must be a non-empty string")

    expected = hmac.new(secret, payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def unique_preserved(items: Iterable[str]) -> list[str]:
    """Return items with duplicates removed, preserving original order.

    O(n) time, O(n) space.
    """
    seen: set[str] = set()
    result: list[str] = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result
`,
  },
  average: {
    label: 'Average',
    sublabel: 'Ship with fixes',
    emoji: '🟡',
    language: 'python',
    code: `def get_user_orders(user_id, orders):
    """Return orders belonging to the given user."""
    result = []
    for o in orders:
        if o.get("user_id") == user_id:
            result.append(o)
    return result


def format_price(cents):
    """Format an integer number of cents as a dollar string."""
    dollars = cents / 100
    return "$" + str(dollars)


def send_notification(user, message):
    # TODO: integrate with real notification service
    print(f"[NOTIFY] {user}: {message}")
    return True


def summarize_orders(orders):
    total = 0
    count = 0
    for o in orders:
        total += o["amount"]
        count += 1
    if count == 0:
        return {"count": 0, "total": 0, "avg": 0}
    return {"count": count, "total": total, "avg": total / count}
`,
  },
  bad: {
    label: 'Bad',
    sublabel: 'Not ready for production',
    emoji: '🔴',
    language: 'python',
    code: `# admin utils
DB_PASSWORD = "admin123"


def loginUser(u, p):
    q = "SELECT * FROM users WHERE username='" + u + "' AND password='" + p + "'"
    r = db.execute(q)
    if r:
        return r[0]
    return None


def getData(x):
    return db.execute("SELECT * FROM data WHERE id=" + x).fetchall()


def upd(id, val):
    db.execute("UPDATE items SET value='" + val + "' WHERE id=" + id)


def run(cmd):
    import os
    os.system("bash -c '" + cmd + "'")
`,
  },
}

const SAMPLES = {}


export default function EvaluatePage() {
  const router = useRouter()
  const [language, setLanguage] = useState('python')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    if (!loading) return
    setStepIndex(0)
    const interval = setInterval(() => {
      setStepIndex((s) => (s < LOADING_STEPS.length - 1 ? s + 1 : s))
    }, 1400)
    return () => clearInterval(interval)
  }, [loading])

  const lineCount = code.split('\n').length
  const charCount = code.length

  const loadDemo = (key) => {
    const s = DEMO_SAMPLES[key]
    if (!s) return
    setLanguage(s.language)
    setCode(s.code)
    toast.success(`Loaded "${s.label}" demo — hit Evaluate to see the report`)
  }

  const handleEvaluate = async () => {
    if (!code.trim()) {
      toast.error('Paste some code first')
      return
    }
    setLoading(true)
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cf_code', code)
        sessionStorage.setItem('cf_language', language)
        sessionStorage.removeItem('cf_analysis')
      }
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Evaluation failed')
      }
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cf_analysis', JSON.stringify(data.analysis))
      }
      router.push('/results')
    } catch (e) {
      toast.error(e.message || 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="absolute inset-x-0 top-16 h-96 bg-gradient-radial pointer-events-none" />

      <div className="container mx-auto px-4 py-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary mb-4">
            <Sparkles className="h-3 w-3 mr-2" /> Evaluation Console
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Paste your AI code. <span className="text-gradient">Get the truth.</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            Choose a language, drop the snippet, and let CodexForge run a full trust evaluation.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-5xl mx-auto"
        >
          <Card className="border-border/60 bg-card/60 backdrop-blur">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
                <div>
                  <div className="text-sm font-medium">Language</div>
                  <div className="text-xs text-muted-foreground">Select the language of your snippet</div>
                </div>
                <Tabs value={language} onValueChange={setLanguage}>
                  <TabsList className="bg-secondary">
                    <TabsTrigger value="python" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                      <Code2 className="h-4 w-4 mr-2" /> Python
                    </TabsTrigger>
                    <TabsTrigger value="javascript" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                      <Code2 className="h-4 w-4 mr-2" /> JavaScript
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="relative rounded-xl border border-border/60 bg-black/40 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 bg-black/40">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                    <FileCode className="h-3.5 w-3.5" />
                    snippet.{language === 'python' ? 'py' : 'js'}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono">
                    <span>{lineCount} lines</span>
                    <span>{charCount} chars</span>
                  </div>
                </div>
                <Textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={loading}
                  placeholder={`# Paste your AI-generated ${language} code here...\n# Try snippets from Copilot, Cursor, Claude, GPT — anything.`}
                  className="min-h-[380px] font-mono text-sm bg-transparent border-0 rounded-none focus-visible:ring-0 resize-none scrollbar-hidden text-slate-200 placeholder:text-muted-foreground/60"
                />

                {/* Cycling analysis overlay */}
                <AnimatePresence>
                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-md bg-black/70"
                    >
                      <div className="w-full max-w-md px-6">
                        <div className="flex items-center gap-2 mb-6">
                          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center relative">
                            <div className="absolute inset-0 rounded-lg bg-primary/60 blur-md animate-pulse" />
                            <Sparkles className="h-4 w-4 text-white relative" />
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-widest text-muted-foreground">CodexForge AI</div>
                            <div className="text-sm font-semibold">Running production readiness review</div>
                          </div>
                        </div>
                        <ol className="space-y-2.5">
                          {LOADING_STEPS.map((step, i) => {
                            const isDone = i < stepIndex
                            const isActive = i === stepIndex
                            return (
                              <motion.li
                                key={step}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.06 }}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2 border ${
                                  isActive ? 'border-primary/40 bg-primary/10'
                                  : isDone ? 'border-emerald-500/30 bg-emerald-500/5'
                                  : 'border-border/40 bg-secondary/20'
                                }`}
                              >
                                <span className="flex h-5 w-5 items-center justify-center flex-shrink-0">
                                  {isDone ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                  ) : isActive ? (
                                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                                  ) : (
                                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                                  )}
                                </span>
                                <span className={`text-sm ${
                                  isActive ? 'text-foreground font-medium'
                                  : isDone ? 'text-muted-foreground line-through'
                                  : 'text-muted-foreground/60'
                                }`}>
                                  {step}
                                </span>
                              </motion.li>
                            )
                          })}
                        </ol>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Demo Samples */}
              <div className="mt-4 rounded-xl border border-border/50 bg-card/30 p-4">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div>
                    <div className="text-sm font-semibold flex items-center gap-2">
                      <Wand2 className="h-3.5 w-3.5 text-primary" /> Demo samples
                    </div>
                    <div className="text-xs text-muted-foreground">One-click load for presentations</div>
                  </div>
                  <Badge variant="outline" className="border-border/60 text-muted-foreground">Before / After</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.entries(DEMO_SAMPLES).map(([key, s]) => (
                    <button
                      key={key}
                      type="button"
                      disabled={loading}
                      onClick={() => loadDemo(key)}
                      className="text-left rounded-lg border border-border/50 bg-secondary/30 hover:bg-secondary/60 hover:border-border transition p-3 disabled:opacity-50"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl leading-none" aria-hidden>{s.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{s.label}</div>
                          <div className="text-[11px] text-muted-foreground">{s.sublabel}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-end">
                <Button
                  onClick={handleEvaluate}
                  disabled={loading}
                  size="lg"
                  className="bg-gradient-to-r from-violet-500 to-blue-500 hover:opacity-90 border-0 h-11 px-8 glow min-w-[220px]"
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-4 w-4 animate-pulse" />
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={stepIndex}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.25 }}
                          className="text-sm"
                        >
                          {LOADING_STEPS[stepIndex]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  ) : (
                    <><Zap className="h-4 w-4 mr-2" /> Evaluate</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-3 mt-4">
            {[
              { icon: ShieldCheck, label: 'Runs 8 evaluators in parallel' },
              { icon: Brain, label: 'Detects hallucinated APIs' },
              { icon: Zap, label: 'Results in under 3 seconds' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/30 px-4 py-3 text-sm text-muted-foreground">
                <f.icon className="h-4 w-4 text-primary" />
                {f.label}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}
