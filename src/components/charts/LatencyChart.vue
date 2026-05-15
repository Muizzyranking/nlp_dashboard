<template>
  <div class="card p-4 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Inference Latency
          </h3>
          <ScopeTag :label="scopeLabel" />
        </div>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          Wall-clock time from request to response · ms · sampled every 1s
        </p>
      </div>
      <div class="text-right flex-shrink-0">
        <div class="text-lg font-mono font-bold" :class="latencyColor">
          {{ currentLatency }}ms
        </div>
        <div class="text-xs text-slate-400 dark:text-slate-500">now</div>
      </div>
    </div>
    <v-chart
      class="h-40 lg:h-48"
      :option="latencyChartOption"
      :autoresize="true"
      :update-options="{ notMerge: false, lazyUpdate: true }"
    />
    <div
      class="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500"
    >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-emerald-500 inline-block" />Fast
        &lt;80ms</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-amber-500 inline-block" />Moderate
        80–200ms</span
      >
      <span class="flex items-center gap-1"
        ><span class="h-2 w-2 rounded-full bg-rose-500 inline-block" />Slow
        &gt;200ms</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useFilteredMetrics } from "@/composables/useFilteredMetrics";
import { useChart } from "@/composables/useChart";
import ScopeTag from "@/components/ui/ScopeTag.vue";

const store = useDashboardStore();
const metrics = useFilteredMetrics();
const { latencyChartOption, scopeLabel } = useChart();

const currentLatency = computed(() => {
  const m = metrics.value;
  return m.length
    ? m[m.length - 1].latencyMs
    : (store.currentMetrics?.latencyMs ?? "—");
});
const latencyColor = computed(() => {
  const v = currentLatency.value as number;
  return v > 200
    ? "text-rose-500"
    : v > 80
      ? "text-amber-500"
      : "text-emerald-500";
});
</script>
