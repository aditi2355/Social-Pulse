import { prisma } from "@/lib/server/prisma";
import { createNotification } from "@/lib/server/notifications";

export async function markPlatformTokenExpired(userId: string, platform: string) {
  const platformClient = prisma as typeof prisma & {
    linkedPlatform: {
      updateMany: (args: {
        where: { userId: string; platform: string };
        data: { tokenStatus: string };
      }) => Promise<unknown>;
    };
  };
  await platformClient.linkedPlatform.updateMany({
    where: { userId, platform },
    data: { tokenStatus: "expired" }
  });

  await createNotification({
    userId,
    type: "reauth_required",
    title: `${platform} needs to be reconnected`,
    message: `Your ${platform} token has expired. Reconnect the account in Settings to resume syncing.`
  });
}

export async function handlePlatformAuthFailure(input: {
  userId: string;
  platform: string;
  responseStatus: number;
}) {
  if (input.responseStatus === 401 || input.responseStatus === 403) {
    await markPlatformTokenExpired(input.userId, input.platform);
    return {
      platformStatus: "reauth_required" as const
    };
  }

  return null;
}

export function getMonthRange(now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}
