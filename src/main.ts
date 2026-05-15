import { createApp } from "vue";
import { createPinia } from "pinia";
import ECharts from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart, BarChart, GaugeChart, ScatterChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkLineComponent,
  MarkAreaComponent,
  TitleComponent,
  ToolboxComponent,
  VisualMapComponent,
} from "echarts/components";

import App from "./App.vue";
import "./assets/main.css";

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  GaugeChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkLineComponent,
  MarkAreaComponent,
  TitleComponent,
  ToolboxComponent,
  VisualMapComponent,
]);

const app = createApp(App);
app.use(createPinia());
app.component("v-chart", ECharts);
app.mount("#app");
