<template>
  <component
    :is="componentType"
    :model-value="props.modelValue"
    v-bind="componentProps"
    :title="heading"
    append-to-body
    :show-close="false"
    class="p-dialog-custom"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #header="{ titleId }">
      <div class="dialog-header">
        <h2 :id="titleId">{{ heading }}</h2>
        <div class="dialog-header-btn-group">
          <button type="button" class="dialog-header-btn" :aria-label="isFullscreen ? '退出全屏' : '全屏'"
            :aria-pressed="isFullscreen" @click="toggleFullscreen">
            <p-icon name="el-icon-FullScreen" />
          </button>
          <button type="button" class="dialog-header-btn" aria-label="关闭" @click="close">
            <p-icon name="el-icon-Close" size="20" />
          </button>
        </div>
      </div>
    </template>
    <slot />
    <template #footer>
      <slot name="footer">
        <template v-if="mode">
          <el-button @click="close">{{ mode === 'view' ? '关闭' : '取消' }}</el-button>
          <el-button v-if="mode !== 'view'" type="primary" @click="emit('save')">保存</el-button>
        </template>
      </slot>
    </template>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { ElDialog, ElDrawer } from "element-plus";
import pIcon from "../p-icon/index.vue";

const props = defineProps({
  type: {
    type: String,
    default: "box",
    validator: (value: string) => ["box", "drawer"].includes(value),
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "",
  },
  mode: String,
  width: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue", "save"]);

const close = () => emit("update:modelValue", false);
const heading = computed(() => {
  if (props.mode === "add") return `新增${props.title}`;
  if (props.mode === "edit") return `编辑${props.title}`;
  return props.mode === "view" ? `${props.title}详情` : props.title;
});
const isFullscreen = ref(false);

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
};

// 关闭弹窗后重置全屏状态，避免下次打开残留全屏态
watch(
  () => props.modelValue,
  (val) => {
    if (!val) {
      isFullscreen.value = false;
    }
  },
);

const componentType = computed(() => {
  return props.type === "box" ? ElDialog : ElDrawer;
});

const componentProps = computed(() => {
  const obj: Record<string, string | boolean> = {};
  if (props.type === "box") {
    obj.width = isFullscreen.value ? "100%" : `min(${props.width || "500px"}, 100%)`;
    obj.fullscreen = isFullscreen.value;
  } else {
    obj.size = isFullscreen.value ? "100%" : `min(${props.width || "520px"}, 100%)`;
  }
  return obj;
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
  --el-dialog-border-radius: var(--radius-lg);

  .el-drawer__header {
    margin-bottom: 0;
  }
  .el-drawer__footer { border-top: 1px solid var(--c-border); padding: 12px 20px; }
  .el-drawer__body {
    min-height: 0;
    padding: 20px;
  }
  .el-dialog__header {
    padding-bottom: 0;
  }
}
</style>
