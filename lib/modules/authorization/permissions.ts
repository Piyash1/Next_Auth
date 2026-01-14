/**
 * Permission constants for RBAC
 */

export const PERMISSIONS = {
  // User management
  USERS_READ: "users:read",
  USERS_WRITE: "users:write",
  USERS_DELETE: "users:delete",
  USERS_MANAGE_ROLES: "users:manage-roles",

  // Profile
  PROFILE_READ: "profile:read",
  PROFILE_WRITE: "profile:write",

  // Admin
  ADMIN_ACCESS: "admin:access",
  ADMIN_SETTINGS: "admin:settings",

  // Audit
  AUDIT_READ: "audit:read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Role constants
 */
export const ROLES = {
  ADMIN: "ADMIN",
  MODERATOR: "MODERATOR",
  USER: "USER",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Default role for new users
 */
export const DEFAULT_ROLE = ROLES.USER;
