<script setup lang="ts">
import {
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTag,
  vLoading,
} from "element-plus";
import { computed, ref, onBeforeMount } from "vue";
import { getNoticeDetail, type NoticePayload } from "@/api/notice";
import { getAllUsers, type UserOption } from "@/api/user";
import { PItem } from "@Pcomponents";
import { noticeTypes } from "@/constants/notice";

const props = defineProps<{ type: string; id: number }>();
const isView = computed(() => props.type === "view");
const detailInfo = ref<NoticePayload>({
  title: "",
  content: "",
  type: "notice",
  receiverIds: [],
});
const userList = ref<UserOption[]>([]);
const receiverNames = computed(() => {
  if (!isView.value) return;
  const names = new Map(userList.value.map(({ id, name }) => [id, name]));
  return detailInfo.value.receiverIds
    .map((id) => names.get(id) ?? id)
    .join("、");
});

const ready = ref(false);
const loading = ref(true);

onBeforeMount(async () => {
  const result = await Promise.all([
    getAllUsers(),
    props.type === "add" ? null : getNoticeDetail(props.id),
  ]).catch(() => null);
  loading.value = false;
  if (!result) return;
  const [options, res] = result;
  if (options.code !== 200)
    return ElMessage.error(options.msg || "获取接收人失败");
  userList.value = options.data;
  if (res && (res.code !== 200 || !res.data))
    return ElMessage.error(res.msg || "加载详情失败");
  if (res) detailInfo.value = res.data;
  ready.value = true;
});

defineExpose({ ready, detailInfo });
</script>

<template>
  <div v-if="loading || ready" v-loading="loading">
    <p-item
      label="通知标题"
      required
      :is-view="isView"
      :text="detailInfo.title"
    >
      <el-input v-model="detailInfo.title" placeholder="请输入通知标题" />
    </p-item>
    <p-item label="通知类型" :is-view="isView" :text="detailInfo.type">
      <template v-if="noticeTypes[detailInfo.type]" #view>
        <el-tag :type="noticeTypes[detailInfo.type].tag">
          {{ noticeTypes[detailInfo.type].label }}
        </el-tag>
      </template>
      <el-select v-model="detailInfo.type" placeholder="请选择通知类型">
        <el-option
          v-for="(item, value) in noticeTypes"
          :key="value"
          :label="item.label"
          :value="value"
        />
      </el-select>
    </p-item>
    <p-item label="接收人" required :is-view="isView" :text="receiverNames">
      <el-select
        v-model="detailInfo.receiverIds"
        multiple
        filterable
        collapse-tags
        collapse-tags-tooltip
        :max-collapse-tags="3"
        placeholder="请选择接收人"
        :options="userList"
        :props="{ label: 'name', value: 'id' }"
      />
    </p-item>
    <p-item label="通知内容" :is-view="isView" :text="detailInfo.content">
      <el-input
        v-model="detailInfo.content"
        type="textarea"
        :autosize="{ minRows: 7, maxRows: 20 }"
        placeholder="请输入通知内容"
      />
    </p-item>
  </div>
</template>
