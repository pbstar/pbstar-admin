<script setup lang="ts">
import {
  ElButton,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElSelect,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { computed, onBeforeMount, ref, useTemplateRef } from "vue";
import {
  getPermissionList,
  deletePermissions,
  createPermission,
  updatePermission,
  type PermissionItem,
  type PermissionListParams,
} from "@/api/permission";
import { PTable, PSearch, PTitle, PDrawer, PItem } from "@Pcomponents";
import { useTableRequest } from "@Pcomponents/p-table/useTableRequest";
import { permissionTypes } from "@/constants/permission";
import Detail from "./detail.vue";
import { permissionRows, type PermissionRow } from "@/utils/permission";
import { apps } from "@Papps/manifest";

const Column = ElTableColumn<PermissionRow>;

const detailTitles: Record<string, string> = {
  add: "新增权限",
  edit: "编辑权限",
  view: "权限详情",
};
const detailType = ref("add");
const detailId = ref(0);
const detailOpen = ref(false);
const saving = ref(false);
const detailRef = useTemplateRef("detailRef");

const filters = ref<PermissionListParams>({});
const appKey = ref(apps[0]?.appKey ?? "");
let submitted: PermissionListParams = {};
const { data, loading, error, reload } = useTableRequest(
  () => getPermissionList({ ...submitted, appKey: appKey.value }),
  [],
);
const tableData = computed(() => permissionRows(data.value));

onBeforeMount(reload);

function search() {
  submitted = { ...filters.value };
  reload();
}

function reset() {
  filters.value = {};
  search();
}

function openDetail(mode: string, id = 0) {
  detailType.value = mode;
  detailId.value = id;
  detailOpen.value = true;
}

async function handleDelete(row: PermissionItem) {
  const message = `确定删除「${row.name}」吗？`;
  const confirmed = await ElMessageBox.confirm(message, "确认删除", {
    type: "warning",
    confirmButtonText: "删除",
    confirmButtonType: "danger",
  }).catch(() => false);
  if (!confirmed) return;
  const res = await deletePermissions([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  reload();
}

async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready) return;
  const info = form.getFormValue();
  if (!info) return;
  const save = detailType.value === "add" ? createPermission : updatePermission;
  saving.value = true;
  const res = await save(info).catch(() => null);
  saving.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "保存失败");
  ElMessage.success("保存成功");
  detailOpen.value = false;
  reload();
}
</script>

<template>
  <div class="p-list-page">
    <p-title title="权限管理" icon="Menu">
      <el-button
        type="primary"
        :icon="Plus"
        :disabled="!appKey"
        @click="openDetail('add')"
        >新增权限</el-button
      >
    </p-title>
    <p-search :loading="loading" @search="search" @reset="reset">
      <p-item label="应用">
        <el-select
          v-model="appKey"
          @change="search"
          :options="apps"
          :props="{ label: 'name', value: 'appKey' }"
        />
      </p-item>
      <p-item label="名称">
        <el-input v-model="filters.name" placeholder="请输入名称" clearable />
      </p-item>
      <p-item label="类型">
        <el-select v-model="filters.type" placeholder="请选择类型" clearable>
          <el-option
            v-for="(item, value) in permissionTypes"
            :key="value"
            :label="item.label"
            :value="value"
          />
        </el-select>
      </p-item>
    </p-search>

    <p-table
      :data="tableData"
      :show-index="false"
      row-key="id"
      :loading="loading"
      :error="error"
      @retry="reload"
    >
      <Column prop="name" label="名称" min-width="130" />
      <Column prop="type" label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="permissionTypes[row.type].tag" size="small">{{
            permissionTypes[row.type].label
          }}</el-tag>
        </template>
      </Column>
      <Column prop="key" label="权限标识" min-width="114" />
      <Column prop="remark" label="备注" />
      <Column label="操作" fixed="right" width="138">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail('view', row.id)"
            >查看</el-button
          >
          <el-button link type="primary" @click="openDetail('edit', row.id)"
            >编辑</el-button
          >
          <el-button link type="danger" @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </Column>
    </p-table>
    <p-drawer v-model="detailOpen" :title="detailTitles[detailType]">
      <Detail
        :key="`${detailType}-${detailId}`"
        ref="detailRef"
        :type="detailType"
        :id="detailId"
        :app-key="appKey"
      />
      <template #footer>
        <el-button @click="detailOpen = false">{{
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
