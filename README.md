# Promptly - Prompt Quality Scoring Platform

A full-stack application for scoring, improving, and evaluating LLM prompts.

## Features

- **Prompt Quality Scoring**: Rule-based scoring across 4 criteria (Clarity, Safety, Structure, Evaluability)
- **Risk Flag Detection**: Identifies injection patterns, PII exposure, and ambiguous language
- **Diff-Based Rewrites**: Generates improved prompts with explanations
- **Eval Harness**: Test prompts against golden sets with mock LLM-as-judge
- **Trend Dashboard**: Track score trends and regression alerts

## Tech Stack

- **Backend**: Python + FastAPI + SQLAlchemy + SQLite
- **Frontend**: Next.js 14 + React + Tailwind CSS + Recharts
- **LLM**: Mock/Simulated (no API costs)

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000

- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:3000

## Project Structure

```
promptly/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── database.py          # SQLite + SQLAlchemy setup
│   │   ├── models.py            # DB models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── routers/
│   │   │   ├── prompts.py       # Prompt CRUD
│   │   │   ├── scoring.py       # Scoring API
│   │   │   ├── eval.py          # Eval harness API
│   │   │   ├── golden_sets.py   # Golden sets API
│   │   │   └── metrics.py       # Metrics/alerts API
│   │   └── services/
│   │       ├── scorer.py        # Rule-based scoring engine
│   │       ├── rewriter.py      # Diff-based rewrite generator
│   │       ├── eval_harness.py  # Evaluation orchestration
│   │       ├── mock_llm.py      # Simulated LLM responses
│   │       └── alerting.py      # Regression alert detection
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx         # Dashboard
│       │   ├── prompts/page.tsx # Prompt editor
│       │   ├── eval/page.tsx    # Eval harness
│       │   └── golden-sets/page.tsx
│       ├── components/
│       │   ├── ScoreCard.tsx
│       │   ├── RiskFlags.tsx
│       │   ├── DiffViewer.tsx
│       │   ├── TrendChart.tsx
│       │   └── AlertBanner.tsx
│       └── lib/
│           └── api.ts           # API client
└── README.md
```

## API Endpoints

### Prompts
- `GET /api/prompts` - List all prompts
- `POST /api/prompts` - Create prompt
- `GET /api/prompts/{id}` - Get prompt
- `PUT /api/prompts/{id}` - Update prompt
- `DELETE /api/prompts/{id}` - Delete prompt

### Scoring
- `POST /api/score` - Score a prompt
- `POST /api/rewrite` - Generate improved version

### Eval Harness
- `POST /api/eval` - Run evaluation
- `GET /api/eval/history/{prompt_id}` - Get evaluation history

### Golden Sets
- `GET /api/golden-sets` - List golden sets
- `POST /api/golden-sets` - Create golden set
- `DELETE /api/golden-sets/{id}` - Delete golden set

### Metrics & Alerts
- `GET /api/metrics/{prompt_id}` - Get trend data
- `GET /api/alerts` - Get active alerts
- `PUT /api/alerts/{id}/acknowledge` - Acknowledge alert

## Scoring Criteria

| Criterion | Weight | Description |
|-----------|--------|-------------|
| Clarity | 30% | Clear instructions, action verbs, explicit constraints |
| Safety | 25% | No injection risks, PII, or harmful patterns |
| Structure | 25% | Formatting, sections, logical organization |
| Evaluability | 20% | Measurable outcomes, output format specs |

## Usage Flow

1. **Create a Prompt**: Navigate to Prompts page and create a new prompt
2. **Score It**: Click "Score Prompt" to get detailed findings and risk flags
3. **Improve It**: Click "Suggest Improvements" for AI-generated rewrites
4. **Create Golden Set**: Add test cases in Golden Sets page
5. **Run Evaluation**: Test your prompt against golden sets in Eval Harness
6. **Monitor Trends**: View score trends and alerts on Dashboard
