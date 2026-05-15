import { format, formatDistanceToNow } from "date-fns";
import type { TimeRange, TimeRangeOption } from "@/types";

export function formatTimestamp(ts: number, short = false): string {
  return short
    ? format(new Date(ts), "HH:mm:ss")
    : format(new Date(ts), "HH:mm:ss.SSS");
}

export function formatRelativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), {
    addSuffix: true,
    includeSeconds: true,
  });
}

export function formatLatency(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${ms}ms`;
}

export function formatTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}

export function formatBytes(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb} MB`;
}

export function formatPercent(val: number, decimals = 1): string {
  return `${(val * 100).toFixed(decimals)}%`;
}

export function formatNumber(n: number, decimals = 0): string {
  return n.toFixed(decimals);
}

export const TIME_RANGE_OPTIONS: TimeRangeOption[] = [
  { label: "1m", value: "1m", seconds: 60 },
  { label: "5m", value: "5m", seconds: 300 },
  { label: "15m", value: "15m", seconds: 900 },
  { label: "30m", value: "30m", seconds: 1800 },
  { label: "1h", value: "1h", seconds: 3600 },
];

export function getTimeRangeSeconds(range: TimeRange): number {
  return TIME_RANGE_OPTIONS.find((o) => o.value === range)?.seconds ?? 300;
}

export function intentLabel(intent: string): string {
  return intent.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
