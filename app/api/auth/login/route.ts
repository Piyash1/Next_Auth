import { NextRequest } from "next/server";
import { loginSchema } from "@/lib/modules/auth/auth.schema";
import { findUserByEmail } from "@/lib/modules/user/user.service";
import { verifyPassword } from "@/lib/utils/password";
import {
  successResponse,
  errorResponse,
  validationError,
} from "@/lib/utils/response";
import { checkRateLimit, getAuthRateLimitId } from "@/lib/utils/rate-limit";
import {
  logAuditEvent,
  AUDIT_ACTIONS,
} from "@/lib/modules/audit/audit.service";
import { generateJwtToken } from "@/lib/utils/jwt";
import {
  getUserRoles,
  getUserPermissions,
} from "@/lib/modules/authorization/rbac.service";

// ============================================
// POST /api/auth/login
// Login and get JWT token
// ============================================

export async function POST(request: NextRequest) {
  try {
    // Check rate limit
    const rateLimitResponse = await checkRateLimit(getAuthRateLimitId(request));
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { email, password } = validationResult.data;

    // Find user
    const user = await findUserByEmail(email);
    if (!user) {
      return errorResponse("Invalid email or password", 401);
    }

    // Check if user has a password (not OAuth-only)
    if (!user.password) {
      return errorResponse("Please login with your social account", 401);
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return errorResponse("Invalid email or password", 401);
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return errorResponse("Please verify your email before logging in", 403);
    }

    // Get user roles and permissions
    const roles = await getUserRoles(user.id);
    const permissions = await getUserPermissions(user.id);

    // Generate JWT token
    const token = await generateJwtToken({
      id: user.id,
      email: user.email,
      name: user.name,
      roles,
      permissions,
    });

    // Log audit event
    await logAuditEvent({
      userId: user.id,
      action: AUDIT_ACTIONS.LOGIN,
      details: { email: user.email },
      ipAddress: request.headers.get("x-forwarded-for") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    // Return success with JWT token
    return successResponse(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          emailVerified: user.emailVerified,
          roles,
          permissions,
        },
        token,
      },
      "Login successful!"
    );
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Login failed", 500);
  }
}
