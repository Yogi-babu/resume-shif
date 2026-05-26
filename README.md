# Resume Shapeshifter

Next.js application for truthful, JD-aligned resume tailoring. See parent docs:

- [Architecture](../architecture.md)
- [Implementation plan](../implementation-plan.md)
- [Edge cases](../edge-cases/README.md)

## Phase 1 (current)

- Full mock workflow: `/tailor` → analyze → analysis → tailor → review → export
- API stubs: `POST /api/analyze`, `POST /api/tailor`, `GET /api/runs/:id`
- `sessionStorage` persistence for `TailoringRun` (survives refresh)
- Sample resume / JD loaders on input page

## Phase 0 (done)

- Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Shadcn UI
- Domain model: `lib/schemas.ts` (Zod + inferred types)
- Fixtures: `tests/fixtures/`

## Setup

```bash
cd resume-shapeshifter
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Run Vitest schema tests |
| `npm run lint` | ESLint |

## Repository layout

```
app/           # Routes (landing, /tailor placeholder)
components/    # UI + providers
lib/           # schemas.ts, utils.ts
services/      # Phase 2+ parsers and engines
prompts/       # Phase 2+ LLM prompts
templates/     # Phase 3+ PDF HTML
tests/         # Vitest + fixtures
```

`OPENAI_API_KEY` is only required starting Phase 2.

## Phase 1 flow

1. Open `/tailor`, paste or load samples, click **Analyze**
2. Review scores and gaps on `/tailor/[runId]/analysis`, click **Tailor resume**
3. Compare bullets on `/tailor/[runId]/review`
4. View score comparison on `/tailor/[runId]/export` (PDF in Phase 3)
