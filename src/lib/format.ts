export function formatCrore(value: number, digits = 0): string {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })} Cr`;
}

export function formatPct(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}

export function formatBps(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(0)} bp`;
}

export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

export function recommendationLabel(
  value: "APPROVE" | "APPROVE_WITH_CONDITIONS" | "DECLINE",
): string {
  if (value === "APPROVE") return "Approve";
  if (value === "APPROVE_WITH_CONDITIONS") return "Approve with conditions";
  return "Decline";
}

export function polarityLabel(value: "opportunity" | "risk" | "mixed"): string {
  if (value === "opportunity") return "Opportunity";
  if (value === "risk") return "Risk";
  return "Mixed";
}
