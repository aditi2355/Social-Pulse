import { encrypt } from "@/lib/server/encryption";
import { prisma } from "@/lib/server/prisma";
import { handlePlatformAuthFailure } from "@/lib/services/platformUtils";

export async function checkInstagramAccountType(accessToken: string) {
  const response = await fetch(
    `https://graph.instagram.com/me?fields=id,account_type&access_token=${encodeURIComponent(accessToken)}`
  );

  if (!response.ok) {
    return { error: await response.json().catch(() => null), status: response.status };
  }

  return (await response.json()) as {
    id: string;
    account_type: string;
  };
}

export async function upsertInstagramConnection(input: {
  userId: string;
  providerUserId: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date | null;
}) {
  return prisma.linkedPlatform.upsert({
    where: {
      userId_platform: {
        userId: input.userId,
        platform: "instagram"
      }
    },
    update: {
      platformUserId: input.providerUserId,
      accessToken: encrypt(input.accessToken),
      refreshToken: input.refreshToken ? encrypt(input.refreshToken) : null,
      tokenExpiresAt: input.tokenExpiresAt ?? null,
      tokenStatus: "active",
      status: "active",
      disconnectedAt: null
    },
    create: {
      userId: input.userId,
      platform: "instagram",
      platformUserId: input.providerUserId,
      accessToken: encrypt(input.accessToken),
      refreshToken: input.refreshToken ? encrypt(input.refreshToken) : null,
      tokenExpiresAt: input.tokenExpiresAt ?? null
    }
  });
}

export async function getInstagramAnalyticsForUser(userId: string, accessToken: string) {
  const response = await fetch(`https://graph.instagram.com/me?fields=id,username&access_token=${encodeURIComponent(accessToken)}`);
  if (!response.ok) {
    const authFailure = await handlePlatformAuthFailure({
      userId,
      platform: "instagram",
      responseStatus: response.status
    });
    if (authFailure) {
      return authFailure;
    }
    throw new Error("INSTAGRAM_FETCH_FAILED");
  }

  return {
    platformStatus: "active" as const
  };
}
