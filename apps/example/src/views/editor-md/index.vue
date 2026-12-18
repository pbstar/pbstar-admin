<script setup lang="ts">
import { Edit } from "@element-plus/icons-vue";
import { ref } from "vue";
import { MdEditor } from "md-editor-v3";
import "md-editor-v3/lib/style.css";
import { PTitle } from "@Pcomponents";

const text = ref("## Markdown 编辑器\n\n在左侧编辑内容，右侧可实时预览。");
</script>

<template>
  <div class="p-page">
    <p-title title="Markdown 编辑器" :icon="Edit" />
    <MdEditor
      class="editor"
      v-model="text"
      :footers="[]"
      :toolbars-exclude="['github']"
    />
  </div>
</template>

<style scoped>
.p-page {
  height: 100%;
}
.editor {
  flex: 1;
  min-height: 0;
  border-color: var(--border);
  border-radius: var(--radius-md);
}
</style>
