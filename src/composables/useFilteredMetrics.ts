import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";


const MODEL_PROFILES: Record<
  string,
  {
    latencyMul: number; // multiplied against raw latency
    latencyAdd: number; // fixed ms added (makes curves shift, not just scale)
    tokensMul: number; // tokens/sec multiplier
    errorMul: number; // error rate multiplier
    cpuMul: number; // cpu utilisation multiplier
  }
> = {
  all: {
    latencyMul: 1.0,
    latencyAdd: 0,
    tokensMul: 1.0,
    errorMul: 1.0,
    cpuMul: 1.0,
  },
  "nlp-base-v3": {
    latencyMul: 0.85,
    latencyAdd: 5,
    tokensMul: 1.15,
    errorMul: 0.9,
    cpuMul: 0.85,
  },
  "nlp-large-v2": {
    latencyMul: 1.8,
    latencyAdd: 20,
    tokensMul: 0.55,
    errorMul: 0.55,
    cpuMul: 1.4,
  },
  "nlp-fast-v1": {
    latencyMul: 0.35,
    latencyAdd: 2,
    tokensMul: 2.1,
    errorMul: 1.6,
    cpuMul: 0.6,
  },
  "nlp-multilingual": {
    latencyMul: 1.25,
    latencyAdd: 12,
    tokensMul: 0.8,
    errorMul: 0.45,
    cpuMul: 1.1,
  },
};

export function useFilteredMetrics() {
  const dash = useDashboardStore();
  const ui = useUIStore();

  return computed(() => {
    const profile = MODEL_PROFILES[ui.selectedModel] ?? MODEL_PROFILES["all"];

    if (ui.selectedModel === "all") return dash.windowedMetrics;

    return dash.windowedMetrics.map((m) => ({
      ...m,
      latencyMs: Math.max(
        2,
        Math.round(m.latencyMs * profile.latencyMul + profile.latencyAdd),
      ),
      tokensPerSec: Math.max(
        10,
        Math.round(m.tokensPerSec * profile.tokensMul),
      ),
      errorRate: Math.min(0.98, Math.max(0, m.errorRate * profile.errorMul)),
      cpuUtilization: Math.min(
        99,
        Math.max(1, Math.round(m.cpuUtilization * profile.cpuMul)),
      ),
      requestsPerSec:
        Math.round(m.requestsPerSec * (profile.tokensMul * 0.7) * 10) / 10,
    }));
  });
}
