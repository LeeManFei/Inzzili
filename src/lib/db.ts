import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add it to .env (local) or Netlify environment variables.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// One client (and one connection pool) per server process. Next.js can load this
// file more than once (pages and API routes are bundled separately, and hot reloads
// re-run it), so the client is kept on globalThis instead of in the module.
export const db = globalForPrisma.prisma ?? createClient();
globalForPrisma.prisma = db;
