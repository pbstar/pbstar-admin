<script setup lang="ts">
import { shallowRef, onBeforeMount, onBeforeUnmount, computed, ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getUserList, deleteUsers, createUser, updateUser } from "./api";
import type { UserItem } from "./api";
import { getAllRoles } from "@/modules/role/api";
import type { RoleOption } from "@/modules/role/api";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import useSharedStore from "@Passets/stores/shared";
import { hasPermission } from "@Passets/utils/permission";
import Detail from "./detail.vue";

const shared = useSharedStore();
const actionCount = computed(() => ["user_view", "user_edit", "user_delete"]
  .filter(key => hasPermission(key, shared.userInfo?.permissions)).length);
const searchValue = ref<{ name?: string; username?: string; role?: string }>({});
const roleOptions = ref<RoleOption[]>([]);
const pageNumber = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = shallowRef<UserItem[]>([]);
const loading = ref(false);
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  try {
    const res = await getUserList({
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

onBeforeMount(initTable);
onBeforeUnmount(() => { sequence++; });

// 跨页搜索由分页器在页码更新后触发查询。
function toSearch() {
  if (pageNumber.value === 1) initTable();
  else pageNumber.value = 1;
}

const detailType = ref("");
const detailId = ref<number>(0);
const isDetail = ref(false);
const saving = ref(false);
const detailRef = ref<InstanceType<typeof Detail> | null>(null);

onMounted(async () => {
  const res = await getAllRoles().catch(() => null);
  if (!res) return;
  if (res.code === 200) roleOptions.value = res.data;
  else ElMessage.error(res.msg || "获取角色列表失败");
});

const toReset = () => {
  searchValue.value = {};
  toSearch();
};
const getRoleLabel = (key: string) => roleOptions.value.find(role => role.role_key === key)?.name ?? key;
const handleView = (row: UserItem) => {
  detailType.value = "view";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleEdit = (row: UserItem) => {
  detailType.value = "edit";
  detailId.value = row.id;
  isDetail.value = true;
};
async function handleDelete(row: UserItem) {
  const confirmed = await ElMessageBox.confirm("确认删除吗?", "提示", { type: "warning" }).catch(() => false);
  if (!confirmed) return;
  const res = await deleteUsers([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  initTable();
}
const handleAdd = () => {
  detailType.value = "add";
  detailId.value = 0;
  isDetail.value = true;
};
async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready || !roleOptions.value.length) return;
  const info = form.getFormValue();
  const save = detailType.value === "add" ? createUser : updateUser;
  saving.value = true;
  try {
    const res = await save(info).catch(() => null);
    if (!res) return;
    if (res.code !== 200) return ElMessage.error(res.msg || "保存失败");
    ElMessage.success("保存成功");
    if (detailRef.value === form) isDetail.value = false;
    initTable();
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="p-list-page">
    <p-title title="用户管理">
      <el-button v-permission="'user_add'" type="primary" @click="handleAdd()">新增用户</el-button>
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="姓名">
        <el-input v-model="searchValue.name" placeholder="请输入姓名" />
      </p-item>
      <p-item label="账号">
        <el-input v-model="searchValue.username" placeholder="请输入账号" />
      </p-item>
      <p-item label="角色">
        <el-select v-model="searchValue.role" placeholder="请选择角色">
          <el-option
            v-for="item in roleOptions"
            :key="item.role_key"
            :label="item.name"
            :value="item.role_key"
          />
        </el-select>
      </p-item>
    </p-search>

    <p-table
      :data="tableData"
      :index-offset="(pageNumber - 1) * pageSize"
      :loading="loading"
    >
      <template #column>
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="avatar" label="头像">
          <template #default="{ row }">
            <div style="display: flex">
              <img
                style="width: 26px; height: 26px; border-radius: 50%"
                v-if="row.avatar"
                :src="row.avatar"
                alt=""
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="账号" />
        <el-table-column prop="role" label="角色">
          <template #default="{ row }">
            {{ getRoleLabel(row.role) }}
          </template>
        </el-table-column>
        <el-table-column
          v-if="actionCount"
          prop="operation"
          label="操作"
          fixed="right"
          :width="24 + 38 * actionCount"
        >
          <template #default="{ row }">
            <el-button v-permission="'user_view'" type="primary" size="small" link @click="handleView(row)">
              查看
            </el-button>
            <el-button v-permission="'user_edit'" type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.id !== 1"
              v-permission="'user_delete'"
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
      @change="initTable"
    />

    <p-dialog v-model="isDetail" type="drawer" title="用户" :mode="detailType"
      :saving="saving" :save-disabled="!detailRef?.ready || !roleOptions.length" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" :roles="roleOptions" />
    </p-dialog>
  </div>
</template>
