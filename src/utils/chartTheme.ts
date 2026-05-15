export const CHART_COLORS = {
  brand: "#7c5bf6",
  teal: "#14b8a6",
  amber: "#f59e0b",
  rose: "#f43f5e",
  sky: "#0ea5e9",
  emerald: "#10b981",
  violet: "#8b5cf6",
  orange: "#f97316",
};

export const PALETTE = [
  CHART_COLORS.brand,
  CHART_COLORS.teal,
  CHART_COLORS.sky,
  CHART_COLORS.amber,
  CHART_COLORS.emerald,
  CHART_COLORS.rose,
  CHART_COLORS.violet,
  CHART_COLORS.orange,
];

export function getChartBase(isDark: boolean) {
  const bg = "transparent";
  const textColor = isDark ? "#94a3b8" : "#64748b";
  const labelColor = isDark ? "#cbd5e1" : "#334155";
  const gridColor = isDark ? "#1e2a40" : "#e2e8f0";
  const borderColor = isDark ? "#253047" : "#e2e8f0";
  const tooltipBg = isDark ? "#161d2e" : "#ffffff";
  const tooltipBorder = isDark ? "#253047" : "#e2e8f0";

  return {
    backgroundColor: bg,
    textStyle: { color: textColor, fontFamily: "Inter, system-ui, sans-serif" },
    grid: {
      left: "3%",
      right: "3%",
      top: "12%",
      bottom: "8%",
      containLabel: true,
    },
    xAxis: {
      axisLine: { lineStyle: { color: borderColor } },
      axisTick: { show: false },
      axisLabel: { color: textColor, fontSize: 11 },
      splitLine: { show: false },
    },
    yAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: textColor, fontSize: 11 },
      splitLine: { lineStyle: { color: gridColor, type: "dashed" } },
    },
    tooltip: {
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      borderWidth: 1,
      textStyle: { color: labelColor, fontSize: 12 },
      extraCssText:
        "box-shadow: 0 4px 20px rgba(0,0,0,0.15); border-radius: 8px;",
    },
    legend: {
      textStyle: { color: textColor, fontSize: 12 },
      icon: "circle",
      itemWidth: 8,
      itemHeight: 8,
    },
  };
}

export function linearGradient(
  color: string,
  opacityTop = 0.5,
  opacityBottom = 0.02,
) {
  return {
    type: "linear",
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: hexWithAlpha(color, opacityTop) },
      { offset: 1, color: hexWithAlpha(color, opacityBottom) },
    ],
  };
}

function hexWithAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
