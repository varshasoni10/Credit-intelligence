"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySection } from "@/components/analyst/CompanySection";
import { DecisionRail } from "@/components/analyst/DecisionRail";
import { EvidenceSection } from "@/components/analyst/EvidenceSection";
import { HealthSection } from "@/components/analyst/HealthSection";
import { MemoSection } from "@/components/analyst/MemoSection";
import { SignalsSection } from "@/components/analyst/SignalsSection";
import { SkeletonDesk } from "@/components/analyst/SkeletonDesk";
import { Pill } from "@/components/ui/primitives";
import { useBriefing } from "@/hooks/useBriefing";
import { formatCrore } from "@/lib/format";

const NAV = [
  { id: "mandate", label: "Mandate" },
  { id: "company", label: "Company" },
  { id: "health", label: "Health" },
  { id: "signals", label: "Risks" },
  { id: "evidence", label: "Evidence" },
  { id: "decision", label: "Decision" },
];

const PRESETS = [1, 20, 100, 1000, 28310];

export function AnalystWorkspace() {
  const [amount, setAmount] = useState(1);
  const { briefing, loading, error, reload } = useBriefing(amount);
  const generated = useMemo(() => {
    if (!briefing) return "";
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(briefing.generatedAt));
  }, [briefing]);

  return (
    <div className="relative z-10">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#08090b]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-xl text-gold-2">Verdict</span>
            <span className="hidden text-[11px] tracking-[0.18em] uppercase text-faint sm:inline">
              Credit intelligence
            </span>
          </div>
          <nav className="hidden items-center gap-5 lg:flex">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-[11px] tracking-[0.16em] uppercase text-muted transition hover:text-gold-2"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/methodology"
              className="text-[11px] tracking-[0.16em] uppercase text-muted hover:text-gold-2"
            >
              Methodology
            </Link>
            {briefing && (
              <Pill tone="muted">IST {generated}</Pill>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-8 px-5 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-16 pb-24">
          {error && (
            <div className="border border-decline/40 bg-decline/10 px-5 py-4 text-sm text-decline">
              <p className="font-medium">Briefing failed to load.</p>
              <p className="mt-1 text-decline/80">{error}</p>
              <button
                type="button"
                onClick={reload}
                className="mt-3 text-[11px] tracking-[0.16em] uppercase text-gold-2"
              >
                Retry
              </button>
            </div>
          )}

          {!error && loading && !briefing && <SkeletonDesk />}

          {briefing && (
            <>
              <MandateSection
                amount={amount}
                onAmount={setAmount}
                loading={loading}
              />
              <CompanySection briefing={briefing} />
              <HealthSection briefing={briefing} />
              <SignalsSection briefing={briefing} />
              <EvidenceSection briefing={briefing} />
              <MemoSection briefing={briefing} />
            </>
          )}

          {!loading && !error && !briefing && (
            <div className="border border-dashed border-[var(--line)] px-6 py-16 text-center">
              <p className="font-serif text-2xl text-gold-2">No briefing on file.</p>
              <p className="mt-2 text-sm text-muted">
                The desk has nothing to show. Retry the ingest or check `/api/health`.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-5 text-[11px] tracking-[0.18em] uppercase text-gold"
              >
                Load mandate
              </button>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          {briefing ? (
            <DecisionRail briefing={briefing} loading={loading} />
          ) : (
            <div className="h-72 animate-pulse border border-[var(--line)] bg-paper/60" />
          )}
        </aside>
      </main>
    </div>
  );
}

function MandateSection({
  amount,
  onAmount,
  loading,
}: {
  amount: number;
  onAmount: (value: number) => void;
  loading: boolean;
}) {
  return (
    <motion.section
      id="mandate"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-[11px] tracking-[0.28em] uppercase text-gold/70">
        Mandate 01 — Confidential
      </p>
      <h1 className="font-serif mt-4 max-w-3xl text-4xl leading-[1.12] text-gold-2 md:text-[3.35rem]">
        Would you lend HDFC Bank{" "}
        <em className="italic">{formatCrore(amount, amount >= 100 ? 0 : 0)}</em>?
      </h1>
      <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted">
        Working-capital facility, 12-month tenor, INR. The borrower is a scheduled
        commercial bank, not a corporate treasurer. The desk scores capital, asset
        quality, funding mix and earnings quality, then sizes the ticket against net
        worth. Change the amount — the live round will.
      </p>

      <div className="mt-8 border border-[var(--line)] bg-paper/70 px-5 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.2em] uppercase text-faint">
            Ticket simulator {loading ? "· rescoring" : ""}
          </p>
          <p className="num text-sm text-gold-2">{formatCrore(amount)}</p>
        </div>
        <input
          aria-label="Facility amount in crore"
          type="range"
          min={1}
          max={50000}
          step={1}
          value={Math.min(50000, amount)}
          onChange={(event) => onAmount(Number(event.target.value))}
          className="mt-4 w-full"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onAmount(preset)}
              className={`border px-3 py-1 text-[11px] tracking-[0.12em] uppercase transition ${
                amount === preset
                  ? "border-gold/50 bg-gold/15 text-gold-2"
                  : "border-[var(--line)] text-muted hover:text-gold-2"
              }`}
            >
              {preset === 28310 ? "5% net worth" : formatCrore(preset, 0)}
            </button>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
