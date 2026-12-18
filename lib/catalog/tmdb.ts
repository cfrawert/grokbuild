import { sampleHits } from "./samples";
import type { CatalogHit, MediaType } from "../media";

type TmdbRow = {
  id?: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
};

const notice = "Films and shows are sample posters until you add a TMDB key.";

export async function searchTmdb(type: Extract<MediaType, "film" | "tv">, query: string) {
  const key = process.env.TMDB_API_KEY?.trim() ?? "";
  if (!key) return { results: sampleHits(type, query), demo: true, notice };
  const path = type === "film" ? "movie" : "tv";
  const url = new URL(`https://api.themoviedb.org/3/search/${path}`);
  url.searchParams.set("query", query);
  url.searchParams.set("include_adult", "false");
  url.searchParams.set("language", "en-US");
  url.searchParams.set("page", "1");
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.includes(".")) headers.authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const body = (await response.json()) as { results?: TmdbRow[] };
    const results: CatalogHit[] = (body.results ?? []).slice(0, 12).flatMap((row) => {
      if (!row.id) return [];
      const title = (type === "film" ? row.title : row.name)?.trim();
      if (!title) return [];
      const date = type === "film" ? row.release_date : row.first_air_date;
      const year = date ? Number(date.slice(0, 4)) : null;
      return [
        {
          type,
          externalId: `${type}:${row.id}`,
          source: "tmdb" as const,
          title,
          subtitle: type === "film" ? "Film" : "Series",
          year: Number.isFinite(year) ? year : null,
          imageUrl: row.poster_path ? `https://image.tmdb.org/t/p/w500${row.poster_path}` : "",
        },
      ];
    });
    return { results, demo: false, notice: "" };
  } catch {
    return {
      results: sampleHits(type, query),
      demo: true,
      notice: "TMDB didn't answer. Showing sample posters.",
    };
  }
}
