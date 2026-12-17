import type { MenuItem } from "@Passets/utils/permission";

export const HOME_PATH = "/admin/pHome";

export const appPath = (key: string, path: string) =>
  `/admin/${key}?${key}=${encodeURIComponent(path)}`;

// 主应用只打包菜单数据，页面组件由各子应用自行加载。
const modules = import.meta.webpackContext("../../../apps", {
  regExp: /^\.\/[a-z0-9-]+\/src\/constants\/menus\.ts$/,
  mode: "sync",
});

export function readMenus(key: string): MenuItem[] | undefined {
  const path = `./${key}/src/constants/menus.ts`;
  if (!modules.keys().includes(path)) return;
  const mod = modules(path) as { default: MenuItem[] };
  return mod.default;
}
