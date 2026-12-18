// 版本用于区分同一账号的两次登录。跨应用只传版本，不广播 token。
export const sessionVersion = () => localStorage.getItem("p_session") ?? "";
export const sessionToken = () => localStorage.getItem("p_token");

export function newVersion() {
  localStorage.setItem(
    "p_session",
    crypto.getRandomValues(new Uint32Array(4)).join("-"),
  );
}

export function isCurrentSession(token: string | null, version: string) {
  return token === sessionToken() && version === sessionVersion();
}
