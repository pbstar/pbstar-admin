import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./registry";

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" });

export function cloneExternal(url: string, dir: string) {
  git("clone", "--quiet", "--no-checkout", "--", url, dir);
  // 没有任何引用才是无提交的空仓库，默认分支失效时不能直接初始化。
  if (!git("-C", dir, "for-each-ref", "--count=1")) return;
  const tree = git(
    "-C",
    dir,
    "ls-tree",
    "-z",
    "--format=%(objectmode) %(path)",
    "HEAD",
  );
  if (!tree) return;
  // 只允许一个普通 README 文件，排除同名目录、符号链接和子模块。
  if (
    !/^100(?:644|755) README(?:\.(?:md|markdown|txt|rst|adoc))?\0$/i.test(tree)
  ) {
    throw Error(
      "外部仓库已有其他内容，请使用空仓库或仅含一个 README 文件的仓库",
    );
  }
  git("-C", dir, "checkout", "HEAD", "--", ".");
}

export function prepareExternal(key: string) {
  const path = `apps/${key}`;
  const file = join(root, ".gitmodules");
  if (git("ls-files", "--", path).trim())
    throw Error(`子模块路径已被跟踪：${path}`);
  const previous = existsSync(file) ? readFileSync(file) : null;
  if (!previous && git("ls-files", "--", ".gitmodules").trim()) {
    throw Error("主仓库的 .gitmodules 已被删除，请先处理该变更");
  }
  for (const source of [["--local"], ...(previous ? [["--file", file]] : [])]) {
    const config = spawnSync(
      "git",
      ["config", ...source, "--get-regexp", `^submodule\\.${path}\\.`],
      { cwd: root },
    );
    if (config.status !== 1) throw Error(`无法使用子模块配置：${path}`);
  }
  return { path, file, previous };
}

export function registerExternal(
  url: string,
  state: ReturnType<typeof prepareExternal>,
) {
  // 空仓库尚无提交可供引用，只写工作区配置，子模块指针由用户提交模板后登记。
  const { path, file } = state;
  git("config", "--file", file, `submodule.${path}.path`, path);
  git("config", "--file", file, `submodule.${path}.url`, url);
}

export function undoRegistration(state: ReturnType<typeof prepareExternal>) {
  const { file, previous } = state;
  if (previous) writeFileSync(file, previous);
  else rmSync(file, { force: true });
}
