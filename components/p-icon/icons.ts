import * as icons from "@element-plus/icons-vue";

export const builtInIcons = new Map(Object.entries(icons));

export function isRemoteIcon(name: string) {
  if (typeof name !== "string" || !/^https?:\/\/[^/\s\\][^\s\\]*$/i.test(name))
    return false;
  try {
    const url = new URL(name);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}
