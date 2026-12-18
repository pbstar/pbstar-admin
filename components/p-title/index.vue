<script setup lang="ts">
import { ElIcon } from "element-plus";
import type { Component } from "vue";

defineProps<{ title: string; icon?: Component }>();
</script>

<template>
  <header class="p-title">
    <h1>
      <el-icon v-if="icon" :size="18"><component :is="icon" /></el-icon
      >{{ title }}
    </h1>
    <div v-if="$slots.default"><slot /></div>
  </header>
</template>

<style scoped>
.p-title,
h1,
.p-title > div {
  display: flex;
  align-items: center;
}
.p-title {
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-2);
}
h1 {
  gap: 10px;
  font-size: var(--font-size-xl);
  font-weight: 600;
}
h1 .el-icon {
  width: 32px;
  height: 32px;
  color: var(--primary);
  background: var(--primary-bg);
  border-radius: var(--radius-md);
}
</style>
