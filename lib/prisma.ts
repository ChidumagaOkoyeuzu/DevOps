// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL_POOLED!;

// Neon's pooler on Vercel and in .env; plain Postgres when the database runs on this computer
const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString ?? "");
const adapter = isLocal
  ? new PrismaPg({ connectionString })
  : new PrismaNeon({ connectionString });

// Reuse one client during local dev, so hot reloads don't open extra connections
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
