import { connectMongo } from "./mongo";

export type ActiveDbDriver = "mongodb" | "local-json";

export async function getActiveDb(): Promise<{ driver: ActiveDbDriver; connected: boolean }> {
  const conn = await connectMongo();
  if (conn) {
    return { driver: "mongodb", connected: true };
  }
  return { driver: "local-json", connected: true };
}
