<template>
  <div class="p-list-page">
    <p-title title="富文本编辑器" />
    <div class="editor">
      <Toolbar
        style="border-bottom: 1px solid #ccc"
        :editor="editorRef"
      />
      <Editor
        style="height: 500px; overflow-y: hidden"
        v-model="valueHtml"
        @onCreated="handleCreated"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef } from "vue";
import { Editor, Toolbar } from "@wangeditor-next/editor-for-vue";
import type { IDomEditor } from "@wangeditor-next/editor";
import "@wangeditor-next/editor/dist/css/style.css";
import { pTitle } from "@Pcomponents";
const editorRef = shallowRef<IDomEditor>();

const valueHtml = ref("<p>hello world</p>");

onBeforeUnmount(() => {
  editorRef.value?.destroy();
});

const handleCreated = (editor: IDomEditor) => {
  editorRef.value = editor;
};
</script>
<style scoped>
.editor { border: 1px solid var(--c-border); overflow: auto; }
</style>
