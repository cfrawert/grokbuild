import { searchCatalog } from "@/lib/catalog/search";
import { json, viewerFromRequest } from "@/lib/http";
import { isMediaType } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "all";
  const q = url.searchParams.get("q") || "";
  if (type !== "all" && !isMediaType(type)) return json({ error: "Unknown shelf." }, 400);
  const bundle = await searchCatalog(type, q);
  return json(bundle);
}
