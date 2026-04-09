import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { userUpdateSchema } from "@/lib/validators/auth";

export async function GET(): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({
      where: { id: session.id }
    });

    if (!user) {
      throw new Error("NOT_FOUND");
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        niches: user.niches,
        onboardingComplete: user.onboardingComplete
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const body = userUpdateSchema.parse(await request.json());

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        ...(body.username ? { username: body.username } : {}),
        ...(body.niches ? { niches: body.niches } : {}),
        ...(typeof body.onboardingComplete === "boolean" ? { onboardingComplete: body.onboardingComplete } : {})
      }
    });

    return NextResponse.json({
      user: {
        id: updated.id,
        email: updated.email,
        username: updated.username,
        niches: updated.niches,
        onboardingComplete: updated.onboardingComplete
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
