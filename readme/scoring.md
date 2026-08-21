# 🧮 Credit Scoring Methodology & Mathematical Proofs

This document details how Verdict evaluates HDFC Bank, calculates component scores across **5 weighted pillars**, computes data confidence, and applies hard veto rules.

---

## 📊 Scoring Pipeline Flowchart

```mermaid
flowchart TD
    subgraph Input Data
        A["Canonical Financial Data (from provenance.ts)"]
        B["Requested Loan Ticket Amount (e.g. ₹1 Crore)"]
    end

    subgraph Pillar Score Calculation ["Pillars & Weights (src/lib/config/constants.ts)"]
        C1["1. Capital & CAR (25%)\nCAR = 19.57%, Buffer = 7.67%"]
        C2["2. Asset Quality (22%)\nGNPA = 1.33%, PCR = 65.53%"]
        C3["3. Funding & CASA (20%)\nCASA = 32.3%, CD = 95.79%"]
        C4["4. Earnings Quality (18%)\nAdj PAT YoY = +9.73%, NIM = 3.26%"]
        C5["5. Ticket Exposure (15%)\n₹1 Cr / ₹5,66,201 Cr NW = 0.18 bp"]
    end

    A --> C1 & C2 & C3 & C4
    B & A --> C5

    C1 & C2 & C3 & C4 & C5 --> Composite["Composite Credit Score Calculation\nScore = (25% * P1) + (22% * P2) + (20% * P3) + (18% * P4) + (15% * P5)\nResult = 77.3 / 100"]

    subgraph Hard Veto Rules ["Veto Evaluation (src/lib/domain/decision.ts)"]
        V1{"Is CAR < 11.9%?"}
        V2{"Is GNPA > 5.0%?"}
        V3{"Is Exposure >= 15% NW?"}
    end

    Composite --> V1
    V1 -->|Yes| Decline["Stamp: DECLINE"]
    V1 -->|No| V2
    V2 -->|Yes| Decline
    V2 -->|No| V3
    V3 -->|Yes| Decline
    V3 -->|No| Recommendation

    subgraph Recommendation Matrix
        Recommendation{"Check Composite Score & Exposure"}
        Recommendation -->|Score >= 75 & Ticket < 5% NW| Approve["Stamp: APPROVE"]
        Recommendation -->|Score >= 55 or Ticket >= 5% NW| Conditions["Stamp: APPROVE WITH CONDITIONS"]
        Recommendation -->|Score < 55| Decline
    end

    style Hard Veto Rules fill:#311313,stroke:#f38ba8,color:#f38ba8
    style Approve fill:#133119,stroke:#a6e3a1,color:#a6e3a1
    style Conditions fill:#332912,stroke:#f9e2af,color:#f9e2af
    style Decline fill:#311313,stroke:#f38ba8,color:#f38ba8
```

---

## ⚖️ Pillar Weights & Threshold Rules

Code reference: [`src/lib/config/constants.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/config/constants.ts) and [`src/lib/domain/scoring.ts`](file:///c:/Users/91733/Downloads/versha/versha/credit-desk/src/lib/domain/scoring.ts)

| Pillar | Weight | Underlying Rationale | Key Metrics Evaluated |
| :--- | :--- | :--- | :--- |
| **1. Capital Adequacy** | **25%** | Solvency cushion against unexpected credit shocks | CAR (19.57% vs 11.9% RBI floor), CET1 (17.4%) |
| **2. Asset Quality** | **22%** | Balance sheet health & loan loss provisioning | GNPA (1.33%), Implied PCR (65.53%), Net NPA |
| **3. Funding & Liquidity** | **20%** | Deposit stability & funding cost structure | CASA mix (32.3%), CD Ratio (95.79%), Deposit growth |
| **4. Earnings Quality** | **18%** | Profitability & margin sustainability | Adjusted PAT growth (+9.73%), NIM (3.26%), NII |
| **5. Ticket Exposure** | **15%** | Concentration risk relative to capital base | Facility amount vs Net Worth (₹5,66,201 Cr) |

---

## 📐 Mathematical Formulas & Calculation Proofs

> [!NOTE]
> All figures below are extracted from HDFC Bank Q1 FY27 Statutory Exchange Filings.

### 1. Credit-to-Deposit (CD) Ratio
$$\text{CD Ratio} = \frac{\text{Gross Advances}}{\text{Total Deposits}} \times 100 = \frac{30,37,303.31}{31,70,830.09} \times 100 = \mathbf{95.79\%}$$
*(Indicates tight liquidity; bank relies heavily on wholesale funding or capital to expand loan book).*

### 2. Capital Adequacy Buffer above RBI Mandate
$$\text{CAR Buffer} = \text{Reported CAR} - \text{RBI Floor Requirement} = 19.57\% - 11.90\% = \mathbf{+7.67\text{ pp}}$$
*(A 7.67 percentage point cushion provides extreme solvency protection for lenders).*

### 3. Implied Provision Coverage Ratio (PCR)
$$\text{Implied PCR} = \frac{\text{Gross NPA} - \text{Net NPA}}{\text{Gross NPA}} = \frac{35,846.35 - 12,357.27}{35,846.35} = \mathbf{65.53\%}$$
*(Shows the bank has provisioned reserves for over 65% of bad loans).*

### 4. Adjusted PAT Growth (YoY)
$$\text{Statutory PAT YoY} = \frac{19,059.72 - 18,155.21}{18,155.21} \times 100 = \mathbf{+4.98\%}$$
$$\text{Adjusted PAT YoY} = \frac{19,059.72 - 17,370.00}{17,370.00} \times 100 = \mathbf{+9.73\%}$$
*(Adjusted for previous year's one-off HDB Financial Services OFS gain of ₹785 Cr).*

### 5. Sequential CASA Drift (QoQ)
$$\text{CASA QoQ Drift} = (32.3\% - 34.1\%) \times 100 = \mathbf{-180\text{ bps}}$$
*(Signals rising cost of funds as low-cost CASA deposits shift to higher-yield fixed deposits).*

### 6. Loan Ticket Exposure vs Net Worth
$$\text{Exposure Ratio} = \frac{\text{Facility Amount}}{\text{Net Worth}} = \frac{₹1\text{ Cr}}{₹5,66,201.13\text{ Cr}} = \mathbf{0.000018\% \ (0.18\text{ bp})}$$
*(Immaterial exposure on HDFC Bank's balance sheet).*

---

## 🔒 Data Confidence Haircut Math

Confidence rating measures **data reliability & filing freshness**, starting from a base score of **92**:

$$\text{Final Data Confidence} = \text{Base (92)} - \text{Q1 Limited Review Penalty (-6)} - \text{Material Discrepancy Penalty (-6)} = \mathbf{80.0 / 100}$$

* **Limited Review Haircut (-6):** Q1 filings undergo limited audit review rather than full annual audit.
* **Discrepancy Haircut (-6):** Applied due to reported CAR discrepancy (19.57% filing vs 19.6% press) and media sentiment conflict ("stable" vs "worsened").
