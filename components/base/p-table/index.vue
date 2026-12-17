<script setup lang="ts" generic="T extends object">
import { ref, watchEffect, nextTick } from "vue";

const props = withDefaults(defineProps<{
  data: T[];
  rowKey?: string | ((row: T) => string);
  pagination?: { pageNumber: number; pageSize: number; total: number };
  showSelection?: boolean;
  showIndex?: boolean;
  loading?: boolean;
  pageSizes?: number[];
}>(), {
  showIndex: true,
  pageSizes: () => [10, 20, 50, 100],
});

const emit = defineEmits(["paginationChange", "selectionChange"]);
const pageNumber = ref(1);
const pageSize = ref(10);

watchEffect(() => {
  pageNumber.value = props.pagination?.pageNumber ?? 1;
  pageSize.value = props.pagination?.pageSize ?? 10;
});

const getIndex = (index: number) => (pageNumber.value - 1) * pageSize.value + index + 1;

// 调整每页条数可能同时触发页码修正，等两个 v-model 更新完再请求一次。
let pending = false;
async function handlePaginationChange() {
  if (pending) return;
  pending = true;
  await nextTick();
  pending = false;
  emit("paginationChange", { pageNumber: pageNumber.value, pageSize: pageSize.value });
}
</script>

<template>
  <div class="tabulation">
    <el-table v-loading="loading" class="table" :data="data" :row-key="rowKey"
      height="100%" show-overflow-tooltip @selection-change="emit('selectionChange', $event)">
      <el-table-column v-if="showSelection" type="selection" width="55" />
      <el-table-column v-if="showIndex" label="序号" type="index" :index="getIndex" width="60" />
      <slot name="column" />
    </el-table>
    <el-pagination
      v-if="pagination"
      class="pagination"
      v-model:current-page="pageNumber"
      v-model:page-size="pageSize"
      :page-sizes="pageSizes"
      layout="total, sizes, prev, pager, next, jumper"
      :total="pagination.total"
      @size-change="handlePaginationChange"
      @current-change="handlePaginationChange"
    />
  </div>
</template>

<style scoped>
.tabulation {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  container: fitted-table / inline-size;
}
.table {
  flex: 1;
  min-height: 0;
  --el-table-border-color: var(--c-border);
  --el-table-border: 1px solid var(--c-border);
}
.table :deep(thead th) { background: var(--c-bg-box); color: var(--c-text2); font-weight: normal; }
.table :deep(.el-popper) { position: absolute !important; }
.table :deep(.el-button + .el-button) { margin-left: 5px; }
.pagination { flex: none; justify-content: flex-end; padding-top: var(--space-3); }
.pagination :deep(.el-pagination__total) { margin-right: auto; }
@container fitted-table (max-width: 850px) {
  .pagination :deep(.el-pagination__jump) { display: none; }
}
</style>
