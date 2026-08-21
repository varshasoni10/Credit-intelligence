"use client";

import { motion } from "framer-motion";
import { Sparkline } from "@/components/charts/Sparkline";
import { Pill, SectionTitle } from "@/components/ui/primitives";
import { formatBps, formatCrore, formatPct } from "@/lib/format";
import { SOURCE_BY_ID } from "@/lib/data/sources";
import { derived, metric, periodSeries } from "@/lib/ui-lookups";
import type { Briefing } from "@/types/credit";

const CARDS: Array<{
  key: Parameters<typeof metric>[1];
  label: string;
  period?: string;
  digits?: number;
  series?: Parameters<typeof metric>[1];
  seriesPeriods?: string[];
}> = [
  { key: "car", label: "Capital adequacy", digits: 2, series: "car", seriesPeriods: ["fy24", "fy25", "fy26", "q1fy27"] },
  { key: "cet1", label: "CET1", digits: 1 },
  { key: "gnpa", label: "Gross NPA", digits: 2, series: "gnpa", seriesPeriods: ["fy24", "fy25", "fy26", "q1fy27"] },
  { key: "nnpa", label: "Net NPA", digits: 2, series: "nnpa", seriesPeriods: ["fy24", "fy25", "fy26", "q1fy27"] },
  { key: "casa", label: "EOP CASA", digits: 1, series: "casa", seriesPeriods: ["fy25", "q1fy26", "q4fy26", "q1fy27"] },
  { key: "nimTotalAssets", label: "NIM (assets)", digits: 2, series: "nimTotalAssets", seriesPeriods: ["fy26", "q4fy26", "q1fy27"] },
  { key: "pat", label: "Quarterly PAT", digits: 0, series: "pat", seriesPeriods: ["q1fy26", "q4fy26", "q1fy27"] },
  { key: "specificPcr", label: "Specific PCR", digits: 0, series: "specificPcr", seriesPeriods: ["fy26", "q4fy26", "q1fy27"] },
];

export function HealthSection({ briefing }: { briefing: Briefing }) {
  const cd = derived(briefing, "cd_ratio");
  const buffer = derived(briefing, "capital_buffer_pp");
  const rows = [
    ["FY24", "fy24"],
    ["FY25", "fy25"],
    ["FY26", "fy26"],
    ["Q1 FY27", "q1fy27"],
  ] as const;

  return (
    <motion.section
      id="health"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      <SectionTitle
        kicker="03 — Financial health"
        title="The book, not the brochure"
        aside={<Pill tone="muted">Primary: NSE Q1 FY27 limited review</Pill>}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card) => {
          const row = metric(briefing, card.key, card.period ?? "q1fy27");
          if (!row) return null;
          const series = card.series
            ? periodSeries(
                briefing,
                card.series,
                card.seriesPeriods ?? ["fy24", "fy25", "fy26", "q1fy27"],
              )
            : [];
          const source = SOURCE_BY_ID[row.sourceId];
          return (
            <div key={card.key} className="overflow-hidden border border-[var(--line)] bg-paper/70 p-4">
              <p className="text-[10px] tracking-[0.16em] uppercase text-faint">
                {card.label}
              </p>
              <div className="mt-3 flex items-end justify-between gap-3 overflow-hidden">
                <p className="num min-w-0 shrink text-2xl text-gold-2">
                  {row.unit === "inr_crore"
                    ? formatCrore(row.value, card.digits ?? 0)
                    : formatPct(row.value, card.digits ?? 2)}
                </p>
                {series.length > 1 && (
                  <div className="h-9 w-28 shrink-0 overflow-hidden">
                    <Sparkline values={series} />
                  </div>
                )}
              </div>
              <p className="mt-3 text-[11px] text-muted">
                {source?.publisher ?? row.sourceId}
                {row.hasConflict ? " · sources disagree" : ""}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Note
          title="CD ratio (computed)"
          body={`${formatPct(cd?.value ?? 0, 2)} from statutory advances / deposits. Broker prints 95.8%.`}
        />
        <Note
          title="CAR buffer vs RBI"
          body={`${formatPct(buffer?.value ?? 0, 2)} above the 11.9% Basel III floor.`}
        />
        <Note
          title="CASA sequential"
          body={`${formatBps(derived(briefing, "casa_qoq_bps")?.value ?? 0)} end-of-period. Averages still grew.`}
        />
      </div>

      <div className="mt-8 overflow-x-auto border border-[var(--line)]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-white/3 text-[10px] tracking-[0.16em] uppercase text-faint">
            <tr>
              <th className="px-4 py-3 font-medium">Line</th>
              {rows.map(([label]) => (
                <th key={label} className="px-4 py-3 font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-gold-2">
            <Trend label="PAT" metricKey="pat" briefing={briefing} ids={rows} crore />
            <Trend label="Deposits" metricKey="deposits" briefing={briefing} ids={rows} crore />
            <Trend label="Net advances" metricKey="advances" briefing={briefing} ids={rows} crore />
            <Trend label="CAR" metricKey="car" briefing={briefing} ids={rows} />
            <Trend label="GNPA" metricKey="gnpa" briefing={briefing} ids={rows} />
            <Trend label="NNPA" metricKey="nnpa" briefing={briefing} ids={rows} />
            <Trend label="CASA" metricKey="casa" briefing={briefing} ids={rows} />
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}

function Note({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-[var(--line)] bg-paper/50 px-4 py-3">
      <p className="text-[10px] tracking-[0.16em] uppercase text-faint">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}

function Trend({
  label,
  metricKey,
  briefing,
  ids,
  crore,
}: {
  label: string;
  metricKey: Parameters<typeof metric>[1];
  briefing: Briefing;
  ids: ReadonlyArray<readonly [string, string]>;
  crore?: boolean;
}) {
  return (
    <tr className="border-t border-[var(--line)]">
      <td className="px-4 py-3 text-muted">{label}</td>
      {ids.map(([, id]) => {
        const row = metric(briefing, metricKey, id);
        return (
          <td key={id} className="num px-4 py-3">
            {row
              ? crore
                ? formatCrore(row.value, 0)
                : formatPct(row.value, 2)
              : "—"}
          </td>
        );
      })}
    </tr>
  );
}
