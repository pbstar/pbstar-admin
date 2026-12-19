import {
  defineConfig,
  type EnvironmentConfig,
  type RsbuildPluginAPI,
} from "@rsbuild/core";
import { pluginVue } from "@rsbuild/plugin-vue";
import { pluginSass } from "@rsbuild/plugin-sass";
import { distZipPlugin } from "./develop/plugins/dist-zip-plugin";
import apps from "./apps/apps.json" with { type: "json" };

const { PUBLIC_TITLE, PUBLIC_API_BASE_URL, PBSTAR_DEV_APP } = process.env;
const title = PUBLIC_TITLE || "PbstarAdmin";

const mainConfig: EnvironmentConfig = {
  html: {
    template: "./main/src/assets/html/index.html",
    title,
    favicon: "./main/src/assets/imgs/logo.svg",
  },
  source: {
    entry: { index: "./main/src/main.ts" },
    define: { "import.meta.env.PUBLIC_TITLE": JSON.stringify(title) },
  },
  output: { distPath: { root: "./develop/dist/main" } },
  resolve: { alias: { "@": "./main/src" } },
};

const createAppConfig = ({
  appKey,
  name,
}: (typeof apps)[number]): EnvironmentConfig => ({
  html: { title: name },
  source: { entry: { index: "./apps/main.ts" } },
  output: { distPath: { root: `./develop/dist/${appKey}` } },
  resolve: { alias: { "@": `./apps/${appKey}/src` } },
  dev: { hmr: false, liveReload: false },
});

export default defineConfig({
  plugins: [
    pluginVue(),
    pluginSass(),
    distZipPlugin(),
    !!PBSTAR_DEV_APP && {
      name: "dev-ready",
      setup(api: RsbuildPluginAPI) {
        api.onAfterEnvironmentCompile(({ stats, time }) => {
          process.send?.(stats && !stats.hasErrors() ? time : null);
        });
      },
    },
  ],
  dev: { cliShortcuts: false },
  output: { legalComments: "none" },
  resolve: {
    alias: {
      "@Pcomponents": "./components",
      "@Passets": "./assets",
      "@Papps": "./apps",
      "@Pmain": "./main/src",
    },
  },
  server: {
    // 主应用按登记端口加载子应用，端口被占用时不能自动顺延。
    strictPort: true,
    printUrls: false,
    proxy: PUBLIC_API_BASE_URL
      ? {
          "/api": {
            target: PUBLIC_API_BASE_URL,
            pathRewrite: { "^/api": "" },
            changeOrigin: true,
          },
        }
      : undefined,
  },
  environments: {
    main: mainConfig,
    ...Object.fromEntries(
      apps.map((app) => [app.appKey, createAppConfig(app)]),
    ),
  },
});
