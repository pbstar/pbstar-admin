import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import dayjs from "dayjs";
import JSZip from "jszip";
import type { RsbuildPlugin } from "@rsbuild/core";

export const distZipPlugin = (): RsbuildPlugin => ({
  name: "dist-zip",
  setup(api) {
    api.onAfterBuild(async () => {
      const { distPath, rootPath } = api.context;
      const zipDir = path.join(rootPath, "develop", "distZip");
      const name = path.basename(distPath) + dayjs().format("YYYYMMDDHHmm");
      const zipPath = path.join(zipDir, name + ".zip");
      const zip = new JSZip();

      for (const entry of await readdir(distPath, { recursive: true, withFileTypes: true })) {
        const file = path.join(entry.parentPath, entry.name);
        const relative = path.relative(distPath, file).split(path.sep).join("/");
        if (entry.isDirectory()) zip.folder(relative);
        else if (entry.isFile()) zip.file(relative, await readFile(file));
      }

      await mkdir(zipDir, { recursive: true });
      await writeFile(zipPath, await zip.generateAsync({ type: "nodebuffer" }));
      console.log(`ZIP 生成成功 ${zipPath}`);
    });
  },
});
