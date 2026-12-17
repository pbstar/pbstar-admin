<template>
  <div class="p-list-page">
    <p-title title="Markdown编辑器" />
    <MdEditor
      v-model="text"
      :footers="[]"
      :toolbarsExclude="['github']"
    />
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { MdEditor } from "md-editor-v3";
import "md-editor-v3/lib/style.css";
import { pTitle } from "@Pcomponents";
const text = ref("## hello world");
</script>
