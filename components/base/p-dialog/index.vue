<template>
  <el-drawer
    v-model="open"
    :size="isFullscreen ? '100%' : 'min(520px, 100%)'"
    @closed="isFullscreen = false"
    :title="heading"
    append-to-body
    :show-close="false"
    class="p-dialog-custom"
    destroy-on-close
  >
    <template #header="{ titleId }">
      <div class="dialog-header">
        <h2 :id="titleId">{{ heading }}</h2>
        <div class="dialog-header-btn-group">
          <button type="button" class="dialog-header-btn" :aria-label="isFullscreen ? '退出全屏' : '全屏'"
            :aria-pressed="isFullscreen" @click="isFullscreen = !isFullscreen">
            <p-icon name="FullScreen" />
          </button>
          <button type="button" class="dialog-header-btn" aria-label="关闭" @click="open = false">
            <p-icon name="Close" size="20" />
          </button>
        </div>
      </div>
    </template>
    <slot />
    <template #footer>
      <el-button @click="open = false">{{ mode === 'view' ? '关闭' : '取消' }}</el-button>
      <el-button v-if="mode !== 'view'" type="primary" :loading="saving"
        :disabled="saveDisabled" @click="emit('save')">保存</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import pIcon from "../p-icon/index.vue";

const open = defineModel<boolean>({ required: true });
const props = defineProps<{
  title: string;
  mode: "add" | "edit" | "view";
  saving?: boolean;
  saveDisabled?: boolean;
}>();
const emit = defineEmits<{ save: [] }>();
const isFullscreen = ref(false);
const heading = computed(() => {
  if (props.mode === "add") return `新增${props.title}`;
  if (props.mode === "edit") return `编辑${props.title}`;
  return `${props.title}详情`;
});
</script>

<style scoped lang="scss">
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--c-border);
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--c-text);
}

.dialog-header h2 { margin: 0; font: inherit; }

.dialog-header-btn-group {
  display: flex;
  align-items: center;
}

.dialog-header-btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  background: transparent;
  border: 0;
  cursor: pointer;
  margin-left: var(--space-3);
  color: var(--c-text2);
  border-radius: var(--radius-sm);
  transition: color 0.15s;

  &:hover {
    color: var(--c-text3);
    background: var(--c-menu-hover-bg);
  }
}
</style>

<style lang="scss">
.p-dialog-custom {
  .el-drawer__header {
    margin-bottom: 0;
  }
  .el-drawer__footer { border-top: 1px solid var(--c-border); padding: 12px 20px; }
  .el-drawer__body {
    min-height: 0;
    padding: 20px;
  }
}
</style>
