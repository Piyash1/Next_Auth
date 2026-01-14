import * as dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/prisma/generated/prisma-client";

// ============================================
// PRISMA CLIENT SETUP (Prisma 7)
// Using PrismaPg adapter for PostgreSQL
// ============================================

// Load environment variables
dotenv.config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL!;

// Create adapter for PostgreSQL
const adapter = new PrismaPg({ connectionString });

// Create Prisma client with adapter (singleton pattern for dev)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter });

// Prevent multiple instances in development (hot reload)
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
