<script setup lang="ts">
import { ElIcon } from "element-plus";
import { Loading } from "@element-plus/icons-vue";

defineProps<{ isFixed?: boolean }>();
</script>

<template>
  <div role="status" class="loading" :class="{ fixed: isFixed }">
    <el-icon class="is-loading" size="24"><Loading /></el-icon>
    加载中…
  </div>
</template>

<style scoped>
.loading {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--space-2);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.fixed {
  position: fixed;
}
.el-icon {
  color: var(--primary);
}
</style>
