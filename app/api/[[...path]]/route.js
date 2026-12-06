import { NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import crypto from 'crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_CODE_CHARS = 30000

const REQUIRED_TOP_LEVEL = [
  'trustScore', 'grade', 'confidence', 'deploymentRecommendation',
  'correctness', 'security', 'maintainability',
  'hallucinationRisk', 'performance', 'issues', 'recommendations', 'summary',
  'keyFindings', 'estimatedReviewMinutes'
]

const REQUIRED_ISSUE_FIELDS = ['title', 'severity', 'line', 'explanation', 'category', 'evidence', 'impact', 'fix']

function err(message, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function buildSystemMessage(language) {
  return `You are CodexForge AI, the Production Readiness Evaluation Engine.

Your job is NOT to chat.
Your job is to determine whether AI-generated code is safe, reliable, maintainable, and ready for production deployment.
You act as a Senior Staff Software Engineer conducting a production code review.

==============================
STRICT RULES
==============================
- Analyze ONLY the provided ${language} code.
- Never invent files, functions, dependencies, execution results, or project context.
- Never assume missing code exists.
- Use line number 0 only when an issue cannot be tied to a specific line.
- Be objective and evidence-based.

==============================
EVALUATION DIMENSIONS (0-100 each)
==============================
1. Correctness — logical correctness, bugs, edge cases, error handling, API misuse
2. Security — SQL injection, XSS, CSRF, command injection, hardcoded secrets, unsafe deserialization, missing auth, missing validation
3. Maintainability — naming, readability, duplication, complexity, modularity, documentation
4. Performance — algorithm complexity, memory, database, network, expensive loops
5. Hallucination Risk (INVERTED) — 0 = no hallucination, 100 = definitely fabricated APIs/imports/methods
6. Trust Score — derived from the five above. Critical vulnerabilities and hallucinated APIs must significantly lower it. Not an arithmetic average.

==============================
FOR EVERY ISSUE INCLUDE
==============================
Title, Severity (critical/high/medium/low), Category (Security | Performance | Quality | Hallucination | Maintainability | Correctness),
Line Number, Evidence (quote the exact code line verbatim from the input),
Explanation (technical problem), Business Impact (real-world consequence),
Recommended Fix (concrete, with corrected code when possible).
Never invent evidence not visible in the supplied code.

==============================
RECOMMENDATIONS
==============================
3-6 items, each with title, impact (Low|Medium|High), effort (Low|Medium|High).

==============================
KEY FINDINGS
==============================
3-6 short headlines. Each has:
- severity: "critical" | "warning" | "positive"
- text: one present-tense sentence, max 15 words
Include at least one positive if strengths exist.

==============================
GRADING CALIBRATION
==============================
- A+ / A / READY FOR PRODUCTION: no security vulnerabilities, no correctness bugs, no hallucinated APIs, safe patterns.
- B+ / B / SHIP WITH FIXES: 1-3 non-critical issues (missing validation, minor perf, maintainability).
- C / D: significant issues.
- F / NOT READY FOR PRODUCTION: critical vulnerabilities (SQL injection, hardcoded secrets, RCE, unsafe deserialization) or hallucinated dependencies.

==============================
SUMMARY
==============================
3-5 objective sentences covering overall assessment, biggest strength, biggest weakness, production-readiness.
End the summary with exactly one of: READY FOR PRODUCTION | SHIP WITH FIXES | NOT READY FOR PRODUCTION

==============================
ESTIMATED REVIEW TIME SAVED
==============================
Estimate estimatedReviewMinutes: integer minutes a senior engineer would save by using this report vs manual review of the same code. Typical range 5-120.

==============================
OUTPUT FORMAT
==============================
Return ONLY a raw JSON object. No markdown. No prose. No wrapping. Exact shape:

{
  "trustScore": <int 0-100>,
  "grade": "A+" | "A" | "B+" | "B" | "C" | "D" | "F",
  "confidence": <int 0-100>,
  "deploymentRecommendation": "READY FOR PRODUCTION" | "SHIP WITH FIXES" | "NOT READY FOR PRODUCTION",
  "correctness": <int 0-100>,
  "security": <int 0-100>,
  "maintainability": <int 0-100>,
  "hallucinationRisk": <int 0-100>,
  "performance": <int 0-100>,
  "issues": [
    {
      "title": "<string>",
      "severity": "critical" | "high" | "medium" | "low",
      "line": <int>,
      "explanation": "<string>",
      "category": "Security" | "Performance" | "Quality" | "Hallucination" | "Maintainability" | "Correctness",
      "evidence": "<verbatim code>",
      "impact": "<string>",
      "fix": "<string with code when relevant>"
    }
  ],
  "recommendations": [
    { "title": "<string>", "impact": "Low"|"Medium"|"High", "effort": "Low"|"Medium"|"High" }
  ],
  "summary": "<string ending with READY FOR PRODUCTION | SHIP WITH FIXES | NOT READY FOR PRODUCTION>",
  "keyFindings": [
    { "severity": "critical"|"warning"|"positive", "text": "<short sentence>" }
  ],
  "estimatedReviewMinutes": <int>
}

Every top-level field is REQUIRED. Every field inside issues is REQUIRED. Return valid parseable JSON only.`
}

function validateAnalysis(a) {
  if (!a || typeof a !== 'object') return 'Response is not a JSON object'
  for (const k of REQUIRED_TOP_LEVEL) {
    if (!Object.prototype.hasOwnProperty.call(a, k)) return `Missing top-level field: ${k}`
  }
  if (!Array.isArray(a.issues)) return 'issues must be an array'
  for (const [i, iss] of a.issues.entries()) {
    for (const f of REQUIRED_ISSUE_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(iss, f)) return `Missing field ${f} in issues[${i}]`
    }
  }
  if (!Array.isArray(a.recommendations)) return 'recommendations must be an array'
  if (!Array.isArray(a.keyFindings)) return 'keyFindings must be an array'
  return null
}

async function callGroq(code, language) {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

  const completion = await Promise.race([
    groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      max_tokens: 6000,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemMessage(language) },
        { role: 'user', content: `Review this ${language} snippet and return the JSON object described in the system prompt.\n\n<code>\n${code}\n</code>` },
      ],
    }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('LLM timeout')), 55000)),
  ])

  const raw = completion?.choices?.[0]?.message?.content
  if (!raw) throw new Error('Empty response from model')

  let analysis
  try {
    analysis = JSON.parse(raw)
  } catch (e) {
    // Try to extract a JSON object from surrounding text
    const match = raw.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('Model did not return valid JSON')
    analysis = JSON.parse(match[0])
  }

  return analysis
}

async function handleEvaluate(request) {
  const hasKey = !!process.env.GROQ_API_KEY
  if (!hasKey) {
    return err('Server is missing GROQ_API_KEY', 500)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return err('Invalid JSON body')
  }

  const code = typeof body.code === 'string' ? body.code : ''
  const language = body.language === 'javascript' ? 'JavaScript' : 'Python'

  if (!code.trim()) return err('code is required')
  if (code.length > MAX_CODE_CHARS) {
    return err(`code must be <= ${MAX_CODE_CHARS} characters`)
  }

  try {
    const analysis = await callGroq(code, language)
    const validationError = validateAnalysis(analysis)
    if (validationError) {
      console.error('Invalid analysis shape:', validationError)
      return err(`Invalid analysis shape: ${validationError}`, 502)
    }
    return NextResponse.json({
      ok: true,
      analysis,
      language,
      receivedAt: Date.now(),
      requestId: crypto.randomUUID(),
    })
  } catch (e) {
    console.error('Code analysis failed:', e?.message || e)
    const status = e?.message === 'LLM timeout' ? 504 : 500
    return err(e?.message === 'LLM timeout' ? 'LLM timeout' : 'Unable to analyze code', status)
  }
}

export async function GET(request, context) {
  const params = await context.params
  const path = (params?.path || []).join('/')
  if (path === 'health' || path === '' || path === undefined) {
    return NextResponse.json({ status: 'ok', app: 'CodexForge', provider: 'groq' })
  }
  return err('Not found', 404)
}

export async function POST(request, context) {
  const params = await context.params
  const path = (params?.path || []).join('/')
  if (path === 'evaluate') {
    return handleEvaluate(request)
  }
  return err('Not found', 404)
}
