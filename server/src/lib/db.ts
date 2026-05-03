import mongoose from "mongoose";
import { logger } from "./logger";

const MONGODB_URI = process.env["MONGODB_URI"];

let isConnecting = false;
let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDb(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (isConnecting && connectionPromise) return connectionPromise;
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  isConnecting = true;
  connectionPromise = mongoose
    .connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    })
    .then((m) => {
      logger.info("MongoDB connected");
      return m;
    })
    .catch((err) => {
      logger.error({ err }, "MongoDB connection failed");
      throw err;
    })
    .finally(() => {
      isConnecting = false;
    });

  return connectionPromise;
}

export function isDbReady(): boolean {
  return mongoose.connection.readyState === 1;
}
