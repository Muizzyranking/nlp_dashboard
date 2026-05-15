<template>
  <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
    <MetricCard
      label="Avg Latency"
      :displayValue="avgLatency"
      unit="ms"
      :subLabel="`P95: ${p95}ms`"
      icon="latency"
      :barValue="avgLatencyPct"
    />
    <MetricCard
      label="Tokens/sec"
      :displayValue="tokensPerSec"
      unit="tok/s"
      icon="tokens"
    />
    <MetricCard
      label="Req/sec"
      :displayValue="reqPerSec"
      unit="r/s"
      icon="requests"
    />
    <MetricCard
      label="Error Rate"
      :displayValue="errorRate"
      :subLabel="`${errorCount} errors`"
      icon="errors"
      :barValue="errorBarPct"
    />
    <MetricCard
      label="Queue Depth"
      :displayValue="queueDepth"
      unit="jobs"
      icon="queue"
      :barValue="queueBarPct"
    />
    <MetricCard
      label="CPU"
      :displayValue="cpu"
      unit="%"
      icon="cpu"
      :barValue="cpu as number"
    />
    <MetricCard label="Memory" :displayValue="memory" icon="memory" />
    <MetricCard
      label="Connections"
      :displayValue="connections"
      subLabel="active"
      icon="uptime"
      :barValue="connBarPct"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useFilteredMetrics } from "@/composables/useFilteredMetrics";
import { formatTokens, formatPercent, formatBytes } from "@/utils/formatters";
import MetricCard from "./MetricCard.vue";

const store = useDashboardStore();
const metrics = useFilteredMetrics();

const avgLatency = computed(() => {
  const h = metrics.value;
  if (!h.length) return "—";
  return Math.round(h.reduce((s, m) => s + m.latencyMs, 0) / h.length);
});
const p95 = computed(() => {
  const h = metrics.value;
  if (!h.length) return "—";
  const sorted = [...h].sort((a, b) => a.latencyMs - b.latencyMs);
  return sorted[Math.floor(sorted.length * 0.95)]?.latencyMs ?? "—";
});
const avgLatencyPct = computed(() => {
  const v = avgLatency.value;
  return typeof v === "number" ? (v / 300) * 100 : 0;
});

const current = computed(() => store.currentMetrics);

const tokensPerSec = computed(() =>
  current.value ? formatTokens(current.value.tokensPerSec) : "—",
);
const reqPerSec = computed(() =>
  current.value ? current.value.requestsPerSec.toFixed(1) : "—",
);
const errorRate = computed(() =>
  current.value ? formatPercent(current.value.errorRate) : "0%",
);
const errorCount = computed(
  () => store.feedItems.filter((r) => r.status === "error").length,
);
const errorBarPct = computed(() =>
  current.value ? current.value.errorRate * 100 : 0,
);
const queueDepth = computed(() => current.value?.queueDepth ?? "—");
const queueBarPct = computed(() =>
  current.value ? (current.value.queueDepth / 25) * 100 : 0,
);
const cpu = computed(() => current.value?.cpuUtilization ?? "—");
const memory = computed(() =>
  current.value ? formatBytes(current.value.memoryUsageMb) : "—",
);
const connections = computed(() => current.value?.activeConnections ?? "—");
const connBarPct = computed(() =>
  current.value ? (current.value.activeConnections / 80) * 100 : 0,
);
</script>
