<script setup lang="ts">
import { ElDialog } from "element-plus";

const open = defineModel<boolean>({ required: true });
defineProps<{ title: string }>();
</script>

<template>
  <el-dialog
    v-model="open"
    class="p-dialog"
    :title="title"
    align-center
    append-to-body
    destroy-on-close
  >
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </el-dialog>
</template>

<style>
.el-dialog.p-dialog {
  --el-dialog-padding-primary: 0px;
  --el-dialog-border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
}
.p-dialog:not(.is-fullscreen) {
  --el-dialog-width: 520px;
  max-width: calc(100% - 32px);
  max-height: calc(100% - 32px);
}
.p-dialog > .el-dialog__header.show-close {
  padding-right: 52px;
}
.p-dialog .el-dialog__headerbtn {
  top: 6px;
  right: 8px;
}
.p-dialog > .el-dialog__body {
  overflow: auto;
}
</style>
