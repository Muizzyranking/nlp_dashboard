import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { IntentLabel, RequestStatus, SeverityLevel } from "@/types";

export type AppView = "overview" | "charts" | "feed" | "compare";
export type CompareMode = "models" | "intents";

export const MODELS = [
  "nlp-base-v3",
  "nlp-large-v2",
  "nlp-fast-v1",
  "nlp-multilingual",
] as const;
export type ModelName = (typeof MODELS)[number];

export const ALL_INTENTS: IntentLabel[] = [
  "question_answering",
  "summarization",
  "sentiment_analysis",
  "translation",
  "code_generation",
  "classification",
  "entity_extraction",
  "conversation",
];
export const ALL_SEVERITIES: SeverityLevel[] = [
  "info",
  "warning",
  "critical",
  "debug",
];
export const ALL_STATUSES: RequestStatus[] = [
  "success",
  "error",
  "timeout",
  "cached",
];

export const useUIStore = defineStore("ui", () => {
  const sidebarOpen = ref(true);
  const sidebarCollapsed = ref(false); // icon-only mode on desktop
  const activeView = ref<AppView>("overview");

  const drawerRequestId = ref<string | null>(null);

  const selectedModel = ref<ModelName | "all">("all");
  const selectedIntents = ref<IntentLabel[]>([]);
  const selectedSeverities = ref<SeverityLevel[]>([]);
  const selectedStatuses = ref<RequestStatus[]>([]);
  const searchQuery = ref("");

  const compareMode = ref<CompareMode>("models");
  const compareLeft = ref<string>("nlp-base-v3");
  const compareRight = ref<string>("nlp-fast-v1");

  const hasActiveFilters = computed(
    () =>
      selectedModel.value !== "all" ||
      selectedIntents.value.length > 0 ||
      selectedSeverities.value.length > 0 ||
      selectedStatuses.value.length > 0 ||
      searchQuery.value.trim().length > 0,
  );

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value;
  }
  function toggleCollapse() {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  }
  function setView(v: AppView) {
    activeView.value = v;
  }

  function openDrawer(id: string) {
    drawerRequestId.value = id;
  }
  function closeDrawer() {
    drawerRequestId.value = null;
  }

  function setModel(m: ModelName | "all") {
    selectedModel.value = m;
  }

  function toggleIntent(i: IntentLabel) {
    const idx = selectedIntents.value.indexOf(i);
    idx === -1
      ? selectedIntents.value.push(i)
      : selectedIntents.value.splice(idx, 1);
  }
  function toggleSeverity(s: SeverityLevel) {
    const idx = selectedSeverities.value.indexOf(s);
    idx === -1
      ? selectedSeverities.value.push(s)
      : selectedSeverities.value.splice(idx, 1);
  }
  function toggleStatus(s: RequestStatus) {
    const idx = selectedStatuses.value.indexOf(s);
    idx === -1
      ? selectedStatuses.value.push(s)
      : selectedStatuses.value.splice(idx, 1);
  }
  function setSearch(q: string) {
    searchQuery.value = q;
  }

  function clearFilters() {
    selectedModel.value = "all";
    selectedIntents.value = [];
    selectedSeverities.value = [];
    selectedStatuses.value = [];
    searchQuery.value = "";
  }

  function setCompare(side: "left" | "right", value: string) {
    if (side === "left") compareLeft.value = value;
    else compareRight.value = value;
  }
  function setCompareMode(m: CompareMode) {
    compareMode.value = m;
  }

  return {
    sidebarOpen,
    sidebarCollapsed,
    activeView,
    drawerRequestId,
    selectedModel,
    selectedIntents,
    selectedSeverities,
    selectedStatuses,
    searchQuery,
    compareMode,
    compareLeft,
    compareRight,
    hasActiveFilters,
    toggleSidebar,
    toggleCollapse,
    setView,
    openDrawer,
    closeDrawer,
    setModel,
    toggleIntent,
    toggleSeverity,
    toggleStatus,
    setSearch,
    clearFilters,
    setCompare,
    setCompareMode,
  };
});
