<script setup lang="ts" generic="T extends object">
const props = withDefaults(defineProps<{
  data: T[];
  rowKey?: string | ((row: T) => string);
  indexOffset?: number;
  showSelection?: boolean;
  showIndex?: boolean;
  loading?: boolean;
}>(), {
  showIndex: true,
  indexOffset: 0,
});

const emit = defineEmits(["selectionChange"]);
const getIndex = (index: number) => props.indexOffset + index + 1;
</script>

<template>
  <div class="tabulation">
    <el-table v-loading="loading" class="table" :data="data" :row-key="rowKey"
      height="100%" show-overflow-tooltip @selection-change="emit('selectionChange', $event)">
      <el-table-column v-if="showSelection" type="selection" width="55" />
      <el-table-column v-if="showIndex" label="序号" type="index" :index="getIndex" width="60" />
      <slot name="column" />
    </el-table>
  </div>
</template>

<style scoped>
.tabulation {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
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
</style>
