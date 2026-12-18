import Link from "next/link";
import type { EntryView, MediaType } from "@/lib/media";
import { SHELF_LABEL, SHELF_LINE, statusLabel } from "@/lib/media";
import { Cover } from "./cover";
import { Stars } from "./stars";

export function ShelfGrid({ type, entries }: { type: MediaType; entries: EntryView[] }) {
  const unique: { entry: EntryView; count: number }[] = [];
  const seen = new Map<string, { entry: EntryView; count: number }>();
  for (const entry of entries) {
    const current = seen.get(entry.media.id);
    if (current) current.count += 1;
    else {
      const item = { entry, count: 1 };
      seen.set(entry.media.id, item);
      unique.push(item);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 pt-2 sm:px-8">
      <h1 className="font-display text-5xl italic">{SHELF_LABEL[type]}</h1>
      <p className="mt-2 text-muted">{SHELF_LINE[type]}</p>
      {unique.length === 0 ? (
        <p className="mt-12 max-w-md text-lg text-muted">Nothing here yet. Use the bar below to add the first one.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {unique.map(({ entry, count }, index) => (
            <Link
              key={entry.media.id}
              href={`/entry/${encodeURIComponent(entry.id)}`}
              className="poster-in group"
              style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
            >
              <div className={`relative overflow-hidden rounded-[2px] shadow-[0_16px_36px_rgba(0,0,0,0.35)] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-gold/70 ${entry.media.type === "vinyl" || entry.media.type === "podcast" ? "aspect-square" : "aspect-[2/3]"}`}>
                <Cover src={entry.media.imageUrl} title={entry.media.title} type={entry.media.type} />
                {count > 1 ? (
                  <span className="absolute bottom-2 right-2 rounded-full bg-night/85 px-2 py-0.5 text-[10px] text-gold">
                    {count} logs
                  </span>
                ) : null}
              </div>
              <h2 className="mt-3 font-display text-xl leading-tight">{entry.media.title}</h2>
              <p className="mt-1 truncate text-xs text-muted">
                {entry.media.subtitle}
                {entry.media.year ? ` · ${entry.media.year}` : ""}
              </p>
              <div className="mt-2 space-y-1">
                <Stars value={entry.rating} />
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                  {statusLabel(entry.media.type, entry.status)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
