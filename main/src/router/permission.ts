import type { Router, RouteLocationNormalized } from "vue-router";
import { ElMessage } from "element-plus";
import { restoreSession, isFreeLogin } from "@/session";
import { sessionToken } from "@Passets/request/session";
import { useAppsStore } from "@/navigation/apps";
import useSharedStore from "@Passets/stores/shared";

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
    const access = useAppsStore().access(key, to.query);
    if (access === "unavailable") to.meta.loadError = "应用菜单暂不可用";
    if (access === "unknown") return "/404";
    if (access === "forbidden") {
      ElMessage.error("无权限访问");
      return "/403";
    }
    return true;
  });
  router.afterEach((to, _from, failure) => {
    if (!failure) useAppsStore().appKey = String(to.meta.appKey ?? "");
  });
}

async function checkSession(token: string | null, to: RouteLocationNormalized) {
  const shared = useSharedStore();
  if (isFreeLogin && !shared.userInfo) {
    shared.setUserInfo({ id: 1, name: "开发用户", username: "dev", avatar: "", role: "admin", permissions: "all" });
  }
  if (token && !shared.userInfo) {
    const status = await restoreSession(token);
    if (status === "stale") return sessionToken() ? false : "/login";
    if (status === "unavailable") {
      to.meta.loadError = "暂时无法恢复登录，请检查网络后重试";
      return true;
    }
  }
}
