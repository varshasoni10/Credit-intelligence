import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] tracking-[0.22em] uppercase text-gold/80">{children}</p>
  );
}

export function SectionTitle({
  kicker,
  title,
  aside,
}: {
  kicker: string;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow>{kicker}</Eyebrow>
        <h2 className="font-serif mt-2 text-3xl leading-tight text-gold-2 md:text-[2.15rem]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-sm border border-[var(--line)] bg-[var(--paper)]/80 backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function Pill({
  children,
  tone = "gold",
}: {
  children: ReactNode;
  tone?: "gold" | "approve" | "conditions" | "decline" | "risk" | "opportunity" | "mixed" | "muted";
}) {
  const tones: Record<string, string> = {
    gold: "text-gold border-gold/30 bg-gold/10",
    approve: "text-approve border-approve/30 bg-approve/10",
    conditions: "text-conditions border-conditions/30 bg-conditions/10",
    decline: "text-decline border-decline/30 bg-decline/10",
    risk: "text-[var(--risk)] border-[var(--risk)]/30 bg-[var(--risk)]/10",
    opportunity: "text-[var(--opportunity)] border-[var(--opportunity)]/30 bg-[var(--opportunity)]/10",
    mixed: "text-[var(--mixed)] border-[var(--mixed)]/30 bg-[var(--mixed)]/10",
    muted: "text-muted border-[var(--line)] bg-white/2",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] tracking-[0.16em] uppercase ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function SourceChip({
  name,
  href,
}: {
  name: string;
  href?: string;
}) {
  const className =
    "num text-[10px] tracking-wide text-muted hover:text-gold-2 underline-offset-4 hover:underline";
  if (href) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer">
        {name}
      </a>
    );
  }
  return <span className={className}>{name}</span>;
}
