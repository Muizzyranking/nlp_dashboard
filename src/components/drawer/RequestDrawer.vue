<template>
  <Transition name="fade">
    <div
      v-if="ui.drawerRequestId"
      class="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      @click="ui.closeDrawer()"
    />
  </Transition>

  <Transition name="drawer">
    <div
      v-if="ui.drawerRequestId && request"
      class="fixed right-0 top-0 z-50 h-full w-full max-w-md flex flex-col bg-white dark:bg-surface-900 border-l dark:border-surface-700 shadow-2xl overflow-hidden"
    >
      <div
        class="flex items-center justify-between border-b dark:border-surface-700 px-5 py-4 flex-shrink-0"
      >
        <div>
          <div class="flex items-center gap-2">
            <span
              class="h-2 w-2 rounded-full"
              :class="statusDotClass(request.status)"
            />
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              Request Detail
            </h2>
          </div>
          <p
            class="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5"
          >
            {{ request.id }}
          </p>
        </div>
        <button
          @click="ui.closeDrawer()"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-700 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-5">
        <div class="flex items-center gap-2 flex-wrap">
          <span
            class="badge text-sm"
            :class="statusBadgeClass(request.status)"
            >{{ request.status }}</span
          >
          <span
            class="badge text-sm"
            :class="severityBadgeClass(request.severity)"
            >{{ request.severity }}</span
          >
          <span
            class="ml-auto text-xs text-slate-400 dark:text-slate-500 font-mono"
            >{{ formatTs(request.timestamp) }}</span
          >
        </div>

        <div class="grid grid-cols-2 gap-3">
          <DrawerMetric
            label="Latency"
            :value="`${request.latencyMs}ms`"
            :color="latencyColor(request.latencyMs)"
            icon="⏱"
          />
          <DrawerMetric
            label="Model"
            :value="request.model"
            color="#7c5bf6"
            icon="🤖"
            mono
          />
          <DrawerMetric
            label="Intent"
            :value="intentLabel(request.intent)"
            color="#14b8a6"
            icon="🎯"
          />
          <DrawerMetric
            label="Sentiment"
            :value="sentimentDisplay"
            :color="sentimentColor"
            icon="💬"
          />
          <DrawerMetric
            label="Input tokens"
            :value="`${request.inputTokens}`"
            color="#0ea5e9"
            icon="↑"
          />
          <DrawerMetric
            label="Output tokens"
            :value="`${request.outputTokens}`"
            color="#10b981"
            icon="↓"
          />
        </div>

        <div
          class="rounded-xl border dark:border-surface-700 bg-slate-50 dark:bg-surface-800 p-4"
        >
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400"
              >Latency vs Baseline</span
            >
            <span
              class="text-xs font-mono font-bold"
              :class="
                latencyColor(request.latencyMs) === '#f43f5e'
                  ? 'text-rose-500'
                  : latencyColor(request.latencyMs) === '#f59e0b'
                    ? 'text-amber-500'
                    : 'text-emerald-500'
              "
            >
              {{ request.latencyMs }}ms
            </span>
          </div>
          <div
            class="relative h-3 w-full rounded-full bg-slate-200 dark:bg-surface-700 overflow-hidden"
          >
            <div
              class="h-3 rounded-full transition-all duration-700"
              :style="{
                width: `${Math.min(100, (request.latencyMs / 300) * 100)}%`,
                background: latencyColor(request.latencyMs),
              }"
            />
          </div>
          <div class="flex justify-between mt-1.5">
            <span class="text-xs text-slate-400">0ms</span>
            <span class="text-xs text-emerald-500 font-medium"
              >Fast &lt;40ms</span
            >
            <span class="text-xs text-amber-500 font-medium"
              >Med &lt;150ms</span
            >
            <span class="text-xs text-rose-500 font-medium">300ms+</span>
          </div>
        </div>

        <div
          class="rounded-xl border dark:border-surface-700 bg-slate-50 dark:bg-surface-800 p-4"
        >
          <h4
            class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3"
          >
            Token Breakdown
          </h4>
          <div class="flex items-center gap-2 mb-2">
            <span class="text-xs text-slate-500 w-16">Input</span>
            <div
              class="flex-1 h-2 rounded-full bg-slate-200 dark:bg-surface-700 overflow-hidden"
            >
              <div
                class="h-2 rounded-full bg-sky-500"
                :style="{ width: `${(request.inputTokens / 512) * 100}%` }"
              />
            </div>
            <span
              class="text-xs font-mono font-bold text-sky-500 w-8 text-right"
              >{{ request.inputTokens }}</span
            >
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-slate-500 w-16">Output</span>
            <div
              class="flex-1 h-2 rounded-full bg-slate-200 dark:bg-surface-700 overflow-hidden"
            >
              <div
                class="h-2 rounded-full bg-emerald-500"
                :style="{ width: `${(request.outputTokens / 256) * 100}%` }"
              />
            </div>
            <span
              class="text-xs font-mono font-bold text-emerald-500 w-8 text-right"
              >{{ request.outputTokens }}</span
            >
          </div>
          <div class="mt-3 flex items-center justify-between text-xs">
            <span class="text-slate-400 dark:text-slate-500">Total tokens</span>
            <span
              class="font-mono font-bold text-slate-700 dark:text-slate-200"
              >{{ request.inputTokens + request.outputTokens }}</span
            >
          </div>
          <div class="flex items-center justify-between text-xs mt-1">
            <span class="text-slate-400 dark:text-slate-500">Throughput</span>
            <span class="font-mono font-bold text-violet-500">
              {{
                Math.round(
                  (request.inputTokens + request.outputTokens) /
                    (request.latencyMs / 1000),
                )
              }}
              tok/s
            </span>
          </div>
        </div>

        <div
          class="rounded-xl border dark:border-surface-700 bg-slate-50 dark:bg-surface-800 p-4"
        >
          <h4
            class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3"
          >
            Sentiment Analysis
          </h4>
          <div class="flex items-center gap-3">
            <span class="text-3xl">{{
              request.sentiment === "positive"
                ? "😊"
                : request.sentiment === "negative"
                  ? "😔"
                  : "😐"
            }}</span>
            <div class="flex-1">
              <div class="flex items-center justify-between mb-1">
                <span
                  class="text-sm font-semibold capitalize"
                  :style="{ color: sentimentColor }"
                  >{{ request.sentiment }}</span
                >
                <span
                  class="text-xs font-mono font-bold"
                  :style="{ color: sentimentColor }"
                  >{{ request.sentimentScore.toFixed(3) }}</span
                >
              </div>
              <div
                class="h-2 w-full rounded-full bg-slate-200 dark:bg-surface-700 overflow-hidden"
              >
                <div
                  class="h-2 rounded-full transition-all duration-500"
                  :style="{
                    width: `${Math.abs(request.sentimentScore) * 100}%`,
                    background: sentimentColor,
                    marginLeft:
                      request.sentimentScore < 0
                        ? `${(1 - Math.abs(request.sentimentScore)) * 100}%`
                        : '0',
                  }"
                />
              </div>
              <div class="flex justify-between mt-1">
                <span class="text-xs text-rose-400">-1.0 Neg</span>
                <span class="text-xs text-slate-400">0</span>
                <span class="text-xs text-emerald-400">+1.0 Pos</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Entities -->
        <div
          v-if="request.entities.length > 0"
          class="rounded-xl border dark:border-surface-700 bg-slate-50 dark:bg-surface-800 p-4"
        >
          <h4
            class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3"
          >
            Detected Entities
          </h4>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="entity in request.entities"
              :key="entity"
              class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800"
            >
              <svg
                class="h-3 w-3"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="3" />
                <path
                  d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"
                />
              </svg>
              {{ entity }}
            </span>
          </div>
        </div>

        <!-- Error trace -->
        <div
          v-if="request.errorMessage"
          class="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4"
        >
          <h4
            class="text-xs font-medium text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1.5"
          >
            <svg
              class="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            Error Trace
          </h4>
          <code
            class="text-xs font-mono text-rose-700 dark:text-rose-300 block"
            >{{ request.errorMessage }}</code
          >
        </div>

        <!-- Raw JSON toggle -->
        <div class="rounded-xl border dark:border-surface-700 overflow-hidden">
          <button
            @click="showRaw = !showRaw"
            class="w-full flex items-center justify-between px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-surface-800 transition-colors"
          >
            <span class="flex items-center gap-1.5">
              <svg
                class="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              Raw payload
            </span>
            <svg
              class="h-3.5 w-3.5 transition-transform duration-200"
              :class="showRaw ? 'rotate-180' : ''"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <Transition name="expand">
            <pre
              v-if="showRaw"
              class="px-4 pb-4 text-xs font-mono text-slate-600 dark:text-slate-300 overflow-x-auto bg-slate-50 dark:bg-surface-800 max-h-64 overflow-y-auto scrollbar-thin"
              >{{ rawJson }}</pre
            >
          </Transition>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useUIStore } from "@/stores/ui";
import { useDashboardStore } from "@/stores/dashboard";
import { formatTimestamp } from "@/utils/formatters";
import type { RequestStatus, SeverityLevel } from "@/types";
import DrawerMetric from "./DrawerMetric.vue";

const ui = useUIStore();
const dash = useDashboardStore();

const showRaw = ref(false);
watch(
  () => ui.drawerRequestId,
  () => {
    showRaw.value = false;
  },
);

const request = computed(
  () => dash.feedItems.find((r) => r.id === ui.drawerRequestId) ?? null,
);

const rawJson = computed(() =>
  request.value ? JSON.stringify(request.value, null, 2) : "",
);

const formatTs = (ts: number) => formatTimestamp(ts);

const sentimentColor = computed(() => {
  const s = request.value?.sentiment;
  return s === "positive"
    ? "#10b981"
    : s === "negative"
      ? "#f43f5e"
      : "#94a3b8";
});

const sentimentDisplay = computed(() => {
  const r = request.value;
  if (!r) return "—";
  const emoji =
    r.sentiment === "positive"
      ? "😊"
      : r.sentiment === "negative"
        ? "😔"
        : "😐";
  return `${emoji} ${r.sentimentScore.toFixed(2)}`;
});

function intentLabel(i: string) {
  return i.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function latencyColor(ms: number): string {
  if (ms > 200) return "#f43f5e";
  if (ms > 80) return "#f59e0b";
  return "#10b981";
}

function statusDotClass(s: RequestStatus): string {
  return {
    success: "bg-emerald-500",
    error: "bg-rose-500",
    timeout: "bg-amber-500",
    cached: "bg-sky-500",
  }[s];
}
function statusBadgeClass(s: RequestStatus): string {
  return {
    success: "badge-success",
    error: "badge-error",
    timeout: "badge-warning",
    cached: "badge-info",
  }[s];
}
function severityBadgeClass(s: SeverityLevel): string {
  return {
    info: "badge-info",
    warning: "badge-warning",
    critical: "badge-error",
    debug: "badge-neutral",
  }[s];
}
</script>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(100%);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.expand-enter-active,
.expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 16rem;
}
</style>
