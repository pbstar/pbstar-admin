import type { MenuItem } from "@Passets/utils/permission";

export const HOME_PATH = "/admin/pHome";

export const appPath = (key: string, path: string) =>
  `/admin/${key}?${key}=${encodeURIComponent(path)}`;

// 调用方只传 apps.json 已登记的应用标识。加载失败的菜单由 Store 在下次导航重试。
export async function loadAppMenus(appKey: string): Promise<MenuItem[]> {
  try {
    const mod = await import(`../../../apps/${appKey}/src/constants/menus`);
    return mod.default ?? [];
  } catch (err) {
    console.error(`加载子应用【${appKey}】菜单失败:`, err);
    return [];
  }
}
