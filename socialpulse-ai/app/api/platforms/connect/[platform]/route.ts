import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError, errorResponse } from "@/lib/server/errors";
import type { PlatformName } from "@/shared/types";

function getBaseUrl(request: NextRequest) {
  return process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_API_URL || request.nextUrl.origin;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: PlatformName } }
) {
  try {
    await requireAuth();

    if (!["youtube", "instagram", "facebook", "twitter"].includes(params.platform)) {
      return errorResponse("NOT_FOUND", "Unknown platform.", undefined, 404);
    }

    const callback = `${getBaseUrl(request)}/api/platforms/callback/${params.platform}`;
    const oauthUrl = `${callback}?mock=1&state=demo`;

    return NextResponse.redirect(oauthUrl);
  } catch (error) {
    return handleRouteError(error);
  }
}
