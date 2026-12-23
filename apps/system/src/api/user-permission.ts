import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";

export interface UserPermissions {
  name: string;
  username: string;
  roleName: string;
  groups: {
    id: number;
    appKey: string;
    name: string;
    menus: string[];
    buttons: string[];
  }[];
}

export interface PermissionFilters {
  name?: string;
  username?: string;
}

export const getUserPermissions = (data: PermissionFilters & PageParams) =>
  request.post<PageResult<UserPermissions>>(
    "/system/user/getPermissionList",
    data,
  );
