/* eslint-disable no-var */
import { Redis } from "@upstash/redis";

type SetOptions = {
  ex?: number;
};

type RedisCache = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, options?: SetOptions): Promise<void>;
  del(key: string): Promise<number>;
  ping(): Promise<string>;
};

declare global {
  var __socialpulseRedisClient: RedisCache | null | undefined;
}

function createRedisClient(): RedisCache | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.UPSTASH_REDIS_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.UPSTASH_REDIS_TOKEN;

  if (!url || !token) {
    return null;
  }

  const client = new Redis({
    url,
    token
  });

  return {
    async get<T>(key: string): Promise<T | null> {
      const value = await client.get<T>(key);
      return value ?? null;
    },
    async set(key: string, value: unknown, options?: SetOptions): Promise<void> {
      if (typeof options?.ex === "number") {
        await client.set(key, value, { ex: options.ex });
        return;
      }

      await client.set(key, value);
    },
    async del(key: string): Promise<number> {
      return await client.del(key);
    },
    async ping(): Promise<string> {
      const result = await client.ping();
      return typeof result === "string" ? result : "PONG";
    }
  };
}

export const redis: RedisCache | null = global.__socialpulseRedisClient ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  global.__socialpulseRedisClient = redis;
}
