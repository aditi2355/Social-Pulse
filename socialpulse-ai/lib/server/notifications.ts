import { prisma } from "@/lib/server/prisma";
import type { NotificationType } from "@/shared/types";

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
}) {
  const notificationClient = prisma as typeof prisma & {
    notification: {
      create: (args: { data: typeof input }) => Promise<unknown>;
    };
  };
  return notificationClient.notification.create({
    data: input
  });
}
