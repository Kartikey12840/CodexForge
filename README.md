# CodexForge

Code review web app for checking JavaScript and Python snippets before shipping. Paste a snippet (`POST /api/evaluate`) and it returns a breakdown across five categories along with line-level issues and suggested fixes.

**Live demo:** [codex-forge-theta.vercel.app](https://codex-forge-theta.vercel.app/)

## What It Checks (0–100)

- **Correctness:** Logic bugs, edge cases, error handling, API misuse
- **Security:** Injection risks, XSS/CSRF, hardcoded secrets, missing validation/auth
- **Maintainability:** Modularity, readability, duplication, naming
- **Hallucination Risk:** Non-existent APIs, fabricated imports, broken library calls
- **Performance:** Expensive loops, redundant queries, blocking operations

Each run returns a `trustScore`, letter `grade`, `deploymentRecommendation`, and specific line-level findings.

## Tech Stack

- **Frontend:** Next.js 15, React 18, Tailwind CSS, Radix UI, Recharts, Zod
- **Backend / LLM:** Next.js App Router API (`POST /api/evaluate`, `GET /api/health`) using `groq-sdk` (`llama-3.3-70b-versatile`)
- **Tests:** Python API check script (`backend_test.py`)

## Local Setup

```bash
yarn install
```

Create `.env.local`:

```env
GROQ_API_KEY=your_groq_api_key
```

Start the dev server:

```bash
yarn dev
```

*(Note: `mongodb` is listed in `package.json`, though the current routes in `app/api/` only require `GROQ_API_KEY` plus optional `CORS_ORIGINS`.)*

## API & Tests

- `GET /api/health` returns service and provider status
- `POST /api/evaluate` reviews code snippets up to 30,000 characters

Run the API test script while the server is running:

```bash
python backend_test.py
```
