<template>
  <div class="page">
    <div class="box" ref="fitviewRef">
      <div class="content">
        <!-- 大屏内容区域 -->
        <div class="header">
          <div class="left"></div>
          <div class="title">数字化智能管理系统</div>
          <div class="right">
            <img src="@/assets/imgs/msg.png" alt="" />
          </div>
        </div>
        <div class="body">
          <Chart class="left" :option="overview" />
          <div class="right">
            <div class="r-top">
              <Chart class="r-t-left" :option="trend" />
              <Chart class="r-t-right" :option="share" />
            </div>
            <Chart class="r-bot" :option="details" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { createFitView, type FitViewController } from "fitview";
import { graphic } from "echarts/core";
import Chart from "@/components/Chart.vue";
import { days, counts, sources } from "@/constants/charts";

const fitviewRef = ref<HTMLElement>();
let view: FitViewController | undefined;
onMounted(() => { view = createFitView({ el: fitviewRef.value! }); });
onBeforeUnmount(() => view?.destroy());

const white = { color: "#ffffff" };
const title = (text: string) => ({ text, left: "center", top: "30px", textStyle: white });
const grid = { top: 80, left: 40, right: 60, bottom: 40, containLabel: true };
const axis = { axisLine: { lineStyle: white }, axisLabel: white };
const xAxis = { ...axis, type: "category", data: days };
const yAxis = { ...axis, type: "value", splitLine: { lineStyle: { color: "rgba(255,255,255,.2)" } } };

const overview = {
  title: title("数据统计"), grid, xAxis, yAxis, tooltip: {},
  series: [{
    type: "bar", data: counts, itemStyle: { color: "#00e5ff" },
    label: { ...white, show: true, position: "top" },
  }],
};
const trend = {
  title: title("趋势分析"), grid, xAxis, yAxis,
  series: [{
    type: "line", smooth: true, data: [820, 932, 901, 934, 1290, 1330, 1320],
    lineStyle: { width: 3, color: "#00e5ff" }, itemStyle: white,
    areaStyle: { color: "rgba(0,229,255,.3)" },
  }],
};
const share = {
  title: title("占比分析"),
  color: ["#00e5ff", "#00b4ff", "#0082ff", "#0055ff", "#002bff"],
  tooltip: { trigger: "item", textStyle: { color: "#333333" } },
  legend: { orient: "vertical", left: "center", bottom: 30, textStyle: white },
  series: [{
    type: "pie", radius: "50%", data: sources, label: white,
    labelLine: { lineStyle: { color: "rgba(255,255,255,.3)" } },
    emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: "rgba(0,0,0,.5)" } },
  }],
};
const details = {
  title: title("详细数据"), grid,
  tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, textStyle: { color: "#333333" } },
  xAxis: { ...yAxis, boundaryGap: [0, 0.01] },
  yAxis: { ...yAxis, type: "category", data: ["Brazil", "Indonesia", "USA", "India", "China"] },
  series: [{
    type: "bar", data: [18203, 23489, 29034, 104970, 131744],
    itemStyle: {
      color: new graphic.LinearGradient(0, 0, 1, 0, [
        { offset: 0, color: "#00e5ff" }, { offset: 1, color: "#0082ff" },
      ]),
    },
    label: { ...white, show: true, position: "right" },
  }],
};
</script>

<style lang="scss" scoped>
.page {
  width: 100%;
  height: 100%;
  background-color: rgb(17, 30, 99);

  .box {
    width: 100%;
    height: 100%;

    .content {
      width: 1920px;
      height: 1080px;
      .header {
        width: 100%;
        height: 100px;
        background-image: url("@/assets/imgs/header.png");
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .header .title {
        font-size: 40px;
        font-weight: bold;
        color: rgb(0, 229, 255);
        line-height: 100px;
        text-align: center;
      }

      .header .left,
      .header .right {
        width: 500px;
      }

      .header .right {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        padding-right: 50px;
        color: rgb(0, 229, 255);
      }

      .header .right img {
        width: 30px;
      }

      .body {
        display: flex;
        justify-content: space-between;
        padding-top: 20px;
      }

      .body .left {
        width: 500px;
        height: 940px;
        overflow: hidden;
        background-image: url("@/assets/imgs/body-left-bg.png");
        background-size: 100% 100%;
      }

      .body .right {
        width: 1400px;
        height: 940px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .body .right .r-top {
        width: 100%;
        height: 620px;
        display: flex;
        justify-content: space-between;
      }

      .body .right .r-top .r-t-left {
        width: 1000px;
        height: 100%;
        background-image: url("@/assets/imgs/body-r-t-left.png");
        background-size: 100% 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .body .right .r-top .r-t-right {
        width: 380px;
        height: 100%;
        background-image: url("@/assets/imgs/body-r-t-right.png");
        background-size: 100% 100%;
      }

      .body .right .r-bot {
        width: 100%;
        height: 300px;
        background-image: url("@/assets/imgs/body-r-bot.png");
        background-size: 100% 100%;
      }
    }
  }
}
</style>
