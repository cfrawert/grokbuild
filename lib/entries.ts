import { sampleById } from "./catalog/samples";
import { sql } from "./db";
import {
  clip,
  defaultStatus,
  isIsoDate,
  isMediaType,
  isStatus,
  normalizeRating,
  normalizeTags,
  safeImageUrl,
  type CatalogHit,
  type EntryView,
  type MediaType,
} from "./media";

type EntryRow = {
  id: string;
  status: string;
  rating: number | string | null;
  review: string;
  logged_at: string | Date;
  media_id: string;
  type: string;
  external_id: string;
  source: string;
  title: string;
  subtitle: string;
  year: number | null;
  image_url: string;
};

const SOURCES = new Set(["tmdb", "discogs", "itunes", "openlibrary", "sample"]);

function dateOnly(value: string | Date) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function toEntry(row: EntryRow, tags: string[]): EntryView | null {
  if (!isMediaType(row.type)) return null;
  return {
    id: row.id,
    status: row.status,
    rating: row.rating === null || row.rating === undefined ? null : Number(row.rating),
    review: row.review,
    loggedAt: dateOnly(row.logged_at),
    tags,
    media: {
      id: row.media_id,
      type: row.type,
      externalId: row.external_id,
      source: row.source,
      title: row.title,
      subtitle: row.subtitle,
      year: row.year,
      imageUrl: row.image_url,
    },
  };
}

async function tagsFor(owner: string) {
  const rows = await sql<{ entry_id: string; name: string }>(
    `select et.entry_id, t.name
     from entry_tags et
     join tags t on t.id = et.tag_id
     join entries e on e.id = et.entry_id
     where e.owner = $1
     order by t.name`,
    [owner],
  );
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const list = map.get(row.entry_id) ?? [];
    list.push(row.name);
    map.set(row.entry_id, list);
  }
  return map;
}

export async function listEntries(owner: string, type?: MediaType) {
  await ensureSeed(owner);
  const rows = await sql<EntryRow>(
    `select e.id, e.status, e.rating, e.review, e.logged_at::text as logged_at,
            m.id as media_id, m.type, m.external_id, m.source, m.title, m.subtitle, m.year, m.image_url
     from entries e
     join media_items m on m.id = e.media_id
     where e.owner = $1 and ($2::text is null or m.type = $2)
     order by e.logged_at desc, e.created_at desc`,
    [owner, type ?? null],
  );
  const tags = await tagsFor(owner);
  return rows.flatMap((row) => {
    const entry = toEntry(row, tags.get(row.id) ?? []);
    return entry ? [entry] : [];
  });
}

export async function getEntry(owner: string, id: string) {
  await ensureSeed(owner);
  const rows = await sql<EntryRow>(
    `select e.id, e.status, e.rating, e.review, e.logged_at::text as logged_at,
            m.id as media_id, m.type, m.external_id, m.source, m.title, m.subtitle, m.year, m.image_url
     from entries e
     join media_items m on m.id = e.media_id
     where e.owner = $1 and e.id = $2`,
    [owner, id],
  );
  if (!rows[0]) return null;
  const tags = await tagsFor(owner);
  return toEntry(rows[0], tags.get(rows[0].id) ?? []);
}

export async function priorCount(owner: string, source: string, externalId: string) {
  const rows = await sql<{ n: number | string }>(
    `select count(*)::int as n
     from entries e
     join media_items m on m.id = e.media_id
     where e.owner = $1 and m.source = $2 and m.external_id = $3`,
    [owner, source, externalId],
  );
  return Number(rows[0]?.n ?? 0);
}

export type EntryInput = {
  media: CatalogHit;
  status: string;
  rating: number | null;
  review: string;
  loggedAt: string;
  tags: string[];
};

export function parseEntryInput(body: unknown, fallbackDate: string): EntryInput | string {
  if (!body || typeof body !== "object") return "Missing log.";
  const record = body as Record<string, unknown>;
  const media = record.media;
  if (!media || typeof media !== "object") return "Pick something from the catalog.";
  const item = media as Record<string, unknown>;
  const type = String(item.type ?? "");
  const source = String(item.source ?? "");
  if (!isMediaType(type)) return "That media type isn't on the shelf.";
  if (!SOURCES.has(source)) return "That catalog source isn't supported.";
  const title = clip(item.title, 300);
  const externalId = clip(item.externalId, 200);
  if (!title || !externalId) return "That catalog item is incomplete.";
  const status = String(record.status ?? defaultStatus(type));
  if (!isStatus(type, status)) return "That status doesn't fit this shelf.";
  const loggedAt = String(record.loggedAt ?? fallbackDate);
  if (!isIsoDate(loggedAt)) return "Use a real date.";
  const year = Number(item.year);
  return {
    media: {
      type,
      externalId,
      source: source as CatalogHit["source"],
      title,
      subtitle: clip(item.subtitle, 300),
      year: Number.isInteger(year) && year > 0 && year < 3000 ? year : null,
      imageUrl: safeImageUrl(String(item.imageUrl ?? "")),
    },
    status,
    rating: normalizeRating(record.rating),
    review: clip(record.review, 2000),
    loggedAt,
    tags: normalizeTags(record.tags),
  };
}

export async function createEntry(owner: string, input: EntryInput) {
  const mediaId = await upsertMedia(owner, input.media);
  const id = crypto.randomUUID();
  await sql(
    `insert into entries (id, owner, media_id, status, rating, review, logged_at)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, owner, mediaId, input.status, input.rating, input.review, input.loggedAt],
  );
  await replaceTags(owner, id, input.tags);
  return getEntry(owner, id);
}

export async function updateEntry(
  owner: string,
  id: string,
  patch: { status: string; rating: number | null; review: string; loggedAt: string; tags: string[] },
) {
  const existing = await getEntry(owner, id);
  if (!existing) return null;
  if (!isStatus(existing.media.type, patch.status)) return null;
  await sql(
    `update entries set status = $1, rating = $2, review = $3, logged_at = $4
     where id = $5 and owner = $6`,
    [patch.status, patch.rating, patch.review, patch.loggedAt, id, owner],
  );
  await replaceTags(owner, id, patch.tags);
  return getEntry(owner, id);
}

export async function deleteEntry(owner: string, id: string) {
  const rows = await sql<{ id: string }>(
    "delete from entries where id = $1 and owner = $2 returning id",
    [id, owner],
  );
  return rows.length > 0;
}

async function upsertMedia(owner: string, media: CatalogHit) {
  const rows = await sql<{ id: string }>(
    `insert into media_items (id, owner, type, external_id, source, title, subtitle, year, image_url)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     on conflict (owner, source, external_id) do update set
       title = excluded.title,
       subtitle = excluded.subtitle,
       year = excluded.year,
       image_url = excluded.image_url,
       type = excluded.type
     returning id`,
    [
      crypto.randomUUID(),
      owner,
      media.type,
      media.externalId,
      media.source,
      media.title,
      media.subtitle,
      media.year,
      safeImageUrl(media.imageUrl),
    ],
  );
  return rows[0].id;
}

async function replaceTags(owner: string, entryId: string, tags: string[]) {
  await sql("delete from entry_tags where entry_id = $1", [entryId]);
  for (const name of tags) {
    const rows = await sql<{ id: string }>(
      `insert into tags (id, owner, name) values ($1, $2, $3)
       on conflict (owner, name) do update set name = excluded.name
       returning id`,
      [crypto.randomUUID(), owner, name],
    );
    await sql(
      "insert into entry_tags (entry_id, tag_id) values ($1, $2) on conflict do nothing",
      [entryId, rows[0].id],
    );
  }
}

const SEED_LOGS: {
  externalId: string;
  status: string;
  rating: number;
  review: string;
  daysAgo: number;
  tags: string[];
}[] = [
  {
    externalId: "film:past-lives",
    status: "watched",
    rating: 5,
    review: "The doorway scene stayed with me all night.",
    daysAgo: 0,
    tags: ["theater"],
  },
  {
    externalId: "vinyl:kind-of-blue",
    status: "owned",
    rating: 5,
    review: "Original mood, later pressing. Still the one.",
    daysAgo: 1,
    tags: ["jazz"],
  },
  {
    externalId: "podcast:song-exploder",
    status: "listened",
    rating: 4.5,
    review: "The one about building a song from a single loop.",
    daysAgo: 3,
    tags: [],
  },
  {
    externalId: "book:dune",
    status: "read",
    rating: 4,
    review: "Finished the last chapter late.",
    daysAgo: 6,
    tags: ["reread"],
  },
  {
    externalId: "tv:succession",
    status: "watched",
    rating: 4.5,
    review: "A season that feels like one long dinner.",
    daysAgo: 9,
    tags: [],
  },
  {
    externalId: "film:spirited-away",
    status: "watched",
    rating: 5,
    review: "Rewatch. The train still wrecks me.",
    daysAgo: 12,
    tags: ["rewatch"],
  },
];

function slugId(value: string) {
  return value.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

async function ensureSeed(owner: string) {
  await sql(
    "insert into shelf_meta (owner, seeded) values ($1, false) on conflict (owner) do nothing",
    [owner],
  );
  const meta = await sql<{ seeded: boolean }>("select seeded from shelf_meta where owner = $1", [owner]);
  if (meta[0]?.seeded) return;
  for (const log of SEED_LOGS) {
    const sample = sampleById(log.externalId);
    if (!sample) continue;
    const mediaId = `seed-media-${slugId(owner)}-${slugId(sample.externalId)}`;
    const entryId = `seed-entry-${slugId(owner)}-${slugId(sample.externalId)}`;
    await sql(
      `insert into media_items (id, owner, type, external_id, source, title, subtitle, year, image_url)
       values ($1, $2, $3, $4, 'sample', $5, $6, $7, $8)
       on conflict (owner, source, external_id) do nothing`,
      [mediaId, owner, sample.type, sample.externalId, sample.title, sample.subtitle, sample.year, safeImageUrl(sample.imageUrl)],
    );
    const stored = await sql<{ id: string }>(
      "select id from media_items where owner = $1 and source = 'sample' and external_id = $2",
      [owner, sample.externalId],
    );
    await sql(
      `insert into entries (id, owner, media_id, status, rating, review, logged_at)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do nothing`,
      [entryId, owner, stored[0]?.id ?? mediaId, log.status, log.rating, log.review, daysAgo(log.daysAgo)],
    );
    await replaceTags(owner, entryId, log.tags);
  }
  await sql("update shelf_meta set seeded = true where owner = $1", [owner]);
}
