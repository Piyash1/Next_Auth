import { auth } from "@/lib/modules/auth/auth";
import { errorResponse } from "@/lib/utils/response";

// ============================================
// AUTHORIZATION GUARDS - Simple Functions
// Use these to protect API routes
// ============================================

/**
 * Get the current logged-in user from session
 * Returns null if not logged in
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user || null;
}

/**
 * Require user to be logged in
 * Throws error if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("You must be logged in");
  }

  return user;
}

/**
 * Check if current user has a specific role
 */
export async function currentUserHasRole(roleName: string): Promise<boolean> {
  const user = await getCurrentUser();

  if (!user) {
    return false;
  }

  return user.roles?.includes(roleName) || false;
}

/**
 * Check if current user has a specific permission
 */
export async function currentUserHasPermission(
  permissionName: string
): Promise<boolean> {
  const user = await getCurrentUser();

  if (!user) {
    return false;
  }

  return user.permissions?.includes(permissionName) || false;
}

// ============================================
// API ROUTE WRAPPERS
// Wrap your route handlers with these
// ============================================

type User = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
type HandlerFunction<T> = (request: Request, user: User) => Promise<T>;

/**
 * Wrap an API route to require authentication
 *
 * Usage:
 * export const GET = withAuth(async (request, user) => {
 *   // user is guaranteed to exist here
 *   return successResponse({ userId: user.id });
 * });
 */
export function withAuth<T>(handler: HandlerFunction<T>) {
  return async (request: Request) => {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    return handler(request, user);
  };
}

/**
 * Wrap an API route to require a specific role
 *
 * Usage:
 * export const GET = withRole("ADMIN", async (request, user) => {
 *   // user has ADMIN role
 *   return successResponse({ admin: true });
 * });
 */
export function withRole<T>(roleName: string, handler: HandlerFunction<T>) {
  return async (request: Request) => {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const hasRole = user.roles?.includes(roleName) || false;

    if (!hasRole) {
      return errorResponse("Forbidden - You don't have the required role", 403);
    }

    return handler(request, user);
  };
}

/**
 * Wrap an API route to require a specific permission
 *
 * Usage:
 * export const GET = withPermission("users:read", async (request, user) => {
 *   // user has users:read permission
 *   return successResponse({ users: [] });
 * });
 */
export function withPermission<T>(
  permissionName: string,
  handler: HandlerFunction<T>
) {
  return async (request: Request) => {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const hasPermission = user.permissions?.includes(permissionName) || false;

    if (!hasPermission) {
      return errorResponse(
        "Forbidden - You don't have the required permission",
        403
      );
    }

    return handler(request, user);
  };
}

/**
 * Wrap an API route to require any of the specified permissions
 *
 * Usage:
 * export const GET = withAnyPermission(["users:read", "admin:access"], async (request, user) => {
 *   return successResponse({ data: [] });
 * });
 */
export function withAnyPermission<T>(
  permissionNames: string[],
  handler: HandlerFunction<T>
) {
  return async (request: Request) => {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const hasAnyPermission = permissionNames.some(
      (p) => user.permissions?.includes(p) || false
    );

    if (!hasAnyPermission) {
      return errorResponse(
        "Forbidden - You don't have any required permission",
        403
      );
    }

    return handler(request, user);
  };
}
