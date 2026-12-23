interface ImportMetaEnv {
  readonly PUBLIC_TITLE?: string;
}

interface Window {
  $wujie?: { props: import("@Pmain/micro/props").MicroAppProps };
  __WUJIE_MOUNT?: () => void;
  __WUJIE_UNMOUNT?: () => void;
}
