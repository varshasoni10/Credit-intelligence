# 🏗️ System Architecture & How Verdict Works

Verdict is constructed as a unified full-stack application leveraging the **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Zod**.

---

## 🔄 Request Execution Pipeline

When an analyst opens the application, the system processes requests through a clean, decoupled layer pipeline:

```mermaid
sequenceDiagram
    autonumber
    actor Analyst as Analyst (Browser)
    participant UI as Analyst Briefing UI
    participant API as /api/v1/briefing Route
    participant Service as Briefing Orchestrator
    participant Domain as Domain Engine (Scoring/Decision)
    participant Prov as Provenance Engine
    participant Market as Yahoo Market Service
    participant Store as JSON Persistence

    Analyst->>UI: Opens localhost:3000 (amountCrore=1)
    UI->>API: GET /api/v1/briefing?amountCrore=1
    API->>Service: compileBriefing(amountCrore=1)
    Service->>Prov: getCanonicalBook(observations)
    Prov-->>Service: Sourced Canonical Numbers
    Service->>Domain: computeRatios & deriveSignals
    Service->>Domain: calculateScores & evaluateDecision
    Domain-->>Service: Composite Score 77.3 & Stamp: APPROVE
    Service->>Market: getMarketQuote("HDFCBANK.NS")
    Market-->>Service: Market Feed (or Stale Fallback)
    Service->>Store: saveLatestRun(briefingPayload)
    Service-->>API: 200 OK JSON Briefing Payload
    API-->>UI: Render Executive Credit Memo
    UI-->>Analyst: Interactive Credit Memo Rendered
```

---

## 📂 Codebase Directory Layout & Key Pointers

```
credit-desk/
├── src/
│   ├── app/
│   │   ├── api/v1/                  # Structured API route handlers
│   │   │   ├── briefing/route.ts    # Main briefing aggregator endpoint
│   │   │   ├── decision/route.ts    # Standalone credit decision endpoint
│   │   │   └── market/route.ts      # Live market data quote endpoint
│   ├── lib/
│   │   ├── data/
│   │   │   ├── company.ts           # Borrower entity metadata (HDFC Bank)
│   │   │   ├── observations.ts      # Ingested statutory filings & news items
│   │   │   └── sources.ts           # Source registry & TRUST_RANK order
│   │   ├── domain/
│   │   │   ├── provenance.ts        # Data conflict resolution & canonical book
│   │   │   ├── metrics.ts           # Derived ratio calculations (CD, CAR, PCR)
│   │   │   ├── signals.ts           # 6 derived intelligence signals
│   │   │   ├── scoring.ts           # Weighted 5-pillar scoring model
│   │   │   └── decision.ts          # Recommendation & hard veto rules
│   │   ├── services/
│   │   │   └── briefing.ts          # Service orchestrator joining domain + data
│   │   ├── market/
│   │   │   └── yahoo.ts             # External market fetch with TTL cache
│   │   └── persistence/
│   │       └── store.ts             # File-based JSON run logger
│   └── components/
│       └── analyst/                 # Modern Framer-Motion UI components
```

---

## 🔗 Key Domain Modules & Direct File Links

- 🧠 **Briefing Orchestrator:** [`src/lib/services/briefing.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/services/briefing.ts) — Assembles canonical observations, derives metrics, calculates score, fetches market price, and persists latest run.
- ⚖️ **Decision & Veto Rules:** [`src/lib/domain/decision.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/decision.ts) — Implements loan exposure thresholds, hard vetoes (CAR < 11.9%, GNPA > 5%), and recommendation output (`APPROVE`, `APPROVE WITH CONDITIONS`, `DECLINE`).
- 🧮 **Scoring Engine:** [`src/lib/domain/scoring.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/scoring.ts) — Evaluates 5 pillars (Capital 25%, Asset Quality 22%, Funding 20%, Earnings 18%, Exposure 15%).
- 💡 **Derived Signals Engine:** [`src/lib/domain/signals.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/signals.ts) — Computes capital buffer, CASA drift, NIM compression, CD ratio, asset quality discrepancies, and deposit growth.
- 📑 **Data Provenance:** [`src/lib/domain/provenance.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/provenance.ts) — Applies `TRUST_RANK` hierarchy to pick canonical figures and tag discrepancies.
- 📈 **Yahoo Market Service:** [`src/lib/market/yahoo.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/market/yahoo.ts) — Handles live market price requests with TTL cache and fallback.

---

## 🏛️ Architectural Resilience Decisions

1. **Decoupled Architecture:** Domain business logic lives in `src/lib/domain/` as pure TypeScript functions, completely independent of Next.js UI components. This allows API route handlers and React components to reuse the exact same deterministic rules.
2. **File-Based JSON Persistence:** Run logs are saved to [`data/runs/latest.json`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/data/runs/latest.json), eliminating external database setup overhead while fulfilling full-stack persistence requirements.
3. **Market Feed Fault Tolerance:** The market service uses a 5-minute TTL cache and a 6-second HTTP request timeout. If external calls fail or time out, the system marks the quote as `stale: true` and serves the last cached quote, keeping the credit desk operational.
