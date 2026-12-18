"use client";

import { useEffect, useRef, useState } from "react";
import type { CatalogHit } from "@/lib/media";
import { useShelf } from "./provider";

type Found = {
  status?: string;
  rating?: number | null;
  review?: string;
  loggedAt?: string;
};

export function CameraSheet({
  onClose,
  onFound,
}: {
  onClose: () => void;
  onFound: (hit: CatalogHit, rest: CatalogHit[], notice: string | undefined, intent?: Found) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { notify } = useShelf();
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("Point at a cover, spine, or label.");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((next) => {
        if (cancelled) {
          next.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = next;
        if (videoRef.current) {
          videoRef.current.srcObject = next;
          void videoRef.current.play();
        }
        setReady(true);
      })
      .catch(() => {
        setMessage("Camera is blocked. Upload a photo instead.");
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function identify(dataUrl: string) {
    setPending(true);
    setMessage("Looking at it…");
    const response = await fetch("/api/ai/identify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ image: dataUrl }),
    });
    const body = (await response.json()) as {
      error?: string;
      results?: CatalogHit[];
      notice?: string;
      title?: string;
    };
    setPending(false);
    if (!response.ok) {
      notify(body.error || "Couldn't identify that.");
      setMessage(body.error || "Couldn't identify that.");
      return;
    }
    const hits = body.results ?? [];
    if (!body.title || hits.length === 0) {
      setMessage(body.notice || "I couldn't match that. Try another angle, or search by name.");
      return;
    }
    const [first, ...rest] = hits;
    onFound(first, rest.slice(0, 6), body.notice);
  }

  function snap() {
    const video = videoRef.current;
    if (!video) return;
    const data = frameToJpeg(video.videoWidth, video.videoHeight, (context, width, height) => {
      context.drawImage(video, 0, 0, width, height);
    });
    if (data) void identify(data);
  }

  async function onFile(file: File) {
    const bitmap = await createImageBitmap(file);
    const data = frameToJpeg(bitmap.width, bitmap.height, (context, width, height) => {
      context.drawImage(bitmap, 0, 0, width, height);
    });
    bitmap.close();
    if (data) void identify(data);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Snap a cover">
      <div className="rise w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-panel">
        <div className="relative aspect-[4/3] bg-black">
          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
        </div>
        <div className="flex items-center justify-between gap-3 p-4">
          <p className="text-sm text-muted">{pending ? "Looking at it…" : message}</p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-full px-3 py-2 text-sm text-muted">
              Close
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="rounded-full border border-line px-3 py-2 text-sm">
              Upload
            </button>
            <button
              type="button"
              disabled={!ready || pending}
              onClick={snap}
              className="rounded-full bg-gold px-4 py-2 text-sm font-medium text-night disabled:opacity-50"
            >
              Snap
            </button>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onFile(file);
          }}
        />
      </div>
    </div>
  );
}

function frameToJpeg(
  sourceWidth: number,
  sourceHeight: number,
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
) {
  const max = 1024;
  const scale = Math.min(1, max / Math.max(sourceWidth, sourceHeight, 1));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return "";
  draw(context, width, height);
  return canvas.toDataURL("image/jpeg", 0.82);
}
