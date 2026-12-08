import { withUser } from "@/lib/access";
import { submitCase } from "@/lib/cases";

export async function POST(req: Request) {
  return withUser(req, async (user) => {
    const { receipt, created } = await submitCase(user, await req.json().catch(() => null));
    return Response.json({ receipt }, { status: created ? 201 : 200 });
  });
}
