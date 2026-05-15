import { defineStore } from "pinia";
import { ref, computed, readonly } from "vue";
import type {
  MetricSnapshot,
  InferenceRequest,
  IntentDistribution,
  SentimentDataPoint,
  TimeRange,
  StreamingStatus,
} from "@/types";
import {
  generateMetricSnapshot,
  generateInferenceRequest,
  generateIntentDistribution,
  generateSentimentPoint,
} from "@/utils/dataGenerator";
import { getTimeRangeSeconds } from "@/utils/formatters";

const MAX_METRIC_HISTORY = 3600;
const MAX_FEED_ITEMS = 500;
const MAX_SENTIMENT_HIST = 3600;

export const useDashboardStore = defineStore("dashboard", () => {
  const streamingStatus = ref<StreamingStatus>("connecting");
  const isPaused = ref(false);
  const selectedTimeRange = ref<TimeRange>("5m");
  const isDarkMode = ref(
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  const metricHistory = ref<MetricSnapshot[]>([]);
  const feedItems = ref<InferenceRequest[]>([]);
  const intentDist = ref<IntentDistribution[]>([]);
  const sentimentHistory = ref<SentimentDataPoint[]>([]);
  const currentMetrics = ref<MetricSnapshot | null>(null);

  let metricInterval: ReturnType<typeof setInterval> | null = null;
  let requestTimer: ReturnType<typeof setTimeout> | null = null;
  let intentInterval: ReturnType<typeof setInterval> | null = null;
  let sentimentInterval: ReturnType<typeof setInterval> | null = null;

  const windowedMetrics = computed(() => {
    const cutoff =
      Date.now() - getTimeRangeSeconds(selectedTimeRange.value) * 1000;
    return metricHistory.value.filter((m) => m.timestamp >= cutoff);
  });
  const windowedSentiment = computed(() => {
    const cutoff =
      Date.now() - getTimeRangeSeconds(selectedTimeRange.value) * 1000;
    return sentimentHistory.value.filter((s) => s.timestamp >= cutoff);
  });

  const filteredFeed = computed(() => {
    return feedItems.value;
  });

  const summaryStats = computed(() => {
    const m = currentMetrics.value;
    if (!m) return null;
    const history = windowedMetrics.value;
    const avgLatency = history.length
      ? history.reduce((s, x) => s + x.latencyMs, 0) / history.length
      : m.latencyMs;
    const sorted = [...history].sort((a, b) => a.latencyMs - b.latencyMs);
    const p95Latency =
      sorted[Math.floor(sorted.length * 0.95)]?.latencyMs ?? m.latencyMs;
    const errorCount = feedItems.value.filter(
      (r) => r.status === "error",
    ).length;
    return {
      avgLatency,
      p95Latency,
      totalRequests: feedItems.value.length,
      errorCount,
      ...m,
    };
  });

  function startStreaming() {
    streamingStatus.value = "running";
    isPaused.value = false;

    metricInterval = setInterval(() => {
      if (isPaused.value) return;
      const snap = generateMetricSnapshot();
      currentMetrics.value = snap;
      metricHistory.value.push(snap);
      if (metricHistory.value.length > MAX_METRIC_HISTORY)
        metricHistory.value.splice(
          0,
          metricHistory.value.length - MAX_METRIC_HISTORY,
        );
    }, 1000);

    function scheduleRequest() {
      const delay = 300 + Math.random() * 500;
      requestTimer = setTimeout(() => {
        if (!isPaused.value) {
          feedItems.value.unshift(generateInferenceRequest());
          if (feedItems.value.length > MAX_FEED_ITEMS)
            feedItems.value.splice(MAX_FEED_ITEMS);
        }
        scheduleRequest();
      }, delay) as unknown as ReturnType<typeof setTimeout>;
    }
    scheduleRequest();

    intentInterval = setInterval(() => {
      if (!isPaused.value) intentDist.value = generateIntentDistribution();
    }, 3000);

    sentimentInterval = setInterval(() => {
      if (!isPaused.value) {
        sentimentHistory.value.push(generateSentimentPoint());
        if (sentimentHistory.value.length > MAX_SENTIMENT_HIST)
          sentimentHistory.value.splice(
            0,
            sentimentHistory.value.length - MAX_SENTIMENT_HIST,
          );
      }
    }, 1500);
  }

  function stopStreaming() {
    if (metricInterval) clearInterval(metricInterval);
    if (requestTimer) clearTimeout(requestTimer);
    if (intentInterval) clearInterval(intentInterval);
    if (sentimentInterval) clearInterval(sentimentInterval);
    streamingStatus.value = "paused";
  }

  function togglePause() {
    isPaused.value = !isPaused.value;
    streamingStatus.value = isPaused.value ? "paused" : "running";
  }

  function setTimeRange(range: TimeRange) {
    selectedTimeRange.value = range;
  }

  function toggleDarkMode() {
    isDarkMode.value = !isDarkMode.value;
    document.documentElement.classList.toggle("dark", isDarkMode.value);
  }

  function initialize() {
    if (isDarkMode.value) document.documentElement.classList.add("dark");
    const now = Date.now();
    for (let i = 300; i >= 0; i--) {
      const s = generateMetricSnapshot();
      s.timestamp = now - i * 1000;
      metricHistory.value.push(s);
    }
    for (let i = 200; i >= 0; i--) {
      const p = generateSentimentPoint();
      p.timestamp = now - i * 1500;
      sentimentHistory.value.push(p);
    }
    currentMetrics.value = metricHistory.value[metricHistory.value.length - 1];
    intentDist.value = generateIntentDistribution();
    for (let i = 0; i < 60; i++) {
      const r = generateInferenceRequest();
      r.timestamp = now - (60 - i) * 800;
      feedItems.value.push(r);
    }
    feedItems.value.reverse();
    setTimeout(startStreaming, 600);
  }

  return {
    streamingStatus: readonly(streamingStatus),
    isPaused: readonly(isPaused),
    isDarkMode: readonly(isDarkMode),
    selectedTimeRange: readonly(selectedTimeRange),
    currentMetrics: readonly(currentMetrics),
    metricHistory: readonly(metricHistory),
    feedItems: readonly(feedItems),
    intentDist: readonly(intentDist),
    sentimentHistory: readonly(sentimentHistory),
    windowedMetrics,
    windowedSentiment,
    filteredFeed,
    summaryStats,
    initialize,
    startStreaming,
    stopStreaming,
    togglePause,
    setTimeRange,
    toggleDarkMode,
  };
});
