<script setup lang="ts">
import { PIcon } from "@Pcomponents";

defineProps<{ isFixed?: boolean }>();
</script>

<template>
  <div role="status" class="loading" :class="{ fixed: isFixed }">
    <p-icon class="is-loading" size="24" name="Loading" />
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
