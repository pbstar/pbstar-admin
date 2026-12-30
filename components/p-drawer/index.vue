<script setup lang="ts">
import { ElDrawer } from "element-plus";
import { ref } from "vue";
import PIcon from "../p-icon/index.vue";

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
    :size="fullscreen ? '100%' : 'min(var(--overlay-width), 100%)'"
    @closed="fullscreen = false"
  >
    <template #header="{ titleId }">
      <h2 :id="titleId">{{ title }}</h2>
      <button
        class="p-drawer-fullscreen"
        type="button"
        :aria-label="fullscreen ? '退出全屏' : '全屏'"
        :aria-pressed="fullscreen"
        @click="fullscreen = !fullscreen"
      >
        <p-icon
          :name="fullscreen ? 'ScaleToOriginal' : 'FullScreen'"
          aria-hidden="true"
        />
      </button>
    </template>
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </el-drawer>
</template>
