import Link from "next/link";
import type { EntryView } from "@/lib/media";
import { statusLabel } from "@/lib/media";
import { Cover } from "./cover";
import { Stars } from "./stars";

function frameFor(type: EntryView["media"]["type"]) {
  return type === "vinyl" || type === "podcast" ? "aspect-square" : "aspect-[2/3]";
}

function dayParts(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((start.getTime() - date.getTime()) / 86400000);
  const monthName = date.toLocaleString("en", { month: "short" });
  return {
    day: String(day),
    eyebrow: diff === 0 ? "Today" : diff === 1 ? "Yesterday" : monthName,
    year: year !== today.getFullYear() ? String(year) : "",
  };
}

export function Diary({ entries }: { entries: EntryView[] }) {
  if (entries.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:px-8">
        <h1 className="font-display text-5xl italic text-ink">The shelf is clear.</h1>
        <p className="mt-3 max-w-md text-muted">Search a catalog, speak a sentence, or snap a cover.</p>
      </section>
    );
  }

  const groups: { date: string; entries: EntryView[] }[] = [];
  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (!last || last.date !== entry.loggedAt) groups.push({ date: entry.loggedAt, entries: [entry] });
    else last.entries.push(entry);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 sm:px-8">
      {groups.map((group) => {
        const parts = dayParts(group.date);
        return (
          <section key={group.date} className="grid grid-cols-[4.6rem_minmax(0,1fr)] gap-3 border-t border-line py-8 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-8">
            <div>
              <div className="font-display text-4xl leading-none text-ink sm:text-5xl">{parts.day}</div>
              <div className="mt-2 text-[0.62rem] uppercase leading-tight tracking-[0.12em] text-gold sm:text-[0.7rem] sm:tracking-[0.18em]">{parts.eyebrow}</div>
              {parts.year ? <div className="mt-1 text-xs text-muted">{parts.year}</div> : null}
            </div>
            <div className="flex min-w-0 gap-4 overflow-x-auto pb-2 sm:gap-5">
              {group.entries.map((entry, index) => (
                <Link
                  key={entry.id}
                  href={`/entry/${encodeURIComponent(entry.id)}`}
                  className="poster-in group w-[9.2rem] shrink-0 sm:w-[10.5rem]"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <div className={`${frameFor(entry.media.type)} overflow-hidden rounded-[2px] shadow-[0_18px_40px_rgba(0,0,0,0.35)] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-gold/70`}>
                    <Cover src={entry.media.imageUrl} title={entry.media.title} type={entry.media.type} />
                  </div>
                  <h2 className="mt-3 font-display text-lg leading-tight text-ink">{entry.media.title}</h2>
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
          </section>
        );
      })}
    </div>
  );
}
