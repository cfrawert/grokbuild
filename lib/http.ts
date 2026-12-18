import { getIdentity, requireIdentity, type IdentityResult } from "../cursor/identity.js";

export type Viewer = {
  sub: string;
  stage: string;
  name: string;
  kind: string;
};

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function ownerOf(viewer: Pick<Viewer, "stage" | "sub">) {
  return `${viewer.stage}:${viewer.sub}`;
}

function asViewer(identity: IdentityResult): Viewer | null {
  if (!identity.verified) return null;
  return {
    sub: identity.sub,
    stage: identity.stage || "production",
    name: identity.name || "",
    kind: identity.kind || "person",
  };
}

export async function viewerFromHeaders(headerList: { get(name: string): string | null }) {
  return asViewer(await getIdentity(headerList));
}

export async function viewerFromRequest(request: Request): Promise<Viewer | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const viewer = asViewer(identity);
  if (!viewer) return json({ error: "Sign in to open Shelf." }, 401);
  return viewer;
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function readJson(request: Request, max = 24_000): Promise<unknown | Response> {
  const text = await request.text();
  if (text.length > max) return json({ error: "That request is too large." }, 413);
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return json({ error: "That was not valid JSON." }, 400);
  }
}
