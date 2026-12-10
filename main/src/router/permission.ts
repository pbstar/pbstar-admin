import type { Router } from "vue-router";
import { ElMessage } from "element-plus";
import { getUserInfo, isFreeLogin, isPublicPath } from "@/utils/auth";
import { useAppsStore } from "@/stores/apps";
import useSharedStore from "@Passets/stores/shared";

export function setupRouterGuards(router: Router) {
  router.beforeEach(async to => {
    if (isPublicPath(to.path)) return true;
    const token = localStorage.getItem("p_token");
    if (!isFreeLogin && !token) return "/login";
    if (!to.matched.some(record => record.name === "admin")) return true;

    const shared = useSharedStore();
    if (isFreeLogin && !shared.userInfo) {
      shared.setUserInfo({ id: 1, name: "开发用户", username: "dev", avatar: "", role: "admin", permissions: "all" });
    }
    if (token && !shared.userInfo && !(await getUserInfo(token))) {
      if (localStorage.getItem("p_token") !== token) return false;
      localStorage.removeItem("p_token");
      return "/login";
    }
    const apps = useAppsStore();
    await apps.loadMenus();
    const key = to.meta.appKey;
    if (typeof key === "string" && !apps.hasAppNav(key, to.query)) {
      ElMessage.error("无权限访问");
      return "/403";
    }
    return true;
  });
  router.afterEach((to, _from, failure) => {
    if (!failure) useAppsStore().appKey = String(to.meta.appKey ?? "");
  });
}
