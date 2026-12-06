'use client'
import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  ShieldCheck, Gauge, Brain, Code2, Sparkles, ArrowLeft, Download,
  AlertTriangle, AlertOctagon, Info, CheckCircle2, ChevronRight, Bot, Zap, FileWarning, Loader2, FileCode, Clock, TrendingUp
} from 'lucide-react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import ScoreRing from '@/components/results/ScoreRing'
import MetricBar from '@/components/results/MetricBar'
import { mockEvaluation } from '@/lib/mockEvaluation'

const SEVERITY = {
  critical: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', icon: AlertOctagon, label: 'Critical', rank: 4, emoji: '🔴' },
  high:     { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: AlertTriangle, label: 'High', rank: 3, emoji: '🟠' },
  medium:   { color: 'text-sky-400',   bg: 'bg-sky-500/10',   border: 'border-sky-500/30',   icon: Info,          label: 'Medium', rank: 2, emoji: '🟡' },
  low:      { color: 'text-violet-400',bg: 'bg-violet-500/10',border: 'border-violet-500/30',icon: Info,          label: 'Low', rank: 1, emoji: '🔵' },
}

const SEV_COLOR = { critical: '#f43f5e', high: '#f59e0b', medium: '#38bdf8', low: '#a78bfa' }

function buildFromAnalysis(a) {
  if (!a) return null
  const sortedIssues = [...(a.issues || [])].sort(
    (x, y) => (SEVERITY[y.severity]?.rank || 0) - (SEVERITY[x.severity]?.rank || 0)
  )
  const dist = ['critical', 'high', 'medium', 'low'].map((sev) => ({
    key: sev,
    name: sev.charAt(0).toUpperCase() + sev.slice(1),
    value: sortedIssues.filter((i) => i.severity === sev).length,
    color: SEV_COLOR[sev],
  }))

  return {
    trustScore: a.trustScore,
    security: a.security,
    codeQuality: a.correctness,
    hallucinationRisk: a.hallucinationRisk,
    performance: a.performance,
    correctness: a.correctness,
    maintainability: a.maintainability,
    breakdown: [
      { metric: 'Security', value: a.security, fullMark: 100 },
      { metric: 'Correctness', value: a.correctness, fullMark: 100 },
      { metric: 'Anti-Hallucination', value: 100 - a.hallucinationRisk, fullMark: 100 },
      { metric: 'Performance', value: a.performance, fullMark: 100 },
      { metric: 'Maintainability', value: a.maintainability, fullMark: 100 },
      { metric: 'Trust', value: a.trustScore, fullMark: 100 },
    ],
    issues: sortedIssues.map((i, idx) => ({
      id: `iss-${idx}`,
      severity: i.severity,
      title: i.title,
      line: i.line,
      category: i.category || 'General',
      description: i.explanation,
      impact: i.impact || '',
      evidence: i.evidence || '',
      fix: i.fix || '',
    })),
    recommendations: (a.recommendations || []).map((r) =>
      typeof r === 'string' ? { title: r, impact: 'Medium', effort: 'Low' } : r
    ),
    summary: a.summary,
    keyFindings: Array.isArray(a.keyFindings) ? a.keyFindings : [],
    deploymentRecommendation: a.deploymentRecommendation || '',
    grade: a.grade || '',
    confidence: typeof a.confidence === 'number' ? a.confidence : null,
    estimatedReviewMinutes: typeof a.estimatedReviewMinutes === 'number' ? a.estimatedReviewMinutes : null,
    distribution: dist,
  }
}

const VERDICT_STYLES = {
  'READY FOR PRODUCTION': {
    icon: CheckCircle2,
    emoji: '🟢',
    label: 'Ready for production',
    sublabel: 'This snippet meets the reviewer\'s bar. Ship it.',
    text: 'text-emerald-300',
    border: 'border-emerald-500/40',
    bg: 'from-emerald-500/25 via-emerald-500/10 to-transparent',
    dot: 'bg-emerald-400',
  },
  'SHIP WITH FIXES': {
    icon: AlertTriangle,
    emoji: '🟡',
    label: 'Ship with fixes',
    sublabel: 'Merge only after the flagged issues below are resolved.',
    text: 'text-amber-300',
    border: 'border-amber-500/40',
    bg: 'from-amber-500/25 via-amber-500/10 to-transparent',
    dot: 'bg-amber-400',
  },
  'NOT READY FOR PRODUCTION': {
    icon: AlertOctagon,
    emoji: '🔴',
    label: 'Not ready for production',
    sublabel: 'Critical concerns block deployment. Do not merge.',
    text: 'text-rose-300',
    border: 'border-rose-500/40',
    bg: 'from-rose-500/30 via-rose-500/10 to-transparent',
    dot: 'bg-rose-400',
  },
}

export default function ResultsPage() {
  const [language, setLanguage] = useState('python')
  const [analysis, setAnalysis] = useState(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const l = sessionStorage.getItem('cf_language')
      if (l) setLanguage(l)
      const raw = sessionStorage.getItem('cf_analysis')
      if (raw) {
        try {
          setAnalysis(JSON.parse(raw))
        } catch (e) {
          setAnalysis(null)
        }
      }
      setHydrated(true)
    }
  }, [])

  const data = useMemo(() => buildFromAnalysis(analysis) || mockEvaluation, [analysis])
  const isReal = !!analysis

  const critical = data.issues.filter((i) => i.severity === 'critical').length
  const high = data.issues.filter((i) => i.severity === 'high').length

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="absolute inset-x-0 top-16 h-96 bg-gradient-radial pointer-events-none" />

      <div className="container mx-auto px-4 py-10 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
        >
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Link href="/evaluate" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to evaluator
              </Link>
              <span className="text-muted-foreground">·</span>
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                <Sparkles className="h-3 w-3 mr-1" /> {isReal ? 'AI-Generated Report' : 'Sample Report'}
              </Badge>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">AI Production Readiness Report</h1>
            <p className="text-muted-foreground mt-1 text-sm flex items-center gap-2 flex-wrap">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Generated by CodexForge AI Evaluation Engine</span>
              <span className="text-muted-foreground/60">·</span>
              <span>Language: <span className="text-foreground font-medium capitalize">{language}</span></span>
              <span className="text-muted-foreground/60">·</span>
              <span>{isReal ? 'Analyzed just now' : 'Sample data — run an evaluation to see live results'}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-border/60">
              <Download className="h-4 w-4 mr-2" /> Export PDF
            </Button>
            <Link href="/evaluate">
              <Button className="bg-gradient-to-r from-violet-500 to-blue-500 hover:opacity-90 border-0">
                <Zap className="h-4 w-4 mr-2" /> Run new evaluation
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Executive Summary */}
        {data.deploymentRecommendation && VERDICT_STYLES[data.deploymentRecommendation] && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.02 }}
            className="mb-6"
          >
            {(() => {
              const v = VERDICT_STYLES[data.deploymentRecommendation]
              const trustColor = data.trustScore >= 75 ? 'text-emerald-300'
                : data.trustScore >= 50 ? 'text-amber-300'
                : 'text-rose-300'
              const conf = typeof data.confidence === 'number' ? data.confidence : null
              const mins = typeof data.estimatedReviewMinutes === 'number' ? data.estimatedReviewMinutes : null
              return (
                <div className={`relative overflow-hidden rounded-2xl border ${v.border} bg-gradient-to-br ${v.bg} backdrop-blur`}>
                  <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
                  <div className="relative p-6 md:p-8">
                    {/* Verdict Line */}
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-3xl leading-none" aria-hidden>{v.emoji}</span>
                      <div className={`text-2xl md:text-3xl font-bold ${v.text} tracking-tight`}>
                        {data.deploymentRecommendation}
                      </div>
                      <span className={`inline-block h-2 w-2 rounded-full ${v.dot} animate-pulse ml-1`} />
                    </div>

                    {/* Executive Summary Header */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                      <h2 className="text-lg md:text-xl font-bold tracking-tight">Executive Summary</h2>
                    </div>

                    {/* Metric lines */}
                    <div className="space-y-2 mb-5">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className="text-sm text-muted-foreground min-w-[180px]">Overall Trust Score:</span>
                        <span className={`text-xl font-bold ${trustColor}`}>{data.trustScore}/100</span>
                        {data.grade && (
                          <span className="text-sm text-muted-foreground">(Grade <span className="text-foreground font-semibold">{data.grade}</span>)</span>
                        )}
                      </div>
                      {conf !== null && (
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="text-sm text-muted-foreground min-w-[180px]">Confidence:</span>
                          <span className="text-xl font-bold text-foreground">{conf}%</span>
                        </div>
                      )}
                    </div>

                    {/* Production Decision */}
                    {data.summary && (
                      <div className="mb-5">
                        <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">Production Decision</div>
                        <p className="text-sm md:text-base text-slate-100 leading-relaxed whitespace-pre-line">
                          {data.summary}
                        </p>
                      </div>
                    )}

                    {/* Estimated Review Time Saved */}
                    {mins !== null && (
                      <div className="flex items-center gap-3 rounded-xl bg-black/30 border border-border/50 p-4">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                          <Clock className="h-5 w-5 text-emerald-300" />
                        </div>
                        <div>
                          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Estimated Review Time Saved</div>
                          <div className="text-xl font-bold text-emerald-300">
                            ~{mins} minute{mins === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}
          </motion.div>
        )}

        {/* Key Findings */}
        {Array.isArray(data.keyFindings) && data.keyFindings.length > 0 && (() => {
          const KF = {
            critical: { emoji: '🔴', text: 'text-rose-300',    border: 'border-rose-500/40',    bg: 'bg-rose-500/10' },
            warning:  { emoji: '🟠', text: 'text-amber-300',   border: 'border-amber-500/40',   bg: 'bg-amber-500/10' },
            positive: { emoji: '🟢', text: 'text-emerald-300', border: 'border-emerald-500/40', bg: 'bg-emerald-500/10' },
          }
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mb-6"
            >
              <Card className="border-border/60 bg-card/60 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gradient-to-br from-violet-500/15 to-blue-500/5 blur-3xl" />
                <CardContent className="p-5 md:p-6 relative">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500/30 to-blue-500/20 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <h2 className="text-lg md:text-xl font-bold tracking-tight">Key Findings</h2>
                    <Badge variant="outline" className="border-border/60 text-muted-foreground ml-2">
                      {data.keyFindings.length}
                    </Badge>
                  </div>
                  <ul className="space-y-2">
                    {data.keyFindings.map((f, i) => {
                      const style = KF[f.severity] || KF.warning
                      return (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 + i * 0.05 }}
                          className={`flex items-start gap-3 rounded-lg border ${style.border} ${style.bg} px-4 py-3`}
                        >
                          <span className="text-lg leading-none mt-0.5" aria-hidden>{style.emoji}</span>
                          <span className={`text-sm md:text-base leading-relaxed ${style.text}`}>{f.text}</span>
                        </motion.li>
                      )
                    })}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )
        })()}

        {/* Top scores grid */}
        <div className="grid lg:grid-cols-3 gap-5 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-1"
          >
            <Card className="h-full border-border/60 bg-card/60 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-violet-500/20 to-blue-500/10 blur-3xl" />
              <CardContent className="p-6 relative flex flex-col items-center justify-center h-full">
                <div className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Overall Trust Score</div>
                <ScoreRing value={data.trustScore} label="Composite Trust" sublabel="weighted across all dimensions" size={200} stroke={14} grade={data.grade} />
                <div className="mt-6 grid grid-cols-2 gap-2 w-full text-center">
                  <div className="rounded-lg bg-secondary/60 p-3">
                    <div className="text-lg font-bold text-rose-400">{critical}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Critical</div>
                  </div>
                  <div className="rounded-lg bg-secondary/60 p-3">
                    <div className="text-lg font-bold text-amber-400">{high}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">High</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="lg:col-span-2"
          >
            <Card className="h-full border-border/60 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm font-semibold">Dimension Breakdown</div>
                    <div className="text-xs text-muted-foreground">How this code scored across each evaluator</div>
                  </div>
                  <Badge variant="outline" className="border-border/60">Radar view</Badge>
                </div>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={data.breakdown} outerRadius="78%">
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} />
                      <Radar name="score" dataKey="value" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.35} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Metrics grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Security Score', value: data.security, icon: ShieldCheck, description: 'Vulnerability exposure' },
            { label: 'Code Quality', value: data.codeQuality, icon: Code2, description: 'Correctness & clarity' },
            { label: 'Hallucination Risk', value: data.hallucinationRisk, icon: Brain, description: 'Higher = more risk', invert: true },
            { label: 'Performance', value: data.performance, icon: Gauge, description: 'Runtime efficiency' },
          ].map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.06 }}
            >
              <MetricBar {...m} />
            </motion.div>
          ))}
        </div>

        {/* Tabs: Issues / Recommendations / AI Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Tabs defaultValue="issues" className="w-full">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <TabsList className="bg-secondary">
                <TabsTrigger value="issues" className="data-[state=active]:bg-background">
                  <FileWarning className="h-4 w-4 mr-2" /> Issues Found
                  <Badge className="ml-2 bg-rose-500/20 text-rose-400 border-0">{data.issues.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="recs" className="data-[state=active]:bg-background">
                  <CheckCircle2 className="h-4 w-4 mr-2" /> Recommendations
                </TabsTrigger>
                <TabsTrigger value="summary" className="data-[state=active]:bg-background">
                  <Bot className="h-4 w-4 mr-2" /> AI Summary
                </TabsTrigger>
              </TabsList>
              <div className="text-xs text-muted-foreground hidden md:block">
                {data.issues.length} findings · sorted by severity
              </div>
            </div>

            {/* Issues */}
            <TabsContent value="issues" className="space-y-3">
              {/* Severity Distribution Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
                {data.distribution.map((d) => {
                  const styles = SEVERITY[d.key] || SEVERITY.low
                  return (
                    <motion.div
                      key={d.key}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className={`rounded-xl border ${styles.border} ${styles.bg} p-4 flex items-center gap-3`}
                    >
                      <span className="text-2xl leading-none" aria-hidden>{styles.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{d.name}</div>
                        <div className={`text-2xl font-bold font-mono ${styles.color}`}>{d.value}</div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
              <div className="grid lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 space-y-3">
                  {data.issues.length === 0 && (
                    <Card className="border-emerald-500/30 bg-emerald-500/10">
                      <CardContent className="p-6 flex items-center gap-3">
                        <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                        <div>
                          <div className="font-semibold">No issues detected</div>
                          <div className="text-sm text-muted-foreground">This snippet passed all evaluators cleanly.</div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {data.issues.map((iss, i) => {
                    const s = SEVERITY[iss.severity] || SEVERITY.low
                    return (
                      <motion.div
                        key={iss.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <Card className={`border ${s.border} ${s.bg} backdrop-blur`}>
                          <CardContent className="p-5 md:p-6 space-y-5">
                            {/* 1. Issue Title */}
                            <div className="flex items-start gap-3">
                              <span className="text-2xl leading-none mt-0.5" aria-hidden>{s.emoji}</span>
                              <h4 className="text-xl md:text-2xl font-bold leading-tight flex-1">{iss.title}</h4>
                            </div>

                            {/* 2. Severity Badge, 3. Category, 4. Line */}
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className={`${s.bg} ${s.color} border ${s.border} px-3 py-1 text-xs uppercase tracking-wider font-semibold`}>
                                {s.label}
                              </Badge>
                              <Badge variant="outline" className="border-border/60 text-muted-foreground px-3 py-1">
                                {iss.category}
                              </Badge>
                              <Badge variant="outline" className="border-border/60 text-muted-foreground px-3 py-1 font-mono">
                                Line {iss.line}
                              </Badge>
                            </div>

                            {/* 5. Evidence */}
                            {iss.evidence && (
                              <div>
                                <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
                                  <FileCode className="h-3.5 w-3.5" /> Evidence
                                </div>
                                <pre className="rounded-lg bg-black/50 border border-border/50 p-3 text-xs md:text-sm font-mono text-slate-200 overflow-x-auto whitespace-pre">
{iss.evidence}
                                </pre>
                              </div>
                            )}

                            {/* 6. Explanation */}
                            {iss.description && (
                              <div>
                                <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">Explanation</div>
                                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{iss.description}</p>
                              </div>
                            )}

                            {/* 7. Business Impact */}
                            {iss.impact && (
                              <div>
                                <div className="text-[11px] uppercase tracking-widest text-amber-400 mb-2">Business Impact</div>
                                <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-slate-200">
                                  {iss.impact}
                                </div>
                              </div>
                            )}

                            {/* 8. Recommended Fix */}
                            {iss.fix && (
                              <div>
                                <div className="text-[11px] uppercase tracking-widest text-emerald-400 mb-2">Recommended Fix</div>
                                <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/30 overflow-hidden">
                                  <pre className="p-3 text-xs md:text-sm font-mono text-slate-100 whitespace-pre-wrap break-words">
{iss.fix}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Severity distribution */}
                <div>
                  <Card className="border-border/60 bg-card/60">
                    <CardContent className="p-5">
                      <div className="text-sm font-semibold">Severity distribution</div>
                      <div className="text-xs text-muted-foreground mb-3">Breakdown of {data.issues.length} findings</div>
                      <div className="h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={data.distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                              {data.distribution.map((d, i) => (
                                <Cell key={i} fill={d.color} stroke="transparent" />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-2 mt-2">
                        {data.distribution.map((d) => (
                          <div key={d.name} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                              <span className="text-muted-foreground">{d.name}</span>
                            </div>
                            <span className="font-mono">{d.value}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Recommendations */}
            <TabsContent value="recs">
              <div className="grid md:grid-cols-2 gap-3">
                {data.recommendations.length === 0 && (
                  <div className="text-sm text-muted-foreground col-span-full">No recommendations returned.</div>
                )}
                {data.recommendations.map((r, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Card className="border-border/50 bg-card/40 hover:bg-card/60 transition group">
                      <CardContent className="p-5 flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{r.title}</div>
                          <div className="flex items-center gap-3 mt-1 text-xs">
                            <span className="text-muted-foreground">Impact: <span className="text-emerald-400 font-medium">{r.impact}</span></span>
                            <Separator orientation="vertical" className="h-3" />
                            <span className="text-muted-foreground">Effort: <span className="text-foreground font-medium">{r.effort}</span></span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition" />
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* AI Summary */}
            <TabsContent value="summary">
              <Card className="border-border/60 bg-card/60 relative overflow-hidden">
                <div className="absolute -top-32 -right-32 h-72 w-72 rounded-full bg-gradient-to-br from-violet-500/20 to-blue-500/10 blur-3xl" />
                <CardContent className="p-8 relative">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold">CodexForge AI Summary</div>
                      <div className="text-xs text-muted-foreground">Human-readable review · generated by GPT-4o</div>
                    </div>
                  </div>
                  <div className="text-slate-200 leading-relaxed whitespace-pre-line">
                    {data.summary}
                  </div>
                  <div className="mt-6 grid md:grid-cols-3 gap-3">
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4">
                      <div className="text-xs uppercase tracking-widest text-rose-400 mb-1">Security</div>
                      <div className="text-sm">Score: <span className="font-semibold">{data.security}/100</span></div>
                    </div>
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
                      <div className="text-xs uppercase tracking-widest text-amber-400 mb-1">Maintainability</div>
                      <div className="text-sm">Score: <span className="font-semibold">{data.maintainability}/100</span></div>
                    </div>
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
                      <div className="text-xs uppercase tracking-widest text-emerald-400 mb-1">Correctness</div>
                      <div className="text-sm">Score: <span className="font-semibold">{data.correctness}/100</span></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}
