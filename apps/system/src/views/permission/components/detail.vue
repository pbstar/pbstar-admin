<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getPermissionList, getPermissionDetail } from "@/api/permission";
import type { PermissionPayload } from "@/api/permission";
import { pItem } from "@Pcomponents";

const props = defineProps<{ type: string; id: number; appKey: string }>();
const detailInfo = ref<PermissionPayload>({
  type: "menu",
  appKey: props.appKey,
  key: "",
  name: "",
  remark: "",
  groupId: 0,
});
const groupList = ref<{ label: string; value: number }[]>([]); // 同应用下的分组列表（供 menu/button 选择归属）

const ready = ref(false);
onBeforeMount(async () => {
  const result = await Promise.all([
    getPermissionList({ appKey: props.appKey, type: "group" }),
    props.type === "add" ? null : getPermissionDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result) return;
  const [options, res] = result;
  if (options.code !== 200) return ElMessage.error(options.msg || "获取选项失败");
  groupList.value = options.data.map(item => ({ label: item.name, value: item.id }));
  if (res) {
    if (res.code !== 200 || res.data?.id !== props.id) return ElMessage.error(res.msg || "加载详情失败");
    detailInfo.value = res.data;
  }
  ready.value = true;
});

function getFormValue() {
  const info = detailInfo.value;
  if (info.type === "group") return { ...info, key: "", groupId: 0 };
  if (!info.key?.trim() || !groupList.value.some(group => group.value === info.groupId)) {
    ElMessage.warning("请选择所属分组并填写权限 Key");
    return;
  }
  return { ...info, key: info.key.trim() };
}
defineExpose({ ready, getFormValue });
</script>

<template>
  <div class="p-form-fields">
    <p-item
      label="类型"
      :showText="props.type === 'view'"
      :text="({ group: '分组', menu: '菜单', button: '按钮' } as Record<string, string>)[detailInfo.type!]"
    >
      <el-radio-group v-model="detailInfo.type" :disabled="props.type === 'edit'">
        <el-radio value="group">分组</el-radio>
        <el-radio value="menu">菜单</el-radio>
        <el-radio value="button">按钮</el-radio>
      </el-radio-group>
    </p-item>
    <p-item
      v-if="detailInfo.type !== 'group'"
      label="所属分组"
      :showText="props.type === 'view'"
      :text="groupList.find((item) => item.value === detailInfo.groupId)?.label"
    >
      <el-select v-model="detailInfo.groupId" placeholder="请选择所属分组">
        <el-option
          v-for="item in groupList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
    <p-item
      label="名称"
      :showText="props.type === 'view'"
      :text="detailInfo.name"
    >
      <el-input v-model="detailInfo.name" placeholder="请输入名称" />
    </p-item>
    <p-item
      v-if="detailInfo.type !== 'group'"
      label="权限Key"
      :showText="props.type === 'view'"
      :text="detailInfo.key"
    >
      <el-input v-model="detailInfo.key" placeholder="请输入权限Key（如 system_user）" />
    </p-item>
    <p-item
      label="备注"
      :showText="props.type === 'view'"
      :text="detailInfo.remark"
      isTextWrap
    >
      <el-input
        v-model="detailInfo.remark"
        type="textarea"
        :rows="3"
        placeholder="请输入备注"
      />
    </p-item>
  </div>
</template>
