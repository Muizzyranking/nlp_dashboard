<template>
  <div class="flex items-center gap-1 overflow-x-auto scrollbar-thin py-0.5">
    <div
      v-for="stat in stats"
      :key="stat.label"
      class="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-surface-800 px-3 py-1.5 flex-shrink-0"
    >
      <span
        class="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
        >{{ stat.label }}</span
      >
      <span
        class="text-xs font-mono font-bold"
        :style="{ color: stat.color }"
        >{{ stat.value }}</span
      >
    </div>
    <div
      v-if="ui.hasActiveFilters"
      class="flex items-center gap-1.5 rounded-lg bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-800 px-3 py-1.5 flex-shrink-0"
    >
      <svg
        class="h-3 w-3 text-brand-500"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
      >
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
      </svg>
      <span class="text-xs text-brand-600 dark:text-brand-400 font-medium"
        >Filtered view</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";
import { useFilteredFeed } from "@/composables/useFilteredFeed";
import { CHART_COLORS } from "@/utils/chartTheme";

const store = useDashboardStore();
const ui = useUIStore();
const feed = useFilteredFeed();

const stats = computed(() => {
  const m = store.currentMetrics;
  if (!m) return [];

  const positiveCount = store.sentimentHistory.filter(
    (x) => x.label === "positive",
  ).length;
  const total = store.sentimentHistory.length || 1;
  const positiveRate = ((positiveCount / total) * 100).toFixed(0);
  const cached = feed.value.filter((f) => f.status === "cached").length;
  const cachedRate = feed.value.length
    ? ((cached / feed.value.length) * 100).toFixed(0)
    : "0";

  return [
    {
      label: "Avg Latency",
      value: `${Math.round(m.latencyMs)}ms`,
      color: CHART_COLORS.amber,
    },
    {
      label: "Tokens/sec",
      value: `${m.tokensPerSec.toLocaleString()}`,
      color: CHART_COLORS.teal,
    },
    {
      label: "Req/sec",
      value: `${m.requestsPerSec.toFixed(1)}`,
      color: CHART_COLORS.brand,
    },
    {
      label: "Error Rate",
      value: `${(m.errorRate * 100).toFixed(1)}%`,
      color: m.errorRate > 0.08 ? CHART_COLORS.rose : CHART_COLORS.emerald,
    },
    { label: "Cache Hit", value: `${cachedRate}%`, color: CHART_COLORS.sky },
    {
      label: "Positive Senti",
      value: `${positiveRate}%`,
      color: CHART_COLORS.emerald,
    },
    {
      label: "Active Conns",
      value: `${m.activeConnections}`,
      color: CHART_COLORS.violet,
    },
    {
      label: "Filtered Reqs",
      value: `${feed.value.length.toLocaleString()}`,
      color: CHART_COLORS.sky,
    },
  ];
});
</script>
