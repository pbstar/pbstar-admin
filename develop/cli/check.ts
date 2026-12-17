import { catalog, menuPages, readMenus } from "./menus";
import { missingPages } from "./permissions";
import { spawn } from "child_process";
import path from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { copyTemplate } from "./copyTemplate";
import chalk from "chalk";
import apps from "../../apps/apps.json" with { type: "json" };
import { root as ROOT, templateDir, validateRegistry, validateEntries, isAbsentExternal } from "./registry";
import { banner, ok, fail, warn } from "./ui";

banner("🔍 TypeScript 类型检查");
const targets = ["main/tsconfig.json", "develop/tsconfig.json"];
validateRegistry(apps);
validateEntries(templateDir);
for (const page of missingPages(catalog(apps))) warn(`Mock 种子未登记 ${page.appKey} / ${page.key}`);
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

// 模板的相对引用以 apps 下的生成目录为准，直接检查模板源码会解析到错误路径。
const sample = mkdtempSync(path.join(ROOT, "apps/.check-"));
async function checkAll() {
  try {
    copyTemplate(sample, "sample", false);
    menuPages("sample", readMenus(sample));
    targets.push(path.join(sample, "tsconfig.json"));
    return await Promise.all(targets.map(runCheck));
  } finally {
    rmSync(sample, { recursive: true, force: true });
  }
}
const results = await checkAll();

const failed = results.filter((r) => r.code !== 0);
if (failed.length) {
  fail(`以下工程类型检查未通过：${failed.map((r) => r.tsconfig).join("、")}`);
  process.exit(1);
}
ok(`全部 ${targets.length} 个工程类型检查通过`);
