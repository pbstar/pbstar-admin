import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type registry from "../../apps/apps.json";

export type AppRecord = (typeof registry)[number];
export const root = fileURLToPath(new URL("../../", import.meta.url));
export const templateDir = join(root, "develop/cli/template");
export const validKey = (key: string) =>
  typeof key === "string" && /^[a-z0-9][a-z0-9-]*$/.test(key) &&
  !["all", "main", "assets", "develop", "components", "pbstar-admin", "phome", "puser", "node_modules"].includes(key);

export function validateRegistry(apps: AppRecord[]) {
  const keys = new Set<string>();
  const ports = new Set<number>();
  for (const app of apps) {
    const { appKey, devPort, appType, name, icon, group, proUrl } = app;
    if (!validKey(appKey) || keys.has(appKey)) throw Error(`应用标识无效或重复：${appKey}`);
    if (!Number.isInteger(devPort) || devPort < 8801 || devPort > 8899 || ports.has(devPort)) {
      throw Error(`${appKey} 的端口无效或重复：${devPort}`);
    }
    if (!["in", "out"].includes(appType) || ![name, icon, group].every(v => typeof v === "string" && v.trim()) ||
        typeof proUrl !== "string") throw Error(`${appKey} 的应用登记信息不完整`);
    keys.add(appKey);
    ports.add(devPort);
  }
}

export function validateReleaseApp(app: AppRecord, includesMain: boolean) {
  if (isAbsentExternal(app)) throw Error(`构建目标未初始化：${app.appKey}`);
  const menu = join(root, "apps", app.appKey, "src/constants/menus.ts");
  if (includesMain && !statSync(menu, { throwIfNoEntry: false })?.isFile()) {
    throw Error(`主应用缺少 ${app.appKey} 的菜单：${menu}`);
  }
  if (!app.proUrl.trim()) throw Error(`${app.appKey} 缺少生产地址 proUrl`);
  try {
    const url = new URL(app.proUrl, "https://localhost");
    if (["http:", "https:"].includes(url.protocol)) return;
  } catch {
    // 统一给出应用名称，便于定位批量发布中的错误配置。
  }
  throw Error(`${app.appKey} 的生产地址无效：${app.proUrl}`);
}

export function validateEntries(dir: string) {
  for (const entry of ["package.json", "tsconfig.json", "src/main.ts", "src/constants/menus.ts"]) {
    const path = join(dir, entry);
    if (!existsSync(path) || !statSync(path).isFile()) throw Error(`缺少应用文件：${path}`);
  }
}

export function isAbsentExternal(app: AppRecord) {
  const dir = join(root, "apps", app.appKey);
  return app.appType === "out" && (!existsSync(dir) || readdirSync(dir).length === 0);
}
