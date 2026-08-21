import { MARKET_CACHE_MS, YAHOO_TIMEOUT_MS } from "@/lib/config/constants";
import type { MarketQuote } from "@/types/credit";
import { readJson, writeJson } from "@/lib/persistence/store";

const CACHE_FILE = "cache/market.json";
const FALLBACK: MarketQuote = {
  symbol: "HDFCBANK.NS",
  price: 725.05,
  currency: "INR",
  changePct: null,
  dayHigh: 728.3,
  dayLow: 724.3,
  fiftyTwoWeekHigh: 1020.5,
  fiftyTwoWeekLow: 715.1,
  volume: 17598073,
  asOf: "2026-08-20T00:00:00.000Z",
  sourceId: "yahoo-hdfcbank",
  stale: true,
  error: "Using last known snapshot — live feed unavailable at ingest.",
};

interface CachedQuote {
  savedAt: number;
  quote: MarketQuote;
}

export async function getMarketQuote(): Promise<MarketQuote> {
  const cached = await readJson<CachedQuote>(CACHE_FILE);
  if (cached && Date.now() - cached.savedAt < MARKET_CACHE_MS) {
    return { ...cached.quote, stale: false };
  }

  try {
    const quote = await fetchYahoo();
    await writeJson(CACHE_FILE, { savedAt: Date.now(), quote });
    return quote;
  } catch (error) {
    if (cached?.quote) {
      return {
        ...cached.quote,
        stale: true,
        error: error instanceof Error ? error.message : "Yahoo Finance request failed",
      };
    }
    return FALLBACK;
  }
}

async function fetchYahoo(): Promise<MarketQuote> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), YAHOO_TIMEOUT_MS);
  try {
    const url =
      "https://query1.finance.yahoo.com/v8/finance/chart/HDFCBANK.NS?range=5d&interval=1d";
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "VerdictCreditDesk/1.0 (research assignment)",
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`Yahoo HTTP ${response.status}`);
    }
    const body = (await response.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            regularMarketPrice?: number;
            currency?: string;
            regularMarketDayHigh?: number;
            regularMarketDayLow?: number;
            fiftyTwoWeekHigh?: number;
            fiftyTwoWeekLow?: number;
            regularMarketVolume?: number;
            chartPreviousClose?: number;
            regularMarketTime?: number;
          };
        }>;
        error?: unknown;
      };
    };
    const meta = body.chart?.result?.[0]?.meta;
    if (!meta?.regularMarketPrice) {
      throw new Error("Yahoo payload missing regularMarketPrice");
    }
    const prev = meta.chartPreviousClose ?? null;
    const changePct =
      prev && prev !== 0 ? ((meta.regularMarketPrice - prev) / prev) * 100 : null;
    const asOf = meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : new Date().toISOString();

    return {
      symbol: "HDFCBANK.NS",
      price: meta.regularMarketPrice,
      currency: meta.currency ?? "INR",
      changePct,
      dayHigh: meta.regularMarketDayHigh ?? null,
      dayLow: meta.regularMarketDayLow ?? null,
      fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: meta.fiftyTwoWeekLow ?? null,
      volume: meta.regularMarketVolume ?? null,
      asOf,
      sourceId: "yahoo-hdfcbank",
      stale: false,
    };
  } finally {
    clearTimeout(timer);
  }
}
