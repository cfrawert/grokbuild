export const MEDIA_TYPES = ["film", "tv", "vinyl", "podcast", "book"] as const;

export type MediaType = (typeof MEDIA_TYPES)[number];

export type CatalogHit = {
  type: MediaType;
  externalId: string;
  source: "tmdb" | "discogs" | "itunes" | "openlibrary" | "sample";
  title: string;
  subtitle: string;
  year: number | null;
  imageUrl: string;
  sample?: boolean;
};

export type EntryView = {
  id: string;
  status: string;
  rating: number | null;
  review: string;
  loggedAt: string;
  tags: string[];
  media: {
    id: string;
    type: MediaType;
    externalId: string;
    source: string;
    title: string;
    subtitle: string;
    year: number | null;
    imageUrl: string;
  };
};

export const TYPE_LABEL: Record<MediaType, string> = {
  film: "Film",
  tv: "Show",
  vinyl: "Vinyl",
  podcast: "Podcast",
  book: "Book",
};

export const SHELF_LABEL: Record<MediaType, string> = {
  film: "Films",
  tv: "Shows",
  vinyl: "Vinyl",
  podcast: "Podcasts",
  book: "Books",
};

export const SHELF_LINE: Record<MediaType, string> = {
  film: "Films you've sat with.",
  tv: "Shows you're in the middle of, or finished.",
  vinyl: "Records on the shelf, and the ones you want.",
  podcast: "Shows you follow and episodes you finished.",
  book: "Pages read, open, or waiting.",
};

const STATUS: Record<MediaType, { id: string; label: string }[]> = {
  film: [
    { id: "watched", label: "Watched" },
    { id: "watching", label: "Watching" },
    { id: "wishlist", label: "Wishlist" },
  ],
  tv: [
    { id: "watched", label: "Watched" },
    { id: "watching", label: "Watching" },
    { id: "wishlist", label: "Wishlist" },
  ],
  vinyl: [
    { id: "owned", label: "Owned" },
    { id: "wishlist", label: "Want" },
  ],
  podcast: [
    { id: "listened", label: "Listened" },
    { id: "following", label: "Following" },
  ],
  book: [
    { id: "read", label: "Read" },
    { id: "reading", label: "Reading" },
    { id: "wishlist", label: "Wishlist" },
  ],
};

export function isMediaType(value: string): value is MediaType {
  return (MEDIA_TYPES as readonly string[]).includes(value);
}

export function statusesFor(type: MediaType) {
  return STATUS[type];
}

export function defaultStatus(type: MediaType) {
  return STATUS[type][0].id;
}

export function statusLabel(type: MediaType, status: string) {
  return STATUS[type].find((item) => item.id === status)?.label ?? status;
}

export function isStatus(type: MediaType, status: string) {
  return STATUS[type].some((item) => item.id === status);
}

export function safeImageUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    const host = url.hostname;
    if (
      host === "image.tmdb.org" ||
      host === "covers.openlibrary.org" ||
      host.endsWith(".mzstatic.com") ||
      host.endsWith(".discogs.com")
    ) {
      return url.toString();
    }
  } catch {
    return "";
  }
  return "";
}

export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function normalizeRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return null;
  const stepped = Math.round(number * 2) / 2;
  if (stepped < 0.5 || stepped > 5) return null;
  return stepped;
}

export function normalizeTags(value: unknown): string[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  const tags: string[] = [];
  for (const item of raw) {
    const tag = String(item).trim().toLowerCase().replace(/\s+/g, " ").slice(0, 24);
    if (!tag || tags.includes(tag)) continue;
    tags.push(tag);
    if (tags.length === 8) break;
  }
  return tags;
}

export function clip(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}
