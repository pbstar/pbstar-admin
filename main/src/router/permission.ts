import type { Router } from "vue-router";
import { ElMessage } from "element-plus";
import { restoreSession, userInfo } from "@/session";
import { readSession } from "@Passets/request/session";
import { resolvePage } from "@/navigation/apps";

export function setupRouterGuards(router: Router) {
  router.beforeEach(async (to) => {
    if (["/login", "/403"].includes(to.path)) return true;
    const session = readSession();
    if (!session) return "/login";
    if (!to.matched.some((record) => record.name === "admin")) return true;
    if (!userInfo.value) {
      const status = await restoreSession(session);
      if (status === "stale") return readSession() ? false : "/login";
      if (status === "unavailable") {
        to.meta.loadError = "暂时无法恢复登录，请检查网络后重试";
        return true;
      }
    }
    const key = to.meta.appKey;
    if (typeof key !== "string") return true;
    const page = resolvePage(key, to.query);
    if (page === "unavailable") {
      to.meta.loadError = "应用菜单暂不可用";
      return true;
    }
    if (page === "unknown") return "/404";
    if (page === "forbidden") {
      ElMessage.error("无权限访问");
      return "/403";
    }
    to.meta.pageTitle = page.name;
    to.meta.keepTab = page.keepTab ?? true;
    to.meta.activeMenu = page.activeMenu ?? page.url;
  });
}
