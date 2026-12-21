# ⚖️ Verdict — Automated Credit Desk & Underwriting Engine

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Zod](https://img.shields.io/badge/Validation-Zod-3068b7?style=for-the-badge&logo=zod)](https://zod.dev/)
[![Framer Motion](https://img.shields.io/badge/Animation-Framer_Motion-0055FF?style=for-the-badge&logo=framer)](https://www.framer.com/motion/)

> **Executive Summary:**  
> **Verdict** is a full-stack credit intelligence platform built for the Rupeestop assignment. It evaluates listed Indian corporate counterparties (evaluated on **HDFC Bank**) and produces a defensible, auditable underwriting recommendation for a **₹1 Crore credit facility** — complete with mathematical proofs, conflict resolution, derived signals, and dynamic exposure stress-testing.

---

## 🚀 Key Takeaways & Instant Verdict

| Parameter | Underwriting Value | Rationale & Context |
| :--- | :--- | :--- |
| **Borrower Counterparty** | **HDFC Bank Ltd** | Top-tier listed Indian private sector bank |
| **Credit Facility Requested** | **₹1,00,00,000 (₹1 Crore)** | Ticket size evaluated against ₹5,66,201 Cr Net Worth |
| **Credit Recommendation** | **`APPROVE`** | 0.18 bp exposure, CAR 19.57% vs 11.9% RBI floor |
| **Composite Credit Score** | **`77.3 / 100`** | Weighted across Capital, Quality, Funding, Earnings & Exposure |
| **Data Confidence Score** | **`80.0 / 100`** | Base 92 adjusted for Q1 limited review (-6) & rounding conflicts (-6) |

---

## 🔄 End-to-End System & Data Flow

The diagram below illustrates how raw financial filings, news media, and market feeds pass through Verdict's normalization, signal derivation, scoring engine, and interactive credit memo UI.

```mermaid
flowchart TD
    subgraph Data Layer ["1. Data Sources & Ingestion"]
        A1["Exchange Filings PDF\n(Q1 FY27 Statutory)"] --> B1["Observation Book\n(src/lib/data/observations.ts)"]
        A2["Press Releases & Presentations\n(CET1, NIM, CASA)"] --> B1
        A3["Broker Reports & News\n(Motilal, Business Today)"] --> B1
        A4["Live Yahoo Finance API\n(HDFCBANK.NS Feed)"] --> B2["Market Feed Service\n(src/lib/market/yahoo.ts)"]
    end

    subgraph Domain Engine ["2. Processing & Reasoning Engine"]
        B1 --> C1["Provenance & Conflict Engine\n(src/lib/domain/provenance.ts)"]
        C1 -->|Rank by TRUST_RANK| C2["Canonical Financial Book"]
        C2 --> D1["Derived Ratios Engine\n(src/lib/domain/metrics.ts)"]
        D1 --> D2["6 Core Signals Derivation\n(src/lib/domain/signals.ts)"]
        D2 --> E1["Pillar Scoring Engine\n(src/lib/domain/scoring.ts)"]
        
        subgraph Stress Testing ["Exposure & Veto Rules"]
            F1["Ticket Exposure Slider\n(₹1 Cr - ₹28,310 Cr)"] --> E2["Decision & Veto Engine\n(src/lib/domain/decision.ts)"]
            E1 --> E2
        end
    end

    subgraph Service Layer ["3. Orchestration & Persistence"]
        E2 --> G1["Briefing Orchestrator\n(src/lib/services/briefing.ts)"]
        B2 --> G1
        G1 --> H1["JSON Persistence\n(data/runs/latest.json)"]
        G1 --> H2["API Endpoint Handler\n(/api/v1/briefing)"]
    end

    subgraph UI Layer ["4. Analyst Workspace"]
        H2 --> I1["Executive Memo UI\n(Approve / Conditions / Decline)"]
        I1 --> I2["Signals & Discrepancies Card"]
        I1 --> I3["Live Ticket Stress Test Slider"]
        I1 --> I4["Market Fallback Status Banner"]
    end

    style Data Layer fill:#1e1e2e,stroke:#89b4fa,color:#cdd6f4
    style Domain Engine fill:#181825,stroke:#f9e2af,color:#cdd6f4
    style Service Layer fill:#1e1e2e,stroke:#a6e3a1,color:#cdd6f4
    style UI Layer fill:#11111b,stroke:#cba6f7,color:#cdd6f4
```

---

## 📊 Credit Decisioning & Scoring Engine Flow

The decision engine evaluates **5 weighted pillars** and enforces **hard veto rules** before issuing a final decision.

```mermaid
flowchart LR
    Start(["Input: Loan Ticket Amount"]) --> PillarEval

    subgraph PillarEval ["Pillar Evaluation (src/lib/domain/scoring.ts)"]
        P1["Capital & CAR (25%)"]
        P2["Asset Quality & PCR (22%)"]
        P3["Funding & CASA (20%)"]
        P4["Earnings & NIM (18%)"]
        P5["Exposure vs Net Worth (15%)"]
    end

    PillarEval --> Composite["Compute Weighted Composite Score\n(Target >= 75 for Approve)"]
    Composite --> VetoCheck{"Evaluate Veto Rules\n(src/lib/domain/decision.ts)"}

    subgraph Hard Veto Triggers ["Veto Criteria"]
        V1["CAR < 11.9% RBI Floor"]
        V2["GNPA > 5.0% Risk Limit"]
        V3["Ticket Exposure >= 15% Net Worth"]
    end

    VetoCheck -->|Any Veto Triggered| Decline["Stamp: DECLINE\n(Instant Risk Rejection)"]
    VetoCheck -->|No Veto| ScoreCheck{"Check Composite & Exposure"}

    ScoreCheck -->|Score >= 75 AND Ticket < 5% NW| Approve["Stamp: APPROVE\n(Standard Approval)"]
    ScoreCheck -->|Score >= 55 OR Ticket >= 5% NW| Conditions["Stamp: APPROVE WITH CONDITIONS\n(Monitored Credit Facility)"]
    ScoreCheck -->|Score < 55| Decline

    style Hard Veto Triggers fill:#311313,stroke:#f38ba8,color:#f38ba8
    style Approve fill:#133119,stroke:#a6e3a1,color:#a6e3a1
    style Conditions fill:#332912,stroke:#f9e2af,color:#f9e2af
    style Decline fill:#311313,stroke:#f38ba8,color:#f38ba8
```

---

## ✨ Features & Engineering Highlights

- 🎯 **Domain-Appropriate Underwriting:** Built specifically for a **bank counterparty**. Scares away cargo-cult ratios (like Current Ratio or Debtor Days) and focuses on Capital Adequacy (CAR/CET1), NIM compression, CASA mix, and CD ratio.
- 🔍 **Conflict & Provenance Engine:** Handles data discrepancies (e.g., CAR 19.57% exchange filing vs 19.6% press release vs NDTV news reports). Enforces a strict trust hierarchy (`filing > deck > press > broker > news`) without fake averaging.
- ⚡ **Live Market Resilience:** Integrates live Yahoo Finance feed (`HDFCBANK.NS`) with a 5-minute TTL cache, 6-second timeout, and graceful stale fallback so credit operations never halt.
- 🎛️ **Live Stress-Testing Controls:** Interactive loan exposure slider allows analysts to stress test loan sizes from ₹1 Cr up to ₹28,310 Cr (5% net worth trigger) in real-time.
- 📝 **Self-Contained Full Stack:** Next.js 15 App Router with pure domain logic, structured API route handlers (`/api/v1/*`), and local JSON persistence under `data/`.

---

## 🛠️ Quick Start

```bash
# 1. Clone & install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Open in browser
# Direct your browser to http://localhost:3000
```

> [!NOTE]  
> **No API keys or environment variables required.** Market data automatically falls back to cached quotes if external network access is offline.

---

## 📚 Project Documentation Map

Detailed notes, methodology breakdowns, and architectural guides are available in the [`readme/`](./readme) directory:

- 📖 **[What They Asked & What Was Built](./readme/what-they-asked.md)** — Comprehensive project background, design philosophy, notes for understanding, and live-round interview cheat-sheet.
- ⚙️ **[How It Works & System Architecture](./readme/how-it-works.md)** — Request pipeline, directory layout, code pointers, and API endpoint reference.
- 📐 **[Scoring Methodology & Math Proofs](./readme/scoring.md)** — Pillar weighting formulas, key ratio definitions, veto rules, and confidence score haircut math.
- 📂 **[Data Sources & Provenance Register](./readme/sources.md)** — Verified list of exchange filings, press decks, broker notes, and trust ranking rules.
fix a typo in 
