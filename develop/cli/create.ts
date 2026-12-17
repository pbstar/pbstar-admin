import { menuPages } from "./menus";
import { input, select } from "@inquirer/prompts";
import { execFileSync } from "node:child_process";
import { closeSync, mkdirSync, openSync, readFileSync,
  renameSync, rmSync, writeFileSync } from "node:fs";
import { copyTemplate } from "./copyTemplate";
import { join } from "node:path";
import { prepareExternal, registerExternal, undoRegistration } from "./registerExternal";
import { root, templateDir, validKey, validateEntries, validateRegistry, type AppRecord } from "./registry";
import { accent, banner, fail, info, ok, theme } from "./ui";

const appsDir = join(root, "apps");
const manifest = join(appsDir, "apps.json");
const required = (value: string) => Boolean(value.trim()) || "不能为空";

async function readOptions() {
  const mode = await select({ theme, message: "接入方式", choices: [
    { name: "内部应用  从模板创建", value: "internal" },
    { name: "外部应用  接入已有工程", value: "existing" },
    { name: "外部应用  用模板初始化已有提交的仓库", value: "template" },
  ] });
  const appKey = await input({ theme, message: "应用标识", validate: v => validKey(v) || "请输入有效的非保留应用标识" });
  const name = (await input({ theme, message: "应用名称", default: appKey, validate: required })).trim();
  const group = (await input({ theme, message: "应用分组", default: "内置应用", validate: required })).trim();
  const icon = (await input({ theme, message: "Element Plus 图标", default: "Menu", validate: required })).trim();
  const url = mode === "internal" ? "" : await input({ theme, message: "Git 仓库地址", validate: v =>
    /^(https?:\/\/[^\s]+|git@[\w.-]+:[^\s]+)\.git$/.test(v) || "请输入 HTTPS 或 SSH 仓库地址" });
  return { mode, appKey, name, group, icon, url };
}

function prepareFiles(options: Awaited<ReturnType<typeof readOptions>>, target: string) {
  if (options.url) {
    execFileSync("git", ["clone", "--", options.url, target], { cwd: root, stdio: "inherit" });
    execFileSync("git", ["rev-parse", "--verify", "HEAD"], { cwd: target });
  }
  if (options.mode !== "existing") copyTemplate(target, options.appKey, Boolean(options.url));
  validateEntries(target);
  return menuPages(options.appKey, target);
}

function createApp(options: Awaited<ReturnType<typeof readOptions>>, lock: string) {
  const { appKey, name, group, icon, url } = options;
  const records: AppRecord[] = JSON.parse(readFileSync(manifest, "utf8"));
  validateRegistry(records);
  let devPort = 8801;
  while (records.some(app => app.devPort === devPort)) devPort++;
  records.push({ appKey, name, group, icon, devPort, proUrl: "" });
  validateRegistry(records);
  validateEntries(templateDir);
  const target = join(appsDir, appKey);
  const external = url ? prepareExternal(appKey) : null;
  writeFileSync(lock, JSON.stringify(records, null, 2) + "\n");
  mkdirSync(target); // 独占新目录，失败时只清理本次创建的内容。
  let registering = false;
  try {
    const pages = prepareFiles(options, target);
    if (external) {
      registering = true;
      registerExternal(url, external);
    }
    renameSync(lock, manifest);
    return pages;
  } catch (error) {
    if (registering && external) undoRegistration(external);
    rmSync(target, { recursive: true, force: true });
    throw error;
  }
}

async function main() {
  banner("创建子应用");
  const options = await readOptions();
  const lock = manifest + ".lock";
  const fd = openSync(lock, "wx");
  closeSync(fd);
  try {
    const pages = createApp(options, lock);
    ok(`已登记 ${accent(options.appKey)}`);
    for (const page of pages) info(`待登记菜单权限  ${page.key}（${page.name}）`);
  } catch (error) {
    rmSync(lock, { force: true });
    throw error;
  }
  info(`运行 ${accent("pnpm install")} 安装依赖，发布前填写 proUrl`);
  info(`使用 Mock 时，停服后运行 ${accent("pnpm mock:sync")}，再手动配置角色授权`);
}

main().catch(error => { fail(error.message); process.exitCode = 1; });
