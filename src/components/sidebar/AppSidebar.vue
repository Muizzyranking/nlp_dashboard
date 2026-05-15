<template>
  <!-- Mobile overlay -->
  <Transition name="fade">
    <div
      v-if="ui.sidebarOpen && isMobile"
      class="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
      @click="ui.toggleSidebar()"
    />
  </Transition>

  <Transition name="sidebar">
    <aside
      v-show="ui.sidebarOpen"
      class="fixed left-0 top-0 z-40 flex h-full flex-col border-r bg-white dark:bg-surface-900 dark:border-surface-700 shadow-xl transition-[width] duration-300 ease-in-out overflow-hidden"
      :class="collapsed ? 'w-14' : 'w-64'"
    >
      <!-- Header -->
      <div
        class="flex h-14 items-center border-b dark:border-surface-700 px-3 flex-shrink-0 gap-2 min-w-0"
      >
        <div
          class="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-sky-500 flex-shrink-0"
        >
          <svg
            class="h-3.5 w-3.5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <span
          v-if="!collapsed"
          class="text-sm font-semibold text-slate-800 dark:text-white truncate flex-1 min-w-0"
          >NLP Monitor</span
        >
        <button
          v-if="!isMobile"
          @click="ui.toggleCollapse()"
          class="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-700 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <svg
            class="h-3.5 w-3.5 transition-transform duration-200"
            :class="collapsed ? 'rotate-180' : ''"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          v-else
          @click="ui.toggleSidebar()"
          class="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-700 transition-colors"
        >
          <svg
            class="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Scrollable body -->
      <div
        class="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin py-3 space-y-1"
      >
        <!-- Navigation -->
        <SidebarSection :collapsed="collapsed" label="Navigation">
          <div class="space-y-0.5">
            <SidebarNavItem
              v-for="item in navItems"
              :key="item.view"
              :icon="item.icon"
              :label="item.label"
              :active="ui.activeView === item.view"
              :collapsed="collapsed"
              @click="navigate(item.view)"
            />
          </div>
        </SidebarSection>

        <!-- Model selector -->
        <SidebarSection :collapsed="collapsed" label="Model">
          <div v-if="!collapsed" class="space-y-0.5">
            <button
              v-for="model in allModels"
              :key="model"
              @click="ui.setModel(model as any)"
              class="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 text-left min-w-0"
              :class="
                ui.selectedModel === model
                  ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-700 hover:text-slate-900 dark:hover:text-slate-100'
              "
            >
              <span
                class="h-2 w-2 rounded-full flex-shrink-0 ring-1 ring-white/30"
                :style="{ background: modelColor(model) }"
              />
              <span class="font-mono truncate flex-1 min-w-0">{{
                model === "all" ? "All Models" : model
              }}</span>
              <svg
                v-if="ui.selectedModel === model"
                class="h-3 w-3 flex-shrink-0 opacity-80"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
          </div>
          <div v-else class="flex flex-col items-center gap-1">
            <button
              v-for="model in allModels"
              :key="model"
              @click="ui.setModel(model as any)"
              class="flex h-8 w-8 items-center justify-center rounded-lg transition-all"
              :class="
                ui.selectedModel === model
                  ? 'bg-brand-500 shadow-sm shadow-brand-500/30'
                  : 'hover:bg-slate-100 dark:hover:bg-surface-700'
              "
              :title="model === 'all' ? 'All Models' : model"
            >
              <span
                class="h-2.5 w-2.5 rounded-full"
                :style="{ background: modelColor(model) }"
              />
            </button>
          </div>
        </SidebarSection>

        <!-- Severity filter -->
        <SidebarSection :collapsed="collapsed" label="Severity">
          <div v-if="!collapsed" class="flex flex-wrap gap-1.5">
            <button
              v-for="sev in severities"
              :key="sev"
              @click="ui.toggleSeverity(sev)"
              class="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border transition-all duration-150"
              :class="
                ui.selectedSeverities.includes(sev)
                  ? severityActiveClass(sev)
                  : 'border-slate-200 dark:border-surface-600 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-surface-500 hover:text-slate-700 dark:hover:text-slate-300'
              "
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="severityDotClass(sev)"
              />
              {{ sev }}
            </button>
          </div>
          <div v-else class="flex flex-col items-center gap-1">
            <button
              v-for="sev in severities"
              :key="sev"
              @click="ui.toggleSeverity(sev)"
              class="flex h-8 w-8 items-center justify-center rounded-lg transition-all"
              :class="
                ui.selectedSeverities.includes(sev)
                  ? 'bg-slate-200 dark:bg-surface-600'
                  : 'hover:bg-slate-100 dark:hover:bg-surface-700'
              "
              :title="sev"
            >
              <span
                class="h-2.5 w-2.5 rounded-full"
                :class="severityDotClass(sev)"
              />
            </button>
          </div>
        </SidebarSection>

        <!-- Intent filter -->
        <SidebarSection :collapsed="collapsed" label="Intent">
          <div v-if="!collapsed" class="space-y-0.5">
            <button
              v-for="intent in allIntents"
              :key="intent"
              @click="ui.toggleIntent(intent)"
              class="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 text-left min-w-0"
              :class="
                ui.selectedIntents.includes(intent)
                  ? 'bg-teal-500 text-white shadow-sm shadow-teal-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-700 hover:text-slate-900 dark:hover:text-slate-100'
              "
            >
              <span class="font-mono text-xs w-7 flex-shrink-0 opacity-70">{{
                intentCode(intent)
              }}</span>
              <span class="truncate flex-1 min-w-0">{{
                intentLabel(intent)
              }}</span>
            </button>
          </div>
        </SidebarSection>

        <!-- Status filter -->
        <SidebarSection :collapsed="collapsed" label="Status">
          <div v-if="!collapsed" class="flex flex-wrap gap-1.5">
            <button
              v-for="s in statuses"
              :key="s"
              @click="ui.toggleStatus(s)"
              class="rounded-full px-2.5 py-1 text-xs font-medium border transition-all duration-150"
              :class="
                ui.selectedStatuses.includes(s)
                  ? statusActiveClass(s)
                  : 'border-slate-200 dark:border-surface-600 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-surface-500 hover:text-slate-700 dark:hover:text-slate-300'
              "
            >
              {{ s }}
            </button>
          </div>
        </SidebarSection>

        <!-- Live stats -->
        <SidebarSection :collapsed="collapsed" label="Live Stats">
          <div v-if="!collapsed" class="space-y-1">
            <div
              v-for="stat in quickStats"
              :key="stat.label"
              class="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-surface-800 px-2.5 py-1.5 gap-2"
            >
              <span
                class="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0"
                >{{ stat.label }}</span
              >
              <span
                class="text-xs font-mono font-bold flex-shrink-0"
                :style="{ color: stat.color }"
                >{{ stat.value }}</span
              >
            </div>
          </div>
        </SidebarSection>
      </div>

      <!-- Clear filters -->
      <Transition name="fade">
        <div
          v-if="ui.hasActiveFilters && !collapsed"
          class="border-t dark:border-surface-700 p-3 flex-shrink-0"
        >
          <button
            @click="ui.clearFilters()"
            class="w-full rounded-lg bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors flex items-center justify-center gap-1.5"
          >
            <svg
              class="h-3 w-3"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              viewBox="0 0 24 24"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
            Clear all filters
          </button>
        </div>
      </Transition>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  useUIStore,
  ALL_INTENTS,
  ALL_SEVERITIES,
  ALL_STATUSES,
  MODELS,
} from "@/stores/ui";
import { useDashboardStore } from "@/stores/dashboard";
import { CHART_COLORS } from "@/utils/chartTheme";
import type { SeverityLevel, RequestStatus, IntentLabel } from "@/types";
import SidebarSection from "./SidebarSection.vue";
import SidebarNavItem from "./SidebarNavItem.vue";

const ui = useUIStore();
const dash = useDashboardStore();

const isMobile = ref(window.innerWidth < 768);
const onResize = () => {
  isMobile.value = window.innerWidth < 768;
};
onMounted(() => window.addEventListener("resize", onResize));
onUnmounted(() => window.removeEventListener("resize", onResize));

const collapsed = computed(() => ui.sidebarCollapsed && !isMobile.value);
const allModels = ["all", ...MODELS] as const;
const allIntents = ALL_INTENTS;
const severities = ALL_SEVERITIES;
const statuses = ALL_STATUSES;

const navItems = [
  { view: "overview" as const, label: "Overview", icon: "overview" },
  { view: "charts" as const, label: "Charts", icon: "charts" },
  { view: "feed" as const, label: "Feed", icon: "feed" },
  { view: "compare" as const, label: "Compare", icon: "compare" },
];

function navigate(view: any) {
  ui.setView(view);
  if (isMobile.value) ui.toggleSidebar();
}

const MODEL_COLORS: Record<string, string> = {
  all: "#94a3b8",
  "nlp-base-v3": CHART_COLORS.brand,
  "nlp-large-v2": CHART_COLORS.teal,
  "nlp-fast-v1": CHART_COLORS.amber,
  "nlp-multilingual": CHART_COLORS.sky,
};
const modelColor = (m: string) => MODEL_COLORS[m] ?? "#94a3b8";

function intentCode(i: IntentLabel): string {
  return (
    (
      {
        question_answering: "QA",
        summarization: "SUM",
        sentiment_analysis: "SA",
        translation: "TRN",
        code_generation: "CG",
        classification: "CLS",
        entity_extraction: "NER",
        conversation: "CON",
      } as Record<string, string>
    )[i] ?? "?"
  );
}
function intentLabel(i: string) {
  return i.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function severityDotClass(s: SeverityLevel): string {
  return {
    info: "bg-sky-500",
    warning: "bg-amber-500",
    critical: "bg-rose-500",
    debug: "bg-slate-400",
  }[s];
}
function severityActiveClass(s: SeverityLevel): string {
  return {
    info: "bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/30",
    warning:
      "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/30",
    critical:
      "bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-500/30",
    debug: "bg-slate-500 text-white border-slate-500 shadow-sm",
  }[s];
}
function statusActiveClass(s: RequestStatus): string {
  return {
    success:
      "bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/30",
    error:
      "bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-500/30",
    timeout:
      "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/30",
    cached: "bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/30",
  }[s];
}

const quickStats = computed(() => {
  const m = dash.currentMetrics;
  if (!m) return [];
  return [
    {
      label: "Latency",
      value: `${Math.round(m.latencyMs)}ms`,
      color: CHART_COLORS.amber,
    },
    {
      label: "Tok/sec",
      value: `${m.tokensPerSec.toLocaleString()}`,
      color: CHART_COLORS.teal,
    },
    {
      label: "Err rate",
      value: `${(m.errorRate * 100).toFixed(1)}%`,
      color: m.errorRate > 0.08 ? CHART_COLORS.rose : CHART_COLORS.emerald,
    },
    { label: "Queue", value: `${m.queueDepth}`, color: CHART_COLORS.sky },
    { label: "CPU", value: `${m.cpuUtilization}%`, color: CHART_COLORS.violet },
  ];
});
</script>

<style scoped>
.sidebar-enter-active,
.sidebar-leave-active {
  transition: transform 0.25s ease;
}
.sidebar-enter-from,
.sidebar-leave-to {
  transform: translateX(-100%);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
