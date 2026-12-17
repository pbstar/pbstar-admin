<script setup lang="ts">
import { shallowRef, watch, computed, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getRoleList, deleteRoles, createRole, updateRole } from "@/api/role";
import type { RoleItem } from "@/api/role";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import useSharedStore from "@Passets/stores/shared";
import { hasPermission } from "@Passets/utils/permission";
import Detail from "./components/detail.vue";

const shared = useSharedStore();
// 角色查看沿用菜单权限，只有编辑、删除需要额外授权。
const actionCount = computed(() => 1 + ["role_edit", "role_delete"]
  .filter(key => hasPermission(key, shared.userInfo?.permissions)).length);
const searchValue = ref<{ name?: string; key?: string }>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = shallowRef<RoleItem[]>([]);
const loading = ref(false);
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  try {
    const res = await getRoleList({
      ...searchValue.value, pageNumber: pageNumber.value, pageSize: pageSize.value,
    });
    if (id !== sequence) return;
    if (res.code !== 200) {
      tableData.value = [];
      return ElMessage.error(res.msg || "查询失败");
    }
    tableData.value = res.data.list;
    total.value = res.data.total;
  } catch {
    if (id === sequence) tableData.value = [];
  } finally {
    if (id === sequence) loading.value = false;
  }
}

// 调整每页条数可能同时修正页码，合并为一次查询。
watch([pageNumber, pageSize], initTable, { immediate: true });
function toSearch() {
  if (pageNumber.value === 1) initTable();
  else pageNumber.value = 1;
}

const detailType = ref("");
const detailId = ref<number>(0);
const isDetail = ref(false);
const detailRef = ref<InstanceType<typeof Detail> | null>(null);

const toReset = () => {
  searchValue.value = {};
  toSearch();
};
const handleView = (row: RoleItem) => {
  detailType.value = "view";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleEdit = (row: RoleItem) => {
  detailType.value = "edit";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleDelete = (row: RoleItem) => {
  ElMessageBox.confirm("确认删除吗?", "提示", {
    type: "warning",
  })
    .then(() => {
      deleteRoles([row.id])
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
  detailType.value = "add";
  detailId.value = 0;
  isDetail.value = true;
};
const handleSave = () => {
  const detailInfo = detailRef.value?.getFormValue();
  if (!detailInfo) return;
  const save = detailType.value == "add" ? createRole : updateRole;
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
</script>

<template>
  <div class="p-list-page">
    <p-title title="角色管理">
      <el-button v-permission="'role_add'" type="primary" @click="handleAdd()">新增角色</el-button>
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="角色名称">
        <el-input v-model="searchValue.name" placeholder="请输入角色名称" />
      </p-item>
      <p-item label="角色Key">
        <el-input v-model="searchValue.key" placeholder="请输入角色Key" />
      </p-item>
    </p-search>

    <p-table
      :data="tableData"
      :index-offset="(pageNumber - 1) * pageSize"
      :loading="loading"
    >
      <template #column>
        <el-table-column prop="name" label="角色名称" />
        <el-table-column prop="key" label="角色Key" />
        <el-table-column prop="permissions" label="权限" show-overflow-tooltip />
        <el-table-column
          prop="operation"
          label="操作"
          fixed="right"
          :width="24 + 38 * actionCount"
        >
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">
              查看
            </el-button>
            <el-button v-permission="'role_edit'" type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.id !== 1"
              v-permission="'role_delete'"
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
    <el-pagination
      class="pagination"
      v-model:current-page="pageNumber"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    />

    <p-dialog v-model="isDetail" type="drawer" title="角色" :mode="detailType" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
