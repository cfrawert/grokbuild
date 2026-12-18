import type { CatalogHit, MediaType } from "../media";
import { searchDiscogs } from "./discogs";
import { searchItunes } from "./itunes";
import { searchOpenLibrary } from "./openlibrary";
import { searchTmdb } from "./tmdb";

export type SearchBundle = {
  results: CatalogHit[];
  demo: boolean;
  notice: string;
};

async function one(type: MediaType, query: string): Promise<SearchBundle> {
  if (type === "film" || type === "tv") return searchTmdb(type, query);
  if (type === "vinyl") return searchDiscogs(query);
  if (type === "podcast") return searchItunes(query);
  return searchOpenLibrary(query);
}

export async function searchCatalog(type: MediaType | "all", query: string): Promise<SearchBundle> {
  const q = query.trim().slice(0, 120);
  if (q.length < 2) return { results: [], demo: false, notice: "" };
  if (type !== "all") return one(type, q);
  const bundles = await Promise.all(
    (["film", "tv", "vinyl", "podcast", "book"] as MediaType[]).map((item) => one(item, q)),
  );
  const notices = [
    ...new Set(bundles.filter((bundle) => bundle.demo && bundle.results.length > 0).map((bundle) => bundle.notice).filter(Boolean)),
  ];
  return {
    results: bundles.flatMap((bundle) => bundle.results.slice(0, 4)),
    demo: bundles.some((bundle) => bundle.demo),
    notice: notices.join(" "),
  };
}
