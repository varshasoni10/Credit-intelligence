import type { CanonicalMetric, DerivedMetric } from "@/types/credit";
import {
  LATEST_PERIOD_ID,
  PRIOR_QUARTER_ID,
  PRIOR_YEAR_ID,
  PRIOR_YEAR_QUARTER_ID,
} from "@/lib/data/company";
import { RBI_MIN_CAR_PCT } from "@/lib/config/constants";
import { mustLookup, lookup } from "@/lib/domain/provenance";

function pctChange(current: number, prior: number): number {
  if (prior === 0) return 0;
  return ((current - prior) / prior) * 100;
}

function bpsChange(current: number, prior: number): number {
  return (current - prior) * 100;
}

export function deriveMetrics(book: CanonicalMetric[]): DerivedMetric[] {
  const p = LATEST_PERIOD_ID;
  const pq = PRIOR_QUARTER_ID;
  const py = PRIOR_YEAR_QUARTER_ID;
  const fy = PRIOR_YEAR_ID;

  const pat = mustLookup(book, "pat", p);
  const patYoy = mustLookup(book, "pat", py);
  const patQoq = mustLookup(book, "pat", pq);
  const nii = mustLookup(book, "nii", p);
  const niiYoy = mustLookup(book, "nii", py);
  const deposits = mustLookup(book, "deposits", p);
  const depositsYoy = mustLookup(book, "deposits", py);
  const depositsQoq = mustLookup(book, "deposits", fy);
  const advances = mustLookup(book, "advances", p);
  const advancesYoy = mustLookup(book, "advances", py);
  const advancesQoq = mustLookup(book, "advances", fy);
  const car = mustLookup(book, "car", p);
  const cet1 = mustLookup(book, "cet1", p);
  const gnpa = mustLookup(book, "gnpa", p);
  const nnpa = mustLookup(book, "nnpa", p);
  const gnpaAmt = mustLookup(book, "grossNpaAmount", p);
  const nnpaAmt = mustLookup(book, "netNpaAmount", p);
  const casa = mustLookup(book, "casa", p);
  const casaQoq = mustLookup(book, "casa", pq);
  const nim = mustLookup(book, "nimTotalAssets", p);
  const nimQoq = mustLookup(book, "nimTotalAssets", pq);
  const provisions = mustLookup(book, "provisions", p);
  const provisionsYoy = mustLookup(book, "provisions", py);
  const provisionsQoq = mustLookup(book, "provisions", pq);
  const op = mustLookup(book, "operatingProfit", p);
  const netWorth = mustLookup(book, "netWorth", p);
  const reportedPcr = mustLookup(book, "specificPcr", p);
  const otherIncome = mustLookup(book, "otherIncome", p);
  const otherYoy = mustLookup(book, "otherIncome", py);
  const fy24Pat = lookup(book, "pat", "fy24");
  const fy26Pat = mustLookup(book, "pat", fy);

  const cdRatio = (advances / deposits) * 100;
  const impliedPcr = ((gnpaAmt - nnpaAmt) / gnpaAmt) * 100;
  const capitalBuffer = car - RBI_MIN_CAR_PCT;
  const ppopToProvisions = op / provisions;
  const provisionToNii = (provisions / nii) * 100;
  const otherIncomeCollapse = pctChange(otherIncome, otherYoy);
  const adjustedPatYoyBase = 17370;
  const adjustedPatGrowth = pctChange(pat, adjustedPatYoyBase);

  return [
    {
      key: "cd_ratio",
      label: "Credit-deposit ratio",
      value: cdRatio,
      unit: "percent",
      formula: "net advances / EOP deposits × 100",
      inputs: [`advances ${advances}`, `deposits ${deposits}`],
      periodId: p,
      interpretation:
        "Q1 CD at ~95.8% is tight for a deposit-led bank. Loan growth is using more of the deposit base than it did at March.",
    },
    {
      key: "implied_pcr",
      label: "Implied specific PCR",
      value: impliedPcr,
      unit: "percent",
      formula: "(gross NPA − net NPA) / gross NPA × 100",
      inputs: [`GNPA ₹${gnpaAmt} Cr`, `NNPA ₹${nnpaAmt} Cr`],
      periodId: p,
      interpretation: `Computed ${impliedPcr.toFixed(2)}% vs issuer specific PCR ${reportedPcr}%. Gap is rounding / definitional, booked as a discrepancy rather than a hidden loss.`,
    },
    {
      key: "capital_buffer_pp",
      label: "CAR buffer vs RBI minimum",
      value: capitalBuffer,
      unit: "percent",
      formula: `CAR − ${RBI_MIN_CAR_PCT}% RBI Basel III minimum`,
      inputs: [`CAR ${car}%`],
      periodId: p,
      interpretation: `${capitalBuffer.toFixed(2)} pp of surplus capital. CET1 is ${cet1}%. This is the loss-absorbing capacity that makes a ₹1 Cr ticket irrelevant.`,
    },
    {
      key: "pat_yoy",
      label: "Reported PAT growth YoY",
      value: pctChange(pat, patYoy),
      unit: "percent",
      formula: "(Q1 FY27 PAT − Q1 FY26 PAT) / Q1 FY26 PAT",
      inputs: [`${pat}`, `${patYoy}`],
      periodId: p,
      interpretation: "Headline +5%. Distorted by last year's HDBFS OFS gain sitting in other income.",
    },
    {
      key: "pat_yoy_adjusted",
      label: "Adjusted PAT growth YoY",
      value: adjustedPatGrowth,
      unit: "percent",
      formula: "(Q1 FY27 PAT − Q1 FY26 adjusted PAT 173.7 bn) / 173.7 bn",
      inputs: [`${pat}`, `${adjustedPatYoyBase}`],
      periodId: p,
      interpretation: "Issuer-adjusted core growth ~9.8%. We use this for earnings quality, and still show the statutory +5%.",
    },
    {
      key: "pat_qoq",
      label: "PAT growth QoQ",
      value: pctChange(pat, patQoq),
      unit: "percent",
      formula: "(Q1 FY27 PAT − Q4 FY26 PAT) / Q4 FY26 PAT",
      inputs: [`${pat}`, `${patQoq}`],
      periodId: p,
      interpretation: "Sequential PAT is slightly down — not a red flag alone in Q1.",
    },
    {
      key: "nii_yoy",
      label: "NII growth YoY",
      value: pctChange(nii, niiYoy),
      unit: "percent",
      formula: "(Q1 FY27 NII − Q1 FY26 NII) / Q1 FY26 NII",
      inputs: [`${nii}`, `${niiYoy}`],
      periodId: p,
      interpretation: "NII +6.7% on a balance sheet that grew faster. Spread, not volume, is the constraint.",
    },
    {
      key: "nim_qoq_bps",
      label: "NIM sequential change",
      value: bpsChange(nim, nimQoq),
      unit: "bps",
      formula: "(NIM Q1 − NIM Q4) × 100",
      inputs: [`${nim}%`, `${nimQoq}%`],
      periodId: p,
      interpretation: "12 bp sequential squeeze after FY26 repo-cut repricing. Profit is growing on a weaker spread.",
    },
    {
      key: "casa_qoq_bps",
      label: "EOP CASA sequential change",
      value: bpsChange(casa, casaQoq),
      unit: "bps",
      formula: "(CASA Q1 − CASA Mar) × 100",
      inputs: [`${casa}%`, `${casaQoq}%`],
      periodId: p,
      interpretation: "180 bp EOP CASA drop. Mix is shifting to term deposits — the working-capital equivalent of a rising cost of funds.",
    },
    {
      key: "deposit_yoy",
      label: "Deposit growth YoY",
      value: pctChange(deposits, depositsYoy),
      unit: "percent",
      formula: "(Jun'26 deposits − Jun'25 deposits) / Jun'25 deposits",
      inputs: [`${deposits}`, `${depositsYoy}`],
      periodId: p,
      interpretation: "Franchise still compounding at mid-teens. The CASA issue is mix, not shrinkage of the book.",
    },
    {
      key: "advance_yoy",
      label: "Net advances growth YoY",
      value: pctChange(advances, advancesYoy),
      unit: "percent",
      formula: "(Jun'26 advances − Jun'25 advances) / Jun'25 advances",
      inputs: [`${advances}`, `${advancesYoy}`],
      periodId: p,
      interpretation: "Advances outran deposits this quarter, which is why CD ticked up.",
    },
    {
      key: "deposit_qoq",
      label: "Deposit growth vs Mar'26",
      value: pctChange(deposits, depositsQoq),
      unit: "percent",
      formula: "(Jun'26 deposits − Mar'26 deposits) / Mar'26 deposits",
      inputs: [`${deposits}`, `${depositsQoq}`],
      periodId: p,
      interpretation: "Deposits still grew sequentially; the CASA dip is mix, not a run-off.",
    },
    {
      key: "advance_qoq",
      label: "Advances growth vs Mar'26",
      value: pctChange(advances, advancesQoq),
      unit: "percent",
      formula: "(Jun'26 advances − Mar'26 advances) / Mar'26 advances",
      inputs: [`${advances}`, `${advancesQoq}`],
      periodId: p,
      interpretation: "Loan book grew faster QoQ than deposits — the CD squeeze in one line.",
    },
    {
      key: "gnpa_qoq_bps",
      label: "GNPA sequential change",
      value: bpsChange(gnpa, mustLookup(book, "gnpa", pq)),
      unit: "bps",
      formula: "(GNPA Q1 − GNPA Q4) × 100",
      inputs: [`${gnpa}%`, `${mustLookup(book, "gnpa", pq)}%`],
      periodId: p,
      interpretation: "2 bp QoQ. Material as a narrative fight, not as a loss given this ticket size.",
    },
    {
      key: "nnpa_qoq_bps",
      label: "NNPA sequential change",
      value: bpsChange(nnpa, mustLookup(book, "nnpa", pq)),
      unit: "bps",
      formula: "(NNPA Q1 − NNPA Q4) × 100",
      inputs: [`${nnpa}%`],
      periodId: p,
      interpretation: "3 bp QoQ with PCR −100 bp. Direction is adverse, levels remain best-in-class.",
    },
    {
      key: "provisions_yoy",
      label: "Provisions growth YoY",
      value: pctChange(provisions, provisionsYoy),
      unit: "percent",
      formula: "(Q1 FY27 provisions − Q1 FY26 provisions) / Q1 FY26 provisions",
      inputs: [`${provisions}`, `${provisionsYoy}`],
      periodId: p,
      interpretation:
        "Provisions −79% YoY. Last year was inflated by one-offs; even so, credit cost is running well below slippages of ₹8,000 Cr this quarter.",
    },
    {
      key: "provisions_qoq",
      label: "Provisions growth QoQ",
      value: pctChange(provisions, provisionsQoq),
      unit: "percent",
      formula: "(Q1 provisions − Q4 provisions) / Q4 provisions",
      inputs: [`${provisions}`, `${provisionsQoq}`],
      periodId: p,
      interpretation: "Provisions +17% QoQ — the YoY collapse is a base effect, not a sequential collapse.",
    },
    {
      key: "ppop_coverage",
      label: "Operating profit / provisions",
      value: ppopToProvisions,
      unit: "ratio",
      formula: "operating profit / provisions",
      inputs: [`${op}`, `${provisions}`],
      periodId: p,
      interpretation: `${ppopToProvisions.toFixed(1)}× pre-provision earnings cover this quarter's credit cost. Comfortable.`,
    },
    {
      key: "provision_to_nii",
      label: "Credit cost / NII",
      value: provisionToNii,
      unit: "percent",
      formula: "provisions / NII × 100",
      inputs: [`${provisions}`, `${nii}`],
      periodId: p,
      interpretation: "Credit cost is a thin slice of NII. Earnings depend on margins more than on credit losses right now.",
    },
    {
      key: "other_income_yoy",
      label: "Other income growth YoY",
      value: otherIncomeCollapse,
      unit: "percent",
      formula: "(Q1 FY27 other income − Q1 FY26 other income) / Q1 FY26 other income",
      inputs: [`${otherIncome}`, `${otherYoy}`],
      periodId: p,
      interpretation:
        "Other income −41% YoY because Q1 FY26 included ~₹9,130 Cr HDBFS OFS gain. Statutory PAT growth is not comparable without that adjustment.",
    },
    {
      key: "pat_cagr_fy24_26",
      label: "PAT CAGR FY24–FY26",
      value: fy24Pat ? (Math.pow(fy26Pat / fy24Pat, 1 / 2) - 1) * 100 : 0,
      unit: "percent",
      formula: "(FY26 PAT / FY24 PAT)^(1/2) − 1",
      inputs: [`FY26 ${fy26Pat}`, `FY24 ${fy24Pat ?? 0}`],
      periodId: fy,
      interpretation: "Two-year earnings compound in double digits. The franchise still produces capital.",
    },
    {
      key: "loan_to_net_worth_bps",
      label: "Placeholder exposure vs net worth (1 Cr)",
      value: (1 / netWorth) * 10000,
      unit: "bps",
      formula: "facility / net worth × 10,000",
      inputs: [`net worth ${netWorth}`],
      periodId: p,
      interpretation: "Recomputed live for the selected ticket in the decision engine. Shown here at the ₹1 Cr mandate.",
    },
  ];
}

export function derivedMap(rows: DerivedMetric[]): Record<string, DerivedMetric> {
  return Object.fromEntries(rows.map((row) => [row.key, row]));
}
