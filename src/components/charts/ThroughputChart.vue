<template>
  <div class="card p-4 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Token Throughput
          </h3>
          <ScopeTag :label="scopeLabel" />
        </div>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          Output tokens generated per second · requests completed per second
        </p>
      </div>
      <div class="text-right flex-shrink-0 flex flex-col gap-0.5">
        <div class="text-sm font-mono font-bold text-teal-500">
          {{ tokensPerSec }} tok/s
        </div>
        <div class="text-sm font-mono font-bold text-sky-500">
          {{ reqPerSec }} req/s
        </div>
      </div>
    </div>
    <v-chart
      class="h-40 lg:h-48"
      :option="throughputChartOption"
      :autoresize="true"
      :update-options="{ notMerge: false, lazyUpdate: true }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useFilteredMetrics } from "@/composables/useFilteredMetrics";
import { useChart } from "@/composables/useChart";
import ScopeTag from "@/components/ui/ScopeTag.vue";

const metrics = useFilteredMetrics();
const { throughputChartOption, scopeLabel } = useChart();

const tokensPerSec = computed(() => {
  const m = metrics.value;
  return m.length ? m[m.length - 1].tokensPerSec.toLocaleString() : "—";
});
const reqPerSec = computed(() => {
  const m = metrics.value;
  return m.length ? m[m.length - 1].requestsPerSec.toFixed(1) : "—";
});
</script>
