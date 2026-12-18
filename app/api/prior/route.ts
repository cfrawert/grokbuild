import { priorCount } from "@/lib/entries";
import { json, ownerOf, viewerFromRequest } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const url = new URL(request.url);
  const source = (url.searchParams.get("source") || "").slice(0, 40);
  const externalId = (url.searchParams.get("externalId") || "").slice(0, 200);
  if (!source || !externalId) return json({ count: 0 });
  const count = await priorCount(ownerOf(viewer), source, externalId);
  return json({ count });
}
