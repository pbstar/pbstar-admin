<script setup lang="ts">
import { PIcon } from "@Pcomponents";
import {
  ElBadge,
  ElButton,
  ElEmpty,
  ElMessage,
  ElPopover,
  vLoading,
} from "element-plus";
import { reactive, ref, onMounted, onUnmounted } from "vue";
import { onEvent } from "@/micro/events";
import {
  getMyNoticeList,
  getNoticeUnreadCount,
  markNoticeRead,
  markAllNoticeRead,
  type MyNoticeItem,
} from "@/api/notice";

const unreadCount = ref(0);
const noticeList = ref<MyNoticeItem[]>([]);
const loading = ref(false);
const failed = ref(false);
const expanded = reactive(new Set<number>());
const pendingReads = reactive(new Set<number>());
const markingAll = ref(false);
let countVersion = 0;
let timer: number | undefined;

function formatTime(time: string) {
  const minutes = Math.floor(
    (Date.now() - new Date(time.replace(" ", "T")).getTime()) / 60000,
  );
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} 小时前`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)} 天前`;
  return time.slice(0, 10);
}

async function fetchUnreadCount() {
  const id = ++countVersion;
  const res = await getNoticeUnreadCount().catch(() => null);
  if (id === countVersion && res?.code === 200)
    unreadCount.value = res.data.count;
}

async function refresh() {
  expanded.clear();
  if (loading.value || markingAll.value || pendingReads.size) return;
  loading.value = true;
  void fetchUnreadCount();
  const res = await getMyNoticeList().catch(() => null);
  loading.value = false;
  failed.value = res?.code !== 200;
  if (res?.code === 200) noticeList.value = res.data;
}

function toggle(item: MyNoticeItem) {
  if (expanded.delete(item.id)) return;
  expanded.add(item.id);
  if (!item.isRead && !pendingReads.has(item.id)) void read(item);
}

async function read(item?: MyNoticeItem) {
  if (loading.value || markingAll.value || (!item && pendingReads.size)) return;
  if (item) pendingReads.add(item.id);
  else markingAll.value = true;
  const request = item ? markNoticeRead(item.id) : markAllNoticeRead();
  const res = await request.catch(() => null);
  if (item) pendingReads.delete(item.id);
  else markingAll.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "标记已读失败");
  if (item) item.isRead = true;
  else noticeList.value.forEach((notice) => (notice.isRead = true));
  void fetchUnreadCount();
}

function poll() {
  clearInterval(timer);
  if (document.hidden) return;
  void fetchUnreadCount();
  timer = window.setInterval(fetchUnreadCount, 10 * 60 * 1000);
}

const stopListening = onEvent("system:notice-changed", fetchUnreadCount);
onMounted(() => {
  poll();
  document.addEventListener("visibilitychange", poll);
});
onUnmounted(() => {
  stopListening();
  clearInterval(timer);
  document.removeEventListener("visibilitychange", poll);
});
</script>

<template>
  <el-popover
    trigger="click"
    :width="360"
    placement="bottom-end"
    :show-arrow="false"
    @before-enter="refresh"
  >
    <template #reference>
      <button
        type="button"
        class="bell-box header-action"
        :aria-label="'通知，' + unreadCount + ' 条未读'"
      >
        <el-badge :value="unreadCount" :hidden="!unreadCount" :max="99">
          <p-icon size="18" name="Bell" />
        </el-badge>
      </button>
    </template>
    <div class="head">
      <strong>通知</strong>
      <el-button
        link
        type="primary"
        :loading="markingAll"
        :disabled="!unreadCount || loading || pendingReads.size > 0"
        @click="read()"
        >全部已读</el-button
      >
    </div>
    <div v-loading="loading" class="inbox">
      <el-empty v-if="failed" :image-size="60" description="通知加载失败">
        <el-button @click="refresh">重试</el-button>
      </el-empty>
      <el-empty
        v-else-if="!noticeList.length"
        :image-size="60"
        description="暂无通知"
      />
      <template v-else>
        <button
          v-for="item in noticeList"
          :key="item.id"
          type="button"
          :class="{ unread: !item.isRead }"
          :aria-label="(item.isRead ? '已读，' : '未读，') + item.title"
          :aria-expanded="expanded.has(item.id)"
          :aria-describedby="
            expanded.has(item.id) ? 'notice-' + item.id : undefined
          "
          @click="toggle(item)"
        >
          <span class="title">{{ item.title }}</span>
          <time :title="item.createTime">{{
            formatTime(item.createTime)
          }}</time>
          <p-icon name="ArrowDown" aria-hidden="true" />
          <span :id="'notice-' + item.id" class="excerpt">{{
            item.content
          }}</span>
        </button>
      </template>
    </div>
  </el-popover>
</template>

<style scoped>
.bell-box {
  isolation: isolate;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px 12px;
  color: var(--text);
}
.inbox {
  max-height: min(420px, 65vh);
  overflow: auto;
  border-top: 1px solid var(--border);
}
.inbox button {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: baseline;
  gap: 6px 12px;
  padding: 14px 8px;
  border: 0;
  border-bottom: 1px solid var(--border-light);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  text-align: left;
  cursor: pointer;
}
.inbox button:hover {
  background: var(--background);
}
.title {
  font-size: var(--font-size-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.unread .title {
  font-weight: 600;
  color: var(--text);
}
.unread .title::before {
  content: "";
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 0 6px 2px 0;
  border-radius: 50%;
  background: var(--primary);
}
.excerpt {
  grid-column: 1 / -1;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
button[aria-expanded="false"] .excerpt {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
button[aria-expanded="true"] .el-icon {
  transform: rotate(180deg);
}
button[aria-expanded="true"] .title,
button[aria-expanded="true"] .excerpt {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--text-body);
}
</style>
