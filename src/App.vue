<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-surface-950 transition-colors duration-300 font-sans"
  >
    <AppSidebar />

    <div
      class="flex flex-col min-h-screen transition-[padding] duration-300 ease-in-out"
      :class="sidebarOffset"
    >
      <AppHeader @menu-click="ui.toggleSidebar()" />

      <main class="flex-1 px-4 lg:px-6 py-4 lg:py-5">
        <!-- Overview -->
        <div
          v-if="ui.activeView === 'overview'"
          class="space-y-4 animate-fade-in"
        >
          <StatsRibbon />
          <MetricCardRow />
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <LatencyChart />
            <ThroughputChart />
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SentimentChart />
            <ErrorRateChart />
          </div>
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <IntentChart />
            <ActivityFeed />
            <ModelHealthPanel />
          </div>
        </div>

        <!-- Charts -->
        <div
          v-else-if="ui.activeView === 'charts'"
          class="space-y-4 animate-fade-in"
        >
          <div class="flex items-center gap-2 mb-1">
            <h2
              class="text-base font-semibold text-slate-800 dark:text-slate-100"
            >
              Charts
            </h2>
            <FilterBadges />
          </div>
          <MetricCardRow />
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <LatencyChart />
            <ThroughputChart />
            <SentimentChart />
            <ErrorRateChart />
          </div>
          <IntentChart />
        </div>

        <!-- Feed -->
        <div v-else-if="ui.activeView === 'feed'" class="animate-fade-in">
          <div class="flex items-center gap-2 mb-3">
            <h2
              class="text-base font-semibold text-slate-800 dark:text-slate-100"
            >
              Inference Feed
            </h2>
            <FilterBadges />
          </div>
          <ActivityFeed :fullWidth="true" />
        </div>

        <!-- Compare -->
        <div v-else-if="ui.activeView === 'compare'" class="animate-fade-in">
          <div class="flex items-center gap-2 mb-3">
            <h2
              class="text-base font-semibold text-slate-800 dark:text-slate-100"
            >
              Compare
            </h2>
            <span class="badge badge-info text-xs">Side-by-side analysis</span>
          </div>
          <CompareView />
        </div>
      </main>

      <footer
        class="border-t dark:border-surface-800 px-6 py-3 flex items-center justify-between text-xs text-slate-400 dark:text-slate-600"
      >
        <span class="font-mono">NLP Monitor v1.0.0</span>
        <div class="flex items-center gap-1.5">
          <span class="live-dot" v-if="!dash.isPaused" />
          <span>{{ dash.isPaused ? "Paused" : "Streaming live" }}</span>
        </div>
      </footer>
    </div>

    <!-- Detail drawer (global) -->
    <RequestDrawer />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";

import AppSidebar from "@/components/sidebar/AppSidebar.vue";
import AppHeader from "@/components/layout/AppHeader.vue";
import StatsRibbon from "@/components/ui/StatsRibbon.vue";
import MetricCardRow from "@/components/cards/MetricCardRow.vue";
import LatencyChart from "@/components/charts/LatencyChart.vue";
import ThroughputChart from "@/components/charts/ThroughputChart.vue";
import SentimentChart from "@/components/charts/SentimentChart.vue";
import ErrorRateChart from "@/components/charts/ErrorRateChart.vue";
import IntentChart from "@/components/charts/IntentChart.vue";
import ActivityFeed from "@/components/feed/ActivityFeed.vue";
import ModelHealthPanel from "@/components/ui/ModelHealthPanel.vue";
import CompareView from "@/components/views/CompareView.vue";
import RequestDrawer from "@/components/drawer/RequestDrawer.vue";
import FilterBadges from "@/components/ui/FilterBadges.vue";

const dash = useDashboardStore();
const ui = useUIStore();

const windowWidth = ref(window.innerWidth);
const onResize = () => {
  windowWidth.value = window.innerWidth;
};

const sidebarOffset = computed(() => {
  if (windowWidth.value < 768) return ""; // mobile: no offset, sidebar overlays
  if (!ui.sidebarOpen) return ""; // sidebar hidden
  return ui.sidebarCollapsed ? "pl-14" : "pl-64"; // icon-only vs full
});

onMounted(() => {
  window.addEventListener("resize", onResize);
  dash.initialize();
  if (window.innerWidth < 768 && ui.sidebarOpen) {
    ui.toggleSidebar();
  }
});

onUnmounted(() => {
  window.removeEventListener("resize", onResize);
  dash.stopStreaming();
});
</script>
