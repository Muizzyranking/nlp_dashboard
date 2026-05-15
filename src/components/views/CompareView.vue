<template>
  <div class="space-y-4">
    <div class="card p-4">
      <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-slate-700 dark:text-slate-200"
            >Compare</span
          >
          <div
            class="flex rounded-lg border dark:border-surface-600 overflow-hidden text-xs"
          >
            <button
              @click="ui.setCompareMode('models')"
              class="px-3 py-1.5 font-medium transition-colors"
              :class="
                ui.compareMode === 'models'
                  ? 'bg-brand-500 text-white'
                  : 'bg-white dark:bg-surface-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-surface-700'
              "
            >
              Models
            </button>
            <button
              @click="ui.setCompareMode('intents')"
              class="px-3 py-1.5 font-medium transition-colors"
              :class="
                ui.compareMode === 'intents'
                  ? 'bg-brand-500 text-white'
                  : 'bg-white dark:bg-surface-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-surface-700'
              "
            >
              Intents
            </button>
          </div>
        </div>

        <!-- Left selector -->
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-brand-500 flex-shrink-0" />
          <select
            :value="ui.compareLeft"
            @change="
              ui.setCompare('left', ($event.target as HTMLSelectElement).value)
            "
            class="rounded-lg border dark:border-surface-600 bg-white dark:bg-surface-800 px-2.5 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          >
            <option v-for="opt in leftOptions" :key="opt" :value="opt">
              {{ opt }}
            </option>
          </select>
        </div>

        <span class="text-slate-400 dark:text-slate-500 text-sm font-medium"
          >vs</span
        >

        <!-- Right selector -->
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-teal-500 flex-shrink-0" />
          <select
            :value="ui.compareRight"
            @change="
              ui.setCompare('right', ($event.target as HTMLSelectElement).value)
            "
            class="rounded-lg border dark:border-surface-600 bg-white dark:bg-surface-800 px-2.5 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
          >
            <option v-for="opt in rightOptions" :key="opt" :value="opt">
              {{ opt }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Comparison stat cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <CompareStatCard
        v-for="metric in compareStats"
        :key="metric.label"
        :label="metric.label"
        :leftValue="metric.leftValue"
        :rightValue="metric.rightValue"
        :leftLabel="ui.compareLeft"
        :rightLabel="ui.compareRight"
        :unit="metric.unit"
        :lowerIsBetter="metric.lowerIsBetter"
      />
    </div>

    <!-- Side by side charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Left: Latency -->
      <div class="card p-4 flex flex-col gap-3">
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-brand-500" />
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {{ ui.compareLeft }} — Latency
          </h3>
        </div>
        <v-chart
          class="h-44"
          :option="leftLatencyOption"
          :autoresize="true"
          :update-options="{ notMerge: false, lazyUpdate: true }"
        />
      </div>

      <!-- Right: Latency -->
      <div class="card p-4 flex flex-col gap-3">
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-teal-500" />
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {{ ui.compareRight }} — Latency
          </h3>
        </div>
        <v-chart
          class="h-44"
          :option="rightLatencyOption"
          :autoresize="true"
          :update-options="{ notMerge: false, lazyUpdate: true }"
        />
      </div>

      <!-- Overlaid throughput comparison -->
      <div class="card p-4 flex flex-col gap-3 lg:col-span-2">
        <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Throughput Comparison — Tokens/sec
        </h3>
        <v-chart
          class="h-48"
          :option="overlaidThroughputOption"
          :autoresize="true"
          :update-options="{ notMerge: false, lazyUpdate: true }"
        />
      </div>
    </div>

    <!-- Feed breakdown side by side -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <CompareFeedPanel
        :label="ui.compareLeft"
        :color="'#7c5bf6'"
        :items="leftFeedItems"
      />
      <CompareFeedPanel
        :label="ui.compareRight"
        :color="'#14b8a6'"
        :items="rightFeedItems"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useUIStore, ALL_INTENTS, MODELS } from "@/stores/ui";
import { useDashboardStore } from "@/stores/dashboard";
import { getChartBase, CHART_COLORS, linearGradient } from "@/utils/chartTheme";
import { formatTimestamp } from "@/utils/formatters";
import type { IntentLabel } from "@/types";
import CompareStatCard from "./CompareStatCard.vue";
import CompareFeedPanel from "./CompareFeedPanel.vue";
import { storeToRefs } from "pinia";

const ui = useUIStore();
const dash = useDashboardStore();
const { isDarkMode } = storeToRefs(dash);

// Option lists
const leftOptions = computed(() =>
  ui.compareMode === "models" ? [...MODELS] : ALL_INTENTS,
);
const rightOptions = computed(() =>
  ui.compareMode === "models" ? [...MODELS] : ALL_INTENTS,
);

// Model latency multipliers
const MODEL_FACTOR: Record<string, number> = {
  "nlp-base-v3": 0.9,
  "nlp-large-v2": 1.7,
  "nlp-fast-v1": 0.4,
  "nlp-multilingual": 1.2,
};
const INTENT_FACTOR: Record<string, number> = {
  question_answering: 1.1,
  summarization: 1.8,
  sentiment_analysis: 0.4,
  translation: 1.4,
  code_generation: 2.2,
  classification: 0.3,
  entity_extraction: 0.5,
  conversation: 0.8,
};

function getFactor(key: string): number {
  return ui.compareMode === "models"
    ? (MODEL_FACTOR[key] ?? 1.0)
    : (INTENT_FACTOR[key as IntentLabel] ?? 1.0);
}

function applyFactor(metrics: typeof dash.windowedMetrics, factor: number) {
  return metrics.map((m) => ({
    ...m,
    latencyMs: Math.round(m.latencyMs * factor),
    tokensPerSec: Math.round(m.tokensPerSec * (2 - factor + 0.05)),
    errorRate: Math.min(0.99, m.errorRate * (factor > 1 ? 0.85 : 1.15)),
  }));
}

const leftMetrics = computed(() =>
  applyFactor(dash.windowedMetrics, getFactor(ui.compareLeft)),
);
const rightMetrics = computed(() =>
  applyFactor(dash.windowedMetrics, getFactor(ui.compareRight)),
);

// Compare stats
const compareStats = computed(() => {
  const lm = leftMetrics.value;
  const rm = rightMetrics.value;
  if (!lm.length || !rm.length) return [];
  const avg = (arr: number[]) => arr.reduce((s, x) => s + x, 0) / arr.length;

  return [
    {
      label: "Avg Latency",
      unit: "ms",
      lowerIsBetter: true,
      leftValue: Math.round(avg(lm.map((m) => m.latencyMs))),
      rightValue: Math.round(avg(rm.map((m) => m.latencyMs))),
    },
    {
      label: "Tokens/sec",
      unit: "tok/s",
      lowerIsBetter: false,
      leftValue: Math.round(avg(lm.map((m) => m.tokensPerSec))),
      rightValue: Math.round(avg(rm.map((m) => m.tokensPerSec))),
    },
    {
      label: "Error Rate",
      unit: "%",
      lowerIsBetter: true,
      leftValue: +(avg(lm.map((m) => m.errorRate)) * 100).toFixed(1),
      rightValue: +(avg(rm.map((m) => m.errorRate)) * 100).toFixed(1),
    },
    {
      label: "P95 Latency",
      unit: "ms",
      lowerIsBetter: true,
      leftValue: (() => {
        const s = [...lm].sort((a, b) => a.latencyMs - b.latencyMs);
        return s[Math.floor(s.length * 0.95)]?.latencyMs ?? 0;
      })(),
      rightValue: (() => {
        const s = [...rm].sort((a, b) => a.latencyMs - b.latencyMs);
        return s[Math.floor(s.length * 0.95)]?.latencyMs ?? 0;
      })(),
    },
  ];
});

// Chart builder
function buildLatencyOption(
  metrics: typeof dash.windowedMetrics,
  color: string,
) {
  const base = getChartBase(isDarkMode.value);
  const times = metrics.map((m) => formatTimestamp(m.timestamp, true));
  const values = metrics.map((m) => m.latencyMs);
  return {
    ...base,
    grid: {
      left: "2%",
      right: "2%",
      top: "8%",
      bottom: "4%",
      containLabel: true,
    },
    xAxis: {
      ...base.xAxis,
      type: "category",
      data: times,
      axisLabel: {
        ...base.xAxis.axisLabel,
        interval: Math.max(0, Math.floor(times.length / 5) - 1),
      },
    },
    yAxis: { ...base.yAxis, type: "value" },
    tooltip: { ...base.tooltip, trigger: "axis" },
    series: [
      {
        type: "line",
        data: values,
        smooth: 0.4,
        symbol: "none",
        lineStyle: { color, width: 2 },
        areaStyle: { color: linearGradient(color, 0.25, 0.02) },
      },
    ],
    animation: false,
  };
}

const leftLatencyOption = computed(() =>
  buildLatencyOption(leftMetrics.value, CHART_COLORS.brand),
);
const rightLatencyOption = computed(() =>
  buildLatencyOption(rightMetrics.value, CHART_COLORS.teal),
);

const overlaidThroughputOption = computed(() => {
  const base = getChartBase(isDarkMode.value);
  const times = leftMetrics.value.map((m) =>
    formatTimestamp(m.timestamp, true),
  );
  return {
    ...base,
    grid: {
      left: "2%",
      right: "2%",
      top: "16%",
      bottom: "4%",
      containLabel: true,
    },
    legend: { ...base.legend, top: 4, data: [ui.compareLeft, ui.compareRight] },
    xAxis: {
      ...base.xAxis,
      type: "category",
      data: times,
      axisLabel: {
        ...base.xAxis.axisLabel,
        interval: Math.max(0, Math.floor(times.length / 6) - 1),
      },
    },
    yAxis: { ...base.yAxis, type: "value" },
    tooltip: { ...base.tooltip, trigger: "axis" },
    series: [
      {
        name: ui.compareLeft,
        type: "line",
        data: leftMetrics.value.map((m) => m.tokensPerSec),
        smooth: 0.4,
        symbol: "none",
        lineStyle: { color: CHART_COLORS.brand, width: 2 },
        areaStyle: { color: linearGradient(CHART_COLORS.brand, 0.2, 0.02) },
      },
      {
        name: ui.compareRight,
        type: "line",
        data: rightMetrics.value.map((m) => m.tokensPerSec),
        smooth: 0.4,
        symbol: "none",
        lineStyle: { color: CHART_COLORS.teal, width: 2 },
        areaStyle: { color: linearGradient(CHART_COLORS.teal, 0.2, 0.02) },
      },
    ],
    animation: false,
  };
});

// Feed breakdown per side
function filterFeed(key: string) {
  return dash.feedItems
    .filter((r) =>
      ui.compareMode === "models" ? r.model === key : r.intent === key,
    )
    .slice(0, 30);
}
const leftFeedItems = computed(() => filterFeed(ui.compareLeft));
const rightFeedItems = computed(() => filterFeed(ui.compareRight));
</script>
