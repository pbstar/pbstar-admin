<script setup lang="ts">
import { ElDrawer, ElIcon } from "element-plus";
import { ref } from "vue";
import { FullScreen, ScaleToOriginal } from "@element-plus/icons-vue";

const open = defineModel<boolean>({ required: true });
defineProps<{ title: string }>();
const fullscreen = ref(false);
</script>

<template>
  <el-drawer
    v-model="open"
    class="p-drawer"
    :title="title"
    append-to-body
    destroy-on-close
    :size="fullscreen ? '100%' : 'min(520px, 100%)'"
    @closed="fullscreen = false"
  >
    <template #header="{ titleId }">
      <h2 :id="titleId">{{ title }}</h2>
      <button
        type="button"
        :aria-label="fullscreen ? '退出全屏' : '全屏'"
        :aria-pressed="fullscreen"
        @click="fullscreen = !fullscreen"
      >
        <el-icon
          ><ScaleToOriginal v-if="fullscreen" /><FullScreen v-else
        /></el-icon>
      </button>
    </template>
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </el-drawer>
</template>

<style>
.p-drawer .el-drawer__header button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  background: transparent;
  cursor: pointer;
}
.p-drawer .el-drawer__header button:hover {
  color: var(--primary);
  background: var(--hover);
}
</style>
