import { revalidateTag } from "next/cache";

// POST with header `x-revalidate-secret` and optional JSON body `{ "tags": ["project-47"] }`.
// Without tags, all CMS data ("cms") is marked stale.
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ ok: false, error: "REVALIDATE_SECRET is not set" }, { status: 503 });
  }
  if (request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const tags = Array.isArray(body.tags) && body.tags.length ? body.tags.map(String) : ["cms"];
  for (const tag of tags) revalidateTag(tag, "max");

  return Response.json({ ok: true, tags });
}
