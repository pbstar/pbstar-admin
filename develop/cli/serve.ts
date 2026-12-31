import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkbox } from "@inquirer/prompts";
import { program } from "commander";
import { apps } from "@Papps/manifest";
import {
  root,
  validateRegistry,
  availableApps,
  validateReleaseApp,
} from "./registry";
import { validateMenus } from "./menus";
import { accent, banner, dim, fail, ok, row, theme, warn } from "./ui";

validateRegistry(apps);
const entries = [{ appKey: "main", name: "主应用", devPort: 8800 }, ...apps];
const ports = new Map(entries.map((app) => [app.appKey, app.devPort]));
const isWin = process.platform === "win32";
type Mode = "dev" | "build";

// Windows 经 shell 启动会丢失 IPC 通道，直接由 Node 执行 Rsbuild 入口，避免 cmd.exe 包装。
const rsbuildBin = fileURLToPath(
  new URL(
    "./bin/rsbuild.js",
    import.meta.resolve("@rsbuild/core/package.json"),
  ),
);

function createCompileReporter(pending: Set<string>, key: string) {
  let failed = false;
  return (time: number | null) => {
    if (time === null) {
      failed = true;
      if (pending.size) pending.add(key);
      return;
    }
    const first = pending.delete(key);
    if (failed) ok(`${key} 编译成功`);
    else if (first) row(key, `${(time / 1000).toFixed(2)}s`.padStart(6));
    failed = false;
    if (first && !pending.size) {
      const url = accent(`http://localhost:${ports.get("main")}/`);
      console.log(`\n${accent("›")} 主应用  ${url}  ${dim("Ctrl+C 停止")}\n`);
    }
  };
}

function rsbuildArgs(mode: Mode, key: string) {
  return [
    rsbuildBin,
    mode,
    "--config",
    "develop/rsbuild.config.ts",
    "--environment",
    key,
    "--log-level",
    "warn",
  ];
}

function startServer(key: string, open: boolean) {
  const args = rsbuildArgs("dev", key);
  args.push("--port", String(ports.get(key)));
  if (open) args.push("--open");
  const child = spawn(process.execPath, args, {
    stdio: ["inherit", "inherit", "inherit", "ipc"],
    cwd: root,
  });
  child.on("error", (err) => {
    process.exitCode = 1;
    fail(`${key} 启动失败，${err.message}`);
  });
  return child;
}

function startDevServers(keys: string[]) {
  let stopping = false;
  const pending = new Set(keys);
  const children = keys.map((key) => {
    const child = startServer(key, keys.length === 1 && key === "main");
    const report = createCompileReporter(pending, key);
    child.on("message", report);
    child.on("exit", (code, signal) => {
      report(null);
      if (!stopping && !signal && code !== 0)
        warn(`${key} 异常退出（退出码 ${code}）`);
    });
    return child;
  });

  function stop(signal: NodeJS.Signals) {
    stopping = true;
    for (const child of children) {
      if (isWin && child.pid)
        spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
      else child.kill(signal);
    }
    process.exit(0);
  }
  process.once("SIGINT", () => stop("SIGINT"));
  process.once("SIGTERM", () => stop("SIGTERM"));
}

async function selectApps(mode: Mode) {
  const choices = entries.map(({ appKey, name, devPort }) => {
    const port = mode === "dev" ? dim(`${devPort}  `) : "";
    return {
      value: appKey,
      short: appKey,
      name: `${appKey.padEnd(12)}  ${port}${name}`,
      checked: appKey === "main",
      disabled: appKey === "main" && "必选",
    };
  });
  const keys = await checkbox(
    {
      message: mode === "dev" ? "选择启动应用" : "选择构建应用",
      theme: {
        prefix: theme.prefix,
        style: {
          keysHelpTip: () =>
            dim("↑↓ 移动   空格 选择   a 全选   i 反选   Enter 确认"),
        },
        i18n: { disabledError: "主应用必选" },
      },
      choices,
    },
    { clearPromptOnDone: true },
  );
  return [...new Set(["main", ...keys])];
}

function parseApps(value: string) {
  const all = [...ports.keys()];
  const names = value
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  if (
    !names.length ||
    names.some((name) => name !== "all" && !ports.has(name))
  ) {
    throw Error(`--apps 值无效，支持 ${all.join("、")} 或 all`);
  }
  if (names.includes("all")) return all;
  return [...new Set(names)];
}

async function run(mode: Mode, value?: string) {
  banner(mode === "dev" ? "开发服务" : "生产构建");
  const keys = value === undefined ? await selectApps(mode) : parseApps(value);
  const selected = apps.filter((app) => keys.includes(app.appKey));
  if (mode === "dev") {
    startDevServers([
      "main",
      ...availableApps(selected).map((app) => app.appKey),
    ]);
    return;
  }

  const targets = keys.includes("main") ? apps : selected;
  targets.forEach(validateReleaseApp);
  validateMenus(targets);
  for (const key of keys) {
    execFileSync(process.execPath, rsbuildArgs("build", key), {
      stdio: "inherit",
      cwd: root,
    });
  }
  ok(`已构建 ${keys.length} 个应用`);
}

for (const mode of ["dev", "build"] as const) {
  program
    .command(mode)
    .description(mode === "dev" ? "启动应用模块" : "构建应用模块")
    .option(
      "--apps <names>",
      "指定应用，逗号分隔或 all（如 --apps system,example）",
    )
    .action(({ apps }) => run(mode, apps));
}

program.parseAsync().catch((error) => {
  fail(error.message);
  process.exitCode = 1;
});
