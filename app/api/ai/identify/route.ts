import { identifyImage } from "@/lib/ai/identify";
import { openrouter } from "@/lib/ai/client";
import { json, readJson, sameOrigin, viewerFromRequest } from "@/lib/http";

export const dynamic = "force-dynamic";

const KINDS = ["data:image/jpeg;base64,", "data:image/png;base64,", "data:image/webp;base64,"];

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "That request was refused." }, 403);
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  if (!openrouter()) {
    return json(
      { error: "Add an OpenRouter key to identify a photo. Search still works without it." },
      503,
    );
  }
  const body = await readJson(request, 1_800_000);
  if (body instanceof Response) return body;
  const image = String((body as { image?: unknown })?.image ?? "");
  if (!KINDS.some((kind) => image.startsWith(kind))) {
    return json({ error: "Send a JPEG, PNG, or WebP." }, 400);
  }
  const found = await identifyImage(image);
  if (!found) return json({ error: "The model didn't answer. Try the photo again." }, 502);
  return json(found);
}
