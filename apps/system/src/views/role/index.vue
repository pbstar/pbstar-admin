<script setup lang="ts">
import {
  ElButton,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElTableColumn,
} from "element-plus";
import { Avatar, Plus } from "@element-plus/icons-vue";
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";
import {
  getRoleList,
  createRole,
  updateRole,
  deleteRoles,
  type RoleItem,
  type RoleFilters,
} from "@/api/role";
import { PTable, PSearch, PTitle, PDrawer, PItem } from "@Pcomponents";
import { can } from "@/permissions";
import type { PageResult } from "@Passets/types/page";
import Detail from "./detail.vue";

const Column = ElTableColumn<RoleItem>;
const actionCount = 1 + ["role_edit", "role_delete"].filter(can).length;
const detailTitles = { add: "新增角色", edit: "编辑角色", view: "角色详情" };
const detailType = ref<keyof typeof detailTitles>("add");
const detailId = ref(0);
const isDetail = ref(false);
const saving = ref(false);
const detailRef = ref<InstanceType<typeof Detail>>();

const searchValue = ref<RoleFilters>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const page = shallowRef<PageResult<RoleItem>>({ list: [], total: 0 });
const loading = ref(false);
const error = ref("");
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  const res = await getRoleList({
    ...searchValue.value,
    pageNumber: pageNumber.value,
    pageSize: pageSize.value,
  }).catch(() => null);
  if (id !== sequence) return;
  loading.value = false;
  error.value = res?.code === 200 ? "" : res?.msg || "查询失败";
  page.value = res?.code === 200 ? res.data : { list: [], total: 0 };
}

watch([pageNumber, pageSize], initTable, { immediate: true });
onBeforeUnmount(() => {
  sequence++;
});

function toSearch() {
  if (pageNumber.value === 1) initTable();
  else pageNumber.value = 1;
}

function toReset() {
  searchValue.value = {};
  toSearch();
}

function permissionSummary(permissions: string) {
  if (permissions === "all") return "全部权限";
  return `${permissions.split(",").filter(Boolean).length} 项权限`;
}

function openDetail(mode: typeof detailType.value, id = 0) {
  detailType.value = mode;
  detailId.value = id;
  isDetail.value = true;
}

async function handleDelete(row: RoleItem) {
  const confirmed = await ElMessageBox.confirm(
    `确定删除「${row.name}」吗？`,
    "确认删除",
    {
      type: "warning",
      confirmButtonText: "删除",
      confirmButtonClass: "el-button--danger",
    },
  ).catch(() => false);
  if (!confirmed) return;
  const res = await deleteRoles([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  if (page.value.list.length === 1 && pageNumber.value > 1) pageNumber.value--;
  else initTable();
}

async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready) return;
  const info = form.getFormValue();
  if (!info.name.trim() || !info.key.trim())
    return ElMessage.warning("请填写角色名称和标识");
  const save = detailType.value === "add" ? createRole : updateRole;
  saving.value = true;
  const res = await save(info).catch(() => null);
  saving.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "保存失败");
  ElMessage.success("保存成功");
  if (detailRef.value === form) isDetail.value = false;
  initTable();
}
</script>

<template>
  <div class="p-list-page">
    <p-title title="角色管理" :icon="Avatar">
      <el-button
        v-if="can('role_add')"
        type="primary"
        :icon="Plus"
        @click="openDetail('add')"
        >新增角色</el-button
      >
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="角色名称">
        <el-input
          v-model="searchValue.name"
          placeholder="请输入角色名称"
          clearable
        />
      </p-item>
      <p-item label="角色标识">
        <el-input
          v-model="searchValue.key"
          placeholder="请输入角色标识"
          clearable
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
      <Column prop="name" label="角色名称" />
      <Column prop="key" label="角色标识" />
      <Column prop="permissions" label="权限">
        <template #default="{ row }">
          {{ permissionSummary(row.permissions) }}
        </template>
      </Column>
      <Column label="操作" fixed="right" :width="24 + 38 * actionCount">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail('view', row.id)"
            >查看</el-button
          >
          <el-button
            v-if="can('role_edit')"
            link
            type="primary"
            @click="openDetail('edit', row.id)"
            >编辑</el-button
          >
          <el-button
            v-if="row.id !== 1 && can('role_delete')"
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
