<script setup lang="ts">
import { shallowRef, onBeforeMount, onBeforeUnmount, computed, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getNoticeList,
  createNotice,
  updateNotice,
  deleteNotices,
} from "./api";
import type { NoticeItem } from "./api";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import { getNoticeTypeLabel, getNoticeTypeTag } from "./constants";
import useSharedStore from "@Passets/stores/shared";
import { hasPermission } from "@Passets/utils/permission";
import Detail from "./detail.vue";

const shared = useSharedStore();
const actionCount = computed(() => ["notice_view", "notice_edit", "notice_delete"]
  .filter(key => hasPermission(key, shared.userInfo?.permissions)).length);
const searchValue = ref<{ title?: string }>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = shallowRef<NoticeItem[]>([]);
const loading = ref(false);
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  try {
    const res = await getNoticeList({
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

const toReset = () => {
  searchValue.value = {};
  toSearch();
};
const handleView = (row: NoticeItem) => {
  detailType.value = "view";
  detailId.value = row.id;
  isDetail.value = true;
};
const handleEdit = (row: NoticeItem) => {
  detailType.value = "edit";
  detailId.value = row.id;
  isDetail.value = true;
};
async function handleDelete(row: NoticeItem) {
  const confirmed = await ElMessageBox.confirm("确认删除吗?", "提示", { type: "warning" }).catch(() => false);
  if (!confirmed) return;
  const res = await deleteNotices([row.id]).catch(() => null);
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
  if (saving.value || !form?.ready) return;
  const info = form.getFormValue();
  if (!info.title.trim()) return ElMessage.warning("请输入通知标题");
  if (!info.receiverIds.length) return ElMessage.warning("请选择接收人");
  const save = detailType.value === "add" ? createNotice : updateNotice;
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
    <p-title title="通知管理">
      <el-button v-permission="'notice_add'" type="primary" @click="handleAdd">新增通知</el-button>
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="通知标题">
        <el-input v-model="searchValue.title" placeholder="请输入标题" clearable @keyup.enter="toSearch" />
      </p-item>
    </p-search>

    <p-table
      :data="tableData"
      :index-offset="(pageNumber - 1) * pageSize"
      :loading="loading"
    >
      <template #column>
        <el-table-column prop="title" label="标题" min-width="138" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getNoticeTypeTag(row.type)" size="small">
              {{ getNoticeTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="receiverIds" label="接收人数" width="100">
          <template #default="{ row }">{{ row.receiverIds.length }}</template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column v-if="actionCount" prop="operation" label="操作" fixed="right" :width="24 + 38 * actionCount">
          <template #default="{ row }">
            <el-button
              v-permission="'notice_view'"
              type="primary"
              size="small"
              link
              @click="handleView(row)"
              >查看</el-button
            >
            <el-button
              v-permission="'notice_edit'"
              type="primary"
              size="small"
              link
              @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button
              v-permission="'notice_delete'"
              type="danger"
              size="small"
              link
              @click="handleDelete(row)"
              >删除</el-button
            >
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

    <p-dialog v-model="isDetail" type="drawer" title="通知" :mode="detailType"
      :saving="saving" :save-disabled="!detailRef?.ready" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
