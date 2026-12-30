<script setup lang="ts">
import {
  ElButton,
  ElPagination,
  ElTable,
  ElTableColumn,
  vLoading,
} from "element-plus";
import { useTemplateRef, watch } from "vue";

const { total, showIndex = true } = defineProps<{
  data: object[];
  total?: number;
  showIndex?: boolean;
  loading?: boolean;
  error?: string;
}>();
const pageNumber = defineModel<number>("pageNumber", { default: 1 });
const pageSize = defineModel<number>("pageSize", { default: 10 });
const emit = defineEmits<{ retry: [] }>();
const table = useTemplateRef("table");

watch([pageNumber, pageSize], () => table.value?.setScrollTop(0), {
  flush: "post",
});

function getIndex(index: number) {
  if (total === undefined) return index + 1;
  return (pageNumber.value - 1) * pageSize.value + index + 1;
}
</script>

<template>
  <el-table
    ref="table"
    v-loading="loading"
    class="p-table"
    :data="data"
    height="100%"
    show-overflow-tooltip
    v-bind="$attrs"
  >
    <el-table-column
      v-if="showIndex"
      label="序号"
      type="index"
      :index="getIndex"
      width="60"
      align="center"
    />
    <slot />
    <template v-if="error" #empty>
      {{ error }}
      <el-button link type="primary" @click="emit('retry')">重试</el-button>
    </template>
  </el-table>
  <el-pagination
    v-if="total !== undefined && !error"
    class="p-table-pagination"
    v-model:current-page="pageNumber"
    v-model:page-size="pageSize"
    :page-sizes="[10, 20, 50, 100]"
    layout="total, sizes, prev, pager, next, jumper"
    :total="total"
  />
</template>

<style scoped>
.p-table {
  flex: 1;
  min-height: 144px;
  min-width: 0;
  font-variant-numeric: tabular-nums;
  --el-table-border-color: var(--border-light);
  --el-table-header-bg-color: var(--table-header);
  --el-table-header-text-color: var(--text-body);
  --el-table-row-hover-bg-color: var(--table-row-hover);
}
.p-table :deep(.el-table__header-wrapper) {
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}
.p-table :deep(.el-table__cell) {
  padding: var(--space-2) 0;
}
.p-table :deep(.el-button + .el-button) {
  margin-left: var(--space-2);
}
.p-table :deep(.el-button.is-link) {
  font-size: var(--font-size-sm);
  min-height: 24px;
  padding: 0;
}
.p-table :deep(.el-avatar) {
  margin-right: var(--space-2);
  vertical-align: middle;
  background: var(--primary-bg);
  color: var(--primary-text);
  font-size: var(--font-size-xs);
}
@media (max-height: 740px) {
  .p-table :deep(td.el-table__cell) {
    padding: 7px 0;
  }
}
@container list-page (max-width: 850px) {
  .p-table-pagination :deep(.el-pagination__jump) {
    display: none;
  }
}
@container list-page (width < 600px) {
  .p-table-pagination :deep(.el-pagination__sizes) {
    display: none;
  }
}
</style>
