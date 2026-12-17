<script setup lang="ts" generic="T extends object">
defineOptions({ inheritAttrs: false });
const { indexOffset = 0 } = defineProps<{
  data: T[];
  indexOffset?: number;
  loading?: boolean;
}>();
const getIndex = (index: number) => indexOffset + index + 1;
</script>

<template>
  <div class="tabulation">
    <el-table v-loading="loading" class="table" :data="data" v-bind="$attrs"
      height="100%" show-overflow-tooltip>
      <el-table-column label="序号" type="index" :index="getIndex" width="60" />
      <slot />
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
