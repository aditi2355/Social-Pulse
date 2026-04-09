import { createNotification } from "@/lib/server/notifications";
import type { NotificationType } from "@/shared/types";

export async function notifyUser(input: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
}): Promise<unknown> {
  return createNotification(input);
}
