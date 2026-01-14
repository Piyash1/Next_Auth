import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/modules/auth/auth.schema";
import { registerUser } from "@/lib/modules/auth/auth.service";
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
// POST /api/auth/register
// Register a new user
// Returns JWT token in response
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
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { name, email, password } = validationResult.data;

    // Register user
    const { user } = await registerUser({ name, email, password });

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
      action: AUDIT_ACTIONS.REGISTER,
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
          roles,
          permissions,
        },
        token,
      },
      "Registration successful! Please check your email to verify your account.",
      201
    );
  } catch (error) {
    console.error("Registration error:", error);

    if (error instanceof Error) {
      if (error.message === "Email already in use") {
        return errorResponse("Email already in use", 409);
      }
      return errorResponse(error.message, 400);
    }

    return errorResponse("Registration failed", 500);
  }
}
