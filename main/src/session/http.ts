import { service } from "@Passets/request/client";
import { isCurrentSession, readSession, type Session } from "./storage";

export function bindSession(onUnauthorized: (version: string) => void) {
  const { request, response } = service.interceptors;
  // 按请求记录发出时的会话，避免旧请求的 401 登出新账号。
  const sessions = new WeakMap<object, Session>();
  const requestId = request.use(
    (config) => {
      const session = readSession();
      if (session) {
        config.headers.set("token", session.token);
        sessions.set(config, session);
      }
      return config;
    },
    undefined,
    { synchronous: true },
  );
  const responseId = response.use(undefined, (error) => {
    const session = sessions.get(error.config);
    if (error.response?.status === 401 && session && isCurrentSession(session))
      onUnauthorized(session.version);
    throw error;
  });
  return () => {
    request.eject(requestId);
    response.eject(responseId);
  };
}
