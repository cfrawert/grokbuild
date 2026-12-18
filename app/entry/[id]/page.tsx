import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { EntryPanel } from "@/components/entry-panel";
import { getEntry } from "@/lib/entries";
import { ownerOf, viewerFromHeaders } from "@/lib/http";

export const dynamic = "force-dynamic";

export default async function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await viewerFromHeaders(await headers());
  if (!viewer) notFound();
  const entry = await getEntry(ownerOf(viewer), id);
  if (!entry) notFound();
  return <EntryPanel entry={entry} />;
}
