import { auth } from "@/auth";
import { AppError } from "@/lib/errors";

export { auth };

export type AuthenticatedUser = {
  id: string;
  email: string;
  username: string;
};

export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await auth();

  if (!session?.user?.id || !session.user.email || !session.user.username) {
    throw new AppError("UNAUTHORIZED", "You must be signed in to access this resource.", 401);
  }

  return {
    id: session.user.id,
    email: session.user.email,
    username: session.user.username
  };
}
