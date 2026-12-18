import { execFileSync } from "child_process";
import { root } from "./registry";
import { input, select } from "@inquirer/prompts";
import { program } from "commander";
import apps from "../../apps/apps.json" with { type: "json" };
import { accent, banner, fail, info, ok, theme } from "./ui";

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
  banner(isAdd ? "添加依赖" : "移除依赖");
  try {
    const currentValue = await select({
      theme,
      message: "目标工程",
      choices: projects,
    });
    const packageName = await input({ theme, message: "依赖名称" });
    const packageType =
      isAdd &&
      (await select({
        theme,
        message: "依赖类型",
        choices: ["dependencies", "devDependencies"],
      }));
    const packages = packageName.trim().split(/\s+/);
    if (packages.some((name) => !name || name.startsWith("-")))
      throw Error("请输入有效的依赖名称");
    const app = apps.find((item) => item.appKey === currentValue);
    const scope =
      currentValue === "全局工程"
        ? ["-w"]
        : ["--filter", app ? `./apps/${app.appKey}` : currentValue];
    const args = [...scope, mode];
    if (packageType === "devDependencies") args.push("-D");
    args.push(...packages);
    info(accent(["pnpm", ...args].join(" ")));
    // 复用 pnpm run 提供的 JS 入口，Windows 也无需经 cmd.exe 转义包名。
    const pnpm = process.env.npm_execpath;
    if (!pnpm) throw Error("请通过 pnpm run 启动依赖管理命令");
    const jsEntry = /\.(?:cjs|mjs|js)$/i.test(pnpm);
    execFileSync(
      jsEntry ? process.execPath : pnpm,
      jsEntry ? [pnpm, ...args] : args,
      { stdio: "inherit", cwd: root },
    );
    ok(isAdd ? "已添加依赖" : "已移除依赖");
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
};

program.version("1.0.0").description("管理依赖包");
program
  .command("add")
  .description("添加依赖包")
  .action(() => handleDep("add"));
program
  .command("remove")
  .description("移除依赖包")
  .action(() => handleDep("remove"));
program.parse(process.argv);
