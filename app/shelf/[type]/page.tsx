import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ShelfGrid } from "@/components/shelf-grid";
import { listEntries } from "@/lib/entries";
import { ownerOf, viewerFromHeaders } from "@/lib/http";
import { isMediaType } from "@/lib/media";

export const dynamic = "force-dynamic";

export default async function ShelfPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isMediaType(type)) notFound();
  const viewer = await viewerFromHeaders(await headers());
  if (!viewer) {
    return (
      <section className="mx-auto max-w-xl px-6 pb-16 pt-16">
        <h1 className="font-display text-5xl italic">Shelf is private.</h1>
        <p className="mt-3 text-muted">Sign in to open your diary.</p>
      </section>
    );
  }
  const entries = await listEntries(ownerOf(viewer), type);
  return <ShelfGrid type={type} entries={entries} />;
}
