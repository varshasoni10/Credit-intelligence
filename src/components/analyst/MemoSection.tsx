"use client";

import { motion } from "framer-motion";
import { SectionTitle } from "@/components/ui/primitives";
import { formatCrore, recommendationLabel } from "@/lib/format";
import type { Briefing } from "@/types/credit";

export function MemoSection({ briefing }: { briefing: Briefing }) {
  const d = briefing.decision;
  return (
    <motion.section
      id="decision"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
      className="pb-8"
    >
      <SectionTitle kicker="06 — Credit memo" title="The decision, in writing" />
      <article className="border border-[var(--line)] bg-paper/80 p-6 md:p-8">
        <p className="text-[11px] tracking-[0.22em] uppercase text-gold/80">
          Recommendation · {recommendationLabel(d.recommendation)} · Confidence {d.confidence}%
        </p>
        <p className="font-serif mt-4 text-3xl leading-snug text-gold-2">{d.headline}</p>
        <ol className="mt-6 space-y-3 text-[15px] leading-relaxed text-muted">
          {d.rationale.map((line, index) => (
            <li key={line}>
              <span className="num mr-2 text-faint">{String(index + 1).padStart(2, "0")}</span>
              {line}
            </li>
          ))}
        </ol>

        <h3 className="mt-8 text-[11px] tracking-[0.2em] uppercase text-gold/80">
          Conditions
        </h3>
        <ul className="mt-3 space-y-3">
          {d.conditions.map((row) => (
            <li key={row.id} className="border-l border-gold/30 pl-4">
              <p className="text-sm text-gold-2">{row.text}</p>
              <p className="mt-1 text-xs text-muted">{row.rationale}</p>
            </li>
          ))}
        </ul>

        <h3 className="mt-8 text-[11px] tracking-[0.2em] uppercase text-gold/80">
          Watch items
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {d.watchItems.map((line) => (
            <li key={line}>— {line}</li>
          ))}
        </ul>

        <h3 className="mt-8 text-[11px] tracking-[0.2em] uppercase text-gold/80">
          Assumptions
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {briefing.assumptions.map((line) => (
            <li key={line}>— {line}</li>
          ))}
        </ul>

        <h3 className="mt-8 text-[11px] tracking-[0.2em] uppercase text-gold/80">
          Known limitations
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {briefing.limitations.map((line) => (
            <li key={line}>— {line}</li>
          ))}
        </ul>

        <p className="mt-8 text-xs text-faint">
          Trace: {recommendationLabel(d.recommendation)} → {briefing.signals.length} signals →
          derived metrics → statutory filings. Facility {formatCrore(d.facility.amountCrore)} ·{" "}
          {d.facility.tenorMonths} months. Generated {briefing.generatedAt}.
        </p>
      </article>
    </motion.section>
  );
}
