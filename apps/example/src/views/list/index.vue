<script setup lang="ts">
import {
  ElAvatar,
  ElButton,
  ElInput,
  ElInputNumber,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElPagination,
  ElSelect,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Plus, User } from "@element-plus/icons-vue";
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";
import {
  getPersonList,
  deletePersons,
  createPerson,
  updatePerson,
  type PersonItem,
  type PersonFilters,
} from "@/api/person";
import { PTable, PSearch, PTitle, PDrawer, PDialog, PItem } from "@Pcomponents";
import { booleanOptions, sexOptions, getOptionLabel } from "@/constants/person";
import Detail from "./detail.vue";

const Column = ElTableColumn<PersonItem>;
const { can, openPage } = window.$wujie!.props;
const isDetail = ref(false);
const showSummary = ref(false);
const saving = ref(false);
const detailTitles = { add: "新增用户", edit: "编辑用户" };
const detailType = ref<keyof typeof detailTitles>("add");
const detailId = ref(0);
const detailRef = ref<InstanceType<typeof Detail>>();

const searchValue = ref<PersonFilters>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = shallowRef<PersonItem[]>([]);
const loading = ref(false);
const error = ref("");
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  const res = await getPersonList({
    ...searchValue.value,
    pageNumber: pageNumber.value,
    pageSize: pageSize.value,
  }).catch(() => null);
  if (id !== sequence) return;
  loading.value = false;
  if (res?.code !== 200) {
    tableData.value = [];
    total.value = 0;
    error.value = res?.msg || "查询失败";
    return;
  }
  error.value = "";
  tableData.value = res.data.list;
  total.value = res.data.total;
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

function openDetail(mode: typeof detailType.value, id = 0) {
  detailType.value = mode;
  detailId.value = id;
  isDetail.value = true;
}

async function handleDelete(row: PersonItem) {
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
  const res = await deletePersons([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  if (tableData.value.length === 1 && pageNumber.value > 1) pageNumber.value--;
  else initTable();
}

async function handleSave() {
  const form = detailRef.value;
  if (saving.value || !form?.ready) return;
  const info = form.getFormValue();
  if (!info.name.trim()) return ElMessage.warning("请输入姓名");
  if (!Number.isFinite(info.age)) return ElMessage.warning("请输入年龄");
  if (!info.sex) return ElMessage.warning("请选择性别");
  if (!info.isHealthy) return ElMessage.warning("请选择健康状态");
  const save = detailType.value === "add" ? createPerson : updatePerson;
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
    <p-title title="用户列表" :icon="User">
      <el-button :disabled="loading || !!error" @click="showSummary = true"
        >弹窗示例</el-button
      >
      <el-button type="primary" :icon="Plus" @click="openDetail('add')"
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
      <p-item label="年龄">
        <el-input-number
          v-model="searchValue.age"
          :controls="false"
          placeholder="请输入年龄"
        />
      </p-item>
      <p-item label="性别">
        <el-select v-model="searchValue.sex" placeholder="请选择性别" clearable>
          <el-option
            v-for="item in sexOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p-item>
      <p-item label="是否健康">
        <el-select
          v-model="searchValue.isHealthy"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="item in booleanOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p-item>
    </p-search>
    <p-table
      :data="tableData"
      :index-offset="(pageNumber - 1) * pageSize"
      :loading="loading"
      :error="error"
      @retry="initTable"
    >
      <Column prop="name" label="姓名" min-width="130">
        <template #default="{ row }">
          <el-avatar :size="22" aria-hidden="true">{{
            row.name.slice(0, 1)
          }}</el-avatar>{{ row.name }}
        </template>
      </Column>
      <Column prop="age" label="年龄" />
      <Column prop="sex" label="性别">
        <template #default="{ row }">{{
          getOptionLabel(sexOptions, row.sex)
        }}</template>
      </Column>
      <Column prop="ethnic" label="民族" />
      <Column prop="isHealthy" label="是否健康">
        <template #default="{ row }">
          <span class="health" :class="{ healthy: row.isHealthy === '1' }">
            {{ getOptionLabel(booleanOptions, row.isHealthy) }}
          </span>
        </template>
      </Column>
      <Column
        label="操作"
        fixed="right"
        :width="can('example_list_detail') ? 138 : 100"
      >
        <template #default="{ row }">
          <el-button
            v-if="can('example_list_detail')"
            type="primary"
            link
            @click="openPage('/list/detail', { id: row.id })"
            >查看</el-button
          >
          <el-button type="primary" link @click="openDetail('edit', row.id)"
            >编辑</el-button
          >
          <el-button type="danger" link @click="handleDelete(row)"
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
      :total="total"
    />
    <p-dialog v-model="showSummary" title="本页用户详情">
      <p>
        共 {{ total }} 人，当前第 {{ pageNumber }} 页，显示
        {{ tableData.length }} 人。
      </p>
      <div v-if="tableData.length" class="names">
        <el-tag v-for="person in tableData" :key="person.id">{{
          person.name
        }}</el-tag>
      </div>
      <template #footer>
        <el-button @click="showSummary = false">关闭</el-button>
      </template>
    </p-dialog>
    <p-drawer v-model="isDetail" :title="detailTitles[detailType]">
      <Detail
        :key="`${detailType}-${detailId}`"
        ref="detailRef"
        :type="detailType"
        :id="detailId"
      />
      <template #footer>
        <el-button @click="isDetail = false">取消</el-button>
        <el-button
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

<style scoped>
.names {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-4);
}
.health {
  display: inline-flex;
  vertical-align: middle;
  align-items: center;
  gap: 6px;
}
.health::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
}
.healthy::before {
  background: #16a27c;
}
</style>
