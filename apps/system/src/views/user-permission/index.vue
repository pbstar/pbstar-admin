<script setup lang="ts">
import {
  ElButton,
  ElEmpty,
  ElInput,
  ElPagination,
  ElTag,
  vLoading,
} from "element-plus";
import { User } from "@element-plus/icons-vue";
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";
import { PItem, PSearch, PTitle } from "@Pcomponents";
import { apps } from "@Passets/constants/apps";
import type { PageQuery, PageResult } from "@Passets/types/page";
import {
  getUserPermissions,
  type PermissionFilters,
  type UserPermissions,
} from "@/api/user-permission";

const { query } = defineProps<{ query?: PageQuery }>();
const { emitEvent, onEvent, isDrawer } = window.$wujie!.props;
const appNames = new Map(apps.map((app) => [app.appKey, app.name]));
const form = ref<PermissionFilters>({
  name: typeof query?.name === "string" ? query.name : "",
  username: typeof query?.username === "string" ? query.username : "",
});
const filters = shallowRef<PermissionFilters>();
const pageNumber = ref(1);
const pageSize = 10;
const page = shallowRef<PageResult<UserPermissions>>({ list: [], total: 0 });
const loading = ref(false);
const error = ref("");

function search() {
  const name = form.value.name?.trim();
  const username = form.value.username?.trim();
  pageNumber.value = 1;
  filters.value = name || username ? { name, username } : undefined;
}

function reset(username = "") {
  form.value = { username };
  search();
}

async function load() {
  if (!filters.value) {
    page.value = { list: [], total: 0 };
    error.value = "";
    loading.value = false;
    return;
  }
  loading.value = true;
  const res = await getUserPermissions({
    ...filters.value,
    pageNumber: pageNumber.value,
    pageSize,
  }).catch(() => null);
  loading.value = false;
  error.value = res?.code === 200 ? "" : res?.msg || "查询失败";
  page.value = res?.code === 200 ? res.data : { list: [], total: 0 };
}

watch([pageNumber, filters], load);
if (query) search();

if (isDrawer) {
  const stop = onEvent("system:user-viewed", (username) => {
    if (typeof username === "string") reset(username);
  });
  onBeforeUnmount(stop);
  // 详情可能已打开，先订阅再请求当前账号。
  emitEvent("system:permission-query-ready");
}
</script>

<template>
  <div class="p-list-page">
    <p-title v-if="!isDrawer" title="用户权限查询" :icon="User" />
    <p-search @search="search" @reset="reset()">
      <p-item label="姓名">
        <el-input v-model.trim="form.name" placeholder="请输入姓名" clearable />
      </p-item>
      <p-item label="账号">
        <el-input
          v-model.trim="form.username"
          placeholder="请输入完整账号"
          clearable
        />
      </p-item>
    </p-search>
    <el-empty v-if="!filters" description="请输入姓名或账号查询权限" />
    <section v-else v-loading="loading" aria-label="用户权限列表">
      <el-empty v-if="error" :description="error">
        <el-button @click="load">重试</el-button>
      </el-empty>
      <el-empty
        v-else-if="!loading && !page.total"
        description="未找到匹配的用户"
      />
      <article v-for="user in page.list" :key="user.username">
        <header>
          <strong>{{ user.name }}</strong>
          <span>{{ user.username }}</span>
          <el-tag size="small">{{ user.roleName }}</el-tag>
        </header>
        <table v-if="user.groups.length">
          <thead>
            <tr>
              <th>应用</th>
              <th>分组</th>
              <th>菜单</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="group in user.groups" :key="group.id">
              <td>{{ appNames.get(group.appKey) ?? group.appKey }}</td>
              <td>{{ group.name }}</td>
              <td>{{ group.menus.join("、") || "—" }}</td>
              <td>{{ group.buttons.join("、") || "—" }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else>暂无菜单或操作权限</p>
      </article>
    </section>
    <el-pagination
      v-if="filters"
      hide-on-single-page
      v-model:current-page="pageNumber"
      :page-size="pageSize"
      layout="total, prev, pager, next"
      :total="page.total"
    />
  </div>
</template>

<style scoped>
section {
  flex: 1;
  overflow: auto;
  font-size: var(--font-size-md);
}
article {
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  overflow-wrap: anywhere;
}
article + article {
  margin-top: var(--space-4);
}
header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--table-header);
}
header > span:first-of-type,
th,
p {
  color: var(--text-secondary);
}
table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: left;
}
th,
td,
p {
  padding: var(--space-2) var(--space-3);
  line-height: 1.6;
}
td {
  border-top: 1px solid var(--border-light);
}
</style>
