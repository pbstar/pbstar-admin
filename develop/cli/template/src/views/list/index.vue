<script setup lang="ts">
import { ElEmpty } from "element-plus";
import { Tickets } from "@element-plus/icons-vue";
import { PTitle } from "@Pcomponents";
</script>

<template>
  <div class="p-page">
    <p-title title="列表" :icon="Tickets" />
    <el-empty description="暂无数据" />
  </div>
</template>
