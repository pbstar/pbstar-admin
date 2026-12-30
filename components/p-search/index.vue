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
  --p-item-spacing: 0;
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-4);
}
.filters :deep(.p-item) {
  display: flex;
  align-items: center;
  flex: 1 1 172px;
  max-width: 300px;
}
.filters :deep(.p-item > .el-form-item__label) {
  margin-bottom: 0;
  padding-right: var(--space-2);
}
.actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.actions .el-button + .el-button {
  margin-left: 0;
}
@container list-page (max-width: 930px) {
  .filters {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr));
  }
  .filters :deep(.p-item) {
    display: block;
    max-width: none;
  }
  .filters :deep(.p-item > .el-form-item__label) {
    height: 24px;
    line-height: 18px;
    padding: 0;
  }
}
</style>
