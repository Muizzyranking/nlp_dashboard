<template>
  <div class="card overflow-hidden" style="max-height: 320px">
    <div
      class="flex items-center gap-2 border-b dark:border-surface-700 px-4 py-3"
    >
      <span class="h-2.5 w-2.5 rounded-full" :style="{ background: color }" />
      <span
        class="text-xs font-mono font-semibold text-slate-700 dark:text-slate-200"
        >{{ label }}</span
      >
      <span class="badge badge-neutral text-xs ml-auto">{{
        items.length
      }}</span>
    </div>
    <div class="overflow-y-auto scrollbar-thin" style="max-height: 260px">
      <div
        v-for="item in items"
        :key="item.id"
        class="flex items-center gap-3 border-b dark:border-surface-700/60 px-4 py-2 hover:bg-slate-50 dark:hover:bg-surface-750 transition-colors"
      >
        <span
          class="h-1.5 w-1.5 rounded-full flex-shrink-0"
          :class="
            {
              success: 'bg-emerald-500',
              error: 'bg-rose-500',
              timeout: 'bg-amber-500',
              cached: 'bg-sky-500',
            }[item.status]
          "
        />
        <span
          class="text-xs font-mono text-slate-400 dark:text-slate-500 flex-shrink-0"
          >{{ formatTs(item.timestamp) }}</span
        >
        <span
          class="text-xs text-slate-600 dark:text-slate-300 truncate flex-1"
          >{{ intentLabel(item.intent) }}</span
        >
        <span
          class="text-xs font-mono font-bold flex-shrink-0"
          :class="latencyClass(item.latencyMs)"
          >{{ item.latencyMs }}ms</span
        >
      </div>
      <div
        v-if="!items.length"
        class="py-8 text-center text-xs text-slate-400 dark:text-slate-500"
      >
        No requests yet for this {{ label.includes("-") ? "model" : "intent" }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { InferenceRequest } from "@/types";
import { formatTimestamp } from "@/utils/formatters";

defineProps<{ label: string; color: string; items: InferenceRequest[] }>();

const formatTs = (ts: number) => formatTimestamp(ts, true);
const intentLabel = (i: string) =>
  i.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const latencyClass = (ms: number) =>
  ms > 200 ? "text-rose-500" : ms > 80 ? "text-amber-500" : "text-emerald-500";
</script>
