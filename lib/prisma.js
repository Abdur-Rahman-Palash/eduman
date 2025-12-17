import { PrismaClient } from "@prisma/client";
import { Pool } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = global;

// Build adapter only when a real DATABASE_URL is present (not placeholder)
let adapter;
const dbUrl = process.env.DATABASE_URL || "";
const isPlaceholder = /user:password|xxx|your-|example|localhost/i.test(dbUrl);
if (dbUrl.startsWith("postgresql://") && !isPlaceholder) {
  try {
    adapter = new PrismaNeon(new Pool({ connectionString: dbUrl }));
  } catch (e) {
    console.warn("Prisma Neon adapter init failed, falling back:", e?.message || e);
    adapter = undefined;
  }
}
// If no real DB configured, export a lightweight stub to avoid runtime errors
// Build the prisma instance (either a stub when DB is missing, or real client)
let prismaInstance;
if (isPlaceholder) {
  // lightweight stub to avoid runtime crashes during dev when DATABASE_URL is not set
  prismaInstance = {
    course: {
      findMany: async () => [],
      findUnique: async () => null,
      count: async () => 0,
      create: async () => ({ id: "stub" }),
      update: async () => ({ id: "stub" }),
    },
    courseFeedback: {
      findMany: async () => [],
    },
    enrollment: {
      count: async () => 0,
      findUnique: async () => null,
      create: async () => ({ id: "stub" }),
    },
    user: {
      count: async () => 0,
      findUnique: async () => null,
      findMany: async () => [],
      create: async () => {
        throw new Error("DATABASE_URL is not configured. Please set up your database connection.");
      },
      update: async () => ({ id: "stub" }),
    },
    $executeRaw: async () => null,
  };
} else {
  const prismaOptions = {
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  };

  if (typeof adapter !== "undefined" && adapter) {
    prismaOptions.adapter = adapter;
  }

  prismaInstance = globalForPrisma.prisma || new PrismaClient(prismaOptions);

  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prismaInstance;
}

const prisma = prismaInstance;
export { prisma };
export default prisma;
