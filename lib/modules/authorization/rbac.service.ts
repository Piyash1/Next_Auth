import { db } from "@/lib/db/prisma";

// ============================================
// RBAC SERVICE - Simple Functions
// Role-Based Access Control
// ============================================

/**
 * Get all role names for a user
 */
export async function getUserRoles(userId: string): Promise<string[]> {
  const userRoles = await db.userRole.findMany({
    where: { userId },
    include: { role: true },
  });

  // Extract role names
  const roleNames = userRoles.map((ur) => ur.role.name);
  return roleNames;
}

/**
 * Get all permission names for a user (based on their roles)
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  const userRoles = await db.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  // Collect all permissions from all roles
  const allPermissions: string[] = [];

  for (const userRole of userRoles) {
    for (const rolePermission of userRole.role.rolePermissions) {
      allPermissions.push(rolePermission.permission.name);
    }
  }

  // Remove duplicates and return
  const uniquePermissions = [...new Set(allPermissions)];
  return uniquePermissions;
}

/**
 * Check if user has a specific role
 */
export async function userHasRole(
  userId: string,
  roleName: string
): Promise<boolean> {
  const roles = await getUserRoles(userId);
  return roles.includes(roleName);
}

/**
 * Check if user has a specific permission
 */
export async function userHasPermission(
  userId: string,
  permissionName: string
): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  return permissions.includes(permissionName);
}

/**
 * Check if user has ANY of the specified permissions
 */
export async function userHasAnyPermission(
  userId: string,
  permissionNames: string[]
): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  return permissionNames.some((p) => permissions.includes(p));
}

/**
 * Check if user has ALL of the specified permissions
 */
export async function userHasAllPermissions(
  userId: string,
  permissionNames: string[]
): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  return permissionNames.every((p) => permissions.includes(p));
}

/**
 * Assign a role to a user
 */
export async function assignRoleToUser(userId: string, roleName: string) {
  // Find the role
  const role = await db.role.findUnique({ where: { name: roleName } });
  if (!role) {
    throw new Error(`Role "${roleName}" not found`);
  }

  // Check if user already has this role
  const existingUserRole = await db.userRole.findUnique({
    where: {
      userId_roleId: {
        userId,
        roleId: role.id,
      },
    },
  });

  if (existingUserRole) {
    return existingUserRole; // Already has the role
  }

  // Assign the role
  const userRole = await db.userRole.create({
    data: {
      userId,
      roleId: role.id,
    },
  });

  return userRole;
}

/**
 * Remove a role from a user
 */
export async function removeRoleFromUser(userId: string, roleName: string) {
  // Find the role
  const role = await db.role.findUnique({ where: { name: roleName } });
  if (!role) {
    throw new Error(`Role "${roleName}" not found`);
  }

  // Delete the user-role assignment
  const result = await db.userRole.deleteMany({
    where: {
      userId,
      roleId: role.id,
    },
  });

  return result;
}

/**
 * Get all available roles in the system
 */
export async function getAllRoles() {
  const roles = await db.role.findMany({
    include: {
      rolePermissions: {
        include: { permission: true },
      },
    },
  });

  return roles;
}

/**
 * Get all available permissions in the system
 */
export async function getAllPermissions() {
  const permissions = await db.permission.findMany();
  return permissions;
}
