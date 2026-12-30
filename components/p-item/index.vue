<script setup lang="ts">
import { ElFormItem } from "element-plus";

// 省略 required 时让 ElFormItem 根据表单校验规则判断是否必填。
const { required = undefined } = defineProps<{
  label: string;
  required?: boolean;
  isView?: boolean;
  text?: string | number;
}>();
</script>

<template>
  <div v-if="isView" class="p-item field-value">
    <div>{{ label }}</div>
    <div class="value">
      <slot name="view">
        <p>{{ text === "" || text == null ? "—" : text }}</p>
      </slot>
    </div>
  </div>
  <el-form-item v-else class="p-item" :label="label" :required="required">
    <slot />
  </el-form-item>
</template>

<style scoped>
.p-item {
  display: block;
  margin: 0;
  min-width: 0;
}
.p-item + .p-item {
  margin-top: var(--p-item-spacing, var(--content-spacing));
}
.p-item :deep(.el-form-item__label) {
  height: auto;
  line-height: 20px;
  padding: 0;
  margin-bottom: var(--space-2);
}
.p-item :deep(.el-input-number) {
  width: 100%;
}
.p-item :deep(.el-input-number .el-input__inner) {
  text-align: left;
}
.field-value {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.value {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  font-size: var(--font-size-md);
  color: var(--text);
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.value p {
  white-space: pre-wrap;
}
.value :deep(.el-tag) {
  max-width: 100%;
  height: auto;
  min-height: 24px;
  white-space: normal;
  line-height: 1.5;
}
</style>
