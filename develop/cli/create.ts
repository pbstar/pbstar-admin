import { menuPages } from "./menus";
import { input, select } from "@inquirer/prompts";
import { navIcons } from "../../main/src/navigation/icons";
import {
  closeSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { copyTemplate } from "./copy-template";
import { join } from "node:path";
import {
  cloneExternal,
  prepareExternal,
  registerExternal,
  undoRegistration,
} from "./register-external";
import {
  root,
  templateDir,
  validKey,
  validateEntries,
  validateRegistry,
  type AppRecord,
} from "./registry";
import { accent, banner, fail, info, ok, theme } from "./ui";

const appsDir = join(root, "apps");
const manifest = join(appsDir, "apps.json");
const required = (value: string) => Boolean(value.trim()) || "不能为空";

async function readRepository() {
  const external = await select({
    theme,
    message: "应用类型",
    choices: [
      { name: "内部应用", value: false },
      { name: "外部应用", value: true },
    ],
  });
  if (!external) return "";
  return input({
    theme,
    message: "Git 仓库地址",
    validate: (value) =>
      /^(?:https?:\/\/|ssh:\/\/|git@[\w.-]+:)\S+\.git$/.test(value.trim()) ||
      "请输入以 .git 结尾的 HTTPS 或 SSH 仓库地址",
  });
}

async function readOptions() {
  const appKey = await input({
    theme,
    message: "应用标识",
    validate: (v) => validKey(v) || "请输入有效的非保留应用标识",
  });
  const name = (
    await input({
      theme,
      message: "应用名称",
      default: appKey,
      validate: required,
    })
  ).trim();
  const group = (
    await input({
      theme,
      message: "应用分组",
      default: "内置应用",
      validate: required,
    })
  ).trim();
  const icon = await select({
    theme,
    message: "应用图标",
    default: "Menu",
    choices: [...navIcons.keys()],
  });
  return { appKey, name, group, icon };
}

function createApp(
  options: Awaited<ReturnType<typeof readOptions>>,
  url: string,
  source: string,
  lock: string,
) {
  const { appKey } = options;
  const records: AppRecord[] = JSON.parse(readFileSync(manifest, "utf8"));
  validateRegistry(records);
  let devPort = 8801;
  while (records.some((app) => app.devPort === devPort)) devPort++;
  records.push({ ...options, devPort, proUrl: "" });
  validateRegistry(records);
  validateEntries(templateDir);
  const target = join(appsDir, appKey);
  const external = url ? prepareExternal(appKey) : null;
  writeFileSync(lock, JSON.stringify(records, null, 2) + "\n");
  mkdirSync(target); // 独占新目录，失败时只清理本次创建的内容。
  let registering = false;
  try {
    if (source) {
      for (const file of readdirSync(source))
        renameSync(join(source, file), join(target, file));
    }
    copyTemplate(target, appKey, !!url);
    validateEntries(target);
    const pages = menuPages(target);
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

async function registerApp(url: string, source: string) {
  const options = await readOptions();
  const lock = manifest + ".lock";
  const fd = openSync(lock, "wx");
  closeSync(fd);
  try {
    const pages = createApp(options, url, source, lock);
    ok(`已登记 ${accent(options.appKey)}`);
    if (url) {
      info(
        `请在 apps/${options.appKey} 手动提交并推送模板，再回主仓库登记子模块`,
      );
      info(accent(`git submodule add -- ${url} apps/${options.appKey}`));
    }
    for (const page of pages)
      info(`待登记菜单权限  ${page.key}（${page.name}）`);
  } catch (error) {
    rmSync(lock, { force: true });
    throw error;
  }
  info(`运行 ${accent("pnpm install")} 安装依赖，发布前填写 proUrl`);
  info("在权限管理中登记菜单，再为角色授权");
}

async function main() {
  banner("创建子应用");
  const url = (await readRepository()).trim();
  const source = url && mkdtempSync(join(appsDir, ".create-"));
  try {
    if (source) cloneExternal(url, source);
    await registerApp(url, source);
  } finally {
    if (source) rmSync(source, { recursive: true, force: true });
  }
}

main().catch((error) => {
  fail(error.message);
  process.exitCode = 1;
});
