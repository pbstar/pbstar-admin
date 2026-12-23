<script setup lang="ts">
import {
  ElAvatar,
  ElButton,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElSelect,
  ElTableColumn,
} from "element-plus";
import { Plus, User } from "@element-plus/icons-vue";
import { computed, onBeforeMount, ref, shallowRef, watch } from "vue";
import {
  getUserList,
  createUser,
  updateUser,
  deleteUsers,
  type UserItem,
  type UserFilters,
} from "@/api/user";
import { getAllRoles, type RoleOption } from "@/api/role";
import { PTable, PSearch, PTitle, PDrawer, PItem } from "@Pcomponents";
import type { PageResult } from "@Passets/types/page";
import Detail from "./detail.vue";

const Column = ElTableColumn<UserItem>;
const { hasPermission } = window.$wujie!.props;
const roles = shallowRef<RoleOption[]>([]);
const rolesFailed = ref(false);
const roleNames = computed(
  () => new Map(roles.value.map((role) => [role.key, role.name])),
);
const canView = hasPermission("user_view");
const canEdit = hasPermission("user_edit");
const canDelete = hasPermission("user_delete");
const detailTitles = { add: "新增用户", edit: "编辑用户", view: "用户详情" };
const detailType = ref<keyof typeof detailTitles>("add");
const detailId = ref(0);
const isDetail = ref(false);
const saving = ref(false);
const detailRef = ref<InstanceType<typeof Detail>>();

const searchValue = ref<UserFilters>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const page = shallowRef<PageResult<UserItem>>({ list: [], total: 0 });
const loading = ref(false);
const error = ref("");

async function loadRoles() {
  rolesFailed.value = false;
  const res = await getAllRoles().catch(() => null);
  if (res?.code === 200) roles.value = res.data;
  else rolesFailed.value = true;
}

async function initTable() {
  loading.value = true;
  const res = await getUserList({
    ...searchValue.value,
    pageNumber: pageNumber.value,
    pageSize: pageSize.value,
  }).catch(() => null);
  loading.value = false;
  error.value = res?.code === 200 ? "" : res?.msg || "查询失败";
  page.value = res?.code === 200 ? res.data : { list: [], total: 0 };
}

onBeforeMount(loadRoles);
watch([pageNumber, pageSize], initTable, { immediate: true });

function toSearch() {
  if (pageNumber.value === 1) initTable();
  else pageNumber.value = 1;
}

function toReset() {
  searchValue.value = {};
  toSearch();
}

function openDetail(mode: typeof detailType.value, id = 0) {
  detailType.value = mode;
  detailId.value = id;
  isDetail.value = true;
}

async function handleDelete(row: UserItem) {
  const message = `确定删除「${row.name}」吗？`;
  const confirmed = await ElMessageBox.confirm(message, "确认删除", {
    type: "warning",
    confirmButtonText: "删除",
    confirmButtonType: "danger",
  }).catch(() => false);
  if (!confirmed) return;
  const res = await deleteUsers([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  if (page.value.list.length === 1 && pageNumber.value > 1) pageNumber.value--;
  else initTable();
}

async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready) return;
  const info = form.detailInfo;
  if (!info.name.trim() || !info.username.trim())
    return ElMessage.warning("请填写姓名和账号");
  if (detailType.value === "add" && !info.password)
    return ElMessage.warning("请输入密码");
  if (!info.role) return ElMessage.warning("请选择角色");
  const save = detailType.value === "add" ? createUser : updateUser;
  saving.value = true;
  const res = await save(info).catch(() => null);
  saving.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "保存失败");
  ElMessage.success("保存成功");
  isDetail.value = false;
  initTable();
}
</script>

<template>
  <div class="p-list-page">
    <p-title title="用户管理" :icon="User">
      <el-button
        v-if="hasPermission('user_add')"
        :disabled="!roles.length"
        type="primary"
        :icon="Plus"
        @click="openDetail('add')"
        >新增用户</el-button
      >
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="姓名">
        <el-input
          v-model="searchValue.name"
          placeholder="请输入姓名"
          clearable
        />
      </p-item>
      <p-item label="账号">
        <el-input
          v-model="searchValue.username"
          placeholder="请输入账号"
          clearable
        />
      </p-item>
      <p-item label="角色">
        <el-button v-if="rolesFailed" link type="danger" @click="loadRoles"
          >角色加载失败，点击重试</el-button
        >
        <el-select
          v-else
          v-model="searchValue.role"
          :disabled="!roles.length"
          placeholder="请选择角色"
          clearable
          :options="roles"
          :props="{ label: 'name', value: 'key' }"
        />
      </p-item>
    </p-search>

    <p-table
      :data="page.list"
      :index-offset="(pageNumber - 1) * pageSize"
      :loading="loading"
      :error="error"
      @retry="initTable"
    >
      <Column prop="name" label="姓名" min-width="150">
        <template #default="{ row }">
          <el-avatar :src="row.avatar" :size="22">{{
            row.name.slice(0, 1)
          }}</el-avatar>{{ row.name }}
        </template>
      </Column>
      <Column prop="username" label="账号" />
      <Column prop="role" label="角色">
        <template #default="{ row }">{{
          roleNames.get(row.role) ?? row.role
        }}</template>
      </Column>
      <Column
        v-if="canView || canEdit || canDelete"
        label="操作"
        fixed="right"
        width="138"
      >
        <template #default="{ row }">
          <el-button
            v-if="canView"
            link
            type="primary"
            @click="openDetail('view', row.id)"
            >查看</el-button
          >
          <el-button
            v-if="canEdit"
            link
            type="primary"
            @click="openDetail('edit', row.id)"
            >编辑</el-button
          >
          <el-button
            v-if="row.id !== 1 && canDelete"
            link
            type="danger"
            @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </Column>
    </p-table>
    <el-pagination
      v-if="!error"
      v-model:current-page="pageNumber"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="page.total"
    />

    <p-drawer v-model="isDetail" :title="detailTitles[detailType]">
      <Detail
        :key="`${detailType}-${detailId}`"
        ref="detailRef"
        :type="detailType"
        :id="detailId"
        :roles="roles"
      />
      <template #footer>
        <el-button @click="isDetail = false">{{
          detailType === "view" ? "关闭" : "取消"
        }}</el-button>
        <el-button
          v-if="detailType !== 'view'"
          type="primary"
          :loading="saving"
          :disabled="!detailRef?.ready"
          @click="handleSave"
          >保存</el-button
        >
      </template>
    </p-drawer>
  </div>
</template>
