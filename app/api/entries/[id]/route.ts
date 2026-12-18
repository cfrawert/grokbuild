import { deleteEntry, getEntry, updateEntry } from "@/lib/entries";
import { json, ownerOf, readJson, sameOrigin, viewerFromRequest } from "@/lib/http";
import { isIsoDate, isStatus, normalizeRating, normalizeTags, clip } from "@/lib/media";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await params;
  const entry = await getEntry(ownerOf(viewer), id);
  if (!entry) return json({ error: "That log is gone." }, 404);
  return json({ entry });
}

export async function PATCH(request: Request, { params }: Params) {
  if (!sameOrigin(request)) return json({ error: "That request was refused." }, 403);
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await params;
  const owner = ownerOf(viewer);
  const existing = await getEntry(owner, id);
  if (!existing) return json({ error: "That log is gone." }, 404);
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const status = String(record.status ?? existing.status);
  if (!isStatus(existing.media.type, status)) return json({ error: "That status doesn't fit this shelf." }, 400);
  const loggedAt = String(record.loggedAt ?? existing.loggedAt);
  if (!isIsoDate(loggedAt)) return json({ error: "Use a real date." }, 400);
  const entry = await updateEntry(owner, id, {
    status,
    rating: normalizeRating(record.rating),
    review: clip(record.review, 2000),
    loggedAt,
    tags: normalizeTags(record.tags),
  });
  return json({ entry });
}

export async function DELETE(request: Request, { params }: Params) {
  if (!sameOrigin(request)) return json({ error: "That request was refused." }, 403);
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await params;
  const removed = await deleteEntry(ownerOf(viewer), id);
  if (!removed) return json({ error: "That log is gone." }, 404);
  return json({ ok: true });
}
