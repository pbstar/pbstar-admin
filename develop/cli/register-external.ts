import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { externalPaths, root } from "./registry";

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
  if (git("ls-files", "--", path).trim() || externalPaths().includes(path))
    throw Error(`子模块路径已被跟踪：${path}`);
  // submodule add 会暂存整个 .gitmodules，不能顺带暂存用户的其他编辑。
  const status = git("status", "--porcelain", "--", ".gitmodules");
  if (status && !/^[AM] /.test(status))
    throw Error("请先处理 .gitmodules 的未暂存修改或删除操作");
  const previous = existsSync(file) ? readFileSync(file) : null;
  const sources = [["--local"]];
  if (previous) sources.push(["--file", file]);
  for (const source of sources) {
    const config = spawnSync(
      "git",
      ["config", ...source, "--get-regexp", `^submodule\\.${path}\\.`],
      { cwd: root },
    );
    if (config.status !== 1) throw Error(`无法使用子模块配置：${path}`);
  }
  return { path, file, previous };
}

export function commitTemplate(path: string) {
  git("-C", path, "add", "--", ".");
  git("-C", path, "commit", "-m", "feat: 初始化子应用模板");
}

export function registerExternal(url: string, path: string) {
  git("submodule", "add", "--", url, path);
}

export function undoRegistration(state: ReturnType<typeof prepareExternal>) {
  const { path, file, previous } = state;
  spawnSync(
    "git",
    ["config", "--local", "--remove-section", `submodule.${path}`],
    { cwd: root },
  );
  const remove = [path];
  if (previous) {
    writeFileSync(file, previous);
    git("add", "--", ".gitmodules");
  } else {
    rmSync(file, { force: true });
    remove.push(".gitmodules");
  }
  git("update-index", "--force-remove", "--", ...remove);
}
