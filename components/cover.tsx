"use client";

import { useState } from "react";
import type { MediaType } from "@/lib/media";

const wash: Record<MediaType, string> = {
  film: "from-[#3c2a1c] to-[#120e0c]",
  tv: "from-[#1c2c3c] to-[#0c1218]",
  vinyl: "from-[#3c1c28] to-[#140c10]",
  podcast: "from-[#1c3a32] to-[#0c1614]",
  book: "from-[#322818] to-[#14110c]",
};

export function Cover({
  src,
  title,
  type,
  sample = false,
  compact = false,
}: {
  src: string;
  title: string;
  type: MediaType;
  sample?: boolean;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(!src);

  return (
    <div className="relative h-full w-full overflow-hidden bg-night">
      {failed ? (
        <div className={`flex h-full w-full items-end bg-gradient-to-br ${wash[type]} p-3`}>
          <span className="font-display text-lg leading-tight text-ink">{title}</span>
        </div>
      ) : (
        // Catalog covers are remote and already sized by the provider.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      {sample && !compact ? (
        <span className="absolute left-2 top-2 rounded-full bg-night/80 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-gold">
          Sample
        </span>
      ) : null}
    </div>
  );
}
