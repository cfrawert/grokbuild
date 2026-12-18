"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Diary"],
  ["/shelf/film", "Films"],
  ["/shelf/tv", "Shows"],
  ["/shelf/vinyl", "Vinyl"],
  ["/shelf/podcast", "Podcasts"],
  ["/shelf/book", "Books"],
] as const;

export function Header() {
  const pathname = usePathname();

  return (
    <header className="mx-auto w-full min-w-0 max-w-6xl px-5 pb-4 pt-7 sm:px-8">
      <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="font-display text-5xl italic leading-none tracking-tight text-ink sm:text-6xl">
            Shelf
          </Link>
          <p className="mt-2 text-sm text-muted">What you watched, own, and heard.</p>
        </div>
        <nav className="flex min-w-0 max-w-full gap-4 overflow-x-auto pb-1 text-[0.78rem] uppercase tracking-[0.16em] whitespace-nowrap">
          {links.map(([href, label]) => {
            const active = href === "/" ? pathname === "/" : pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={active ? "text-gold" : "text-muted transition hover:text-ink"}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-6 h-px bg-gradient-to-r from-gold/60 via-line to-transparent" />
    </header>
  );
}
