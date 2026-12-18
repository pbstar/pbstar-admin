import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { checkbox } from "@inquirer/prompts";
import { program } from "commander";
import apps from "../../apps/apps.json" with { type: "json" };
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
const rsbuildBin = join(
  dirname(
    createRequire(join(root, "package.json")).resolve(
      "@rsbuild/core/package.json",
    ),
  ),
  "bin/rsbuild.js",
);

function reportStartup(pending: Set<string>, key: string, time: number | null) {
  if (!pending.size) return;
  if (time === null) pending.add(key);
  else if (pending.delete(key))
    row(key, `${(time / 1000).toFixed(2)}s`.padStart(6));
  if (!pending.size) {
    const url = accent(`http://localhost:${ports.get("main")}/`);
    console.log(`\n${accent("›")} 主应用  ${url}  ${dim("Ctrl+C 停止")}\n`);
  }
}

function startDevServers(keys: string[]) {
  let stopping = false;
  const pending = new Set(keys);
  const children = keys.map((key) => {
    const args = [
      "dev",
      "--environment",
      key,
      "--port",
      String(ports.get(key)),
      "--log-level",
      "warn",
    ];
    if (keys.length === 1 && key === "main") args.push("--open");
    const child = spawn(process.execPath, [rsbuildBin, ...args], {
      stdio: ["inherit", "inherit", "inherit", "ipc"],
      cwd: root,
      env: { ...process.env, PBSTAR_DEV_APP: key },
    });
    child.on("message", (time: number | null) =>
      reportStartup(pending, key, time),
    );
    child.on("error", (err) => {
      process.exitCode = 1;
      fail(`${key} 启动失败，${err.message}`);
    });
    child.on("exit", (code, signal) => {
      reportStartup(pending, key, null);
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

async function selectApps(mode: Mode, value?: string) {
  const all = [...ports.keys()];
  if (value === undefined) {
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
        choices: entries.map(({ appKey, name, devPort }) => ({
          value: appKey,
          short: appKey,
          name: `${appKey.padEnd(12)}  ${mode === "dev" ? dim(`${devPort}  `) : ""}${name}`,
          checked: appKey === "main",
          disabled: appKey === "main" && "必选",
        })),
      },
      { clearPromptOnDone: true },
    );
    return [...new Set(["main", ...keys])];
  }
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
  const keys = await selectApps(mode, value);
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
    execFileSync(
      process.execPath,
      [rsbuildBin, "build", "--environment", key, "--log-level", "warn"],
      {
        stdio: "inherit",
        cwd: root,
      },
    );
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
