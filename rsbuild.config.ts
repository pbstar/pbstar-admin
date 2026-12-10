import { defineConfig, loadEnv } from "@rsbuild/core";
import type { EnvironmentConfig } from "@rsbuild/core";
import { pluginVue } from "@rsbuild/plugin-vue";
import { pluginSass } from "@rsbuild/plugin-sass";
import { mockMiddleware } from "./develop/mock/middleware";
import { distZipPlugin } from "./develop/plugins/distZipPlugin";
import apps from "./apps/apps.json" with { type: "json" };

// 配置文件运行在 Node 侧，显式读取 .env 环境变量（import.meta.env 不可靠）
const { rawPublicVars } = loadEnv();
const PUBLIC_TITLE = rawPublicVars.PUBLIC_TITLE;
const PUBLIC_API_BASE_URL = rawPublicVars.PUBLIC_API_BASE_URL;

const mock = rawPublicVars.PUBLIC_MOCK === "T";
const proxyToMain = mock && process.env.PBSTAR_DEV_APP && process.env.PBSTAR_DEV_APP !== "main";

const createAppConfig = (app: { appKey: string }): EnvironmentConfig => {
  const basePath = `./apps/${app.appKey}`;
  return {
    source: {
      entry: { index: `${basePath}/src/main.ts` },
    },
    output: {
      distPath: { root: `./develop/dist/${app.appKey}` },
    },
    resolve: {
      alias: {
        "@": basePath + "/src",
      },
    },
    dev: {
      hmr: false,
      liveReload: false,
    },
  };
};

const mainConfig: EnvironmentConfig = {
  html: {
    template: "./main/src/assets/html/index.html",
    title: PUBLIC_TITLE,
    favicon: "./main/src/assets/imgs/logo.svg",
  },
  source: {
    entry: { index: "./main/src/main.ts" },
  },
  output: {
    distPath: { root: "./develop/dist/main" },
  },
  resolve: {
    alias: { "@": "./main/src" },
  },
};

export default defineConfig({
  plugins: [pluginVue(), pluginSass(), distZipPlugin()],
  output: { legalComments: "none" },
  resolve: {
    alias: {
      "@Pcomponents": "./components",
      "@Passets": "./assets",
    },
  },
  server: {
    setup: ({ action, environments, server }) => {
      if (action === "dev" && mock && environments.main) {
        server.middlewares.use(mockMiddleware(rawPublicVars.PUBLIC_FREE_LOGIN === "T"));
      }
    },
    proxy: {
      "/api": {
        target: proxyToMain ? "http://localhost:8800" : PUBLIC_API_BASE_URL,
        pathRewrite: proxyToMain ? undefined : { "^/api": "" },
        changeOrigin: true,
      },
    },
    printUrls: false,
  },
  environments: {
    main: mainConfig,
    ...Object.fromEntries(apps.map((app) => [app.appKey, createAppConfig(app)])),
  },
});
