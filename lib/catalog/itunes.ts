import { sampleHits } from "./samples";
import type { CatalogHit } from "../media";

type ItunesRow = {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  releaseDate?: string;
  artworkUrl600?: string;
  artworkUrl100?: string;
};

export async function searchItunes(query: string) {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", query);
  url.searchParams.set("media", "podcast");
  url.searchParams.set("limit", "12");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(String(response.status));
    const body = (await response.json()) as { results?: ItunesRow[] };
    const results: CatalogHit[] = (body.results ?? []).flatMap((row) => {
      if (!row.trackId || !row.trackName) return [];
      const art = row.artworkUrl600 || row.artworkUrl100 || "";
      const year = row.releaseDate ? Number(row.releaseDate.slice(0, 4)) : null;
      return [
        {
          type: "podcast" as const,
          externalId: String(row.trackId),
          source: "itunes" as const,
          title: row.trackName,
          subtitle: row.artistName || "Podcast",
          year: Number.isFinite(year) ? year : null,
          imageUrl: art.startsWith("https://") ? art : "",
        },
      ];
    });
    return { results, demo: false, notice: "" };
  } catch {
    return {
      results: sampleHits("podcast", query),
      demo: true,
      notice: "Podcast search didn't answer. Showing samples.",
    };
  }
}
