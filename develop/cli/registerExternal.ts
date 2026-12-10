import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./registry";

const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" });

export function prepareExternal(key: string) {
  const path = `apps/${key}`;
  const file = join(root, ".gitmodules");
  if (git("ls-files", "--", path).trim()) throw Error(`子模块路径已被跟踪：${path}`);
  const previous = existsSync(file) ? readFileSync(file) : null;
  const index = git("ls-files", "--stage", "--", ".gitmodules").trim();
  // submodule add 会暂存整个 .gitmodules，保留此前已暂存的其它子模块条目。
  if (git("diff", "--name-only", "--", ".gitmodules").trim() || (previous && !index)) {
    throw Error("请先暂存 .gitmodules 的已有修改");
  }
  for (const source of [["--local"], ...(previous ? [["--file", file]] : [])]) {
    const config = spawnSync("git", ["config", ...source, "--get-regexp", `^submodule\\.${path}\\.`], { cwd: root });
    if (config.status !== 1) throw Error(`无法使用子模块配置：${path}`);
  }
  return { path, file, previous, index };
}

export function registerExternal(url: string, state: ReturnType<typeof prepareExternal>) {
  // Git 可直接登记已经克隆并验证的检出，无需再次下载。
  git("submodule", "add", "--", url, state.path);
}

export function undoRegistration(state: ReturnType<typeof prepareExternal>) {
  const { path, file, previous, index } = state;
  git("rm", "--cached", "--ignore-unmatch", "-f", "--", path);
  if (previous) writeFileSync(file, previous);
  else rmSync(file, { force: true });
  if (index) {
    const [mode, hash] = index.split(" ");
    git("update-index", "--cacheinfo", mode, hash, ".gitmodules");
  } else {
    git("rm", "--cached", "--ignore-unmatch", "-f", "--", ".gitmodules");
  }
  const section = `submodule.${path}`;
  const probe = spawnSync("git", ["config", "--local", "--get-regexp", `^submodule\\.${path}\\.`], { cwd: root });
  if (probe.status === 0) git("config", "--local", "--remove-section", section);
}
