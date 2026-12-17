import type { BUS_EVENTS, SharedStateSync } from "../stores/shared";

export interface Navigation {
  appKey: string;
  path: string;
  navigationId?: number;
}

interface Events {
  [BUS_EVENTS.SHARED_STATE_SYNC]: SharedStateSync;
  [BUS_EVENTS.SUBAPP_ROUTE_CHANGE]: Navigation;
  [BUS_EVENTS.UNAUTHORIZED]: string;
}

export interface WujieBridge {
  props: {
    path?: string;
    navigationId?: number;
    sharedPinia?: SharedStateSync;
    onRouteLoading?: (loading: boolean, id?: number) => void;
    onRouteError?: (id: number, path: string, error: unknown) => void;
  };
  bus: {
    id: string;
    $emit<K extends keyof Events>(key: K, payload: Events[K]): void;
    $on<K extends keyof Events>(key: K, handler: (payload: Events[K]) => void): void;
    $off<K extends keyof Events>(key: K, handler: (payload: Events[K]) => void): void;
  };
}
