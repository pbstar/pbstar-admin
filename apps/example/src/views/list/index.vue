<script setup lang="ts">
import { shallowRef, onBeforeMount, onBeforeUnmount, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getPersonList, deletePersons, createPerson, updatePerson } from "@/api/person";
import type { PersonItem, PersonListParams } from "@/api/person";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import { booleanOptions, sexOptions, getOptionLabel } from "@/constants/options";
import Detail from "./components/detail.vue";

const searchValue = ref<Omit<PersonListParams, "pageNumber" | "pageSize">>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = shallowRef<PersonItem[]>([]);
const loading = ref(false);
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  try {
    const res = await getPersonList({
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

const isDetail = ref(false);
const saving = ref(false);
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
async function handleDelete(row: PersonItem) {
  const confirmed = await ElMessageBox.confirm("确认删除吗?", "提示", { type: "warning" }).catch(() => false);
  if (!confirmed) return;
  const res = await deletePersons([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  initTable();
}
async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready) return;
  const info = form.getFormValue();
  const save = detailType.value === "add" ? createPerson : updatePerson;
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
    <p-title title="用户列表">
      <el-button type="primary" @click="handleAdd">新增用户</el-button>
    </p-title>
    <p-search @search="toSearch" @reset="toReset">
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
    <p-table :data="tableData" :index-offset="(pageNumber - 1) * pageSize" :loading="loading">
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
      :saving="saving" :save-disabled="!detailRef?.ready" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
