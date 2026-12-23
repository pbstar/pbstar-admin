import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AppInfo } from "@Pmain/navigation/config";
import { warn } from "./ui";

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
  ].includes(key);

export function validateRegistry(apps: AppInfo[]) {
  const keys = new Set<string>();
  const ports = new Set<number>();
  for (const { appKey, devPort, name, icon, proUrl } of apps) {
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
      ![name, icon].every((v) => typeof v === "string" && v.trim()) ||
      typeof proUrl !== "string"
    ) {
      throw Error(`${appKey} 的应用登记信息不完整`);
    }
    keys.add(appKey);
    ports.add(devPort);
  }
}

export function validateReleaseApp(app: AppInfo) {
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
    if (!statSync(path, { throwIfNoEntry: false })?.isFile())
      throw Error(`缺少应用文件：${path}`);
  }
}

// 子模块名可以自定义，按 Git 登记的相对路径识别外部应用。
export function externalPaths() {
  if (!existsSync(join(root, ".gitmodules"))) return [];
  const args = [
    "config",
    "--file",
    ".gitmodules",
    "-z",
    "--get-regexp",
    "^submodule\\..+\\.path$",
  ];
  const { status, error, stdout, stderr } = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
  });
  if (error) throw error;
  if (status !== 0 && status !== 1)
    throw Error(`读取 .gitmodules 失败：${stderr.trim()}`);
  return stdout
    .split("\0")
    .map((entry) => entry.split("\n")[1])
    .filter((path) => /^apps\/[a-z0-9-]+$/.test(path));
}

function isAbsentExternal({ appKey }: AppInfo) {
  const path = `apps/${appKey}`;
  const dir = join(root, path);
  return (
    (!existsSync(dir) || !readdirSync(dir).length) &&
    externalPaths().includes(path)
  );
}

export function availableApps(apps: AppInfo[]) {
  return apps.filter((app) => {
    if (!isAbsentExternal(app)) return true;
    warn(
      `跳过未初始化的外部应用 ${app.appKey}，请执行 git submodule update --init`,
    );
    return false;
  });
}
