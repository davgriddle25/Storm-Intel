"use client";

import { useNow } from "@/lib/use-client-time";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Live ticking countdown. Renders placeholders on the server to avoid hydration mismatches. */
export function Countdown({ target, size = "md" }: { target: string; size?: "md" | "lg" }) {
  const now = useNow();

  const diff = now === null ? null : new Date(target).getTime() - now;
  if (diff !== null && diff <= 0) return <span className="font-semibold text-green-400">Live now</span>;

  const p = diff === null ? null : parts(diff);
  const cells: [string, number | undefined][] = [
    ["days", p?.d],
    ["hrs", p?.h],
    ["min", p?.m],
    ["sec", p?.s],
  ];
  const big = size === "lg";
  return (
    <div className="flex gap-2 font-mono tabular-nums">
      {cells.map(([label, v]) => (
        <div key={label} className={`rounded-lg bg-black/40 text-center ${big ? "min-w-16 px-3 py-2" : "min-w-11 px-2 py-1"}`}>
          <div className={big ? "text-3xl font-bold" : "text-lg font-bold"}>{v === undefined ? "--" : String(v).padStart(2, "0")}</div>
          <div className="text-[10px] uppercase tracking-wider text-white/50">{label}</div>
        </div>
      ))}
    </div>
  );
}
