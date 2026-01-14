import { NextRequest } from "next/server";
import { z } from "zod";
import {
  assignRoleToUser,
  removeRoleFromUser,
} from "@/lib/modules/authorization/rbac.service";
import { findUserById } from "@/lib/modules/user/user.service";
import {
  successResponse,
  errorResponse,
  validationError,
} from "@/lib/utils/response";
import { withRole } from "@/lib/modules/authorization/guards";
import { ROLES } from "@/lib/modules/authorization/permissions";
import {
  logAuditEvent,
  AUDIT_ACTIONS,
} from "@/lib/modules/audit/audit.service";

// Validation schema
const updateRoleSchema = z.object({
  roleName: z.string().min(1, "Role name is required"),
  action: z.enum(["assign", "remove"]),
});

// ============================================
// PATCH /api/admin/users/[id]/role
// Assign or remove role from user (Admin only)
// ============================================

export const PATCH = withRole(ROLES.ADMIN, async (request, currentUser) => {
  try {
    // Get user ID from URL
    const url = new URL(request.url);
    const pathParts = url.pathname.split("/");
    const userId = pathParts[pathParts.length - 2]; // /api/admin/users/[id]/role

    // Check if user exists
    const targetUser = await findUserById(userId);
    if (!targetUser) {
      return errorResponse("User not found", 404);
    }

    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = updateRoleSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { roleName, action } = validationResult.data;

    // Perform action
    if (action === "assign") {
      await assignRoleToUser(userId, roleName);

      await logAuditEvent({
        userId: currentUser.id,
        action: AUDIT_ACTIONS.ROLE_ASSIGNED,
        details: { targetUserId: userId, roleName },
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      });

      return successResponse(null, `Role "${roleName}" assigned to user`);
    } else {
      await removeRoleFromUser(userId, roleName);

      await logAuditEvent({
        userId: currentUser.id,
        action: AUDIT_ACTIONS.ROLE_REMOVED,
        details: { targetUserId: userId, roleName },
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      });

      return successResponse(null, `Role "${roleName}" removed from user`);
    }
  } catch (error) {
    console.error("Update role error:", error);

    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }

    return errorResponse("Failed to update role", 500);
  }
});
