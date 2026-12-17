<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getNoticeDetail } from "./api";
import type { NoticePayload } from "./api";
import { getAllUsers } from "@/modules/user/api";
import type { UserOption } from "@/modules/user/api";
import { pItem } from "@Pcomponents";
import { noticeTypeOptions, getNoticeTypeLabel } from "./constants";

const props = defineProps<{ type: string; id: number }>();
const detailInfo = ref<NoticePayload>({
  title: "",
  content: "",
  type: "notice",
  receiverIds: [],
});
const userList = ref<UserOption[]>([]);

const ready = ref(false);
onBeforeMount(async () => {
  const result = await Promise.all([
    getAllUsers(),
    props.type === "add" ? null : getNoticeDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result) return;
  const [options, res] = result;
  if (options.code !== 200) return ElMessage.error(options.msg || "获取选项失败");
  userList.value = options.data;
  if (res) {
    if (res.code !== 200 || res.data?.id !== props.id) return ElMessage.error(res.msg || "加载详情失败");
    detailInfo.value = res.data;
  }
  ready.value = true;
});

/** 查看态把接收人 id 列表转成姓名串展示 */
const getReceiverText = () =>
  detailInfo.value.receiverIds
    .map((id) => userList.value.find((u) => u.id === id)?.name || id)
    .join("、");
defineExpose({ ready, getFormValue: () => detailInfo.value });
</script>

<template>
  <div class="p-form-fields">
    <p-item
      label="标题"
      is-required
      :showText="props.type === 'view'"
      :text="detailInfo.title"
    >
      <el-input v-model="detailInfo.title" placeholder="请输入通知标题" />
    </p-item>
    <p-item
      label="类型"
      :showText="props.type === 'view'"
      :text="getNoticeTypeLabel(detailInfo.type)"
    >
      <el-select v-model="detailInfo.type" placeholder="请选择通知类型">
        <el-option
          v-for="item in noticeTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
    <p-item
      label="接收人"
      is-required
      :showText="props.type === 'view'"
      :text="getReceiverText()"
    >
      <el-select
        v-model="detailInfo.receiverIds"
        multiple
        collapse-tags
        collapse-tags-tooltip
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
    <p-item
      label="内容"
      :showText="props.type === 'view'"
      :text="detailInfo.content"
      isTextWrap
    >
      <el-input
        v-model="detailInfo.content"
        type="textarea"
        :autosize="{ minRows: 5, maxRows: 20 }"
        placeholder="请输入通知内容"
      />
    </p-item>
  </div>
</template>
