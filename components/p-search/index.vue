<script setup lang="ts">
import { ElButton } from "element-plus";
import { RefreshLeft, Search } from "@element-plus/icons-vue";

defineProps<{ loading?: boolean }>();
const emit = defineEmits<{ search: []; reset: [] }>();
</script>

<template>
  <form
    class="filters"
    role="search"
    @submit.prevent="!loading && emit('search')"
  >
    <slot />
    <div class="actions">
      <el-button
        native-type="submit"
        type="primary"
        plain
        :icon="Search"
        :loading="loading"
        >搜索</el-button
      >
      <el-button :icon="RefreshLeft" :disabled="loading" @click="emit('reset')"
        >重置</el-button
      >
    </div>
  </form>
</template>

<style scoped>
.filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-4);
}
.filters :deep(.field) {
  flex: 1 1 172px;
  max-width: 300px;
}
.filters :deep(.el-form-item__label) {
  padding-right: var(--space-2);
}
.actions {
  display: flex;
}
.actions .el-button + .el-button {
  margin-left: var(--space-2);
}
@container list-page (max-width: 930px) {
  .filters:has(> :nth-child(4)) :deep(.field) {
    display: block;
    flex-basis: 128px;
  }
  .filters:has(> :nth-child(4)) :deep(.el-form-item__label) {
    height: 24px;
    line-height: 18px;
  }
}
</style>
