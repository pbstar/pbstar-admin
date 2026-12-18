<script setup lang="ts">
import { pTitle } from "@Pcomponents";
import Detail from "../detail.vue";

const { query } = defineProps<{ query?: PageQuery }>();
const { can, openPage } = window.$wujie!.props;
const id = typeof query?.id === "string" ? Number(query.id) : 0;
</script>

<template>
  <div class="p-list-page">
    <p-title title="用户详情">
      <el-button v-if="can('example_list')" @click="openPage('/list')">返回列表</el-button>
    </p-title>
    <Detail v-if="Number.isSafeInteger(id) && id > 0" type="view" :id="id" />
    <el-empty v-else description="用户 ID 无效" />
  </div>
</template>

<style scoped>
.p-form-fields { grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
</style>
