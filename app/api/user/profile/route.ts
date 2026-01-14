import { NextRequest } from "next/server";
import { updateProfileSchema } from "@/lib/modules/user/user.schema";
import {
  findUserById,
  updateUserProfile,
} from "@/lib/modules/user/user.service";
import {
  successResponse,
  errorResponse,
  validationError,
} from "@/lib/utils/response";
import { withAuth } from "@/lib/modules/authorization/guards";
import {
  logAuditEvent,
  AUDIT_ACTIONS,
} from "@/lib/modules/audit/audit.service";

// ============================================
// GET /api/user/profile
// Get current user's profile
// ============================================

export const GET = withAuth(async (request, user) => {
  try {
    // Get full user data from database
    const fullUser = await findUserById(user.id);

    if (!fullUser) {
      return errorResponse("User not found", 404);
    }

    // Return user profile (without sensitive data)
    return successResponse({
      id: fullUser.id,
      name: fullUser.name,
      email: fullUser.email,
      image: fullUser.image,
      emailVerified: fullUser.emailVerified,
      roles: fullUser.userRoles.map((ur) => ur.role.name),
      createdAt: fullUser.createdAt,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return errorResponse("Failed to get profile", 500);
  }
});

// ============================================
// PATCH /api/user/profile
// Update current user's profile
// ============================================

export const PATCH = withAuth(async (request, user) => {
  try {
    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = updateProfileSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { name, image } = validationResult.data;

    // Update profile
    const updatedUser = await updateUserProfile(user.id, { name, image });

    // Log audit event
    await logAuditEvent({
      userId: user.id,
      action: AUDIT_ACTIONS.PROFILE_UPDATE,
      details: { name, image },
      ipAddress: request.headers.get("x-forwarded-for") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    return successResponse(
      {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        image: updatedUser.image,
      },
      "Profile updated successfully"
    );
  } catch (error) {
    console.error("Update profile error:", error);
    return errorResponse("Failed to update profile", 500);
  }
});
