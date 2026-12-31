<script setup lang="ts">
import { PTitle } from "@Pcomponents";
import Chart from "@/components/charts/chart.vue";
import { days, counts, sources } from "@/constants/charts";

const color = ["#2563eb", "#14b8a6", "#f59e0b", "#8b5cf6", "#64b5f6"];
const axes = {
  grid: {
    top: 24,
    bottom: 16,
    left: 16,
    right: 20,
    outerBoundsMode: "same",
    outerBoundsContain: "axisLabel",
  },
  xAxis: { type: "category", data: days, axisTick: { show: false } },
  yAxis: { type: "value", splitLine: { lineStyle: { color: "#edf1f6" } } },
  tooltip: { trigger: "axis" },
};
const charts = [
  {
    title: "柱状图",
    option: {
      ...axes,
      series: [
        {
          type: "bar",
          data: counts,
          barMaxWidth: 30,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
        },
      ],
    },
  },
  {
    title: "折线图",
    option: {
      ...axes,
      series: [
        {
          type: "line",
          data: counts,
          smooth: true,
          areaStyle: { opacity: 0.08 },
        },
      ],
    },
  },
  {
    title: "饼图",
    option: { series: [{ type: "pie", radius: "68%", data: sources }] },
  },
  {
    title: "环形图",
    option: {
      series: [{ type: "pie", radius: ["44%", "68%"], data: sources }],
    },
  },
];
</script>

<template>
  <div class="p-page">
    <p-title title="图表" icon="PieChart" />
    <div class="charts">
      <section v-for="chart in charts" :key="chart.title">
        <h2>{{ chart.title }}</h2>
        <Chart
          class="chart"
          :option="{ color, tooltip: {}, ...chart.option }"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
.charts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}
@media (max-width: 800px) {
  .charts {
    grid-template-columns: 1fr;
  }
}
section {
  padding: var(--space-4);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
h2 {
  font-size: var(--font-size-md);
  font-weight: 600;
}
.chart {
  height: clamp(220px, 30vh, 340px);
}
</style>
