import { execFileSync } from "child_process";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { input, select } from "@inquirer/prompts";
import { program } from "commander";
import chalk from "chalk";
import apps from "../../apps/apps.json" with { type: "json" };
import { banner, divider, ok, fail } from "./ui";

// 仓库根目录：由 import.meta.url 推导，避免依赖进程 cwd
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../");

const projects = [
  "全局工程",
  "assets",
  "components",
  "develop",
  "main",
  ...apps.map((item) => item.appKey),
];

const handleDep = async (mode: "add" | "remove") => {
  const isAdd = mode === "add";
  banner(isAdd ? "📦 添加依赖包" : "🗑 移除依赖包");
  try {
    const currentValue = await select({
      message: isAdd
        ? "请选择要添加依赖包的工程"
        : "请选择要移除依赖包的工程",
      choices: projects.map((value) => ({ value, name: value })),
    });
    const packageName = await input({
      message: isAdd
        ? "请输入要添加的依赖包名称"
        : "请输入要移除的依赖包名称",
    });
    let packageType = "";
    if (isAdd) {
      packageType = await select({
        message: "请选择要添加的依赖包类型",
        choices: [
          { value: "dependencies", name: "dependencies" },
          { value: "devDependencies", name: "devDependencies" },
        ],
      });
    }
    const packages = packageName.trim().split(/\s+/);
    if (packages.some(name => !name || name.startsWith("-"))) throw Error("请输入有效的依赖名称");
    const app = apps.find(item => item.appKey === currentValue);
    const scope = currentValue === "全局工程" ? ["-w"] : ["--filter", app ? `./apps/${app.appKey}` : currentValue];
    const args = [...scope, mode];
    if (isAdd && packageType === "devDependencies") args.push("-D");
    args.push(...packages);
    divider();
    ok(`执行：${chalk.cyan(["pnpm", ...args].join(" "))}`);
    // 复用 pnpm run 提供的 JS 入口，Windows 也无需经 cmd.exe 转义包名。
    const pnpm = process.env.npm_execpath;
    if (!pnpm) throw Error("请通过 pnpm run 启动依赖管理命令");
    const jsEntry = /\.(?:cjs|mjs|js)$/i.test(pnpm);
    execFileSync(jsEntry ? process.execPath : pnpm, jsEntry ? [pnpm, ...args] : args, { stdio: "inherit", cwd: ROOT });
  } catch (err) {
    fail("操作失败：");
    console.error(err);
    process.exit(1);
  }
};

program.version("1.0.0").description("管理依赖包");
program.command("add").description("添加依赖包").action(() => handleDep("add"));
program.command("remove").description("移除依赖包").action(() => handleDep("remove"));
program.parse(process.argv);
