"use client";

import { useCallback, useEffect, useState } from "react";
import type { Briefing } from "@/types/credit";

interface Envelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function useBriefing(amountCrore: number) {
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/v1/briefing?amountCrore=${encodeURIComponent(String(amountCrore))}`,
        { signal, cache: "no-store" },
      );
      const body = (await response.json()) as Envelope<Briefing>;
      if (!response.ok || !body.ok || !body.data) {
        throw new Error(body.error ?? `Request failed (${response.status})`);
      }
      setBriefing(body.data);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Unable to load briefing");
      setBriefing(null);
    } finally {
      setLoading(false);
    }
  }, [amountCrore]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void load(controller.signal);
    }, amountCrore === 1 ? 0 : 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [amountCrore, load]);

  return { briefing, loading, error, reload: () => void load() };
}
