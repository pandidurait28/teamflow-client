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