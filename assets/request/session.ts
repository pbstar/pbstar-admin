export interface Session {
  token: string;
  version: string;
}

type UnauthorizedHandler = (version: string) => void;
let onUnauthorized: UnauthorizedHandler | undefined;

export function bindSession(handler: UnauthorizedHandler) {
  onUnauthorized = handler;
  return () => {
    onUnauthorized = undefined;
  };
}

// 旧请求返回 401 时，不能登出刚登录的新账号。
export function handleUnauthorized(session: Session | null) {
  if (session && isCurrentSession(session)) onUnauthorized?.(session.version);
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
