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
  --el-dialog-width: var(--overlay-width);
  max-width: calc(100% - var(--space-6));
  max-height: calc(100% - var(--space-6));
}
</style>
