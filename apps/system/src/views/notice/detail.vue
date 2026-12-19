<script setup lang="ts">
import {
  ElButton,
  ElEmpty,
  ElInput,
  ElOption,
  ElSelect,
  vLoading,
} from "element-plus";
import { computed, ref, onBeforeMount } from "vue";
import { getNoticeDetail, type NoticePayload } from "@/api/notice";
import { getAllUsers, type UserOption } from "@/api/user";
import { PItem } from "@Pcomponents";
import { noticeTypes } from "@/constants/notice";

const props = defineProps<{ type: "add" | "edit" | "view"; id: number }>();
const view = computed(() => props.type === "view");
const detailInfo = ref<NoticePayload>({
  title: "",
  content: "",
  type: "notice",
  receiverIds: [],
});
const userList = ref<UserOption[]>([]);
const receiverNames = computed(() =>
  detailInfo.value.receiverIds
    .map((id) => userList.value.find((user) => user.id === id)?.name ?? id)
    .join("、"),
);

const ready = ref(false);
const error = ref("");
async function load() {
  error.value = "";
  const result = await Promise.all([
    getAllUsers(),
    props.type === "add" ? null : getNoticeDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result) {
    error.value = "加载失败，请重试";
    return;
  }
  const [options, res] = result;
  if (options.code !== 200) {
    error.value = options.msg || "获取接收人失败";
    return;
  }
  userList.value = options.data;
  if (res && (res.code !== 200 || res.data?.id !== props.id)) {
    error.value = res.msg || "加载详情失败";
    return;
  }
  if (res) detailInfo.value = res.data;
  ready.value = true;
}

onBeforeMount(load);
defineExpose({ ready, getFormValue: () => detailInfo.value });
</script>

<template>
  <el-empty v-if="error" :description="error">
    <el-button @click="load">重试</el-button>
  </el-empty>
  <div v-else v-loading="!ready" class="p-form-fields">
    <p-item label="通知标题" required :view="view" :text="detailInfo.title">
      <el-input v-model="detailInfo.title" placeholder="请输入通知标题" />
    </p-item>
    <p-item
      label="通知类型"
      :view="view"
      :text="noticeTypes[detailInfo.type]?.label ?? detailInfo.type"
    >
      <el-select v-model="detailInfo.type" placeholder="请选择通知类型">
        <el-option
          v-for="(item, value) in noticeTypes"
          :key="value"
          :label="item.label"
          :value="value"
        />
      </el-select>
    </p-item>
    <p-item label="接收人" required :view="view" :text="receiverNames">
      <el-select
        v-model="detailInfo.receiverIds"
        multiple
        filterable
        collapse-tags
        collapse-tags-tooltip
        :max-collapse-tags="3"
        placeholder="请选择接收人"
      >
        <el-option
          v-for="item in userList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </p-item>
    <p-item label="通知内容" :view="view" :text="detailInfo.content">
      <el-input
        v-model="detailInfo.content"
        type="textarea"
        :autosize="{ minRows: 7, maxRows: 20 }"
        placeholder="请输入通知内容"
      />
    </p-item>
  </div>
</template>
