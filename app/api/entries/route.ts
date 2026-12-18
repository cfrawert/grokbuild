import { createEntry, listEntries, parseEntryInput } from "@/lib/entries";
import { json, ownerOf, readJson, sameOrigin, viewerFromRequest } from "@/lib/http";
import { isMediaType, todayIso } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const type = new URL(request.url).searchParams.get("type") || "";
  if (type && !isMediaType(type)) return json({ error: "Unknown shelf." }, 400);
  const entries = await listEntries(ownerOf(viewer), isMediaType(type) ? type : undefined);
  return json({ entries });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "That request was refused." }, 403);
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const parsed = parseEntryInput(body, todayIso());
  if (typeof parsed === "string") return json({ error: parsed }, 400);
  const entry = await createEntry(ownerOf(viewer), parsed);
  return json({ entry }, 201);
}
