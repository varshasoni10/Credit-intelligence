import type { Briefing, CanonicalMetric, MetricKey } from "@/types/credit";

export function metric(
  briefing: Briefing,
  key: MetricKey,
  periodId = "q1fy27",
): CanonicalMetric | undefined {
  return briefing.canonical.find((row) => row.metric === key && row.periodId === periodId);
}

export function derived(briefing: Briefing, key: string) {
  return briefing.derived.find((row) => row.key === key);
}

export function periodSeries(
  briefing: Briefing,
  key: MetricKey,
  periodIds: string[],
): number[] {
  return periodIds
    .map((id) => metric(briefing, key, id)?.value)
    .filter((value): value is number => value !== undefined);
}
