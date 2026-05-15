<template>
  <div class="card p-4 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Intent Distribution
          </h3>
          <ScopeTag label="All Models · Session Total" />
        </div>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          Request volume by NLP task type · bars = count · line = avg latency
          per intent
        </p>
      </div>
      <div class="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0">
        {{ totalRequests.toLocaleString() }} total
      </div>
    </div>
    <v-chart
      class="h-48 lg:h-56"
      :option="intentBarChartOption"
      :autoresize="true"
      :update-options="{ notMerge: true, lazyUpdate: true }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useChart } from "@/composables/useChart";
import ScopeTag from "@/components/ui/ScopeTag.vue";

const store = useDashboardStore();
const { intentBarChartOption } = useChart();
const totalRequests = computed(() =>
  store.intentDist.reduce((s, d) => s + d.count, 0),
);
</script>
