declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>;
  export default component;
}

/** Rsbuild 在构建时注入的环境变量，见 .env.example */
interface ImportMetaEnv {
  readonly PUBLIC_TITLE?: string;
  readonly PUBLIC_FREE_LOGIN?: string;
  readonly PUBLIC_MOCK?: string;
  readonly PUBLIC_API_BASE_URL?: string;
}

type PageQuery = import("vue-router").LocationQuery;
type NavigatePage = (path: string, query: PageQuery) => Promise<void>;

interface MicroAppProps {
  can: (key: string) => boolean;
  openPage: (path: string, query?: Record<string, string | number>) => void;
  onReady: (open: NavigatePage) => void;
  onUnauthorized: (version: string) => void;
}

interface Window {
  $wujie?: { props: MicroAppProps };
  __WUJIE_MOUNT?: () => void;
  __WUJIE_UNMOUNT?: () => void;
}
