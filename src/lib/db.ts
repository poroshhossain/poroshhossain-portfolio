import { type Db, MongoClient } from "mongodb";

/**
 * Single shared MongoDB connection for the entire app (repositories + Better
 * Auth). Cached on globalThis so Next.js dev HMR never opens duplicate clients.
 */
const globalForMongo = globalThis as typeof globalThis & {
  portfolioMongoClient?: MongoClient;
};

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }
  globalForMongo.portfolioMongoClient ??= new MongoClient(uri);
  return globalForMongo.portfolioMongoClient;
}

/** Synchronous Db handle for adapters; no socket is opened until first query. */
export function getDb(): Db {
  return getMongoClient().db(process.env.MONGODB_DB);
}

/** Connected client (shared with the Better Auth MongoDB adapter for transactions). */
export function getClientPromise(): Promise<MongoClient> {
  return getMongoClient().connect();
}

/** Backwards-compatible helper used by existing server repositories. */
export async function connectToMongoDB(): Promise<Db | undefined> {
  try {
    await getClientPromise();
    return getDb();
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    return undefined;
  }
}
