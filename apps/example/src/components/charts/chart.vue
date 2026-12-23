<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { init, use, type ECharts, type EChartsCoreOption } from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const props = defineProps<{ option: EChartsCoreOption }>();
const container = useTemplateRef("container");
let chart: ECharts | undefined;
const observer = new ResizeObserver(() => chart?.resize());

onMounted(() => {
  chart = init(container.value!);
  chart.setOption(props.option);
  observer.observe(container.value!);
});
onBeforeUnmount(() => {
  observer.disconnect();
  chart?.dispose();
});
</script>

<template>
  <div ref="container"></div>
</template>
