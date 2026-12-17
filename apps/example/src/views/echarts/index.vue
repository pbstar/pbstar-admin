<script setup lang="ts">
import { pTitle, pCollapse } from "@Pcomponents";
import Chart from "@/components/Chart.vue";
import { days, counts, sources } from "@/constants/charts";

const axes = { xAxis: { type: "category", data: days }, yAxis: { type: "value" } };
const charts = [
  { title: "柱状图", option: { ...axes, series: [{ type: "bar", data: counts }] } },
  { title: "折线图", option: { ...axes, series: [{ type: "line", data: counts }] } },
  { title: "饼图", option: { series: [{ type: "pie", data: sources }] } },
  { title: "环形图", option: { series: [{ type: "pie", radius: ["40%", "70%"], data: sources }] } },
];
</script>

<template>
  <div class="p-list-page">
    <p-title title="Echarts示例" />
    <div class="charts">
      <p-collapse v-for="chart in charts" :key="chart.title" :title="chart.title" :isControl="false">
        <Chart class="chart" :option="chart.option" />
      </p-collapse>
    </div>
  </div>
</template>

<style scoped>
.charts { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap: 10px; overflow: auto; }
.charts > * { height: 300px; border: 1px solid var(--c-border); padding: 0 10px; }
.chart { height: 238px; }
</style>
