import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type registry from "../../apps/apps.json";
import { warn } from "./ui";

export type AppRecord = (typeof registry)[number];
export const root = fileURLToPath(new URL("../../", import.meta.url));
export const templateDir = join(root, "develop/cli/template");
export const validKey = (key: string) =>
  typeof key === "string" &&
  /^[a-z0-9][a-z0-9-]*$/.test(key) &&
  ![
    "all",
    "main",
    "assets",
    "develop",
    "components",
    "pbstar-admin",
    "phome",
    "puser",
    "node_modules",
  ].includes(key);

export function validateRegistry(apps: AppRecord[]) {
  const keys = new Set<string>();
  const ports = new Set<number>();
  for (const { appKey, devPort, name, icon, group, proUrl } of apps) {
    if (!validKey(appKey) || keys.has(appKey))
      throw Error(`应用标识无效或重复：${appKey}`);
    if (
      !Number.isInteger(devPort) ||
      devPort < 8801 ||
      devPort > 8899 ||
      ports.has(devPort)
    ) {
      throw Error(`${appKey} 的端口无效或重复：${devPort}`);
    }
    if (
      ![name, icon, group].every((v) => typeof v === "string" && v.trim()) ||
      typeof proUrl !== "string"
    ) {
      throw Error(`${appKey} 的应用登记信息不完整`);
    }
    keys.add(appKey);
    ports.add(devPort);
  }
}

export function validateReleaseApp(app: AppRecord) {
  if (isAbsentExternal(app)) throw Error(`构建目标未初始化：${app.appKey}`);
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
  for (const entry of ["package.json", "tsconfig.json", "src/menus.json"]) {
    const path = join(dir, entry);
    if (!existsSync(path) || !statSync(path).isFile())
      throw Error(`缺少应用文件：${path}`);
  }
}

function isAbsentExternal({ appKey }: AppRecord) {
  const dir = join(root, "apps", appKey);
  if (existsSync(dir) && readdirSync(dir).length) return false;
  if (!existsSync(join(root, ".gitmodules"))) return false;

  // 子模块名可以自定义，按 Git 登记的仓库相对路径匹配。
  const args = [
    "config",
    "--file",
    ".gitmodules",
    "--get-regexp",
    "^submodule\\..+\\.path$",
    `^apps/${appKey}$`,
  ];
  const { status, error, stderr } = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
  });
  if (error) throw error;
  if (status !== 0 && status !== 1)
    throw Error(`读取 .gitmodules 失败：${stderr.trim()}`);
  return status === 0;
}

export function availableApps(apps: AppRecord[]) {
  return apps.filter((app) => {
    if (!isAbsentExternal(app)) return true;
    warn(
      `跳过未初始化的外部应用 ${app.appKey}，请执行 git submodule update --init`,
    );
    return false;
  });
}
