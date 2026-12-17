<script setup lang="ts">
defineProps<{
  label?: string;
  showText?: boolean;
  text?: string | number;
  isRequired?: boolean;
  isTextWrap?: boolean;
  labelWidth?: string;
}>();
</script>

<template>
  <div class="item">
    <div v-if="label" class="label" :style="{ '--label-width': labelWidth }">
      <span v-if="isRequired" class="required">*</span>
      <el-tooltip :disabled="label.length <= 8" :content="label" placement="bottom">
        <span class="label-text">{{ label }}</span>
      </el-tooltip>
    </div>
    <div class="value">
      <div v-if="showText" class="text" :class="{ wrap: isTextWrap }">{{ text }}</div>
      <div v-else class="input"><slot /></div>
      <div v-if="$slots.right" class="right"><slot name="right" /></div>
      <div v-if="$slots.bottom" class="tip"><slot name="bottom" /></div>
    </div>
  </div>
</template>

<style scoped>
.item {
  width: var(--field-width, auto);
  display: flex;
  flex-direction: var(--field-direction, row);
  gap: var(--field-gap, 0);
}
.label {
  width: var(--field-label-width, var(--label-width, 100px));
  height: var(--field-label-height, 30px);
  line-height: 16px;
  margin-right: var(--space-2);
  flex-shrink: 0;
  font-size: var(--font-size-md);
  color: var(--c-text2);
  display: flex;
  align-items: center;
  justify-content: var(--field-label-align, flex-end);
}
.required { margin-right: 4px; color: var(--el-color-danger); }
.label-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.value {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.input, .text { min-width: 0; flex: 1; }
.text {
  padding: 0 var(--space-2);
  min-height: 30px;
  line-height: 30px;
  color: var(--c-text);
  background: var(--c-bg-box);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  white-space: nowrap;
}
.wrap { padding-block: 5px; line-height: 20px; white-space: normal; word-break: break-word; }
.right { margin-left: 6px; }
.tip { width: 100%; margin-top: 4px; }
</style>
