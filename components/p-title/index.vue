<script setup lang="ts">
import PIcon from "../p-icon/index.vue";

defineProps<{ title: string; icon?: string }>();
</script>

<template>
  <header class="p-title">
    <h1><p-icon v-if="icon" :name="icon" :size="18" />{{ title }}</h1>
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
.p-title,
.p-title > div {
  flex-wrap: wrap;
  gap: var(--space-2);
  min-width: 0;
}
.p-title {
  justify-content: space-between;
}
.p-title > div :deep(.el-button + .el-button) {
  margin-left: 0;
}
h1 {
  min-width: 0;
  overflow-wrap: anywhere;
  gap: var(--space-2);
  font-size: var(--font-size-xl);
  font-weight: 600;
}
h1 .el-icon {
  flex: none;
  width: 32px;
  height: 32px;
  color: var(--primary);
  background: var(--primary-bg);
  border-radius: var(--radius-md);
}
</style>
