import { NextRequest } from "next/server";
import { getAllUsers } from "@/lib/modules/user/user.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { withRole } from "@/lib/modules/authorization/guards";
import { ROLES } from "@/lib/modules/authorization/permissions";

// ============================================
// GET /api/admin/users
// Get all users (Admin only)
// ============================================

export const GET = withRole(ROLES.ADMIN, async (request) => {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;

    // Get users with pagination
    const result = await getAllUsers({ page, limit, search });

    // Format response
    const users = result.users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      roles: user.userRoles.map((ur) => ur.role.name),
      createdAt: user.createdAt,
    }));

    return successResponse({
      users,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return errorResponse("Failed to get users", 500);
  }
});
