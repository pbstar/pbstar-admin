import { spawn } from "node:child_process";
import { prettierArgs, prettierBin } from "./prettier";
import { root } from "./registry";
import { banner, fail, ok } from "./ui";

banner("代码格式化");
const code = await new Promise<number | null>((resolve) => {
  const child = spawn(
    process.execPath,
    [prettierBin, "--write", ...prettierArgs],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  child.on("error", (error) => {
    fail(`无法运行 prettier：${error.message}`);
    resolve(1);
  });
  child.on("close", resolve);
});
if (code === 0) ok("格式化完成");
else {
  fail("格式化失败");
  process.exit(1);
}
