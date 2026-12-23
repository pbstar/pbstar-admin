<script setup lang="ts">
import {
  ElButton,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Bell, Plus } from "@element-plus/icons-vue";
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";
import {
  getNoticeList,
  createNotice,
  updateNotice,
  deleteNotices,
  type NoticeItem,
  type NoticeFilters,
} from "@/api/notice";
import { PTable, PSearch, PTitle, PDrawer, PItem } from "@Pcomponents";
import { noticeTypes } from "@/constants/notice";
import type { PageResult } from "@Passets/types/page";
import Detail from "./detail.vue";

const Column = ElTableColumn<NoticeItem>;
const { hasPermission } = window.$wujie!.props;
const canView = hasPermission("notice_view");
const canEdit = hasPermission("notice_edit");
const canDelete = hasPermission("notice_delete");
const detailTitles = { add: "新增通知", edit: "编辑通知", view: "通知详情" };
const detailType = ref<keyof typeof detailTitles>("add");
const detailId = ref(0);
const isDetail = ref(false);
const saving = ref(false);
const detailRef = ref<InstanceType<typeof Detail>>();

const searchValue = ref<NoticeFilters>({});
const pageNumber = ref(1);
const pageSize = ref(10);
const page = shallowRef<PageResult<NoticeItem>>({ list: [], total: 0 });
const loading = ref(false);
const error = ref("");
let sequence = 0;

async function initTable() {
  const id = ++sequence;
  loading.value = true;
  const res = await getNoticeList({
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

function openDetail(mode: typeof detailType.value, id = 0) {
  detailType.value = mode;
  detailId.value = id;
  isDetail.value = true;
}

async function handleDelete(row: NoticeItem) {
  const confirmed = await ElMessageBox.confirm(
    `确定删除「${row.title}」吗？`,
    "确认删除",
    {
      type: "warning",
      confirmButtonText: "删除",
      confirmButtonClass: "el-button--danger",
    },
  ).catch(() => false);
  if (!confirmed) return;
  const res = await deleteNotices([row.id]).catch(() => null);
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
  if (!info.title.trim()) return ElMessage.warning("请输入通知标题");
  if (!info.receiverIds.length) return ElMessage.warning("请选择接收人");
  const save = detailType.value === "add" ? createNotice : updateNotice;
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
    <p-title title="通知管理" :icon="Bell">
      <el-button
        v-if="hasPermission('notice_add')"
        type="primary"
        :icon="Plus"
        @click="openDetail('add')"
        >新增通知</el-button
      >
    </p-title>

    <p-search @search="toSearch" @reset="toReset">
      <p-item label="通知标题">
        <el-input
          v-model="searchValue.title"
          placeholder="请输入标题关键词"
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
      <Column prop="title" label="标题" min-width="160" class-name="subject" />
      <Column prop="type" label="类型" width="88">
        <template #default="{ row }">
          <el-tag :type="noticeTypes[row.type]?.tag ?? 'primary'" size="small">
            {{ noticeTypes[row.type]?.label ?? row.type }}
          </el-tag>
        </template>
      </Column>
      <Column prop="receiverIds" label="接收人数" width="96" align="center">
        <template #default="{ row }">{{ row.receiverIds.length }}</template>
      </Column>
      <Column
        prop="createTime"
        label="创建时间"
        width="182"
        class-name="date"
      />
      <Column
        v-if="canView || canEdit || canDelete"
        label="操作"
        fixed="right"
        width="138"
      >
        <template #default="{ row }">
          <el-button
            v-if="canView"
            link
            type="primary"
            @click="openDetail('view', row.id)"
            >查看</el-button
          >
          <el-button
            v-if="canEdit"
            link
            type="primary"
            @click="openDetail('edit', row.id)"
            >编辑</el-button
          >
          <el-button
            v-if="canDelete"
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

<style scoped>
:deep(td.subject) {
  color: var(--text);
}
:deep(td.date) {
  color: var(--text-secondary);
}
</style>
