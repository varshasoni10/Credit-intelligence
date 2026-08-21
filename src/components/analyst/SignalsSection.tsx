"use client";

import { motion } from "framer-motion";
import { Pill, SectionTitle } from "@/components/ui/primitives";
import { polarityLabel } from "@/lib/format";
import { SOURCE_BY_ID } from "@/lib/data/sources";
import type { Briefing } from "@/types/credit";

export function SignalsSection({ briefing }: { briefing: Briefing }) {
  return (
    <motion.section
      id="signals"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      <SectionTitle
        kicker="04 — Intelligence"
        title="Six signals the raw API would not have told you"
        aside={<Pill tone="muted">{briefing.signals.length} derived</Pill>}
      />
      <div className="space-y-4">
        {briefing.signals.map((signal, index) => (
          <motion.article
            key={signal.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.04, duration: 0.4 }}
            className="border border-[var(--line)] bg-paper/70 p-5 md:p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={signal.polarity}>{polarityLabel(signal.polarity)}</Pill>
              <span className="text-[10px] tracking-[0.16em] uppercase text-faint">
                Severity {signal.severity}/5
              </span>
            </div>
            <h3 className="font-serif mt-3 text-2xl text-gold-2">{signal.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{signal.summary}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-gold-2/85">
              Why it matters. {signal.whyItMatters}
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {signal.calculations.map((calc) => (
                <div key={calc.label} className="border border-[var(--line)] bg-black/20 px-3 py-3">
                  <p className="text-[10px] tracking-[0.14em] uppercase text-faint">
                    {calc.label}
                  </p>
                  <p className="num mt-2 text-sm text-gold-2">{calc.result}</p>
                  <p className="mt-1 text-[11px] text-muted">{calc.formula}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              {signal.evidence.map((line) => (
                <li key={line}>— {line}</li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] text-faint">
              Sources:{" "}
              {signal.sourceIds
                .map((id) => SOURCE_BY_ID[id]?.publisher ?? id)
                .join(" · ")}
            </p>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
}
