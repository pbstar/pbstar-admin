import { execFileSync } from "node:child_process";
import { input, select } from "@inquirer/prompts";
import { program } from "commander";
import apps from "@Papps/apps.json" with { type: "json" };
import { availableApps, root } from "./registry";
import { accent, banner, fail, info, ok, theme } from "./ui";

async function handleDep(mode: "add" | "remove") {
  const title = mode === "add" ? "添加依赖" : "移除依赖";
  banner(title);
  const project = await selectProject();
  const names = await input({ theme, message: "依赖名称" });
  const packages = names.trim().split(/\s+/);
  if (packages.some((name) => !name || name.startsWith("-")))
    throw Error("请输入有效的依赖名称");
  const args = project === "." ? ["-w", mode] : ["--filter", project, mode];
  if (mode === "add") {
    const type = await select({
      theme,
      message: "依赖类型",
      choices: ["dependencies", "devDependencies"],
    });
    if (type === "devDependencies") args.push("-D");
  }
  runPnpm([...args, ...packages]);
  ok(`${title}完成`);
}

function selectProject() {
  return select({
    theme,
    message: "目标工程",
    choices: [
      { name: "全局工程", value: "." },
      "assets",
      "components",
      "develop",
      "main",
      ...availableApps(apps).map(({ appKey }) => ({
        name: appKey,
        value: `./apps/${appKey}`,
      })),
    ],
  });
}

// 使用 pnpm 的 JS 入口，避免 Windows 经 cmd.exe 转义包名。
function runPnpm(args: string[]) {
  const pnpm = process.env.npm_execpath;
  if (!pnpm) throw Error("请通过 pnpm run 启动依赖管理命令");
  info(accent(["pnpm", ...args].join(" ")));
  const jsEntry = /\.(?:cjs|mjs|js)$/i.test(pnpm);
  execFileSync(
    jsEntry ? process.execPath : pnpm,
    jsEntry ? [pnpm, ...args] : args,
    {
      stdio: "inherit",
      cwd: root,
    },
  );
}

for (const mode of ["add", "remove"] as const) {
  program
    .command(mode)
    .description(mode === "add" ? "添加依赖包" : "移除依赖包")
    .action(() => handleDep(mode));
}
program.parseAsync().catch((error) => {
  fail(error.message);
  process.exitCode = 1;
});
