<script setup lang="ts">
import { useTemplateRef, onMounted, onBeforeUnmount } from "vue";
import { createFitView, type FitViewController } from "fitview";
import { graphic } from "echarts/core";
import Chart from "@/components/charts/chart.vue";
import { days, counts, sources } from "@/constants/charts";

const fitviewRef = useTemplateRef("fitviewRef");
let view: FitViewController | undefined;
onMounted(() => {
  view = createFitView({ el: fitviewRef.value! });
});
onBeforeUnmount(() => view?.destroy());

const white = { color: "#ffffff" };
const title = (text: string) => ({
  text,
  left: "center",
  top: "30px",
  textStyle: white,
});
const grid = {
  top: 80,
  left: 40,
  right: 60,
  bottom: 40,
  outerBoundsMode: "same",
  outerBoundsContain: "axisLabel",
};
const axis = { axisLine: { lineStyle: white }, axisLabel: white };
const xAxis = { ...axis, type: "category", data: days };
const yAxis = {
  ...axis,
  type: "value",
  splitLine: { lineStyle: { color: "rgba(255,255,255,.2)" } },
};

const overview = {
  title: title("数据统计"),
  grid,
  xAxis,
  yAxis,
  tooltip: {},
  series: [
    {
      type: "bar",
      data: counts,
      itemStyle: { color: "#00e5ff" },
      label: { ...white, show: true, position: "top" },
    },
  ],
};
const trend = {
  title: title("趋势分析"),
  grid,
  xAxis,
  yAxis,
  series: [
    {
      type: "line",
      smooth: true,
      data: [820, 932, 901, 934, 1290, 1330, 1320],
      lineStyle: { width: 3, color: "#00e5ff" },
      itemStyle: white,
      areaStyle: { color: "rgba(0,229,255,.3)" },
    },
  ],
};
const share = {
  title: title("占比分析"),
  color: ["#00e5ff", "#00b4ff", "#0082ff", "#0055ff", "#002bff"],
  tooltip: { trigger: "item", textStyle: { color: "#333333" } },
  legend: { orient: "vertical", left: "center", bottom: 30, textStyle: white },
  series: [
    {
      type: "pie",
      radius: "50%",
      data: sources,
      label: white,
      labelLine: { lineStyle: { color: "rgba(255,255,255,.3)" } },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: "rgba(0,0,0,.5)",
        },
      },
    },
  ],
};
const details = {
  title: title("详细数据"),
  grid,
  tooltip: {
    trigger: "axis",
    axisPointer: { type: "shadow" },
    textStyle: { color: "#333333" },
  },
  xAxis: { ...yAxis, boundaryGap: [0, 0.08] },
  yAxis: {
    ...yAxis,
    type: "category",
    data: ["Brazil", "Indonesia", "USA", "India", "China"],
  },
  series: [
    {
      type: "bar",
      data: [18203, 23489, 29034, 104970, 131744],
      itemStyle: {
        color: new graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: "#00e5ff" },
          { offset: 1, color: "#0082ff" },
        ]),
      },
      label: { ...white, show: true, position: "right" },
    },
  ],
};
</script>

<template>
  <div class="screen" ref="fitviewRef">
    <div class="dashboard">
      <h1>数字化智能管理系统</h1>
      <Chart class="overview" :option="overview" />
      <Chart class="trend" :option="trend" />
      <Chart class="share" :option="share" />
      <Chart class="details" :option="details" />
    </div>
  </div>
</template>

<style scoped>
.screen {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #111e63;
}
.dashboard {
  width: 1920px;
  height: 1080px;
  display: grid;
  grid-template: 100px 620px 300px / 500px 1fr 380px;
  gap: 20px;
}
.dashboard > * {
  min-width: 0;
  min-height: 0;
  background-size: 100% 100%;
}
h1 {
  grid-column: 1 / -1;
  text-align: center;
  color: #00e5ff;
  font-size: 40px;
  line-height: 100px;
  background-image: url("@/assets/imgs/header.png");
}
.overview {
  grid-row: span 2;
  background-image: url("@/assets/imgs/body-left-bg.png");
}
.trend {
  background-image: url("@/assets/imgs/body-r-t-left.png");
}
.share {
  background-image: url("@/assets/imgs/body-r-t-right.png");
}
.details {
  grid-column: span 2;
  background-image: url("@/assets/imgs/body-r-bot.png");
}
</style>
