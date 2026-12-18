import { Diary } from "@/components/diary";
import { listEntries } from "@/lib/entries";
import { ownerOf, viewerFromHeaders } from "@/lib/http";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const viewer = await viewerFromHeaders(await headers());
  if (!viewer) {
    return (
      <section className="mx-auto max-w-xl px-6 pb-16 pt-16">
        <h1 className="font-display text-5xl italic">Shelf is private.</h1>
        <p className="mt-3 text-muted">Sign in to open your diary.</p>
      </section>
    );
  }
  const entries = await listEntries(ownerOf(viewer));
  return <Diary entries={entries} />;
}
