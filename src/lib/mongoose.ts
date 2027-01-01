import mongoose, { type Connection } from "mongoose";
import { getClientPromise } from "@/lib/db";

/**
 * Reuses the single MongoClient from src/lib/db.ts so Mongoose and Better Auth
 * share one connection pool. Cached on globalThis to survive dev HMR and avoid
 * model recompilation errors.
 */
const globalForMongoose = globalThis as typeof globalThis & {
  portfolioMongooseConnection?: Connection;
};

export async function getMongooseConnection(): Promise<Connection> {
  const cached = globalForMongoose.portfolioMongooseConnection;
  if (cached && cached.readyState === 1) return cached;

  const client = await getClientPromise();
  const root = mongoose.createConnection();
  root.setClient(client);
  // biome-ignore lint/correctness/useHookAtTopLevel: Mongoose Connection.useDb is not a React hook
  const connection = root.useDb(process.env.MONGODB_DB ?? "test", {
    useCache: true,
  });

  globalForMongoose.portfolioMongooseConnection = connection;
  return connection;
}
