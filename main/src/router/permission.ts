import type { Router, RouteLocationNormalized } from "vue-router";
import { ElMessage } from "element-plus";
import { restoreSession, isFreeLogin, userInfo } from "@/session";
import { sessionToken } from "@Passets/request/session";
import { resolvePage } from "@/navigation/apps";

export function setupRouterGuards(router: Router) {
  router.beforeEach(async to => {
    if (["/login", "/403"].includes(to.path)) return true;
    const token = sessionToken();
    if (!isFreeLogin && !token) return "/login";
    if (!to.matched.some(record => record.name === "admin")) return true;

    const failure = await checkSession(token, to);
    if (failure !== undefined) return failure;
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
    to.meta.activeMenu = page.activeMenu ?? page.url;
    return true;
  });
}

async function checkSession(token: string | null, to: RouteLocationNormalized) {
  if (isFreeLogin && !userInfo.value) {
    userInfo.value = { id: 1, name: "开发用户", username: "dev", avatar: "", role: "admin", permissions: "all" };
  }
  if (token && !userInfo.value) {
    const status = await restoreSession(token);
    if (status === "stale") return sessionToken() ? false : "/login";
    if (status === "unavailable") {
      to.meta.loadError = "暂时无法恢复登录，请检查网络后重试";
      return true;
    }
  }
}
