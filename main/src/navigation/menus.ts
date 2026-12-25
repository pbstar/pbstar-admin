import type { OpenPageOptions } from "../micro/props";
import type { MenuItem } from "@Papps/manifest";

export const HOME_PATH = "/admin/pHome";

export function appQuery(
  key: string,
  path: string,
  query: OpenPageOptions["query"] = {},
) {
  const params = new URLSearchParams({ [key]: path });
  for (const [name, value] of Object.entries(query)) {
    if (name !== key) params.set(name, String(value));
  }
  return params;
}

export function appPath(
  key: string,
  path: string,
  query?: OpenPageOptions["query"],
) {
  return `/admin/${key}?${appQuery(key, path, query)}`;
}

// 主应用只打包菜单数据，页面组件由各子应用自行加载。
const modules = import.meta.webpackContext("../../../apps", {
  regExp: /^\.\/[a-z0-9-]+\/src\/menus\.json$/,
  mode: "sync",
});

export function readMenus(key: string): MenuItem[] | undefined {
  const path = `./${key}/src/menus.json`;
  if (!modules.keys().includes(path)) return;
  return modules(path) as MenuItem[];
}
