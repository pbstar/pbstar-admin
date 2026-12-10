import { spawn } from "child_process";
import path from "path";
import chalk from "chalk";
import apps from "../../apps/apps.json" with { type: "json" };
import { root as ROOT, templateDir, validateRegistry, validateEntries, isAbsentExternal } from "./registry";
import { banner, divider, ok, fail, warn } from "./ui";

banner("🔍 TypeScript 类型检查");
const targets = ["main/tsconfig.json", "develop/tsconfig.json"];
validateRegistry(apps);
validateEntries(templateDir);
for (const app of apps) {
  if (isAbsentExternal(app)) {
    warn(`跳过未初始化的外部应用：${app.appKey}`);
    continue;
  }
  validateEntries(path.join(ROOT, "apps", app.appKey));
  targets.push(`apps/${app.appKey}/tsconfig.json`);
}

/** 跑单个工程的类型检查，输出按完成顺序打印，避免并行交错难读 */
const runCheck = (
  tsconfig: string,
): Promise<{ tsconfig: string; code: number | null }> =>
  new Promise((resolve) => {
    const child = spawn("vue-tsc", ["-p", tsconfig, "--noEmit"], {
      cwd: ROOT,
      shell: process.platform === "win32",
    });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("error", (error) => fail(`无法运行 vue-tsc：${error.message}`));
    child.on("close", (code) => {
      console.log(
        `  ${chalk.cyan("▶")} ${tsconfig} ${code === 0 ? chalk.green("✓") : chalk.red("✗")}`,
      );
      if (output.trim()) console.log(output.trimEnd());
      resolve({ tsconfig, code });
    });
  });

const results = await Promise.all(targets.map(runCheck));

divider();
const failed = results.filter((r) => r.code !== 0);
if (failed.length) {
  fail(`以下工程类型检查未通过：${failed.map((r) => r.tsconfig).join("、")}`);
  process.exit(1);
}
ok(`全部 ${targets.length} 个工程类型检查通过`);
