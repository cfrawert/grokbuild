"use client";

import { useEffect, useRef, useState } from "react";
import type { CatalogHit, MediaType } from "@/lib/media";
import { SHELF_LABEL } from "@/lib/media";
import { CameraSheet } from "./camera-sheet";
import { Cover } from "./cover";
import { useShelf } from "./provider";

type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechEvent = { results: ArrayLike<SpeechResult> };
type SpeechRec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

const chips: { id: MediaType | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "film", label: "Films" },
  { id: "tv", label: "Shows" },
  { id: "vinyl", label: "Vinyl" },
  { id: "podcast", label: "Podcasts" },
  { id: "book", label: "Books" },
];

function looksLikeSentence(text: string) {
  return /\b(i |i'm |i’ve |watched|finished|read|reading|own|owned|bought|listened|listening|stars?|wishlist|want)\b/i.test(text);
}

export function Dock() {
  const { openCreate, notify, setDraft } = useShelf();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<MediaType | "all">("all");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"search" | "parse" | null>(null);
  const [listening, setListening] = useState(false);
  const [camera, setCamera] = useState(false);
  const [results, setResults] = useState<CatalogHit[]>([]);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const heard = useRef("");
  const recognition = useRef<SpeechRec | null>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function search(nextQuery = query, nextType = type) {
    const q = nextQuery.trim();
    if (q.length < 2) return;
    setBusy("search");
    setOpen(true);
    setDraft(null);
    const params = new URLSearchParams({ q, type: nextType });
    const response = await fetch(`/api/search?${params}`);
    const body = (await response.json()) as { results?: CatalogHit[]; notice?: string; error?: string };
    setBusy(null);
    if (!response.ok) {
      notify(body.error || "Search failed.");
      return;
    }
    setResults(body.results ?? []);
    setNotice(body.notice || "");
  }

  async function interpret(text: string) {
    const utterance = text.trim();
    if (utterance.length < 2) return;
    setBusy("parse");
    setOpen(false);
    const response = await fetch("/api/ai/parse", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: utterance }),
    });
    const body = (await response.json()) as {
      error?: string;
      intent?: { status: string; rating: number | null; review: string; date: string };
      results?: CatalogHit[];
      notice?: string;
    };
    setBusy(null);
    if (!response.ok) {
      notify(body.error || "I couldn't read that.");
      if (response.status === 503) await search(utterance, type);
      return;
    }
    const hits = body.results ?? [];
    if (hits.length === 0 || !body.intent) {
      notify("Nothing matched that. Try the catalog search.");
      await search(utterance, type);
      return;
    }
    const [first, ...rest] = hits;
    openCreate(
      first,
      {
        status: body.intent.status,
        rating: body.intent.rating,
        review: body.intent.review,
        loggedAt: body.intent.date,
      },
      rest,
      body.notice,
    );
    setQuery("");
  }

  function speak() {
    const w = window as Window & {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      notify("This browser has no speech recognition. Type the sentence and press enter.");
      inputRef.current?.focus();
      return;
    }
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const rec = new Ctor();
    recognition.current = rec;
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    heard.current = "";
    rec.onresult = (event) => {
      let text = "";
      let finalText = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const piece = event.results[index][0].transcript;
        text += piece;
        if (event.results[index].isFinal) finalText += piece;
      }
      heard.current = finalText || text;
      setQuery(heard.current);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      const text = heard.current.trim();
      if (text) void interpret(text);
    };
    setListening(true);
    rec.start();
  }

  function choose(hit: CatalogHit) {
    const rest = results.filter((item) => item !== hit).slice(0, 6);
    openCreate(hit, undefined, rest, notice);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="relative z-40 shrink-0 px-3 pb-4 pt-1">
      {open ? (
        <div className="rise absolute bottom-full left-1/2 z-40 mb-3 w-[min(760px,calc(100vw-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-panel/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex gap-2 overflow-x-auto pb-3">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setType(chip.id);
                  if (query.trim().length >= 2) void search(query, chip.id);
                }}
                className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.14em] ${type === chip.id ? "bg-gold text-night" : "text-muted"}`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          {busy === "search" ? <p className="py-6 text-sm text-muted">Looking through the catalogs…</p> : null}
          {busy !== "search" && results.length === 0 ? (
            <p className="py-6 text-sm text-muted">Nothing under that name.</p>
          ) : null}
          <ul className="max-h-72 space-y-1 overflow-y-auto">
            {busy === "search"
              ? null
              : results.map((hit) => (
                  <li key={`${hit.source}:${hit.externalId}`}>
                    <button type="button" onClick={() => choose(hit)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-white/5">
                      <span className="h-14 w-10 shrink-0 overflow-hidden rounded-[2px]">
                        <Cover src={hit.imageUrl} title={hit.title} type={hit.type} compact />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-lg leading-tight">{hit.title}</span>
                        <span className="block truncate text-xs text-muted">
                          {SHELF_LABEL[hit.type]} · {hit.subtitle}
                          {hit.year ? ` · ${hit.year}` : ""}
                          {hit.sample ? " · sample" : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
          </ul>
          {notice ? <p className="mt-3 text-xs leading-relaxed text-gold/90">{notice}</p> : null}
        </div>
      ) : null}
      <form
        className="mx-auto flex w-[min(680px,100%)] items-center gap-2 rounded-full border border-gold/30 bg-[#141a22]/92 px-2 py-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md"
        onSubmit={(event) => {
          event.preventDefault();
          const text = query.trim();
          if (looksLikeSentence(text)) void interpret(text);
          else void search(text, type);
        }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={listening ? "Listening…" : "Search, or say what you finished"}
          aria-label="Search catalogs or describe a log"
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        />
        <button
          type="button"
          onClick={speak}
          aria-pressed={listening}
          aria-label={listening ? "Stop listening" : "Log by voice"}
          className={`grid h-10 w-10 place-items-center rounded-full border ${listening ? "border-gold bg-gold text-night" : "border-gold/40 text-gold"}`}
        >
          <MicIcon />
        </button>
        <button
          type="button"
          onClick={() => setCamera(true)}
          aria-label="Snap a cover"
          className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-gold"
        >
          <CameraIcon />
        </button>
      </form>
      {camera ? (
        <CameraSheet
          onClose={() => setCamera(false)}
          onFound={(hit, rest, foundNotice, intent) => {
            setCamera(false);
            openCreate(hit, intent, rest, foundNotice);
          }}
        />
      ) : null}
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="6" y="1.5" width="4" height="8" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 5.5h2.2l1-1.5h5.6l1 1.5H14v7H2v-7Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="8" cy="8.8" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
