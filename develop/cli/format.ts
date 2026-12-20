import { spawnSync } from "node:child_process";
import { prettierArgs } from "./prettier";
import { root } from "./registry";
import { banner, fail, ok } from "./ui";

banner("代码格式化");
const { status, error } = spawnSync(
  process.execPath,
  [...prettierArgs, "--write"],
  {
    cwd: root,
    stdio: "inherit",
  },
);
if (status === 0) ok("格式化完成");
else {
  fail(error?.message || "格式化失败");
  process.exitCode = 1;
}
