"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { defaultStatus, isStatus, statusesFor, TYPE_LABEL } from "@/lib/media";
import { Cover } from "./cover";
import { useShelf } from "./provider";
import { StarInput } from "./stars";

export function LogSheet() {
  const router = useRouter();
  const { draft, setDraft, notify } = useShelf();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [priorState, setPriorState] = useState({ key: "", count: 0 });
  const priorKey = draft?.mode === "create" ? `${draft.media.source}:${draft.media.externalId}` : "";
  const prior = priorState.key === priorKey ? priorState.count : 0;

  useEffect(() => {
    if (!priorKey || !draft || draft.mode !== "create") return;
    const media = draft.media;
    const controller = new AbortController();
    const params = new URLSearchParams({ source: media.source, externalId: media.externalId });
    fetch(`/api/prior?${params}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((body: { count?: number }) => {
        if (!controller.signal.aborted) setPriorState({ key: priorKey, count: Number(body.count ?? 0) });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [draft, priorKey]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDraft(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setDraft]);

  if (!draft) return null;
  const statuses = statusesFor(draft.media.type);

  async function save() {
    if (!draft) return;
    setPending(true);
    setError("");
    const payload = {
      media: draft.media,
      status: draft.status,
      rating: draft.rating,
      review: draft.review,
      loggedAt: draft.loggedAt,
      tags: draft.tags,
    };
    const response = await fetch(draft.mode === "edit" ? `/api/entries/${draft.entryId}` : "/api/entries", {
      method: draft.mode === "edit" ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error || "Couldn't save that.");
      return;
    }
    setDraft(null);
    notify(draft.mode === "edit" ? "Log updated." : "Saved to the shelf.");
    router.refresh();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="log-title">
      <div className="rise max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-gold/25 bg-[#1c2430] shadow-2xl sm:rounded-3xl">
        <div className="grid gap-6 p-5 sm:grid-cols-[180px_1fr] sm:p-7">
          <div className={`mx-auto w-36 overflow-hidden rounded-[2px] ring-1 ring-white/10 sm:w-full ${draft.media.type === "vinyl" || draft.media.type === "podcast" ? "aspect-square" : "aspect-[2/3]"}`}>
            <Cover src={draft.media.imageUrl} title={draft.media.title} type={draft.media.type} sample={draft.media.sample} />
          </div>
          <div>
            <p className="text-[0.72rem] uppercase tracking-[0.2em] text-gold">{TYPE_LABEL[draft.media.type]}</p>
            <h2 id="log-title" className="mt-1 font-display text-4xl italic leading-none">{draft.media.title}</h2>
            <p className="mt-2 text-sm text-muted">
              {draft.media.subtitle}
              {draft.media.year ? ` · ${draft.media.year}` : ""}
            </p>
            {draft.notice ? <p className="mt-3 text-sm text-gold/90">{draft.notice}</p> : null}
            {prior > 0 && draft.mode === "create" ? (
              <p className="mt-3 text-sm text-muted">Already on your shelf · {prior} {prior === 1 ? "log" : "logs"}. Saving adds another.</p>
            ) : null}
            {draft.alternatives.length > 0 ? (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {draft.alternatives.map((hit) => (
                  <button
                    key={`${hit.source}:${hit.externalId}`}
                    type="button"
                    onClick={() =>
                      setDraft((current) =>
                        current
                          ? {
                              ...current,
                              media: hit,
                              status: isStatus(hit.type, current.status) ? current.status : defaultStatus(hit.type),
                            }
                          : current,
                      )
                    }
                    className="flex w-40 shrink-0 items-center gap-2 rounded-xl border border-line px-2 py-2 text-left hover:border-gold/40"
                  >
                    <span className="h-12 w-9 shrink-0 overflow-hidden rounded-[2px]">
                      <Cover src={hit.imageUrl} title={hit.title} type={hit.type} compact />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{hit.title}</span>
                      <span className="block truncate text-[11px] text-muted">{hit.subtitle}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2">
              {statuses.map((status) => (
                <button
                  key={status.id}
                  type="button"
                  onClick={() => setDraft((current) => (current ? { ...current, status: status.id } : current))}
                  className={`rounded-full px-3 py-1 text-sm ${draft.status === status.id ? "bg-gold text-night" : "border border-line text-muted"}`}
                >
                  {status.label}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <StarInput
                value={draft.rating}
                onChange={(rating) => setDraft((current) => (current ? { ...current, rating } : current))}
              />
            </div>
            <label className="mt-4 block text-xs uppercase tracking-[0.16em] text-muted">
              Date
              <input
                type="date"
                value={draft.loggedAt}
                onChange={(event) => setDraft((current) => (current ? { ...current, loggedAt: event.target.value } : current))}
                className="mt-1 block w-full rounded-xl border border-line bg-night px-3 py-2 text-sm text-ink"
              />
            </label>
            <label className="mt-3 block text-xs uppercase tracking-[0.16em] text-muted">
              Note
              <textarea
                value={draft.review}
                onChange={(event) => setDraft((current) => (current ? { ...current, review: event.target.value } : current))}
                rows={3}
                placeholder="A line about it, if you want."
                className="mt-1 block w-full resize-none rounded-xl border border-line bg-night px-3 py-2 text-sm normal-case tracking-normal text-ink placeholder:text-muted/70"
              />
            </label>
            <label className="mt-3 block text-xs uppercase tracking-[0.16em] text-muted">
              Tags
              <input
                value={draft.tags}
                onChange={(event) => setDraft((current) => (current ? { ...current, tags: event.target.value } : current))}
                placeholder="rewatch, theater"
                className="mt-1 block w-full rounded-xl border border-line bg-night px-3 py-2 text-sm normal-case tracking-normal text-ink placeholder:text-muted/70"
              />
            </label>
            {error ? <p className="mt-3 text-sm text-gold">{error}</p> : null}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={save}
                className="rounded-full bg-gold px-5 py-2 text-sm font-medium text-night disabled:opacity-60"
              >
                {pending ? "Saving…" : draft.mode === "edit" ? "Update log" : "Save to shelf"}
              </button>
              <button type="button" onClick={() => setDraft(null)} className="rounded-full px-4 py-2 text-sm text-muted">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
