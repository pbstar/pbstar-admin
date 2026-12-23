import type { PageQuery } from "@Passets/types/page";
import type { UserInfo } from "@Passets/types/user";

export type AppEventHandler = (payload: unknown) => void;

export interface OpenPageOptions {
  path: string;
  appKey?: string;
  query?: Record<string, string | number>;
}

export interface MicroAppProps {
  readonly isDrawer: boolean;
  getUserInfo: () => Readonly<UserInfo> | null;
  hasPermission: (key: string) => boolean;
  openPage: (options: OpenPageOptions) => void;
  openDrawer: (options?: OpenPageOptions) => void;
  emitEvent: (name: string, payload?: unknown) => void;
  onEvent: (name: string, handler: AppEventHandler) => () => void;
}

export type NavigatePage = (path: string, query: PageQuery) => Promise<void>;

// 框架回调只供子应用公共入口使用，业务页面的 props 保持为 MicroAppProps。
export interface MicroAppRuntime extends MicroAppProps {
  onReady: (open: NavigatePage) => void;
  onUnauthorized: (version: string) => void;
}
