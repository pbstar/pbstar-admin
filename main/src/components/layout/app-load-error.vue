<script setup lang="ts">
import { ElButton, ElEmpty } from "element-plus";
defineProps<{ message?: string }>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <el-empty :description="message || '子应用加载失败'" role="alert">
    <el-button type="primary" @click="$emit('retry')">重试</el-button>
  </el-empty>
</template>

<style scoped>
.el-empty {
  height: 100%;
  overflow: auto;
  justify-content: safe center;
  padding: var(--space-4);
  overflow-wrap: anywhere;
  background: var(--surface);
}
</style>
