<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getPermissionList, deletePermissions, createPermission, updatePermission } from "@/api/permission";
import type { PermissionItem, PermissionListParams } from "@/api/permission";
import {
  pTable,
  pSearch,
  pTitle,
  pDialog,
  pItem,
} from "@Pcomponents";
import Detail from "./components/detail.vue";
import { structure } from "@Passets/utils/array";
import type { TreeNode } from "@Passets/utils/array";
import { apps, groupApps } from "@Passets/constants/apps";

const typeOptions = [
  { label: "分组", value: "group" },
  { label: "菜单", value: "menu" },
  { label: "按钮", value: "button" },
];
const typeLabelMap: Record<string, string> = { group: "分组", menu: "菜单", button: "按钮" };
const typeTagMap: Record<string, string> = { group: "info", menu: "primary", button: "warning" };

/** 权限管理左侧应用树节点（分组只用于展示） */
interface AppTreeNode {
  label: string;
  value: string;
  type: "group" | "app";
  children?: AppTreeNode[];
}

const searchValue = ref<{ name?: string; type?: string }>({});
const tableData = ref<TreeNode<PermissionItem>[]>([]);
const detailType = ref("");
const detailId = ref<number>(0);
const isDetail = ref(false);
const detailRef = ref<InstanceType<typeof Detail> | null>(null);
const currentNode = ref(apps[0]?.appKey ?? "");
const data: AppTreeNode[] = Array.from(groupApps(apps), ([group, entries]) => ({
  label: group,
  value: `group_${group}`,
  type: "group",
  children: entries.map(app => ({ label: app.name, value: app.appKey, type: "app" })),
}));

onBeforeMount(() => {
  if (currentNode.value) initTable();
});
const toReset = () => {
  searchValue.value = {};
  initTable();
};
const initTable = () => {
  const params: PermissionListParams = {
    ...searchValue.value,
  };
  if (currentNode.value && !currentNode.value.startsWith("group_")) {
    params.appKey = currentNode.value;
  }
  tableData.value = [];
  getPermissionList(params)
    .then((res) => {
      if (res && res.code === 200) {
        tableData.value = structure(res.data, "groupId");
      } else {
        ElMessage.error(res?.msg || "操作异常");
      }
    });
};
const handleView = (row: PermissionItem) => {
  detailType.value = "view";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleEdit = (row: PermissionItem) => {
  detailType.value = "edit";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleDelete = (row: PermissionItem) => {
  ElMessageBox.confirm("确认删除吗?", "提示", {
    type: "warning",
  })
    .then(() => {
      deletePermissions([row.id])
        .then((res) => {
          if (res && res.code === 200) {
            initTable();
            ElMessage.success("操作成功");
          } else {
            ElMessage.error(res?.msg || "操作异常");
          }
        });
    })
    .catch(() => {});
};
const handleAdd = () => {
  if (!currentNode.value || currentNode.value?.startsWith("group_")) {
    ElMessage.error("请先选择应用");
    return;
  }
  detailType.value = "add";
  detailId.value = 0;
  isDetail.value = true;
};
const handleSave = () => {
  const detailInfo = detailRef.value?.getFormValue();
  if (!detailInfo) return;
  const save = detailType.value == "add" ? createPermission : updatePermission;
  save(detailInfo).then((res) => {
      if (res && res.code === 200) {
        initTable();
        ElMessage.success("操作成功");
        isDetail.value = false;
      } else {
        ElMessage.error(res?.msg || "操作异常");
      }
    });
};
const handleNodeClick = (data: AppTreeNode) => {
  currentNode.value = data.value;
  if (data.type == "app") {
    initTable();
  } else {
    tableData.value = [];
  }
};
</script>

<template>
  <div class="p-list-page">
    <p-title title="权限管理">
      <el-button type="primary" @click="handleAdd()">新增权限</el-button>
    </p-title>

    <div class="content">
      <div class="app-tree">
        <el-tree
          style="margin-top: 10px"
          :data="data"
          node-key="value"
          highlight-current
          default-expand-all
          @node-click="handleNodeClick"
          :current-node-key="currentNode"
        />
      </div>
      <div class="permission-list">
        <p-search @search="initTable" @reset="toReset">
          <p-item label="名称">
            <el-input v-model="searchValue.name" placeholder="请输入名称" />
          </p-item>
          <p-item label="类型">
            <el-select v-model="searchValue.type" placeholder="请选择类型" clearable>
              <el-option
                v-for="item in typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </p-item>
        </p-search>

        <p-table :data="tableData" row-key="id">
          <template #column>
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="type" label="类型" width="90">
              <template #default="{ row }">
                <el-tag :type="typeTagMap[row.type]">{{ typeLabelMap[row.type] }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="key" label="权限Key" />
            <el-table-column prop="remark" label="备注" />
            <el-table-column
              prop="operation"
              label="操作"
              fixed="right"
              width="138"
            >
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleView(row)"
                >
                  查看
                </el-button>
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleEdit(row)"
                >
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="handleDelete(row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </template>
        </p-table>
      </div>
    </div>

    <p-dialog v-model="isDetail" type="drawer" title="权限" :mode="detailType" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`"
        ref="detailRef"
        :type="detailType"
        :id="detailId"
        :appKey="currentNode"
       />
    </p-dialog>
  </div>
</template>
<style scoped>
.content { display: flex; flex: 1; gap: 16px; min-height: 0; }
.app-tree { width: clamp(140px, 16%, 200px); overflow: auto; border-right: 1px solid var(--c-border); }
.permission-list { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--space-3); }
</style>
