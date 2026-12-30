<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";

const emit = defineEmits<{ change: [code: string] }>();
const canvas = useTemplateRef("canvas");
const scale = Math.max(1, window.devicePixelRatio);
const random = (max: number) => Math.floor(Math.random() * max);

function refresh() {
  const ctx = canvas.value?.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const code = Array.from({ length: 4 }, () => String(2 + random(8)));
  emit("change", code.join(""));
  ctx.fillStyle = "#eff5ff";
  ctx.fillRect(0, 0, 112, 40);
  ctx.strokeStyle = "#b5ccf5";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, random(40));
    ctx.lineTo(112, random(40));
    ctx.stroke();
  }
  ctx.font = "bold 26px sans-serif";
  code.forEach((digit, index) => {
    ctx.save();
    ctx.translate(10 + index * 25, 28 + random(4));
    ctx.rotate(((random(41) - 20) * Math.PI) / 180);
    ctx.fillStyle = index % 2 ? "#2456ad" : "#365678";
    ctx.fillText(digit, 0, 0);
    ctx.restore();
  });
}
onMounted(refresh);
</script>

<template>
  <button type="button" title="更换验证码" @click="refresh">
    <canvas ref="canvas" :width="112 * scale" :height="40 * scale"></canvas>
  </button>
</template>

<style scoped>
button {
  display: flex;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
}
canvas {
  width: 112px;
  height: 40px;
}
</style>
