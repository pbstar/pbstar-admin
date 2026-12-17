<script setup lang="ts">
import { computed } from "vue";
import * as icons from "@element-plus/icons-vue";

const props = defineProps<{ name?: string; size?: string | number; color?: string }>();

// 菜单使用 el-icon-pie-chart，模板也可以写 el-icon-PieChart。
const icon = computed(() => {
  if (!props.name?.startsWith("el-icon-")) return;
  const key = props.name.slice(7).replace(/-(\w)/g, (_, c) => c.toUpperCase());
  return icons[key as keyof typeof icons];
});
</script>

<template>
  <el-icon v-if="icon" :size="size ?? 16" :color="color">
    <component :is="icon" />
  </el-icon>
</template>
