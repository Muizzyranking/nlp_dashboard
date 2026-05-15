import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";
import { useFilteredMetrics } from "@/composables/useFilteredMetrics";
import { getChartBase, CHART_COLORS, linearGradient } from "@/utils/chartTheme";
import { formatTimestamp } from "@/utils/formatters";

export function useChart() {
  const store = useDashboardStore();
  const ui = useUIStore();
  const { isDarkMode } = storeToRefs(store);
  const filteredMetrics = useFilteredMetrics();

  const base = computed(() => getChartBase(isDarkMode.value));

  const scopeLabel = computed(() =>
    ui.selectedModel === "all" ? "All Models" : ui.selectedModel,
  );

  const latencyChartOption = computed(() => {
    const data = filteredMetrics.value;
    const times = data.map((d) => formatTimestamp(d.timestamp, true));
    const values = data.map((d) => d.latencyMs);
    const avg = values.length
      ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
      : 0;

    return {
      ...base.value,
      grid: {
        left: "2%",
        right: "2%",
        top: "8%",
        bottom: "4%",
        containLabel: true,
      },
      xAxis: {
        ...base.value.xAxis,
        type: "category",
        data: times,
        axisLabel: {
          ...base.value.xAxis.axisLabel,
          interval: Math.max(0, Math.floor(times.length / 6) - 1),
        },
      },
      yAxis: {
        ...base.value.yAxis,
        type: "value",
        axisLabel: {
          ...base.value.yAxis.axisLabel,
          formatter: (v: number) => `${v}ms`,
        },
      },
      tooltip: {
        ...base.value.tooltip,
        trigger: "axis",
        formatter: (params: any[]) => {
          const p = params[0],
            v = p.value as number;
          const status =
            v > 200 ? "🔴 Slow" : v > 80 ? "🟡 Moderate" : "🟢 Fast";
          return `<div style="font-size:12px">
            <div style="color:#94a3b8;margin-bottom:4px">${p.name}</div>
            <b>${v}ms</b> &nbsp;${status}<br>
            <span style="opacity:0.7;font-size:11px">avg: ${avg}ms · scope: ${scopeLabel.value}</span>
          </div>`;
        },
      },
      series: [
        {
          type: "line",
          data: values,
          smooth: 0.4,
          symbol: "none",
          lineStyle: { color: CHART_COLORS.amber, width: 2 },
          areaStyle: { color: linearGradient(CHART_COLORS.amber, 0.3, 0.02) },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: {
              color: CHART_COLORS.rose,
              type: "dashed",
              width: 1,
              opacity: 0.5,
            },
            data: [
              {
                type: "average",
                label: {
                  formatter: "avg {c}ms",
                  color: CHART_COLORS.rose,
                  fontSize: 10,
                },
              },
            ],
          },
        },
      ],
      animation: false,
    };
  });

  const throughputChartOption = computed(() => {
    const data = filteredMetrics.value;
    const times = data.map((d) => formatTimestamp(d.timestamp, true));
    const tokens = data.map((d) => d.tokensPerSec);
    const rps = data.map((d) => d.requestsPerSec);

    return {
      ...base.value,
      grid: {
        left: "2%",
        right: "2%",
        top: "16%",
        bottom: "4%",
        containLabel: true,
      },
      legend: { ...base.value.legend, top: 4, data: ["Tokens/sec", "Req/sec"] },
      xAxis: {
        ...base.value.xAxis,
        type: "category",
        data: times,
        axisLabel: {
          ...base.value.xAxis.axisLabel,
          interval: Math.max(0, Math.floor(times.length / 6) - 1),
        },
      },
      yAxis: [
        {
          ...base.value.yAxis,
          type: "value",
          name: "tok/s",
          nameTextStyle: {
            color: base.value.yAxis.axisLabel.color,
            fontSize: 10,
          },
        },
        {
          ...base.value.yAxis,
          type: "value",
          name: "req/s",
          nameTextStyle: {
            color: base.value.yAxis.axisLabel.color,
            fontSize: 10,
          },
          splitLine: { show: false },
        },
      ],
      tooltip: {
        ...base.value.tooltip,
        trigger: "axis",
        formatter: (params: any[]) => {
          const tok = params.find((p: any) => p.seriesName === "Tokens/sec");
          const req = params.find((p: any) => p.seriesName === "Req/sec");
          return `<div style="font-size:12px">
            <div style="color:#94a3b8;margin-bottom:4px">${params[0]?.name}</div>
            <span style="color:${CHART_COLORS.teal}">● Tokens/sec: <b>${tok?.value ?? "—"}</b></span><br>
            <span style="color:${CHART_COLORS.sky}">● Req/sec: <b>${req?.value ?? "—"}</b></span><br>
            <span style="opacity:0.6;font-size:11px">scope: ${scopeLabel.value}</span>
          </div>`;
        },
      },
      series: [
        {
          name: "Tokens/sec",
          type: "line",
          yAxisIndex: 0,
          data: tokens,
          smooth: 0.4,
          symbol: "none",
          lineStyle: { color: CHART_COLORS.teal, width: 2 },
          areaStyle: { color: linearGradient(CHART_COLORS.teal, 0.3, 0.02) },
        },
        {
          name: "Req/sec",
          type: "line",
          yAxisIndex: 1,
          data: rps,
          smooth: 0.4,
          symbol: "none",
          lineStyle: { color: CHART_COLORS.sky, width: 2, type: "dashed" },
        },
      ],
      animation: false,
    };
  });

  const intentBarChartOption = computed(() => {
    const data = [...store.intentDist].sort((a, b) => b.count - a.count);
    const labels = data.map((d) =>
      d.label.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    );
    const counts = data.map((d) => d.count);
    const latencies = data.map((d) => d.avgLatencyMs);
    const colors = [
      CHART_COLORS.brand,
      CHART_COLORS.teal,
      CHART_COLORS.sky,
      CHART_COLORS.amber,
      CHART_COLORS.emerald,
      CHART_COLORS.rose,
      CHART_COLORS.violet,
      CHART_COLORS.orange,
    ];

    return {
      ...base.value,
      grid: {
        left: "2%",
        right: "4%",
        top: "16%",
        bottom: "4%",
        containLabel: true,
      },
      legend: {
        ...base.value.legend,
        top: 4,
        data: ["Request Count", "Avg Latency (ms)"],
      },
      xAxis: {
        ...base.value.xAxis,
        type: "category",
        data: labels,
        axisLabel: {
          ...base.value.xAxis.axisLabel,
          interval: 0,
          rotate: 25,
          fontSize: 10,
        },
      },
      yAxis: [
        { ...base.value.yAxis, type: "value", name: "count" },
        {
          ...base.value.yAxis,
          type: "value",
          name: "ms",
          splitLine: { show: false },
        },
      ],
      tooltip: {
        ...base.value.tooltip,
        trigger: "axis",
        formatter: (params: any[]) => {
          const cnt = params.find((p: any) => p.seriesName === "Request Count");
          const lat = params.find(
            (p: any) => p.seriesName === "Avg Latency (ms)",
          );
          return `<div style="font-size:12px">
            <div style="color:#94a3b8;margin-bottom:4px">${params[0]?.name}</div>
            Requests: <b>${cnt?.value ?? "—"}</b><br>
            Avg latency: <b>${lat?.value ?? "—"}ms</b><br>
            <span style="opacity:0.6;font-size:11px">session total · all models</span>
          </div>`;
        },
      },
      series: [
        {
          name: "Request Count",
          type: "bar",
          yAxisIndex: 0,
          data: counts.map((v, i) => ({
            value: v,
            itemStyle: {
              color: colors[i % colors.length],
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barMaxWidth: 36,
        },
        {
          name: "Avg Latency (ms)",
          type: "line",
          yAxisIndex: 1,
          data: latencies,
          symbol: "circle",
          symbolSize: 6,
          lineStyle: { color: CHART_COLORS.amber, width: 2 },
          itemStyle: { color: CHART_COLORS.amber },
        },
      ],
      animation: true,
      animationDuration: 400,
    };
  });

  const sentimentChartOption = computed(() => {
    const data = store.windowedSentiment;
    const times = data.map((d) => formatTimestamp(d.timestamp, true));
    const scores = data.map((d) => d.score);

    return {
      ...base.value,
      grid: {
        left: "2%",
        right: "2%",
        top: "8%",
        bottom: "4%",
        containLabel: true,
      },
      xAxis: {
        ...base.value.xAxis,
        type: "category",
        data: times,
        axisLabel: {
          ...base.value.xAxis.axisLabel,
          interval: Math.max(0, Math.floor(times.length / 6) - 1),
        },
      },
      yAxis: {
        ...base.value.yAxis,
        type: "value",
        min: -1,
        max: 1,
        axisLabel: {
          ...base.value.yAxis.axisLabel,
          formatter: (v: number) =>
            v === 1
              ? "😊 +1"
              : v === -1
                ? "😔 -1"
                : v === 0
                  ? "😐  0"
                  : v.toFixed(1),
        },
      },
      visualMap: {
        show: false,
        type: "continuous",
        min: -1,
        max: 1,
        inRange: {
          color: [CHART_COLORS.rose, "#94a3b8", CHART_COLORS.emerald],
        },
        dimension: 1,
        seriesIndex: 0,
      },
      tooltip: {
        ...base.value.tooltip,
        trigger: "axis",
        formatter: (params: any[]) => {
          const val = params[0]?.value as number;
          const label =
            val > 0.15
              ? "😊 Positive"
              : val < -0.15
                ? "😔 Negative"
                : "😐 Neutral";
          return `<div style="font-size:12px">
            <div style="color:#94a3b8;margin-bottom:4px">${params[0]?.name}</div>
            ${label}: <b>${val?.toFixed(3)}</b><br>
            <span style="opacity:0.6;font-size:11px">output sentiment · all models</span>
          </div>`;
        },
      },
      series: [
        {
          type: "line",
          data: scores,
          smooth: 0.5,
          symbol: "none",
          lineStyle: { width: 2 },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(16,185,129,0.3)" },
                { offset: 0.5, color: "rgba(148,163,184,0.04)" },
                { offset: 1, color: "rgba(244,63,94,0.3)" },
              ],
            },
          },
        },
      ],
      animation: false,
    };
  });

  const errorRateChartOption = computed(() => {
    const data = filteredMetrics.value;
    const times = data.map((d) => formatTimestamp(d.timestamp, true));
    const values = data.map((d) => +(d.errorRate * 100).toFixed(2));

    return {
      ...base.value,
      grid: {
        left: "2%",
        right: "2%",
        top: "8%",
        bottom: "4%",
        containLabel: true,
      },
      xAxis: {
        ...base.value.xAxis,
        type: "category",
        data: times,
        axisLabel: {
          ...base.value.xAxis.axisLabel,
          interval: Math.max(0, Math.floor(times.length / 6) - 1),
        },
      },
      yAxis: {
        ...base.value.yAxis,
        type: "value",
        axisLabel: {
          ...base.value.yAxis.axisLabel,
          formatter: (v: number) => `${v}%`,
        },
      },
      tooltip: {
        ...base.value.tooltip,
        trigger: "axis",
        formatter: (params: any[]) => {
          const v = params[0]?.value as number;
          const status =
            v > 8 ? "🔴 High" : v > 4 ? "🟡 Elevated" : "🟢 Normal";
          return `<div style="font-size:12px">
            <div style="color:#94a3b8;margin-bottom:4px">${params[0]?.name}</div>
            Error rate: <b>${v}%</b> ${status}<br>
            <span style="opacity:0.6;font-size:11px">scope: ${scopeLabel.value}</span>
          </div>`;
        },
      },
      series: [
        {
          type: "bar",
          data: values.map((v) => ({
            value: v,
            itemStyle: {
              color:
                v > 8
                  ? CHART_COLORS.rose
                  : v > 4
                    ? CHART_COLORS.amber
                    : CHART_COLORS.emerald,
              borderRadius: [2, 2, 0, 0],
            },
          })),
          barMaxWidth: 8,
        },
      ],
      animation: false,
    };
  });

  return {
    latencyChartOption,
    throughputChartOption,
    intentBarChartOption,
    sentimentChartOption,
    errorRateChartOption,
    scopeLabel,
  };
}
