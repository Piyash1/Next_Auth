import * as dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma-client";

// Load environment variables
dotenv.config({ path: ".env.local" });

// Create Prisma client with PrismaPg adapter (Prisma 7)
const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// ============================================
// DEFAULT ROLES
// ============================================

const ROLES = [
  { name: "ADMIN", description: "Full system access" },
  { name: "MODERATOR", description: "Content moderation access" },
  { name: "USER", description: "Standard user access" },
];

// ============================================
// DEFAULT PERMISSIONS
// ============================================

const PERMISSIONS = [
  // User management
  { name: "users:read", description: "View user profiles" },
  { name: "users:write", description: "Create and update users" },
  { name: "users:delete", description: "Delete users" },
  { name: "users:manage-roles", description: "Manage user roles" },

  // Profile
  { name: "profile:read", description: "View own profile" },
  { name: "profile:write", description: "Update own profile" },

  // Admin
  { name: "admin:access", description: "Access admin panel" },
  { name: "admin:settings", description: "Manage system settings" },

  // Audit
  { name: "audit:read", description: "View audit logs" },
];

// ============================================
// ROLE -> PERMISSION MAPPING
// ============================================

const ROLE_PERMISSIONS: Record<string, string[]> = {
  ADMIN: [
    "users:read",
    "users:write",
    "users:delete",
    "users:manage-roles",
    "profile:read",
    "profile:write",
    "admin:access",
    "admin:settings",
    "audit:read",
  ],
  MODERATOR: ["users:read", "profile:read", "profile:write", "admin:access"],
  USER: ["profile:read", "profile:write"],
};

// ============================================
// SEED FUNCTION
// ============================================

async function main() {
  console.log("🌱 Starting database seeding...");

  // Create permissions
  console.log("📝 Creating permissions...");
  for (const permission of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission,
    });
  }
  console.log(`✅ Created ${PERMISSIONS.length} permissions`);

  // Create roles
  console.log("📝 Creating roles...");
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }
  console.log(`✅ Created ${ROLES.length} roles`);

  // Assign permissions to roles
  console.log("🔗 Assigning permissions to roles...");
  for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) continue;

    for (const permissionName of permissionNames) {
      const permission = await prisma.permission.findUnique({
        where: { name: permissionName },
      });
      if (!permission) continue;

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }
  console.log("✅ Role-permission assignments complete");

  console.log("🎉 Database seeding completed successfully!");
}

// Run the seed
main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
