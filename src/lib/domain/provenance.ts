import type {
  CanonicalMetric,
  Discrepancy,
  MetricKey,
  Observation,
  Unit,
} from "@/types/credit";
import { SOURCE_BY_ID, TRUST_RANK } from "@/lib/data/sources";
import { OBSERVATIONS } from "@/lib/data/observations";

function uniqueKey(metric: MetricKey, periodId: string) {
  return `${metric}::${periodId}`;
}

function spreadOf(values: number[]): number {
  return Math.max(...values) - Math.min(...values);
}

function isMaterial(metric: MetricKey, unit: Unit, values: number[]): boolean {
  const spread = spreadOf(values);
  const peak = Math.max(...values.map(Math.abs), 1e-9);
  if (unit === "percent") {
    if (["nimTotalAssets", "nimInterestEarning", "casa", "gnpa", "nnpa", "specificPcr"].includes(metric)) {
      return spread >= 0.05;
    }
    return spread >= 0.1;
  }
  if (unit === "inr_crore") {
    return spread >= 5 && spread / peak >= 0.002;
  }
  return spread / peak >= 0.01;
}

function rank(obs: Observation): number {
  const source = SOURCE_BY_ID[obs.sourceId];
  return source ? TRUST_RANK[source.trust] : 0;
}

export function observationsFor(metric: MetricKey, periodId: string): Observation[] {
  return OBSERVATIONS.filter((row) => row.metric === metric && row.periodId === periodId);
}

export function selectCanonical(metric: MetricKey, periodId: string): CanonicalMetric | null {
  const rows = observationsFor(metric, periodId);
  if (rows.length === 0) return null;
  const sorted = [...rows].sort((a, b) => rank(b) - rank(a));
  const winner = sorted[0];
  const values = rows.map((row) => row.value);
  const spread = rows.length > 1 ? spreadOf(values) : null;
  return {
    metric,
    periodId,
    value: winner.value,
    unit: winner.unit,
    sourceId: winner.sourceId,
    asReported: winner.asReported,
    observationCount: rows.length,
    spread,
    hasConflict: spread !== null && spread > 0,
  };
}

export function requireCanonical(metric: MetricKey, periodId: string): CanonicalMetric {
  const row = selectCanonical(metric, periodId);
  if (!row) {
    throw new Error(`Missing canonical metric ${metric} for ${periodId}`);
  }
  return row;
}

export function buildCanonicalBook(): CanonicalMetric[] {
  const keys = new Set(OBSERVATIONS.map((row) => uniqueKey(row.metric, row.periodId)));
  const book: CanonicalMetric[] = [];
  for (const key of keys) {
    const [metric, periodId] = key.split("::") as [MetricKey, string];
    const row = selectCanonical(metric, periodId);
    if (row) book.push(row);
  }
  return book;
}

export function findDiscrepancies(): Discrepancy[] {
  const grouped = new Map<string, Observation[]>();
  for (const row of OBSERVATIONS) {
    const key = uniqueKey(row.metric, row.periodId);
    const list = grouped.get(key) ?? [];
    list.push(row);
    grouped.set(key, list);
  }

  const out: Discrepancy[] = [];
  for (const [key, rows] of grouped) {
    const distinct = new Map<string, Observation>();
    for (const row of rows) {
      distinct.set(`${row.sourceId}:${row.value}`, row);
    }
    const unique = [...distinct.values()];
    if (unique.length < 2) continue;
    const values = unique.map((row) => row.value);
    const spread = spreadOf(values);
    if (spread === 0) continue;
    const [metric, periodId] = key.split("::") as [MetricKey, string];
    const winner = [...unique].sort((a, b) => rank(b) - rank(a))[0];
    const material = isMaterial(metric, unique[0].unit, values);
    out.push({
      id: `disc-${key}`,
      metric,
      periodId,
      observations: unique.map((row) => ({
        sourceId: row.sourceId,
        value: row.value,
        asReported: row.asReported,
      })),
      spread,
      unit: unique[0].unit,
      material,
      howResolved: material
        ? `Book the higher-trust source (${SOURCE_BY_ID[winner.sourceId]?.name ?? winner.sourceId}). Do not average.`
        : `Treat as rounding. Canonical value is ${winner.asReported} from the higher-trust source.`,
      assumption: material
        ? `We assume the statutory / higher-trust figure is the decision input and the rest are paraphrases.`
        : `Difference is within rounding tolerance and does not move the recommendation.`,
    });
  }
  return out.sort((a, b) => Number(b.material) - Number(a.material));
}

export function lookup(
  book: CanonicalMetric[],
  metric: MetricKey,
  periodId: string,
): number | null {
  return book.find((row) => row.metric === metric && row.periodId === periodId)?.value ?? null;
}

export function mustLookup(
  book: CanonicalMetric[],
  metric: MetricKey,
  periodId: string,
): number {
  const value = lookup(book, metric, periodId);
  if (value === null) {
    throw new Error(`Required metric ${metric} missing for ${periodId}`);
  }
  return value;
}
