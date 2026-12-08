import { listQueue, withUser } from "@/lib/access";

export async function GET(req: Request) {
  return withUser(req, async (user) => Response.json(await listQueue(user)));
}
