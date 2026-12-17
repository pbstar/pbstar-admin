<script setup lang="ts">
import { pIcon } from "@Pcomponents";
import useSharedStore from "@Passets/stores/shared";
import { logout as requestLogout } from "@/api";
import { useRouter } from "vue-router";
import { logout } from "@/session";
import { HOME_PATH } from "@/navigation/menus";
import defaultAvatar from "@/assets/imgs/user.png";
import AppSelect from "../more/AppSelect.vue";
import NotificationBell from "./NotificationBell.vue";

const router = useRouter();
const shared = useSharedStore();
const title = import.meta.env.PUBLIC_TITLE;
async function signOut() {
  if ((await requestLogout()).code === 200) void logout(router);
}
</script>

<template>
  <header class="topbar">
    <RouterLink class="brand" :to="HOME_PATH" :aria-label="title + ' 首页'">
      <img src="@/assets/imgs/logo.svg" alt="" width="30" height="30" />
      <span>{{ title }}</span>
    </RouterLink>
    <AppSelect />
    <div class="account">
      <NotificationBell />
      <el-dropdown trigger="click">
        <button class="header-action userBox" type="button" aria-label="账户菜单">
          <img :src="shared.userInfo?.avatar || defaultAvatar" alt="" width="28" height="28" />
          <span>{{ shared.userInfo?.name || '管理员' }}</span>
          <p-icon name="el-icon-ArrowDown" size="12" />
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="$router.push('/admin/pUser')">个人资料</el-dropdown-item>
            <el-dropdown-item @click="signOut">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.topbar, .brand, .account, .topbar :deep(.header-action) { display: flex; align-items: center; }
.topbar {
  padding: 0 var(--space-4);
  gap: var(--space-3);
  background: var(--c-bg);
  border-bottom: 1px solid var(--c-border);
}
.brand {
  gap: var(--space-2);
  padding-right: var(--space-4);
  border-right: 1px solid var(--c-border);
  color: var(--c-text);
  font-size: var(--font-size-xl);
  font-weight: 650;
  text-decoration: none;
}
.account { margin-left: auto; gap: var(--space-3); }
.topbar :deep(.header-action) {
  height: 34px;
  gap: var(--space-2);
  padding: 0 var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--c-text);
  font: inherit;
  font-size: var(--font-size-sm);
  cursor: pointer;
}
.topbar :deep(.header-action:hover) { color: var(--c-text3); background: var(--c-menu-active-bg); }
.userBox { background: transparent; }
.userBox img { border-radius: 50%; }
@media (max-width: 620px) {
  .brand span, .userBox span { display: none; }
  .topbar, .account { gap: var(--space-1); }
}
</style>
