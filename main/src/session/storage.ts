export interface Session {
  token: string;
  version: string;
}

// 版本用于区分同一账号的两次登录，缺少任一字段都视为未登录。
export function readSession(): Session | null {
  const token = localStorage.getItem("p_token");
  const version = localStorage.getItem("p_session");
  return token && version ? { token, version } : null;
}

export function saveSession(
  token: string,
  version = crypto.getRandomValues(new Uint32Array(4)).join("-"),
) {
  localStorage.setItem("p_session", version);
  localStorage.setItem("p_token", token);
}

export function clearSession() {
  localStorage.removeItem("p_token");
  localStorage.removeItem("p_session");
}

export function isCurrentSession({ token, version }: Session) {
  const current = readSession();
  return current?.token === token && current.version === version;
}
