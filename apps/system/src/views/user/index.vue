<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getUserList, deleteUsers, createUser, updateUser } from "@/api/user";
import type { UserItem } from "@/api/user";
import { getAllRoles } from "@/api/role";
import type { RoleOption } from "@/api/role";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import { usePagedList } from "@Passets/composables/usePagedList";
import Detail from "./components/detail.vue";

const searchValue = ref<{ name?: string; username?: string; role?: string }>({});
const roleOptions = ref<{ label: string; value: string }[]>([]);
const { tableData, pagination, loading, initTable, tablePaginationChange, toSearch } =
  usePagedList(page => getUserList({ ...searchValue.value, ...page }));
const detailType = ref("");
const detailId = ref<number>(0);
const isDetail = ref(false);
const detailRef = ref<InstanceType<typeof Detail> | null>(null);

onMounted(() => {
  getRoleList();
});

const toReset = () => {
  searchValue.value = {};
  toSearch();
};
const getRoleList = () => {
  getAllRoles()
    .then((res) => {
      if (res.code === 200 && res.data) {
        roleOptions.value = res.data.map((item: RoleOption) => {
          return {
            label: item.name,
            value: item.role_key,
          };
        });
      } else {
        ElMessage.error(res.msg || "获取角色列表失败");
      }
    });
};

const getRoleLabel = (roleKey: string) => {
  const role = roleOptions.value.find((item) => item.value === roleKey);
  return role ? role.label : roleKey;
};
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
const handleDelete = (row: UserItem) => {
  ElMessageBox.confirm("确认删除吗?", "提示", {
    type: "warning",
  })
    .then(() => {
      deleteUsers([row.id])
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
  const save = detailType.value == "add" ? createUser : updateUser;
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
    <p-title title="用户管理">
      <el-button v-permission="'user_add'" type="primary" @click="handleAdd()">新增用户</el-button>
    </p-title>

    <p-search compact @search="toSearch" @reset="toReset">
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
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p-item>
    </p-search>

    <p-table
      fill-height
      :data="tableData"
      :pagination="pagination"
      :loading="loading"
      @paginationChange="tablePaginationChange"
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
          prop="operation"
          label="操作"
          fixed="right"
          width="138"
        >
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">
              查看
            </el-button>
            <el-button type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.id != 1"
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

    <p-dialog v-model="isDetail" type="drawer" title="用户" :mode="detailType" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
