import { isNavigationFailure, NavigationFailureType, useRouter } from "vue-router";
import { onUnmounted } from "vue";
import useSharedStore, { BUS_EVENTS } from "@Passets/stores/shared";
import type { SharedStateSync } from "@Passets/stores/shared";

function bindLoading(router: ReturnType<typeof useRouter>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const shared = useSharedStore();
  const report = window.$wujie?.props?.onRouteLoading;
  const update = (value: boolean) => {
    if (report) {
      shared.patchSharedState({ isAppRouteLoading: value });
      report(value);
    } else window.$wujie?.bus.$emit(BUS_EVENTS.SHARED_STATE_SYNC, { isAppRouteLoading: value });
  };
  const before = router.beforeEach(() => {
    clearTimeout(timer);
    update(true);
  });
  const after = router.afterEach((_to, _from, failure) => {
    if (failure && isNavigationFailure(failure, NavigationFailureType.cancelled)) return;
    clearTimeout(timer);
    timer = setTimeout(() => update(false), 200);
  });
  const onError = router.onError(() => update(false));
  onUnmounted(() => { clearTimeout(timer); before(); after(); onError(); });
}

export function useMicroApp() {
  const sharedStore = useSharedStore();
  const router = useRouter();
  bindLoading(router);

  // 接收主应用广播的共享状态补丁，统一走 store 的 patchSharedState 落库
  const handleSharedSync = (state: SharedStateSync) => {
    sharedStore.patchSharedState(state);
  };

  // 宿主已记录这次导航，iframe 只同步当前页，避免新增联合会话历史条目。
  const handleSubappRouteChange = (obj: { appKey?: string; path?: string }) => {
    if (obj?.path && obj.appKey === window.$wujie?.bus.id) {
      router.replace(obj.path);
    }
  };

  const wujie = window.$wujie;
  if (wujie?.props.sharedPinia) sharedStore.patchSharedState(wujie.props.sharedPinia);
  if (wujie?.props.path) router.replace(wujie.props.path);

  wujie?.bus.$on(BUS_EVENTS.SHARED_STATE_SYNC, handleSharedSync);
  wujie?.bus.$on(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, handleSubappRouteChange);
  onUnmounted(() => {
    wujie?.bus.$off(BUS_EVENTS.SHARED_STATE_SYNC, handleSharedSync);
    wujie?.bus.$off(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, handleSubappRouteChange);
  });
  return {};
}
