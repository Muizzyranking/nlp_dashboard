<template>
  <div class="card p-4 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Error Rate
          </h3>
          <ScopeTag :label="scopeLabel" />
        </div>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          % of requests that failed or timed out · sampled per second
          <span v-if="modelNote" class="text-brand-400 dark:text-brand-500">
            · {{ modelNote }}</span
          >
        </p>
      </div>
      <div class="text-right flex-shrink-0">
        <div class="text-lg font-mono font-bold" :class="errorColor">
          {{ currentErrorPct }}%
        </div>
        <div class="text-xs" :class="errorColor">{{ errorLabel }}</div>
      </div>
    </div>
    <v-chart
      class="h-36 lg:h-44"
      :option="errorRateChartOption"
      :autoresize="true"
      :update-options="{ notMerge: false, lazyUpdate: true }"
    />
    <div
      class="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500"
    >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-emerald-500 inline-block" />Normal
        &lt;4%</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-amber-500 inline-block" />Elevated
        4–8%</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-rose-500 inline-block" />High
        &gt;8%</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useFilteredMetrics } from "@/composables/useFilteredMetrics";
import { useUIStore } from "@/stores/ui";
import { useChart } from "@/composables/useChart";
import ScopeTag from "@/components/ui/ScopeTag.vue";

const metrics = useFilteredMetrics();
const ui = useUIStore();
const { errorRateChartOption, scopeLabel } = useChart();

const latestErr = computed(() => {
  const m = metrics.value;
  return m.length ? m[m.length - 1].errorRate : 0;
});
const currentErrorPct = computed(() => (latestErr.value * 100).toFixed(1));
const errorColor = computed(() =>
  latestErr.value > 0.08
    ? "text-rose-500"
    : latestErr.value > 0.04
      ? "text-amber-500"
      : "text-emerald-500",
);
const errorLabel = computed(() =>
  latestErr.value > 0.08
    ? "High"
    : latestErr.value > 0.04
      ? "Elevated"
      : "Normal",
);

const MODEL_NOTES: Record<string, string> = {
  "nlp-fast-v1": "speed/accuracy tradeoff — higher errors expected",
  "nlp-large-v2": "high accuracy model — lower errors expected",
  "nlp-multilingual": "specialised model — lowest errors expected",
  "nlp-base-v3": "balanced model — average error profile",
};
const modelNote = computed(() =>
  ui.selectedModel !== "all" ? (MODEL_NOTES[ui.selectedModel] ?? "") : "",
);
</script>
