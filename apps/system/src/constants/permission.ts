export const permissionTypes = {
  group: { label: "分组", tag: "info" },
  menu: { label: "菜单", tag: "primary" },
  button: { label: "按钮", tag: "warning" },
} as const;

const keys = Object.keys(permissionTypes) as (keyof typeof permissionTypes)[];
export const permissionTypeOptions = keys.map((value) => ({
  value,
  label: permissionTypes[value].label,
}));
