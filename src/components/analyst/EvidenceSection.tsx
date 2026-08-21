"use client";

import { motion } from "framer-motion";
import { Pill, SectionTitle } from "@/components/ui/primitives";
import { SOURCE_BY_ID, TRUST_RANK } from "@/lib/data/sources";
import { formatNumber } from "@/lib/format";
import type { Briefing } from "@/types/credit";

export function EvidenceSection({ briefing }: { briefing: Briefing }) {
  const material = briefing.discrepancies.filter((row) => row.material);
  const rounding = briefing.discrepancies.filter((row) => !row.material);

  return (
    <motion.section
      id="evidence"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      <SectionTitle
        kicker="05 — Evidence"
        title="What we used, where it came from, where it disagrees"
        aside={
          <Pill tone={material.length ? "conditions" : "approve"}>
            {material.length} material conflicts
          </Pill>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat
          label="Canonical fields"
          value={String(briefing.dataQuality.coverage)}
          hint="normalised line items"
        />
        <Stat
          label="Filing age"
          value={`${briefing.dataQuality.freshnessDays}d`}
          hint="since 30 Jun 2026"
        />
        <Stat
          label="Audit status"
          value={briefing.dataQuality.primaryPeriodAuditStatus.replace("_", " ")}
          hint="Q1 is limited review"
        />
      </div>

      <h3 className="mt-10 text-[11px] tracking-[0.2em] uppercase text-gold/80">
        Material discrepancies
      </h3>
      <div className="mt-3 space-y-3">
        {material.length === 0 && (
          <p className="border border-dashed border-[var(--line)] px-4 py-6 text-sm text-muted">
            No material conflicts under the desk&apos;s tolerance. Rounding still listed below.
          </p>
        )}
        {material.map((row) => (
          <article key={row.id} className="border border-conditions/25 bg-conditions/5 p-4">
            <p className="text-[11px] tracking-[0.16em] uppercase text-conditions">
              {row.metric} · {row.periodId} · spread {formatNumber(row.spread, 4)} {row.unit}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted">
              {row.observations.map((obs) => (
                <li key={`${obs.sourceId}-${obs.value}`}>
                  <span className="text-gold-2">{obs.asReported}</span>
                  {" — "}
                  {SOURCE_BY_ID[obs.sourceId]?.name ?? obs.sourceId}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-gold-2/90">{row.howResolved}</p>
            <p className="mt-1 text-xs text-muted">{row.assumption}</p>
          </article>
        ))}
      </div>

      <h3 className="mt-10 text-[11px] tracking-[0.2em] uppercase text-gold/80">
        Rounding / narrative disagreements
      </h3>
      <div className="mt-3 overflow-x-auto border border-[var(--line)]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/3 text-[10px] tracking-[0.16em] uppercase text-faint">
            <tr>
              <th className="px-4 py-3 font-medium">Metric</th>
              <th className="px-4 py-3 font-medium">Prints</th>
              <th className="px-4 py-3 font-medium">How booked</th>
            </tr>
          </thead>
          <tbody>
            {rounding.map((row) => (
              <tr key={row.id} className="border-t border-[var(--line)]">
                <td className="px-4 py-3 text-gold-2">
                  {row.metric}
                  <div className="text-[11px] text-faint">{row.periodId}</div>
                </td>
                <td className="px-4 py-3 text-muted">
                  {row.observations.map((obs) => obs.asReported).join("  ·  ")}
                </td>
                <td className="px-4 py-3 text-muted">{row.howResolved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-10 text-[11px] tracking-[0.2em] uppercase text-gold/80">
        Source register
      </h3>
      <div className="mt-3 divide-y divide-[var(--line)] border border-[var(--line)]">
        {briefing.sources
          .slice()
          .sort((a, b) => TRUST_RANK[b.trust] - TRUST_RANK[a.trust])
          .map((source) => (
            <div key={source.id} className="grid gap-2 px-4 py-4 md:grid-cols-[180px_1fr]">
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-faint">
                  Trust {TRUST_RANK[source.trust]} · {source.trust.replace(/_/g, " ")}
                </p>
                <p className="mt-1 text-sm text-gold-2">{source.publisher}</p>
              </div>
              <div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-muted hover:text-gold-2"
                >
                  {source.name}
                </a>
                <p className="mt-1 text-sm text-muted">{source.whyTrusted}</p>
                <p className="mt-1 text-xs text-faint">{source.caveats.join(" ")}</p>
              </div>
            </div>
          ))}
      </div>
    </motion.section>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="border border-[var(--line)] bg-paper/70 p-4">
      <p className="text-[10px] tracking-[0.16em] uppercase text-faint">{label}</p>
      <p className="num mt-2 text-2xl capitalize text-gold-2">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}
