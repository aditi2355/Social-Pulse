import { NextRequest, NextResponse } from "next/server";
import { encrypt } from "@/lib/server/encryption";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { checkInstagramAccountType, upsertInstagramConnection } from "@/lib/services/instagramService";
import { createNotification } from "@/lib/server/notifications";
import type { PlatformName } from "@/shared/types";

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: PlatformName } }
) {
  try {
    const session = await requireAuth();
    const userId = session.id;

    const accountType = request.nextUrl.searchParams.get("account_type");
    const accessToken = request.nextUrl.searchParams.get("access_token") ?? "mock-platform-token";
    const providerUserId = request.nextUrl.searchParams.get("provider_user_id") ?? `${params.platform}-demo-user`;

    if (params.platform === "instagram") {
      let resolvedAccountType = accountType ?? "CREATOR";
      if (process.env.INSTAGRAM_CLIENT_ID && !request.nextUrl.searchParams.get("mock")) {
        const profile = await checkInstagramAccountType(accessToken);
        if ("account_type" in profile) {
          resolvedAccountType = profile.account_type;
        }
      }

      if (resolvedAccountType.toUpperCase() === "PERSONAL") {
        return NextResponse.redirect(
          `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_API_URL || request.nextUrl.origin}/settings?platformError=INSTAGRAM_PERSONAL_ACCOUNT`
        );
      }

      await upsertInstagramConnection({
        userId,
        providerUserId,
        accessToken,
        tokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
      });
    } else {
      await prisma.linkedPlatform.upsert({
        where: {
          userId_platform: {
            userId,
            platform: params.platform
          }
        },
        update: {
          platformUserId: providerUserId,
          accessToken: encrypt(accessToken),
          tokenStatus: "active",
          status: "active",
          disconnectedAt: null,
          tokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
        },
        create: {
          userId,
          platform: params.platform,
          platformUserId: providerUserId,
          accessToken: encrypt(accessToken),
          tokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
        }
      });
    }

    await createNotification({
      userId,
      type: "performance_milestone",
      title: `${params.platform} connected`,
      message: `Your ${params.platform} account is now connected to SocialPulse AI.`
    });

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_API_URL || request.nextUrl.origin}/settings`);
  } catch (error) {
    return handleRouteError(error);
  }
}
