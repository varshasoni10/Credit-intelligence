import Link from "next/link";
import { SCORE_WEIGHTS, DECISION_THRESHOLDS, EXPOSURE_LIMITS, RBI_MIN_CAR_PCT } from "@/lib/config/constants";

export const metadata = {
  title: "Decision methodology — Verdict",
};

export default function MethodologyPage() {
  return (
    <div className="relative z-10 mx-auto max-w-3xl px-5 py-12 md:px-8">
      <Link href="/" className="text-[11px] tracking-[0.18em] uppercase text-gold/80">
        ← Desk
      </Link>
      <p className="mt-10 text-[11px] tracking-[0.24em] uppercase text-gold/70">
        Decision methodology
      </p>
      <h1 className="font-serif mt-3 text-4xl text-gold-2 md:text-5xl">
        How the desk decides
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-muted">
        Every recommendation is a function of sourced numbers. No model weight is hidden
        in a prompt. If the quarterly filing changes, the same functions re-run.
      </p>

      <section className="mt-12 space-y-4 text-[15px] leading-relaxed text-muted">
        <h2 className="font-serif text-2xl text-gold-2">What we needed</h2>
        <p>
          For a bank counterparty we need capital (CAR, CET1), asset quality (GNPA, NNPA,
          PCR, slippages), funding (deposits, CASA, CD ratio), earnings (NII, NIM, PAT,
          provisions) and scale (net worth, total assets). Manufacturing WC ratios are the
          wrong instrument.
        </p>
        <h2 className="font-serif text-2xl text-gold-2">Where it came from</h2>
        <p>
          Book of record is the NSE / issuer statutory PDF. Presentations supply CET1, NIM
          and CASA. Press and broker notes are cross-checks. Yahoo Finance is a live price
          only — it never enters the score.
        </p>
        <h2 className="font-serif text-2xl text-gold-2">Signals</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Capital fortress vs a ₹1 Cr ticket (opportunity).</li>
          <li>EOP CASA −180 bp (risk).</li>
          <li>PAT up, NIM down (risk).</li>
          <li>CD ratio 95.8% (risk).</li>
          <li>Asset quality excellent, narrative split (mixed).</li>
          <li>Deposit franchise still compounding (opportunity).</li>
        </ol>
        <h2 className="font-serif text-2xl text-gold-2">Scoring</h2>
        <p>
          Composite = capital {SCORE_WEIGHTS.capital * 100}% + asset quality{" "}
          {SCORE_WEIGHTS.assetQuality * 100}% + funding {SCORE_WEIGHTS.funding * 100}% +
          earnings {SCORE_WEIGHTS.earnings * 100}% + exposure {SCORE_WEIGHTS.exposure * 100}%.
          Approve ≥ {DECISION_THRESHOLDS.approve}, conditions ≥ {DECISION_THRESHOLDS.conditions},
          else decline.
        </p>
        <p>
          Hard vetoes: CAR &lt; {RBI_MIN_CAR_PCT}%, GNPA &gt; 5%, ticket ≥{" "}
          {EXPOSURE_LIMITS.declineAtNetWorthPct}% of net worth. Conditions also fire if the
          ticket ≥ {EXPOSURE_LIMITS.conditionsAtNetWorthPct}% of net worth even when the
          composite is an approve.
        </p>
        <h2 className="font-serif text-2xl text-gold-2">Conflicts</h2>
        <p>
          We never average. Higher trust wins. Spread inside rounding tolerance is labelled
          rounding. Material spread is shown on the evidence page with the assumption written
          down. Q1 FY26 statutory PAT vs issuer-adjusted PAT is the cleanest example: the
          books keep both, the score uses statutory for the headline and adjusted for
          earnings-quality.
        </p>
        <h2 className="font-serif text-2xl text-gold-2">Confidence</h2>
        <p>
          Starts at 92, then haircuts for limited review (−6), material conflicts, and
          filing age. It is a data-quality score, not a PD.
        </p>
        <p className="pt-4 text-sm text-faint">
          Longer notes for the interview sit in the repo under readme/, especially
          what-they-asked.md.
        </p>
      </section>
    </div>
  );
}
