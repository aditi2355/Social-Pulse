import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { ideaPatchSchema } from "@/lib/validators/ideas";
import { AppError } from "@/lib/errors";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = ideaPatchSchema.parse(await request.json());
    const existingIdea = await prisma.idea.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    });

    if (!existingIdea) {
      throw new AppError("NOT_FOUND", "Idea not found.", 404);
    }

    const idea = await prisma.idea.update({
      where: { id: params.id },
      data: body
    });

    return NextResponse.json({ idea });
  } catch (error) {
    return handleRouteError(error);
  }
}
