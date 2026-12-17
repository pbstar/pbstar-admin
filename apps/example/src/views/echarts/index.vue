<script setup lang="ts">
import { pTitle } from "@Pcomponents";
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
      <section v-for="chart in charts" :key="chart.title">
        <h2>{{ chart.title }}</h2>
        <Chart class="chart" :option="chart.option" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.charts { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap: 10px; overflow: auto; }
section { height: 300px; border: 1px solid var(--c-border); padding: 0 10px; }
h2 {
  height: 50px;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border-bottom: 1px solid var(--c-border);
  color: var(--c-text);
  font-size: var(--font-size-md);
  font-weight: 600;
}
h2::before { content: ""; width: 3px; height: 14px; border-radius: 2px; background: var(--c-bg-theme); }
.chart { height: 238px; }
</style>
