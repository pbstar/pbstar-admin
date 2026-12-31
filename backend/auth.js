import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { check } from "./db.js";

const sessions = new Map();

export function hashPassword(password) {
  check(typeof password === "string" && password.length > 0, "请输入密码");
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 32).toString("hex");
}

export function publicUser({ id, name, avatar, username, role }) {
  return { id, name, avatar, username, role };
}

export function requireSession(db, token) {
  const id = sessions.get(token);
  const user = db.users.find((item) => item.id === id);
  check(user, "登录已失效，请重新登录", 401);
  return { user, token };
}

function loginInfo(db, user, token) {
  const role = db.roles.find((item) => item.key === user.role);
  return { ...publicUser(user), permissions: role?.permissions ?? "", token };
}

export function login(db, { username, password }) {
  const user = db.users.find((item) => item.username === username);
  check(user && typeof password === "string", "账号或密码错误");
  const [salt, hash] = user.passwordHash.split(":");
  check(
    timingSafeEqual(scryptSync(password, salt, 32), Buffer.from(hash, "hex")),
    "账号或密码错误",
  );
  const token = randomBytes(32).toString("hex");
  sessions.set(token, user.id);
  setTimeout(() => sessions.delete(token), 12 * 3600 * 1000).unref();
  return loginInfo(db, user, token);
}

export function loginByToken(db, input, { user, token }) {
  return loginInfo(db, user, token);
}

export function logout(db, input, { token }) {
  sessions.delete(token);
}

export function revoke(id) {
  for (const [token, userId] of sessions) {
    if (userId === id) sessions.delete(token);
  }
}
