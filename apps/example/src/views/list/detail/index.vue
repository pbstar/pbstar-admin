<script setup lang="ts">
import { ElButton, ElEmpty } from "element-plus";
import { ArrowLeft, User } from "@element-plus/icons-vue";
import { PTitle } from "@Pcomponents";
import type { PageQuery } from "@Passets/types/page";
import Detail from "../detail.vue";

const { query } = defineProps<{ query?: PageQuery }>();
const { hasPermission, openPage } = window.$wujie!.props;
const id = typeof query?.id === "string" ? Number(query.id) : 0;
</script>

<template>
  <div class="p-page">
    <p-title title="用户详情" :icon="User">
      <el-button
        v-if="hasPermission('example_list')"
        :icon="ArrowLeft"
        @click="openPage({ path: '/list' })"
        >返回列表</el-button
      >
    </p-title>
    <Detail v-if="Number.isSafeInteger(id) && id > 0" type="view" :id="id" />
    <el-empty v-else description="用户 ID 无效" />
  </div>
</template>

<style scoped>
.p-form-fields {
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--background);
  gap: var(--space-5);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 118px), 1fr));
}
</style>
