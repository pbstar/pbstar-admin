import { input, select } from "@inquirer/prompts";
import { execFileSync } from "node:child_process";
import { closeSync, cpSync, mkdirSync, openSync, readFileSync, readdirSync,
  renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { prepareExternal, registerExternal, undoRegistration } from "./registerExternal";
import { root, templateDir, validKey, validateEntries, validateRegistry, type AppRecord } from "./registry";
import { banner, ok, fail } from "./ui";

const appsDir = join(root, "apps");
const manifest = join(appsDir, "apps.json");
const required = (value: string) => Boolean(value.trim()) || "不能为空";

async function readOptions() {
  const mode = await select({ message: "子应用接入方式", choices: [
    { name: "内部应用：用模板创建", value: "internal" },
    { name: "外部应用：接入已有工程", value: "existing" },
    { name: "外部应用：用模板初始化已提交的仓库", value: "template" },
  ] });
  const appKey = await input({ message: "appKey", validate: v => validKey(v) || "请输入有效的非保留应用标识" });
  const name = (await input({ message: "应用名称", default: appKey, validate: required })).trim();
  const group = (await input({ message: "分组", default: "内置应用", validate: required })).trim();
  const icon = (await input({ message: "图标", default: "el-icon-menu", validate: required })).trim();
  const url = mode === "internal" ? "" : await input({ message: "Git 仓库地址", validate: v =>
    /^(https?:\/\/[^\s]+|git@[\w.-]+:[^\s]+)\.git$/.test(v) || "请输入 HTTPS 或 SSH 仓库地址" });
  return { mode, appKey, name, group, icon, url };
}

function copyTemplate(target: string, key: string, external: boolean) {
  for (const entry of readdirSync(templateDir)) {
    if (!external && entry === ".gitignore") continue;
    const destination = join(target, entry);
    if (readdirSync(target).includes(entry)) throw Error(`模板与现有文件冲突：${entry}`);
    cpSync(join(templateDir, entry), destination, { recursive: true, force: false, errorOnExist: true });
  }
  // 仅替换模板自身的文件，保留外部仓库的 README 和其它内容。
  const files = readdirSync(templateDir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name !== ".gitignore")
    .map(entry => join(target, relative(templateDir, entry.parentPath), entry.name));
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    if (text.includes("app-template-package-name")) {
      writeFileSync(file, text.replaceAll("app-template-package-name", key));
    }
  }
}

function prepareFiles(options: Awaited<ReturnType<typeof readOptions>>, target: string) {
  if (options.url) {
    execFileSync("git", ["clone", "--", options.url, target], { cwd: root, stdio: "inherit" });
    execFileSync("git", ["rev-parse", "--verify", "HEAD"], { cwd: target });
  }
  if (options.mode !== "existing") copyTemplate(target, options.appKey, Boolean(options.url));
  validateEntries(target);
}

function createApp(options: Awaited<ReturnType<typeof readOptions>>, lock: string) {
  const { appKey, name, group, icon, url } = options;
  const records: AppRecord[] = JSON.parse(readFileSync(manifest, "utf8"));
  validateRegistry(records);
  let devPort = 8801;
  while (records.some(app => app.devPort === devPort)) devPort++;
  records.push({ appKey, name, group, icon, devPort, appType: url ? "out" : "in", proUrl: "" });
  validateRegistry(records);
  validateEntries(templateDir);
  const target = join(appsDir, appKey);
  const external = url ? prepareExternal(appKey) : null;
  writeFileSync(lock, JSON.stringify(records, null, 2) + "\n");
  mkdirSync(target); // 独占新目录，失败时只清理本次创建的内容。
  let registering = false;
  try {
    prepareFiles(options, target);
    if (external) {
      registering = true;
      registerExternal(url, external);
    }
    renameSync(lock, manifest);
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
    createApp(options, lock);
  } catch (error) {
    rmSync(lock, { force: true });
    throw error;
  }
  ok(`已登记 ${options.appKey}。请执行 pnpm install，并在发布前填写 proUrl。`);
}

main().catch(error => { fail(String(error)); process.exitCode = 1; });
