<script setup lang="ts">
import { ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getPersonList, deletePersons, createPerson, updatePerson } from "@/api/person";
import type { PersonItem, PersonListParams } from "@/api/person";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import { usePagedList } from "@Passets/composables/usePagedList";
import { booleanOptions, sexOptions, getOptionLabel } from "@/constants/options";
import Detail from "./components/detail.vue";

const searchValue = ref<Omit<PersonListParams, "pageNumber" | "pageSize">>({});
const { tableData, pagination, loading, initTable, tablePaginationChange, toSearch } =
  usePagedList(page => getPersonList({ ...searchValue.value, ...page }));
const isDetail = ref(false);
const detailType = ref("");
const detailId = ref(0);
const detailRef = ref<InstanceType<typeof Detail>>();

const toReset = () => {
  searchValue.value = {};
  toSearch();
};
const handleAdd = () => {
  detailType.value = "add";
  detailId.value = 0;
  isDetail.value = true;
};
const handleView = (row: PersonItem) => {
  detailType.value = "view";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleEdit = (row: PersonItem) => {
  detailType.value = "edit";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleDelete = async (row: PersonItem) => {
  const confirmed = await ElMessageBox.confirm("确认删除吗?", "提示", { type: "warning" }).catch(() => false);
  if (!confirmed) return;
  const res = await deletePersons([row.id]);
  if (res.code !== 200) return ElMessage.error(res.msg || "操作异常");
  ElMessage.success("删除成功");
  initTable();
};
const handleSave = async () => {
  const info = detailRef.value?.getFormValue();
  if (!info) return;
  const save = detailType.value === "add" ? createPerson : updatePerson;
  const res = await save(info);
  if (res.code !== 200) return ElMessage.error(res.msg || "操作异常");
  ElMessage.success("保存成功");
  isDetail.value = false;
  initTable();
};
</script>

<template>
  <div class="p-list-page">
    <p-title title="用户列表">
      <el-button type="primary" @click="handleAdd">新增用户</el-button>
    </p-title>
    <p-search compact @search="toSearch" @reset="toReset">
      <p-item label="姓名">
        <el-input v-model="searchValue.name" placeholder="请输入姓名" />
      </p-item>
      <p-item label="年龄">
        <el-input-number
          v-model="searchValue.age"
          :controls="false"
          placeholder="请输入年龄"
        />
      </p-item>
      <p-item label="性别">
        <el-select v-model="searchValue.sex" placeholder="请选择性别">
          <el-option
            v-for="item in sexOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p-item>
      <p-item label="是否健康">
        <el-select v-model="searchValue.isHealthy" placeholder="请选择">
          <el-option
            v-for="item in booleanOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p-item>
    </p-search>
    <p-table fill-height :data="tableData" :pagination="pagination" :loading="loading"
      @paginationChange="tablePaginationChange">
      <template #column>
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="age" label="年龄" />
        <el-table-column prop="sex" label="性别">
          <template #default="{ row }">{{ getOptionLabel(sexOptions, row.sex) }}</template>
        </el-table-column>
        <el-table-column prop="ethnic" label="民族" />
        <el-table-column prop="isHealthy" label="是否健康" />
        <el-table-column label="操作" fixed="right" width="138">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" size="small" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </template>
    </p-table>
    <p-dialog v-model="isDetail" type="drawer" title="用户" :mode="detailType" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
