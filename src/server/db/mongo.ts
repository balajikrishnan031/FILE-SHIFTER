import mongoose from "mongoose";
import { SERVER_CONFIG } from "@/server/config";

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
}

declare global {
  var __shifterMongoose: GlobalMongoose | undefined;
}

const cached: GlobalMongoose = globalThis.__shifterMongoose || { conn: null, promise: null };
globalThis.__shifterMongoose = cached;

export async function connectMongo(): Promise<typeof mongoose | null> {
  if (!SERVER_CONFIG.mongoUri) return null;
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(SERVER_CONFIG.mongoUri, { bufferCommands: false })
      .then((instance) => instance)
      .catch((err) => {
        console.error("[DB] MongoDB connection failed, falling back to local JSON store:", err?.message || err);
        cached.promise = null;
        return null;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
