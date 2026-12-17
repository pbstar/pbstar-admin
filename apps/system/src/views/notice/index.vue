<script setup lang="ts">
import { computed, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getNoticeList,
  createNotice,
  updateNotice,
  deleteNotices,
} from "@/api/notice";
import type { NoticeItem } from "@/api/notice";
import { pTable, pSearch, pTitle, pDialog, pItem } from "@Pcomponents";
import { getNoticeTypeLabel, getNoticeTypeTag } from "./constants";
import { usePagedList } from "@Passets/composables/usePagedList";
import useSharedStore from "@Passets/stores/shared";
import { hasPermission } from "@Passets/utils/permission";
import Detail from "./components/detail.vue";

const shared = useSharedStore();
const actionCount = computed(() => ["notice_view", "notice_edit", "notice_delete"]
  .filter(key => hasPermission(key, shared.userInfo?.permissions)).length);
const searchValue = ref<{ title?: string }>({});
const { tableData, pagination, loading, initTable, tablePaginationChange, toSearch } =
  usePagedList(page => getNoticeList({ ...searchValue.value, ...page }));
const detailType = ref("");
const detailId = ref<number>(0);
const isDetail = ref(false);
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
const handleDelete = (row: NoticeItem) => {
  ElMessageBox.confirm("确认删除吗?", "提示", { type: "warning" })
    .then(() => {
      deleteNotices([row.id]).then((res) => {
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
  if (!detailInfo.title) {
    ElMessage.warning("请输入通知标题");
    return;
  }
  if (!detailInfo.receiverIds.length) {
    ElMessage.warning("请选择接收人");
    return;
  }
  const save = detailType.value == "add" ? createNotice : updateNotice;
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
    <p-title title="通知管理">
      <el-button v-permission="'notice_add'" type="primary" @click="handleAdd">新增通知</el-button>
    </p-title>

    <p-search compact @search="toSearch" @reset="toReset">
      <p-item label="通知标题">
        <el-input v-model="searchValue.title" placeholder="请输入标题" clearable @keyup.enter="toSearch" />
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

    <p-dialog v-model="isDetail" type="drawer" title="通知" :mode="detailType" @save="handleSave">
      <Detail :key="`${detailType}-${detailId}`" ref="detailRef" :type="detailType" :id="detailId" />
    </p-dialog>
  </div>
</template>
