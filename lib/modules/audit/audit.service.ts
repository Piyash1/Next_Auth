import { db } from "@/lib/db/prisma";

// ============================================
// AUDIT SERVICE - Simple Functions
// Log security events for tracking
// ============================================

/**
 * Log an audit event (login, logout, password change, etc.)
 */
export async function logAuditEvent(data: {
  userId?: string;
  action: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}) {
  const auditLog = await db.auditLog.create({
    data: {
      userId: data.userId,
      action: data.action,
      details: data.details ? JSON.stringify(data.details) : null,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    },
  });

  return auditLog;
}

/**
 * Get audit logs with pagination
 */
export async function getAuditLogs(options?: {
  userId?: string;
  action?: string;
  page?: number;
  limit?: number;
}) {
  const page = options?.page || 1;
  const limit = options?.limit || 20;
  const skip = (page - 1) * limit;

  // Build filter
  const where: {
    userId?: string;
    action?: string;
  } = {};

  if (options?.userId) {
    where.userId = options.userId;
  }

  if (options?.action) {
    where.action = options.action;
  }

  // Get logs and count
  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    db.auditLog.count({ where }),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Common audit actions
export const AUDIT_ACTIONS = {
  LOGIN: "LOGIN",
  LOGOUT: "LOGOUT",
  REGISTER: "REGISTER",
  PASSWORD_RESET_REQUEST: "PASSWORD_RESET_REQUEST",
  PASSWORD_RESET: "PASSWORD_RESET",
  PASSWORD_CHANGE: "PASSWORD_CHANGE",
  EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
  PROFILE_UPDATE: "PROFILE_UPDATE",
  ROLE_ASSIGNED: "ROLE_ASSIGNED",
  ROLE_REMOVED: "ROLE_REMOVED",
} as const;
