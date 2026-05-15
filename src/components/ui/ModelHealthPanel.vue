<template>
  <div class="card p-4 flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
        Model Health
      </h3>
      <span
        class="badge text-xs"
        :class="allHealthy ? 'badge-success' : 'badge-warning'"
      >
        {{ allHealthy ? "All Nominal" : "Degraded" }}
      </span>
    </div>

    <!-- Model rows — highlight selected -->
    <div class="flex flex-col gap-1.5">
      <div
        v-for="model in modelStats"
        :key="model.name"
        class="flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition-all"
        :class="[
          ui.selectedModel === model.name
            ? 'bg-brand-50 dark:bg-brand-950 ring-1 ring-brand-200 dark:ring-brand-800'
            : 'bg-slate-50 dark:bg-surface-700 hover:bg-slate-100 dark:hover:bg-surface-600',
        ]"
        @click="ui.setModel(model.name as any)"
      >
        <div
          class="h-2 w-2 rounded-full flex-shrink-0 transition-colors"
          :class="model.healthy ? 'bg-emerald-500' : 'bg-rose-500'"
        />
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <span
              class="text-xs font-medium font-mono truncate"
              :class="
                ui.selectedModel === model.name
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-700 dark:text-slate-200'
              "
            >
              {{ model.name }}
            </span>
            <span
              class="text-xs font-mono"
              :class="model.healthy ? 'text-emerald-500' : 'text-rose-500'"
              >{{ model.latency }}ms</span
            >
          </div>
          <div
            class="mt-1 h-1 w-full rounded-full bg-slate-200 dark:bg-surface-600 overflow-hidden"
          >
            <div
              class="h-1 rounded-full transition-all duration-700"
              :style="{
                width: `${model.load}%`,
                background: model.healthy ? '#10b981' : '#f43f5e',
              }"
            />
          </div>
        </div>
        <span class="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0"
          >{{ model.load }}%</span
        >
      </div>
    </div>

    <!-- System resources -->
    <div class="border-t dark:border-surface-700 pt-3">
      <h4 class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
        System Resources
      </h4>
      <div class="grid grid-cols-2 gap-2">
        <div class="rounded-lg bg-slate-50 dark:bg-surface-700 px-3 py-2">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs text-slate-500 dark:text-slate-400">CPU</span>
            <span class="text-xs font-mono font-bold" :class="cpuColor"
              >{{ cpu }}%</span
            >
          </div>
          <div
            class="h-1.5 w-full rounded-full bg-slate-200 dark:bg-surface-600 overflow-hidden"
          >
            <div
              class="h-1.5 rounded-full transition-all duration-700"
              :style="{ width: `${cpu}%`, background: cpuGradient }"
            />
          </div>
        </div>
        <div class="rounded-lg bg-slate-50 dark:bg-surface-700 px-3 py-2">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs text-slate-500 dark:text-slate-400"
              >Memory</span
            >
            <span class="text-xs font-mono font-bold text-orange-500">{{
              memoryGb
            }}</span>
          </div>
          <div
            class="h-1.5 w-full rounded-full bg-slate-200 dark:bg-surface-600 overflow-hidden"
          >
            <div
              class="h-1.5 rounded-full bg-orange-500 transition-all duration-700"
              :style="{ width: `${memoryPct}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Queue -->
    <div class="border-t dark:border-surface-700 pt-3">
      <div class="flex items-center justify-between mb-1">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400"
          >Request Queue</span
        >
        <span class="text-xs font-mono font-bold text-sky-500"
          >{{ queueDepth }} pending</span
        >
      </div>
      <div
        class="h-2 w-full rounded-full bg-slate-100 dark:bg-surface-600 overflow-hidden"
      >
        <div
          class="h-2 rounded-full transition-all duration-700"
          :style="{
            width: `${Math.min(100, (queueDepth / 25) * 100)}%`,
            background:
              queueDepth > 18
                ? '#f43f5e'
                : queueDepth > 10
                  ? '#f59e0b'
                  : '#0ea5e9',
          }"
        />
      </div>
      <div class="flex justify-between mt-1">
        <span class="text-xs text-slate-400 dark:text-slate-500">0</span>
        <span class="text-xs text-slate-400 dark:text-slate-500">25 max</span>
      </div>
    </div>

    <!-- Click hint -->
    <p class="text-xs text-slate-400 dark:text-slate-500 text-center">
      Click a model to filter dashboard
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";

const store = useDashboardStore();
const ui = useUIStore();
const m = computed(() => store.currentMetrics);

const cpu = computed(() => m.value?.cpuUtilization ?? 0);
const memoryGb = computed(() => {
  const mb = m.value?.memoryUsageMb ?? 0;
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)}GB` : `${mb}MB`;
});
const memoryPct = computed(() => ((m.value?.memoryUsageMb ?? 0) / 6400) * 100);
const queueDepth = computed(() => m.value?.queueDepth ?? 0);

const cpuColor = computed(() =>
  cpu.value > 80
    ? "text-rose-500"
    : cpu.value > 60
      ? "text-amber-500"
      : "text-violet-500",
);
const cpuGradient = computed(() =>
  cpu.value > 80 ? "#f43f5e" : cpu.value > 60 ? "#f59e0b" : "#8b5cf6",
);

const modelStats = computed(() => {
  const base = m.value;
  if (!base) return [];
  return [
    {
      name: "nlp-base-v3",
      latency: Math.round(base.latencyMs * 0.8),
      load: Math.round(base.cpuUtilization * 0.9),
      healthy: base.errorRate < 0.1,
    },
    {
      name: "nlp-large-v2",
      latency: Math.round(base.latencyMs * 1.6),
      load: Math.round(base.cpuUtilization * 0.7),
      healthy: true,
    },
    {
      name: "nlp-fast-v1",
      latency: Math.round(base.latencyMs * 0.4),
      load: Math.round(Math.min(99, base.cpuUtilization * 1.1)),
      healthy: base.queueDepth < 20,
    },
    {
      name: "nlp-multilingual",
      latency: Math.round(base.latencyMs * 1.2),
      load: Math.round(base.cpuUtilization * 0.6),
      healthy: true,
    },
  ];
});

const allHealthy = computed(() => modelStats.value.every((m) => m.healthy));
</script>
