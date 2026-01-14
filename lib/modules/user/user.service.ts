import { db } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/utils/password";
import { DEFAULT_ROLE } from "@/lib/modules/authorization/permissions";

// ============================================
// USER SERVICE - Simple Functions
// ============================================

/**
 * Find a user by their email address
 */
export async function findUserByEmail(email: string) {
  const user = await db.user.findUnique({
    where: { email: email.toLowerCase() },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return user;
}

/**
 * Find a user by their ID
 */
export async function findUserById(id: string) {
  const user = await db.user.findUnique({
    where: { id },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return user;
}

/**
 * Create a new user with hashed password and default role
 */
export async function createUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  // Hash the password before saving
  const hashedPassword = await hashPassword(data.password);

  // Find the default USER role
  const defaultRole = await db.role.findUnique({
    where: { name: DEFAULT_ROLE },
  });

  // Create the user with the default role
  const user = await db.user.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      // Assign default role if it exists
      userRoles: defaultRole
        ? {
            create: {
              roleId: defaultRole.id,
            },
          }
        : undefined,
    },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  return user;
}

/**
 * Update user's profile (name and/or image)
 */
export async function updateUserProfile(
  userId: string,
  data: { name?: string; image?: string | null }
) {
  const user = await db.user.update({
    where: { id: userId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.image !== undefined && { image: data.image }),
    },
  });

  return user;
}

/**
 * Update user's password
 */
export async function updateUserPassword(userId: string, newPassword: string) {
  const hashedPassword = await hashPassword(newPassword);

  const user = await db.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return user;
}

/**
 * Mark user's email as verified
 */
export async function verifyUserEmail(userId: string) {
  const user = await db.user.update({
    where: { id: userId },
    data: { emailVerified: new Date() },
  });

  return user;
}

/**
 * Get all users with pagination (for admin)
 */
export async function getAllUsers(options?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const skip = (page - 1) * limit;

  // Build search filter
  const where = options?.search
    ? {
        OR: [
          { name: { contains: options.search, mode: "insensitive" as const } },
          { email: { contains: options.search, mode: "insensitive" as const } },
        ],
      }
    : {};

  // Get users and total count in parallel
  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        createdAt: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    }),
    db.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
