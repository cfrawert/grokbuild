"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { CatalogHit, EntryView } from "@/lib/media";
import { defaultStatus, todayIso } from "@/lib/media";
import { LogSheet } from "./log-sheet";

export type Draft = {
  mode: "create" | "edit";
  entryId?: string;
  media: CatalogHit;
  alternatives: CatalogHit[];
  status: string;
  rating: number | null;
  review: string;
  loggedAt: string;
  tags: string;
  notice?: string;
};

type ShelfContextValue = {
  draft: Draft | null;
  setDraft: (value: Draft | null | ((current: Draft | null) => Draft | null)) => void;
  openCreate: (
    media: CatalogHit,
    patch?: Partial<Pick<Draft, "status" | "rating" | "review" | "loggedAt" | "tags">>,
    alternatives?: CatalogHit[],
    notice?: string,
  ) => void;
  openEdit: (entry: EntryView) => void;
  toast: string | null;
  notify: (message: string) => void;
};

const ShelfContext = createContext<ShelfContextValue | null>(null);

export function useShelf() {
  const value = useContext(ShelfContext);
  if (!value) throw new Error("Shelf is not mounted");
  return value;
}

export function ShelfProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const value = useMemo<ShelfContextValue>(() => {
    return {
      draft,
      setDraft,
      toast,
      notify(message: string) {
        setToast(message);
        window.setTimeout(() => setToast((current) => (current === message ? null : current)), 4200);
      },
      openCreate(media, patch, alternatives = [], notice) {
        setDraft({
          mode: "create",
          media,
          alternatives,
          status: patch?.status || defaultStatus(media.type),
          rating: patch?.rating ?? null,
          review: patch?.review ?? "",
          loggedAt: patch?.loggedAt || todayIso(),
          tags: patch?.tags ?? "",
          notice,
        });
      },
      openEdit(entry) {
        setDraft({
          mode: "edit",
          entryId: entry.id,
          media: {
            type: entry.media.type,
            externalId: entry.media.externalId,
            source: entry.media.source as CatalogHit["source"],
            title: entry.media.title,
            subtitle: entry.media.subtitle,
            year: entry.media.year,
            imageUrl: entry.media.imageUrl,
          },
          alternatives: [],
          status: entry.status,
          rating: entry.rating,
          review: entry.review,
          loggedAt: entry.loggedAt,
          tags: entry.tags.join(", "),
        });
      },
    };
  }, [draft, toast]);

  return (
    <ShelfContext.Provider value={value}>
      <div className="relative z-10 flex h-full min-h-0 flex-1 flex-col">
        {children}
        <LogSheet />
        {toast ? (
          <p className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink shadow-2xl">
            {toast}
          </p>
        ) : null}
      </div>
    </ShelfContext.Provider>
  );
}
