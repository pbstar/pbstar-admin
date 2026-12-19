<script setup lang="ts">
import { EditPen } from "@element-plus/icons-vue";
import { onBeforeUnmount, ref, shallowRef } from "vue";
import { Editor, Toolbar } from "@wangeditor-next/editor-for-vue";
import type { IDomEditor } from "@wangeditor-next/editor";
import "@wangeditor-next/editor/dist/css/style.css";
import { PTitle } from "@Pcomponents";

const editor = shallowRef<IDomEditor>();
const html = ref("<p>在这里输入正文。</p>");
onBeforeUnmount(() => editor.value?.destroy());
</script>

<template>
  <div class="p-page">
    <p-title title="富文本编辑器" :icon="EditPen" />
    <div class="editor">
      <Toolbar class="toolbar" :editor="editor" />
      <Editor class="body" v-model="html" @onCreated="editor = $event" />
    </div>
  </div>
</template>

<style scoped>
.p-page {
  height: 100%;
}
.editor {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
.toolbar {
  border-bottom: 1px solid var(--border);
}
.body {
  flex: 1;
  min-height: 0;
  overflow-y: hidden;
}
</style>
