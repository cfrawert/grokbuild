import { sampleHits } from "./samples";
import type { CatalogHit } from "../media";

type Work = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
};

export async function searchOpenLibrary(query: string) {
  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "12");
  url.searchParams.set("fields", "key,title,author_name,first_publish_year,cover_i");
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Shelf/1.0 (personal diary)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const body = (await response.json()) as { docs?: Work[] };
    const results: CatalogHit[] = (body.docs ?? []).flatMap((work) => {
      if (!work.key || !work.title) return [];
      return [
        {
          type: "book" as const,
          externalId: work.key,
          source: "openlibrary" as const,
          title: work.title,
          subtitle: work.author_name?.[0] || "Book",
          year: work.first_publish_year ?? null,
          imageUrl: work.cover_i ? `https://covers.openlibrary.org/b/id/${work.cover_i}-M.jpg` : "",
        },
      ];
    });
    return { results, demo: false, notice: "" };
  } catch {
    return {
      results: sampleHits("book", query),
      demo: true,
      notice: "Open Library didn't answer. Showing samples.",
    };
  }
}
