import { isNavigationFailure, NavigationFailureType, useRouter } from "vue-router";
import { onUnmounted } from "vue";
import useSharedStore, { BUS_EVENTS } from "../stores/shared";
import type { Navigation, WujieBridge } from "./bridge";

function bindRoutes(router: ReturnType<typeof useRouter>, bridge: WujieBridge) {
  const { props, bus } = bridge;
  let timer: ReturnType<typeof setTimeout>;
  let active = true;
  let id = props.navigationId ?? 0;
  const loading = (value: boolean) => {
    if (props.onRouteLoading) props.onRouteLoading(value, id);
    else bus.$emit(BUS_EVENTS.SHARED_STATE_SYNC, { isAppRouteLoading: value });
  };

  // 宿主已经记录历史，子应用只替换当前项。旧导航的异步结果不能结束新导航。
  async function navigate({ appKey, path, navigationId }: Navigation) {
    if (bus.id !== appKey || !path) return;
    const current = id = navigationId ?? id + 1;
    clearTimeout(timer);
    loading(true);
    try {
      const failure = await router.replace(path);
      if (!active || current !== id) return;
      if (failure && !isNavigationFailure(failure, NavigationFailureType.duplicated)) throw failure;
      timer = setTimeout(() => loading(false), 200);
    } catch (error) {
      if (!active || current !== id) return;
      loading(false);
      props.onRouteError?.(current, path, error);
    }
  }

  bus.$on(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, navigate);
  if (props.path) void navigate({ appKey: bus.id, path: props.path, navigationId: id });
  onUnmounted(() => {
    active = false;
    clearTimeout(timer);
    bus.$off(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, navigate);
  });
}

export function useMicroApp() {
  const bridge = window.$wujie;
  if (!bridge) return;
  const shared = useSharedStore();
  if (bridge.props.sharedPinia) shared.patchSharedState(bridge.props.sharedPinia);
  const { bus } = bridge;
  bus.$on(BUS_EVENTS.SHARED_STATE_SYNC, shared.patchSharedState);
  onUnmounted(() => bus.$off(BUS_EVENTS.SHARED_STATE_SYNC, shared.patchSharedState));
  bindRoutes(useRouter(), bridge);
}
