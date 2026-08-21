# 📑 Verdict Documentation Hub

Welcome to the comprehensive documentation suite for **Verdict** — an automated credit desk and underwriting platform for HDFC Bank.

---

## 🧭 Documentation Index

| Guide | Description | Key Topics Covered |
| :--- | :--- | :--- |
| 📋 **[What They Asked & What Was Built](./what-they-asked.md)** | Assignment requirements, design choices, **Notes for Understanding**, & **Interview Cheat-Sheet**. | Bank underwriting vs commercial, 6 signals breakdown, interview Q&A. |
| 🏗️ **[How the App is Put Together](./how-it-works.md)** | Technical architecture, data flow pipelines, and code pointers. | Next.js App Router, `/api/v1/briefing`, domain layer, persistence. |
| 🧮 **[How the Lending Decision is Made](./scoring.md)** | Scoring pillar weights, mathematical formulas, and veto rules. | Capital (25%), Quality (22%), Funding (20%), Earnings (18%), Exposure (15%). |
| 📑 **[Where the Numbers Came From](./sources.md)** | Data provenance, source hierarchy, and data discrepancy rules. | Exchange filings, press decks, trust rankings (`TRUST_RANK`), confidence math. |

---

> [!TIP]
> You can also view the interactive methodology page directly inside the running web app at [`http://localhost:3000/methodology`](http://localhost:3000/methodology).
