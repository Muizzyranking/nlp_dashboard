<template>
  <div
    class="card flex flex-col overflow-hidden"
    :style="
      fullWidth
        ? 'min-height:600px;max-height:800px'
        : 'min-height:420px;max-height:620px'
    "
  >
    <div
      class="flex items-center justify-between border-b px-4 py-3 dark:border-surface-700 flex-shrink-0"
    >
      <div class="flex items-center gap-2">
        <span class="live-dot" v-if="!dash.isPaused" />
        <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Inference Feed
        </h3>
        <span class="badge badge-neutral text-xs">{{
          filteredFeed.length
        }}</span>
      </div>
      <button
        v-if="ui.hasActiveFilters"
        @click="ui.clearFilters()"
        class="text-xs text-brand-500 hover:text-brand-600 dark:text-brand-400 font-medium transition-colors"
      >
        Clear filters
      </button>
    </div>

    <div class="border-b dark:border-surface-700 px-4 py-2.5 flex-shrink-0">
      <div class="relative">
        <svg
          class="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          :value="ui.searchQuery"
          @input="ui.setSearch(($event.target as HTMLInputElement).value)"
          placeholder="Search intent, model, entity, request ID..."
          class="w-full rounded-lg bg-slate-50 dark:bg-surface-700 border border-slate-200 dark:border-surface-600 pl-8 pr-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
        />
      </div>
    </div>

    <!-- Active filter chips -->
    <div
      v-if="ui.hasActiveFilters"
      class="border-b dark:border-surface-700 px-4 py-1.5 flex items-center gap-1.5 flex-wrap flex-shrink-0 bg-slate-50 dark:bg-surface-800"
    >
      <span class="text-xs text-slate-400 dark:text-slate-500">Active:</span>
      <span
        v-if="ui.selectedModel !== 'all'"
        class="badge badge-info text-xs"
        >{{ ui.selectedModel }}</span
      >
      <span
        v-for="s in ui.selectedSeverities"
        :key="s"
        class="badge badge-warning text-xs"
        >{{ s }}</span
      >
      <span
        v-for="i in ui.selectedIntents"
        :key="i"
        class="badge badge-info text-xs"
        >{{ intentCode(i) }}</span
      >
      <span
        v-for="s in ui.selectedStatuses"
        :key="s"
        class="badge text-xs"
        :class="statusBadge(s)"
        >{{ s }}</span
      >
    </div>

    <div class="flex-1 overflow-y-auto scrollbar-thin">
      <TransitionGroup name="feed" tag="div">
        <div
          v-for="item in visibleItems"
          :key="item.id"
          class="flex items-start gap-3 border-b px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-surface-800/60 dark:border-surface-700/60 transition-colors cursor-pointer group"
          :class="
            item.status === 'error' ? 'bg-rose-50/30 dark:bg-rose-950/10' : ''
          "
          @click="ui.openDrawer(item.id)"
        >
          <div class="mt-1.5 flex-shrink-0">
            <span
              class="h-2 w-2 rounded-full inline-block"
              :class="statusDotClass(item.status)"
            />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-info font-mono text-xs">{{
                intentCode(item.intent)
              }}</span>
              <span class="text-xs">{{
                item.sentiment === "positive"
                  ? "😊"
                  : item.sentiment === "negative"
                    ? "😔"
                    : "😐"
              }}</span>
              <span
                class="text-xs text-slate-400 dark:text-slate-500 font-mono truncate"
                >{{ item.model }}</span
              >
              <span
                class="ml-auto text-xs font-mono font-semibold flex-shrink-0"
                :class="latencyColor(item.latencyMs)"
              >
                {{ item.latencyMs }}ms
              </span>
            </div>
            <div class="flex items-center gap-2 mt-1 flex-wrap">
              <span class="text-xs text-slate-400 dark:text-slate-500"
                >↑{{ item.inputTokens }} ↓{{ item.outputTokens }} tok</span
              >
              <span
                v-for="entity in item.entities.slice(0, 3)"
                :key="entity"
                class="inline-flex items-center rounded px-1.5 py-0 text-xs bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 font-medium border border-brand-200 dark:border-brand-800"
              >
                {{ entity }}
              </span>
            </div>
            <div
              v-if="item.errorMessage"
              class="mt-1 text-xs text-rose-500 dark:text-rose-400 font-mono truncate"
            >
              ⚠ {{ item.errorMessage }}
            </div>
          </div>

          <div class="flex-shrink-0 text-right">
            <div class="text-xs text-slate-400 dark:text-slate-500 font-mono">
              {{ formatTs(item.timestamp) }}
            </div>
            <div class="mt-1">
              <span
                class="badge text-xs"
                :class="severityClass(item.severity)"
                >{{ item.severity }}</span
              >
            </div>
          </div>

          <svg
            class="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0 mt-1 group-hover:text-brand-400 transition-colors"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </TransitionGroup>

      <div
        v-if="!visibleItems.length"
        class="flex flex-col items-center justify-center py-12 gap-2 text-slate-400 dark:text-slate-500"
      >
        <svg
          class="h-10 w-10 opacity-30"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          viewBox="0 0 24 24"
        >
          <path
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p class="text-sm font-medium">No matching requests</p>
        <p class="text-xs">Try adjusting filters in the sidebar</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";
import { useFilteredFeed } from "@/composables/useFilteredFeed";
import { formatTimestamp } from "@/utils/formatters";
import type { RequestStatus, SeverityLevel, IntentLabel } from "@/types";

defineProps<{ fullWidth?: boolean }>();

const dash = useDashboardStore();
const ui = useUIStore();
const filteredFeed = useFilteredFeed();

const FEED_VISIBLE = 100;
const visibleItems = computed(() => filteredFeed.value.slice(0, FEED_VISIBLE));

const formatTs = (ts: number) => formatTimestamp(ts, true);

const intentCode = (intent: IntentLabel | string): string =>
  (
    ({
      question_answering: "QA",
      summarization: "SUM",
      sentiment_analysis: "SA",
      translation: "TRN",
      code_generation: "CG",
      classification: "CLS",
      entity_extraction: "NER",
      conversation: "CON",
    }) as Record<string, string>
  )[intent] ?? intent.slice(0, 3).toUpperCase();

const statusDotClass = (s: RequestStatus) =>
  ({
    success: "bg-emerald-500",
    error: "bg-rose-500",
    timeout: "bg-amber-500",
    cached: "bg-sky-500",
  })[s];

const severityClass = (s: SeverityLevel) =>
  ({
    info: "badge-info",
    warning: "badge-warning",
    critical: "badge-error",
    debug: "badge-neutral",
  })[s];

const statusBadge = (s: RequestStatus) =>
  ({
    success: "badge-success",
    error: "badge-error",
    timeout: "badge-warning",
    cached: "badge-info",
  })[s];

const latencyColor = (ms: number) =>
  ms > 200 ? "text-rose-500" : ms > 80 ? "text-amber-500" : "text-emerald-500";
</script>

<style scoped>
.feed-enter-active {
  transition: all 0.25s ease-out;
}
.feed-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.feed-leave-active {
  transition: all 0.15s ease-in;
  position: absolute;
  width: 100%;
}
.feed-leave-to {
  opacity: 0;
}
.feed-move {
  transition: transform 0.2s ease;
}
</style>
