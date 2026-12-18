"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EntryView } from "@/lib/media";
import { TYPE_LABEL, statusLabel } from "@/lib/media";
import { Cover } from "./cover";
import { Stars } from "./stars";
import { useShelf } from "./provider";

export function EntryPanel({ entry }: { entry: EntryView }) {
  const router = useRouter();
  const { openEdit, notify } = useShelf();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    const response = await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
    if (!response.ok) {
      setPending(false);
      notify("Couldn't remove that log.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  const when = new Date(`${entry.loggedAt}T00:00:00`).toLocaleDateString("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="mx-auto grid max-w-5xl gap-8 px-5 pb-16 pt-4 sm:px-8 md:grid-cols-[280px_1fr] md:gap-12">
      <div className={`overflow-hidden rounded-[2px] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/10 ${entry.media.type === "vinyl" || entry.media.type === "podcast" ? "aspect-square" : "aspect-[2/3]"}`}>
        <Cover src={entry.media.imageUrl} title={entry.media.title} type={entry.media.type} />
      </div>
      <div>
        <p className="text-[0.72rem] uppercase tracking-[0.22em] text-gold">{TYPE_LABEL[entry.media.type]}</p>
        <h1 className="mt-2 font-display text-5xl italic leading-none sm:text-6xl">{entry.media.title}</h1>
        <p className="mt-3 text-muted">
          {entry.media.subtitle}
          {entry.media.year ? ` · ${entry.media.year}` : ""}
        </p>
        <div className="mt-5">
          <Stars value={entry.rating} size={20} />
        </div>
        <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink/90">
          {entry.review || "No note on this one."}
        </p>
        <p className="mt-4 text-sm text-muted">
          {statusLabel(entry.media.type, entry.status)} · {when}
        </p>
        {entry.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-line px-3 py-1 text-xs uppercase tracking-[0.14em] text-muted">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openEdit(entry)}
            className="rounded-full bg-gold px-5 py-2 text-sm font-medium text-night"
          >
            Edit log
          </button>
          {confirming ? (
            <button
              type="button"
              disabled={pending}
              onClick={remove}
              className="rounded-full border border-gold/50 px-5 py-2 text-sm text-gold"
            >
              {pending ? "Removing…" : "Confirm delete"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-full border border-line px-5 py-2 text-sm text-muted"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
