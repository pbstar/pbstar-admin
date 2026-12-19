<script setup lang="ts">
import { ElFormItem } from "element-plus";
defineProps<{
  label: string;
  required?: boolean;
  view?: boolean;
  text?: string | number;
}>();
</script>

<template>
  <div v-if="view" class="field-value">
    <div>{{ label }}</div>
    <p>{{ text === "" || text == null ? "—" : text }}</p>
  </div>
  <el-form-item v-else class="field" :label="label" :required="required">
    <slot />
  </el-form-item>
</template>

<style scoped>
.field {
  margin: 0;
  min-width: 0;
}
.field :deep(.el-input-number) {
  width: 100%;
}
.field :deep(.el-input-number .el-input__inner) {
  text-align: left;
}
.p-form-fields .field {
  display: block;
}
.p-form-fields .field :deep(.el-form-item__label) {
  height: auto;
  line-height: 20px;
  padding: 0;
  margin-bottom: var(--space-2);
}
.field-value {
  min-width: 0;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.field-value p {
  margin-top: 6px;
  font-size: var(--font-size-md);
  color: var(--text);
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
