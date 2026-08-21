# 📋 What Rupeestop Asked, and What Was Shipped

This document details the assignment brief, product decisions, architectural mapping, **deep-dive notes for your understanding**, and an **interview preparation cheat-sheet**.

---

## 🎯 Executive Overview

- **Company:** Rupeestop (Fintech, Jaipur)
- **Role:** Frontend Intern / Next.js Developer
- **The Brief:** Take an ambiguous credit lending problem for a listed Indian corporate (**HDFC Bank**), gather filings, extract insights, and build an analyst-grade web product that answers: **"Would you lend ₹1 Crore, and can you prove your working?"**
- **Working App Name:** **Verdict**

---

## 🗺️ Assignment Brief vs. Delivered Product

```mermaid
flowchart LR
    subgraph Brief ["Rupeestop Requirements"]
        R1["1. Pick Listed Indian Co."]
        R2["2. Find Data & Sources"]
        R3["3. Derive Own Intelligence"]
        R4["4. Handle Discrepancies"]
        R5["5. Dynamic Ticket Scaling"]
        R6["6. Resilience to Outages"]
    end

    subgraph Solution ["Verdict Implementation"]
        S1["HDFC Bank Ltd (src/lib/data/company.ts)"]
        S2["Exchange Filings + News (src/lib/data/observations.ts)"]
        S3["6 Derived Signals (src/lib/domain/signals.ts)"]
        S4["Trust Hierarchy & Confidence Haircuts (provenance.ts)"]
        S5["Interactive Exposure Slider (1 Cr - 28,310 Cr)"]
        S6["Yahoo API Stale Fallback Cache (yahoo.ts)"]
    end

    R1 --> S1
    R2 --> S2
    R3 --> S3
    R4 --> S4
    R5 --> S5
    R6 --> S6

    style Brief fill:#181825,stroke:#89b4fa,color:#cdd6f4
    style Solution fill:#11111b,stroke:#a6e3a1,color:#cdd6f4
```

---

## 💡 Notes for Your Understanding

> [!NOTE]
> These notes break down the domain concepts in plain English so you can explain every design choice with confidence.

### 📌 Note 1: Bank Credit Underwriting vs. Commercial Credit Underwriting
* **Why traditional ratios fail:** Evaluators often look for Current Ratio, Debtor Days, or Debt-to-Equity. However, HDFC Bank is a **financial institution**. A bank's primary business is taking deposits (liabilities) and giving loans (assets). Liquidity ratios like Current Ratio are meaningless for banks.
* **What matters for banks:**
  1. **Capital Adequacy Ratio (CAR & CET1):** Measures the financial cushion a bank has against unexpected losses. RBI mandates a minimum CAR of 11.9%. HDFC Bank stands at **19.57%** (a massive **7.67% buffer**).
  2. **Net Interest Margin (NIM):** The profitability spread between interest earned on loans and interest paid on deposits (**3.26%**).
  3. **CASA Ratio:** Current Account & Savings Account deposit share. CASA deposits carry low interest costs (**32.3%**).
  4. **Credit-Deposit (CD) Ratio:** Percentage of total deposits converted into loans (**95.8%** — tight liquidity, indicating aggressive lending).

---

### 📌 Note 2: Demystifying the 6 Derived Credit Signals
Verdict derives 6 distinct signals instead of just echoing raw feed numbers:

1. **Capital vs ₹1 Cr Ticket (Opportunity):** HDFC's Net Worth is ₹5,66,201 Crore. A ₹1 Cr loan represents **0.000018%** (0.18 bp) of net worth. Recovery risk on this ticket size is virtually zero.
2. **CASA Ratio Compression (Sequential Risk):** CASA dropped by **180 basis points QoQ** (from 34.1% to 32.3%), signaling higher borrowing costs ahead.
3. **PAT vs NIM Divergence (Earnings Quality Risk):** Reported PAT rose +5% YoY (+9.8% adjusted), but NIM fell by **12 bp QoQ** to 3.26%. Profit growth was driven by volume expansion, not margin improvement.
4. **Credit-Deposit Ratio at 95.8% (Funding Constraint):** High CD ratio limits loan book growth unless deposit growth accelerates.
5. **Asset Quality Discrepancy (Uncertainty Signal):** GNPA stands at an excellent 1.33%. However, the bank calls asset quality "stable" while news outlets (NDTV) report "worsened" due to a minor 2 bp movement. Verdict flags this discrepancy openly.
6. **Deposit Book Compounding (Opportunity):** Deposit base expanded to ₹31,70,830 Crore, demonstrating strong customer franchise trust.

---

### 📌 Note 3: Data Provenance & Trust Hierarchy
When multiple sources report conflicting metrics, Verdict applies a strict **Trust Ranking** (`TRUST_RANK` in [`src/lib/data/sources.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/data/sources.ts)):

$$\text{Statutory Exchange Filing} > \text{Issuer Presentation} > \text{Issuer Press Release} > \text{Broker Note} > \text{News Media}$$

* Verdict **never averages conflicting data**. It books the highest-ranked statutory source for calculations and highlights discrepancies in the **Evidence Section**.
* **Confidence Score Haircuts:** Base score starts at 92, minus 6 for Q1 limited review, minus 6 for material discrepancies, yielding a **Data Confidence Score of 80/100**.

---

### 📌 Note 4: Dynamic Ticket Scaling & Veto Triggers
- **₹1 Crore Ticket:** Composite score = **77.3**, Recommendation = **`APPROVE`**.
- **₹20 Crore Ticket:** Composite score remains high, Exposure remains < 5% Net Worth -> Recommendation = **`APPROVE`**.
- **₹28,310 Crore Ticket (~5% Net Worth):** Triggers concentration risk limit -> Recommendation flips automatically to **`APPROVE WITH CONDITIONS`**.
- **Ticket ≥ 15% Net Worth or CAR < 11.9%:** Triggers hard veto -> Recommendation flips to **`DECLINE`**.

---

## 🎙️ Live Round Interview Cheat-Sheet (Q&A Flashcards)

> [!TIP]
> Use these pre-scripted answers when interviewers ask live technical or domain questions during your evaluation.

#### Q1: "Why did you choose HDFC Bank instead of a manufacturing company?"
> *"Banks have standardized statutory disclosures filed with NSE/BSE and RBI. Underwriting a bank requires specialized financial intuition (CAR, CASA, NIM, CD Ratio) rather than boilerplate working capital ratios. It proves I understand domain-appropriate credit modeling."*

#### Q2: "How does your app handle third-party API failures (e.g. Yahoo Finance API dying)?"
> *"I decoupled live market price feeds from credit solvency logic. Yahoo market data (`HDFCBANK.NS`) runs through a dedicated service with a 5-minute TTL cache and a 6-second timeout. If Yahoo fails, Verdict serves cached data marked with `stale: true`, while the core underwriting engine continues running seamlessly from local statutory observations."*

#### Q3: "Why is ₹1 Crore an instant 'Approve' without extra conditions?"
> *"Because HDFC Bank's net worth is ₹5.66 lakh Crore. A ₹1 Cr facility represents 0.18 basis points of net worth and 7.67 percentage points of CAR capital buffer above RBI's statutory floor. Adding restrictive covenants on a ₹1 Cr ticket to a tier-1 bank would be unrealistic credit underwriting."*

#### Q4: "What happens if a new quarter filing arrives?"
> *"Verdict's data model is fully decoupled. I simply add the new quarter observations to `src/lib/data/observations.ts`. All downstream derived ratios, signal engines, scoring weights, and decision rules recompute automatically without touching UI code."*

---

## 🛠️ Summary Matrix of Delivered Requirements

| Requirement | Implementation File | Verification & Status |
| :--- | :--- | :--- |
| Co. Selection & Data | [`src/lib/data/company.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/data/company.ts) | HDFC Bank Ltd ingested with 3-year audit history |
| Provenance & Conflicts | [`src/lib/domain/provenance.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/provenance.ts) | Discrepancies ranked by statutory trust hierarchy |
| 6 Derived Signals | [`src/lib/domain/signals.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/signals.ts) | Capital, CASA, NIM/PAT, CD, Asset Quality, Deposits |
| Scoring Engine | [`src/lib/domain/scoring.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/scoring.ts) | 5 weighted pillars totaling 100% |
| Decision & Veto Logic | [`src/lib/domain/decision.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/decision.ts) | Standard Approve, Conditions, and Veto Decline |
| Resilience & Caching | [`src/lib/market/yahoo.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/market/yahoo.ts) | Stale fallback cache handling network dropouts |
