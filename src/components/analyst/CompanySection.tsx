"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Pill, SectionTitle } from "@/components/ui/primitives";
import { Sparkline } from "@/components/charts/Sparkline";
import { formatCrore, formatNumber } from "@/lib/format";
import { metric } from "@/lib/ui-lookups";
import type { Briefing } from "@/types/credit";

export function CompanySection({ briefing }: { briefing: Briefing }) {
  const c = briefing.company;
  const m = briefing.market;
  const nw = metric(briefing, "netWorth")?.value ?? 0;
  const assets = metric(briefing, "totalAssets")?.value ?? 0;
  const deposits = metric(briefing, "deposits")?.value ?? 0;

  return (
    <motion.section
      id="company"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      <SectionTitle
        kicker="02 — Counterparty"
        title="HDFC Bank Limited"
        aside={<Pill>NSE {c.tickerNse}</Pill>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2 border border-[var(--line)] bg-paper/70 p-6">
          <p className="text-[15px] leading-relaxed text-muted">{c.about}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-gold-2/90">
            {c.whyThisBorrower}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-3">
            <Item label="CIN" value={c.cin} />
            <Item label="Sector" value={c.industry} />
            <Item label="HQ" value={c.headquarters} />
            <Item label="Listing" value={c.listingStatus} />
            <Item
              label="Website"
              value={
                <a className="hover:text-gold-2" href={c.website} target="_blank" rel="noreferrer">
                  hdfc.bank.in
                </a>
              }
            />
            <Item label="BSE" value={c.tickerBse} />
          </dl>
        </div>
        <div className="border border-[var(--line)] bg-paper/70 p-6">
          <p className="text-[11px] tracking-[0.18em] uppercase text-faint">Market print</p>
          <p className="num mt-3 text-3xl text-gold-2">
            ₹{formatNumber(m.price, 2)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {m.symbol} · {m.stale ? "cached / stale" : "live feed"}
            {m.changePct !== null && (
              <span className={m.changePct >= 0 ? " text-approve" : " text-decline"}>
                {" "}
                {m.changePct >= 0 ? "+" : ""}
                {m.changePct.toFixed(2)}%
              </span>
            )}
          </p>
          {m.error && <p className="mt-2 text-xs text-conditions">{m.error}</p>}
          <div className="mt-5">
            <Sparkline
              values={periodSeriesSafe(briefing)}
              width={220}
              height={44}
            />
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <Item label="Net worth" value={formatCrore(nw, 0)} />
            <Item label="Total assets" value={formatCrore(assets, 0)} />
            <Item label="Deposits" value={formatCrore(deposits, 0)} />
            <Item
              label="52-week"
              value={
                m.fiftyTwoWeekLow && m.fiftyTwoWeekHigh
                  ? `${formatNumber(m.fiftyTwoWeekLow, 1)} – ${formatNumber(m.fiftyTwoWeekHigh, 1)}`
                  : "—"
              }
            />
          </dl>
        </div>
      </div>
    </motion.section>
  );
}

function periodSeriesSafe(briefing: Briefing): number[] {
  const ids = ["fy24", "fy25", "fy26"];
  return ids
    .map((id) => metric(briefing, "pat", id)?.value)
    .filter((value): value is number => typeof value === "number");
}

function Item({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] tracking-[0.16em] uppercase text-faint">{label}</dt>
      <dd className="mt-1 text-[13px] text-gold-2">{value}</dd>
    </div>
  );
}
