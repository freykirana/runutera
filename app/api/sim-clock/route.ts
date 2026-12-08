import { withUser } from "@/lib/access";
import { setSimNow } from "@/lib/clock";

export async function PUT(req: Request) {
  return withUser(req, async (user) => Response.json(await setSimNow(user, await req.json().catch(() => null))));
}
