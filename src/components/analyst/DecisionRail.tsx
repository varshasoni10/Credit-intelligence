"use client";

import { motion } from "framer-motion";
import { ScoreBar } from "@/components/charts/Sparkline";
import { Pill } from "@/components/ui/primitives";
import { formatCrore, formatPct, recommendationLabel } from "@/lib/format";
import type { Briefing, Recommendation } from "@/types/credit";

const TONE: Record<Recommendation, "approve" | "conditions" | "decline"> = {
  APPROVE: "approve",
  APPROVE_WITH_CONDITIONS: "conditions",
  DECLINE: "decline",
};

export function DecisionRail({
  briefing,
  loading,
}: {
  briefing: Briefing;
  loading: boolean;
}) {
  const d = briefing.decision;
  const tone = TONE[d.recommendation];

  return (
    <div className="border border-[var(--line)] bg-paper/90 p-5">
      <p className="text-[10px] tracking-[0.22em] uppercase text-faint">
        Credit committee · {loading ? "rescoring" : "live"}
      </p>
      <motion.div
        key={d.recommendation + d.facility.amountCrore}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="mt-4"
      >
        <Pill tone={tone}>{recommendationLabel(d.recommendation)}</Pill>
        <p className="font-serif mt-4 text-3xl leading-tight text-gold-2">
          {d.recommendation === "APPROVE"
            ? "Lend it."
            : d.recommendation === "APPROVE_WITH_CONDITIONS"
              ? "Lend, with holds."
              : "Do not lend."}
        </p>
      </motion.div>
      <p className="mt-3 text-sm leading-relaxed text-muted">{d.headline}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Mini label="Score" value={d.compositeScore.toFixed(1)} />
        <Mini label="Confidence" value={`${d.confidence}%`} />
        <Mini label="Ticket" value={formatCrore(d.facility.amountCrore, 0)} />
        <Mini label="vs net worth" value={`${d.exposure.loanToNetWorthBps} bp`} />
      </div>

      <div className="mt-6 space-y-3">
        <ScoreBar label="Capital" value={d.score.capital} />
        <ScoreBar label="Asset quality" value={d.score.assetQuality} />
        <ScoreBar label="Funding" value={d.score.funding} />
        <ScoreBar label="Earnings" value={d.score.earnings} />
        <ScoreBar label="Exposure" value={d.score.exposure} />
      </div>

      <div className="mt-6 border-t border-[var(--line)] pt-4">
        <p className="text-[10px] tracking-[0.16em] uppercase text-faint">Loan vs one quarter PAT</p>
        <p className="num mt-1 text-sm text-gold-2">
          {formatPct(d.exposure.loanToQuarterlyPatPct, 4)}
        </p>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Trace: recommendation → signal → calculation → source. Market price is display-only
          and does not enter the score.
        </p>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[var(--line)] bg-black/20 px-3 py-2">
      <p className="text-[10px] tracking-[0.14em] uppercase text-faint">{label}</p>
      <p className="num mt-1 text-sm text-gold-2">{value}</p>
    </div>
  );
}
