import { execFileSync, spawn, spawnSync } from "node:child_process";
import { checkbox } from "@inquirer/prompts";
import { program } from "commander";
import apps from "../../apps/apps.json" with { type: "json" };
import { root, validateRegistry, isAbsentExternal, validateReleaseApp } from "./registry";
import { banner, ok, warn, fail } from "./ui";

validateRegistry(apps);
const ports = new Map<string, number>([["main", 8800]]);
for (const app of apps) ports.set(app.appKey, app.devPort);
const isWin = process.platform === "win32";
type Mode = "dev" | "build";

function startDevServers(keys: string[]) {
  let stopping = false;
  const children = keys.map(key => {
    const args = ["dev", "--environment", key, "--port", String(ports.get(key))];
    if (keys.length === 1 && key === "main") args.push("--open");
    const child = spawn("rsbuild", args, {
      stdio: "inherit", cwd: root, shell: isWin,
      env: { ...process.env, PBSTAR_DEV_APP: key },
    });
    child.on("error", err => {
      process.exitCode = 1;
      fail(`${key} 启动失败，${err.message}`);
    });
    child.on("exit", (code, signal) => {
      if (!stopping && !signal && code !== 0) warn(`${key} 异常退出（退出码 ${code}）`);
    });
    console.log(`  ${key.padEnd(16)} http://localhost:${ports.get(key)}`);
    return child;
  });
  console.log("请通过主应用访问，按 Ctrl+C 停止全部服务。");

  function stop(signal: NodeJS.Signals) {
    stopping = true;
    for (const child of children) {
      if (isWin && child.pid) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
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
    const keys = await checkbox({
      message: `请选择要${mode === "dev" ? "启动" : "构建"}的应用模块`,
      choices: [
        { value: "main", name: "main（主应用）", checked: true, disabled: "必选" },
        ...apps.map(app => ({ value: app.appKey, name: app.appKey, description: `端口 ${app.devPort}` })),
      ],
    });
    return [...new Set(["main", ...keys])];
  }
  const names = value.split(",").map(name => name.trim()).filter(Boolean);
  if (!names.length || names.some(name => name !== "all" && !ports.has(name))) {
    throw Error(`--apps 值无效，支持 ${all.join("、")} 或 all`);
  }
  if (names.includes("all")) return all;
  return [...new Set(mode === "dev" ? ["main", ...names] : names)];
}

async function run(mode: Mode, value?: string) {
  const keys = await selectApps(mode, value);
  const selected = apps.filter(app => keys.includes(app.appKey));
  if (mode === "dev") {
    banner("PbstarAdmin 开发服务");
    const missing = selected.filter(isAbsentExternal).map(app => app.appKey);
    for (const key of missing) warn(`跳过尚未初始化的外部应用 ${key}，请执行 git submodule update --init`);
    startDevServers(keys.filter(key => !missing.includes(key)));
    return;
  }

  const includesMain = keys.includes("main");
  for (const app of includesMain ? apps : selected) validateReleaseApp(app, includesMain);
  const { catalog } = await import("./menus");
  catalog(includesMain ? apps : selected);
  banner(`构建 ${keys.join("、")}`);
  for (const key of keys) {
    execFileSync("rsbuild", ["build", "--environment", key], { stdio: "inherit", cwd: root, shell: isWin });
  }
  ok("构建完成");
}

for (const mode of ["dev", "build"] as const) {
  program.command(mode)
    .description(mode === "dev" ? "启动应用模块" : "构建应用模块")
    .option("--apps <names>", "指定应用，逗号分隔或 all（如 --apps system,example）")
    .action(({ apps }) => run(mode, apps));
}

program.parseAsync().catch(error => {
  fail(String(error));
  process.exitCode = 1;
});
