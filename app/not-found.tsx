import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-6 pb-16 pt-16">
        <h1 className="font-display text-5xl italic">That one is not on the shelf.</h1>
      <Link href="/" className="mt-6 inline-block text-gold">
        Back to the diary
      </Link>
    </section>
  );
}
