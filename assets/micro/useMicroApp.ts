import { isNavigationFailure, NavigationFailureType, useRouter } from "vue-router";
import { onUnmounted } from "vue";
import useSharedStore, { BUS_EVENTS } from "../stores/shared";
import type { Navigation, WujieBridge } from "./bridge";

function reportLoading({ props, bus }: WujieBridge, loading: boolean, id: number) {
  if (props.onRouteLoading) props.onRouteLoading(loading, id);
  else bus.$emit(BUS_EVENTS.SHARED_STATE_SYNC, { isAppRouteLoading: loading });
}

function bindRoutes(router: ReturnType<typeof useRouter>, bridge: WujieBridge) {
  const { props, bus } = bridge;
  let timer: ReturnType<typeof setTimeout>;
  let active = true;
  let id = props.navigationId ?? 0;
  const loading = (value: boolean) => reportLoading(bridge, value, id);
  // 宿主已经记录历史，子应用只替换当前项。旧导航的异步结果不能结束新导航。
  async function navigate({ appKey, path, navigationId }: Navigation) {
    if (bus.id !== appKey || !path) return;
    id = navigationId ?? id + 1;
    const current = id;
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
  onUnmounted(() => {
    active = false;
    clearTimeout(timer);
  });
  return navigate;
}

export function useMicroApp() {
  const bridge = window.$wujie;
  if (!bridge) return;
  const shared = useSharedStore();
  if (bridge.props.sharedPinia) shared.patchSharedState(bridge.props.sharedPinia);
  const { bus, props } = bridge;
  const navigate = bindRoutes(useRouter(), bridge);
  if (props.path) void navigate({ appKey: bus.id, path: props.path, navigationId: props.navigationId });
  bus.$on(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, navigate);
  bus.$on(BUS_EVENTS.SHARED_STATE_SYNC, shared.patchSharedState);
  onUnmounted(() => {
    bus.$off(BUS_EVENTS.SHARED_STATE_SYNC, shared.patchSharedState);
    bus.$off(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, navigate);
  });
}
