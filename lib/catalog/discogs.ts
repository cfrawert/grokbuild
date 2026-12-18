import { sampleHits } from "./samples";
import type { CatalogHit } from "../media";

type DiscogsRow = {
  id?: number;
  title?: string;
  year?: string | number;
  cover_image?: string;
  format?: string[];
  label?: string[];
};

const missing = "Vinyl is a sample shelf until you add a Discogs token.";

export async function searchDiscogs(query: string) {
  const token = process.env.DISCOGS_TOKEN?.trim() ?? "";
  if (!token) return { results: sampleHits("vinyl", query), demo: true, notice: missing };
  const url = new URL("https://api.discogs.com/database/search");
  url.searchParams.set("q", query);
  url.searchParams.set("type", "release");
  url.searchParams.set("per_page", "12");
  try {
    const response = await fetch(url, {
      headers: {
        authorization: `Discogs token=${token}`,
        "user-agent": "Shelf/1.0 +https://github.com/cfrawert/grokbuild",
        accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const body = (await response.json()) as { results?: DiscogsRow[] };
    const results: CatalogHit[] = (body.results ?? []).slice(0, 12).flatMap((row) => {
      if (!row.id || !row.title) return [];
      const parts = row.title.split(" - ");
      const artist = parts.length > 1 ? parts[0].trim() : "";
      const title = (parts.length > 1 ? parts.slice(1).join(" - ") : row.title).trim();
      const format = row.format?.[0] ?? "Release";
      const year = Number(row.year);
      const image = row.cover_image?.startsWith("https://") ? row.cover_image : "";
      return [
        {
          type: "vinyl" as const,
          externalId: `release:${row.id}`,
          source: "discogs" as const,
          title,
          subtitle: [artist, format, row.label?.[0]].filter(Boolean).join(" · "),
          year: Number.isFinite(year) && year > 0 ? year : null,
          imageUrl: image,
        },
      ];
    });
    return { results, demo: false, notice: "" };
  } catch {
    return {
      results: sampleHits("vinyl", query),
      demo: true,
      notice: "Discogs didn't answer. Showing sample sleeves.",
    };
  }
}
