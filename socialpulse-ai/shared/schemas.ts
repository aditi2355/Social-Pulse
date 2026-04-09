import { z } from "zod";

const nicheValues = [
  "Tech",
  "Gaming",
  "Fitness",
  "Finance",
  "Food",
  "Travel",
  "Fashion",
  "Education",
  "Music",
  "Comedy",
  "Lifestyle",
  "Business"
] as const;

export const nicheEnum = z.enum(nicheValues);
export const nicheList = [...nicheValues];

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  username: z.string().regex(/^[a-zA-Z0-9_]{3,}$/)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const onboardingSchema = z.object({
  username: z.string().regex(/^[a-zA-Z0-9_]{3,}$/),
  niches: z.array(nicheEnum).min(1).max(3)
});

export const userUpdateSchema = z
  .object({
    username: z.string().regex(/^[a-zA-Z0-9_]{3,}$/).optional(),
    niches: z.array(nicheEnum).min(1).max(3).optional(),
    onboardingComplete: z.boolean().optional()
  })
  .refine((value) => Boolean(value.username || value.niches || typeof value.onboardingComplete === "boolean"), {
    message: "At least one field must be updated."
  });

export const ideaQuerySchema = z.object({
  platform: z.string().optional(),
  format: z.string().optional(),
  saved: z.string().optional(),
  used: z.string().optional()
});

export const ideaPatchSchema = z.object({
  saved: z.boolean().optional(),
  used: z.boolean().optional()
});

export const chatRequestSchema = z.object({
  sessionId: z.string().min(1),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string().min(1)
    })
  )
});

export const discoveryDraftSchema = z.object({
  sourceType: z.enum(["video", "article"]),
  title: z.string().min(1),
  url: z.string().url(),
  summary: z.string().min(1)
});
