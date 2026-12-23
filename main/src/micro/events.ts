import { bus } from "wujie";
import type { AppEventHandler } from "./props";

// 业务事件统一加独立前缀，避免同名广播触发工作台操作。
const eventKey = (name: string) => `pbstar:business:${name}`;
export const OPEN_DRAWER = "pbstar:internal:openDrawer";
export const OPEN_PAGE = "pbstar:internal:openPage";

export function emitEvent(name: string, payload?: unknown) {
  bus.$emit(eventKey(name), payload);
}

export function onEvent(name: string, handler: AppEventHandler) {
  const key = eventKey(name);
  let active = true;
  // 一个监听器失败时，其他订阅者仍应收到广播。
  const receive = async (payload: unknown) => {
    if (!active) return;
    try {
      await handler(payload);
    } catch (error) {
      console.error(`事件 ${name} 处理失败`, error);
    }
  };
  bus.$on(key, receive);
  return () => {
    if (!active) return;
    active = false;
    bus.$off(key, receive);
  };
}
