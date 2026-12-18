"use client";

export function Stars({ value, size = 14 }: { value: number | null; size?: number }) {
  if (value == null) {
    return <span className="text-[10px] uppercase tracking-[0.14em] text-muted">Unrated</span>;
  }
  const amount = value;
  return (
    <span className="relative inline-block leading-none text-ink/15" style={{ fontSize: size }} aria-label={value == null ? "Unrated" : `${value} out of 5`}>
      <span aria-hidden="true">★★★★★</span>
      <span aria-hidden="true" className="absolute inset-y-0 left-0 overflow-hidden text-gold" style={{ width: `${(amount / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

export function StarInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = value ?? 0;
          const width = Math.max(0, Math.min(1, filled - (star - 1))) * 100;
          return (
            <button
              key={star}
              type="button"
              className="relative h-9 w-8 text-2xl leading-none text-ink/15"
              aria-label={`${star} stars`}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const half = event.clientX - rect.left < rect.width / 2;
                const next = half ? star - 0.5 : star;
                onChange(value === next ? null : next);
              }}
            >
              ★
              <span className="absolute inset-y-0 left-0 overflow-hidden text-gold" style={{ width: `${width}%` }}>
                ★
              </span>
            </button>
          );
        })}
      </div>
      <span className="text-sm text-muted">{value == null ? "No rating" : value.toFixed(1).replace(".0", "")}</span>
    </div>
  );
}
