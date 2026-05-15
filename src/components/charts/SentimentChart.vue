<template>
  <div class="card p-4 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Output Sentiment
          </h3>
          <ScopeTag label="All Models" />
        </div>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          Polarity score of model outputs · -1.0 (negative) → +1.0 (positive) ·
          sampled every 1.5s
        </p>
      </div>
      <div class="text-right flex-shrink-0">
        <div class="text-lg">{{ sentimentEmoji }}</div>
        <div class="text-sm font-mono font-bold" :class="scoreColor">
          {{ currentScore }}
        </div>
      </div>
    </div>
    <v-chart
      class="h-36 lg:h-44"
      :option="sentimentChartOption"
      :autoresize="true"
      :update-options="{ notMerge: false, lazyUpdate: true }"
    />
    <div
      class="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500"
    >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-rose-500 inline-block" />-1.0
        Negative</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-slate-400 inline-block" />0
        Neutral</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-emerald-500 inline-block" />+1.0
        Positive</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useChart } from "@/composables/useChart";
import ScopeTag from "@/components/ui/ScopeTag.vue";

const store = useDashboardStore();
const { sentimentChartOption } = useChart();

const latest = computed(() => {
  const h = store.sentimentHistory;
  return h.length ? h[h.length - 1] : null;
});
const currentScore = computed(() =>
  latest.value ? latest.value.score.toFixed(3) : "0.000",
);
const sentimentEmoji = computed(() => {
  const s = latest.value?.label;
  return s === "positive" ? "😊" : s === "negative" ? "😔" : "😐";
});
const scoreColor = computed(() => {
  const s = latest.value?.label;
  return s === "positive"
    ? "text-emerald-500"
    : s === "negative"
      ? "text-rose-500"
      : "text-slate-400 dark:text-slate-500";
});
</script>
