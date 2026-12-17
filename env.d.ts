declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>;
  export default component;
}

/** 自定义环境变量（构建期注入，见 .env.* 与 rsbuild loadEnv） */
interface ImportMetaEnv {
  readonly PUBLIC_TITLE?: string;
  readonly PUBLIC_FREE_LOGIN?: string;
  readonly PUBLIC_MOCK?: string;
  readonly PUBLIC_API_BASE_URL?: string;
}

type NavigatePage = (path: string) => Promise<void>;

interface MicroAppProps {
  can: (key: string) => boolean;
  onReady: (open: NavigatePage) => void;
  onUnauthorized: (version: string) => void;
}

interface Window {
  $wujie?: { props: MicroAppProps };
  __WUJIE_MOUNT?: () => void;
  __WUJIE_UNMOUNT?: () => void;
}
