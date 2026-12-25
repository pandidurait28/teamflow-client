export interface RoleView {
  roleId: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  memberCount: number;
  permissionKeys: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PermissionItem {
  key: string;
  action: string;
  description: string;
}

export interface PermissionGroup {
  resource: string;
  permissions: PermissionItem[];
}