# RevOps Analyzer — Six Sigma DMAIC Intelligence Engine

A React tool that applies Six Sigma methodology to your GTM funnel data and generates an AI-powered DMAIC improvement playbook via the Claude API.

## What It Does

Enter your pipeline metrics and get back:

- **Sigma Score** — animated gauge showing your process quality level (1σ–6σ) with DPMO calculation
- **Funnel Waterfall** — stage-by-stage conversion breakdown from Lead → Closed Won
- **AI DMAIC Playbook** — Claude-generated analysis structured as Define → Measure → Analyze → Improve → Control with HubSpot-specific action items

## Tech Stack

- React 18
- Vite
- Claude API (`claude-sonnet-4-20250514`)

## Run Locally

```bash
# 1. Clone
git clone https://github.com/martymcfli/revops-analyzer.git
cd revops-analyzer

# 2. Install
npm install

# 3. Add your Anthropic API key
cp .env.example .env
# Edit .env and set VITE_ANTHROPIC_API_KEY=your_key

# 4. Start
npm run dev
```

> **Note:** This demo calls the Anthropic API directly from the browser for simplicity. For production, route requests through a backend proxy to keep your API key secure.

## Inputs

| Field | Description |
|-------|-------------|
| Company / Industry | Context for the AI analysis |
| Leads → MQLs → SQLs → Opps → Closed | Full funnel volume at each stage |
| Avg Deal Size | Used to calculate projected revenue |
| Monthly Churn % | Customer retention health |
| CAC | Customer acquisition cost |
| Sales Cycle (days) | Average time to close |
| NPS | Net promoter score |

## Output

The analyzer calculates LTV:CAC ratio, DPMO, and sigma level, then sends everything to Claude for a structured DMAIC report:

- **Define** — primary business problem based on your data
- **Measure** — sigma interpretation and biggest funnel leak
- **Analyze** — root causes using conversion rates, LTV:CAC, and cycle length
- **Improve** — numbered HubSpot/RevOps actions for the weakest stage
- **Control** — KPIs, dashboards, and control charts to maintain gains

---

Built by [Owen McCormick](https://omccormick.com)
