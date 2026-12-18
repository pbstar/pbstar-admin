import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import dayjs from "dayjs";
import JSZip from "jszip";
import type { RsbuildPlugin } from "@rsbuild/core";
import { row } from "../cli/ui";

export const distZipPlugin = (): RsbuildPlugin => ({
  name: "dist-zip",
  setup(api) {
    api.onAfterBuild(async () => {
      const { distPath, rootPath } = api.context;
      const zipDir = path.join(rootPath, "develop", "distZip");
      const appKey = path.basename(distPath);
      const zipPath = path.join(
        zipDir,
        appKey + dayjs().format("YYYYMMDDHHmm") + ".zip",
      );
      const zip = new JSZip();

      for (const entry of await readdir(distPath, {
        recursive: true,
        withFileTypes: true,
      })) {
        const file = path.join(entry.parentPath, entry.name);
        const relative = path
          .relative(distPath, file)
          .split(path.sep)
          .join("/");
        if (entry.isDirectory()) zip.folder(relative);
        else if (entry.isFile()) zip.file(relative, await readFile(file));
      }

      await mkdir(zipDir, { recursive: true });
      const data = await zip.generateAsync({ type: "nodebuffer" });
      await writeFile(zipPath, data);
      row(
        appKey,
        `${(data.length / 1_000_000).toFixed(2)} MB  ${path.relative(rootPath, zipPath)}`,
      );
    });
  },
});
