<template>
  <header
    class="sticky top-0 z-20 w-full border-b bg-white/90 backdrop-blur-md dark:bg-surface-900/90 dark:border-surface-700 transition-colors duration-300 flex-shrink-0"
  >
    <div class="flex h-14 items-center justify-between px-4 lg:px-6 gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <button
          @click="$emit('menu-click')"
          class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors flex-shrink-0"
          :class="
            ui.sidebarOpen
              ? 'text-slate-500 hover:bg-slate-100 dark:hover:bg-surface-700 hover:text-slate-700 dark:hover:text-slate-200'
              : 'bg-brand-500 text-white shadow-md shadow-brand-500/30 hover:bg-brand-600'
          "
          :title="ui.sidebarOpen ? 'Close sidebar' : 'Open sidebar'"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div class="flex items-center gap-2 min-w-0">
          <span class="text-sm font-semibold text-slate-800 dark:text-white">{{
            viewTitle
          }}</span>
          <span class="hidden sm:inline text-slate-300 dark:text-slate-600"
            >/</span
          >
          <div
            class="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border transition-all"
            :class="statusClasses"
          >
            <span class="live-dot" v-if="store.streamingStatus === 'running'" />
            <span v-else class="h-1.5 w-1.5 rounded-full bg-current" />
            {{ statusLabel }}
          </div>
        </div>
      </div>

      <div
        class="hidden md:flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-surface-800 p-1"
      >
        <button
          v-for="opt in timeRangeOptions"
          :key="opt.value"
          @click="store.setTimeRange(opt.value)"
          class="rounded-md px-3 py-1 text-xs font-medium transition-all duration-150"
          :class="
            store.selectedTimeRange === opt.value
              ? 'bg-white dark:bg-surface-700 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          "
        >
          {{ opt.label }}
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          @click="store.togglePause()"
          class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150"
          :class="
            store.isPaused
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-surface-700 hover:bg-slate-200 dark:hover:bg-surface-600 text-slate-700 dark:text-slate-200'
          "
        >
          <svg
            v-if="store.isPaused"
            class="h-3.5 w-3.5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
          <svg
            v-else
            class="h-3.5 w-3.5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
          <span class="hidden sm:inline">{{
            store.isPaused ? "Resume" : "Pause"
          }}</span>
        </button>

        <button
          @click="store.toggleDarkMode()"
          class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-surface-700 hover:bg-slate-200 dark:hover:bg-surface-600 transition-colors text-slate-600 dark:text-slate-300"
        >
          <svg
            v-if="store.isDarkMode"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="5" />
            <path
              d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
            />
          </svg>
          <svg
            v-else
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile time range -->
    <div
      class="flex md:hidden items-center gap-1 rounded-lg bg-slate-100 dark:bg-surface-800 p-1 mx-4 mb-2"
    >
      <button
        v-for="opt in timeRangeOptions"
        :key="opt.value"
        @click="store.setTimeRange(opt.value)"
        class="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-all duration-150 text-center"
        :class="
          store.selectedTimeRange === opt.value
            ? 'bg-white dark:bg-surface-700 text-slate-900 dark:text-white shadow-sm'
            : 'text-slate-500 dark:text-slate-400'
        "
      >
        {{ opt.label }}
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";
import { TIME_RANGE_OPTIONS } from "@/utils/formatters";

defineEmits<{ "menu-click": [] }>();

const store = useDashboardStore();
const ui = useUIStore();
const timeRangeOptions = TIME_RANGE_OPTIONS;

const VIEW_TITLES: Record<string, string> = {
  overview: "Overview",
  charts: "Charts",
  feed: "Inference Feed",
  compare: "Compare",
};
const viewTitle = computed(() => VIEW_TITLES[ui.activeView] ?? "Dashboard");

const statusLabel = computed(
  () =>
    ({
      running: "Live",
      paused: "Paused",
      connecting: "Connecting...",
      error: "Error",
    })[store.streamingStatus],
);

const statusClasses = computed(
  () =>
    ({
      running:
        "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400",
      paused:
        "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400",
      connecting:
        "bg-sky-50 dark:bg-sky-950 border-sky-200 dark:border-sky-900 text-sky-700 dark:text-sky-400",
      error:
        "bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400",
    })[store.streamingStatus],
);
</script>
