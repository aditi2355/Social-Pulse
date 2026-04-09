/* eslint-disable no-var */
import { PrismaClient } from "@prisma/client";

declare global {
  var __socialpulsePrismaClient: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__socialpulsePrismaClient ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  global.__socialpulsePrismaClient = prisma;
}
