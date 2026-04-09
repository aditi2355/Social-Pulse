import { handlePlatformAuthFailure } from "@/lib/services/platformUtils";

export async function getFacebookAnalyticsForUser(userId: string, accessToken: string) {
  const response = await fetch(`https://graph.facebook.com/me?access_token=${encodeURIComponent(accessToken)}`);
  if (!response.ok) {
    const authFailure = await handlePlatformAuthFailure({
      userId,
      platform: "facebook",
      responseStatus: response.status
    });
    if (authFailure) {
      return authFailure;
    }
    throw new Error("FACEBOOK_FETCH_FAILED");
  }

  return {
    platformStatus: "active" as const
  };
}
