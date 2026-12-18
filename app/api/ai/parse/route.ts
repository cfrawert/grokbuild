import { parseUtterance } from "@/lib/ai/parse";
import { openrouter } from "@/lib/ai/client";
import { json, readJson, sameOrigin, viewerFromRequest } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "That request was refused." }, 403);
  const viewer = await viewerFromRequest(request);
  if (viewer instanceof Response) return viewer;
  if (!openrouter()) {
    return json(
      { error: "Add an OpenRouter key to log in a sentence. Search still works without it." },
      503,
    );
  }
  const body = await readJson(request, 8_000);
  if (body instanceof Response) return body;
  const text = String((body as { text?: unknown })?.text ?? "").trim();
  if (text.length < 2) return json({ error: "Say a little more than that." }, 400);
  const parsed = await parseUtterance(text);
  if (!parsed) return json({ error: "I couldn't read that as a log. Try naming the title." }, 422);
  return json(parsed);
}
