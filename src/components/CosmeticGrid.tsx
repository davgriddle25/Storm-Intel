"use client";

import { useState } from "react";
import type { CosmeticSummary } from "@/lib/fortnite";
import { rarityStyle } from "@/lib/rarity";
import { CosmeticModal } from "./CosmeticModal";

export function CosmeticCard({ item, onOpen, badge }: { item: CosmeticSummary; onOpen: () => void; badge?: string }) {
  return (
    <button
      onClick={onOpen}
      className="group relative overflow-hidden rounded-xl border border-white/10 text-left transition hover:-translate-y-0.5 hover:border-white/40"
      style={rarityStyle(item.rarity)}
    >
      {badge && (
        <span className="absolute left-2 top-2 z-10 rounded bg-storm px-1.5 py-0.5 text-[10px] font-bold uppercase">{badge}</span>
      )}
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt={item.name} loading="lazy" className="aspect-square w-full object-contain transition group-hover:scale-105" />
      ) : (
        <div className="grid aspect-square w-full place-items-center text-4xl text-white/30">?</div>
      )}
      <div className="bg-black/60 px-2 py-1.5">
        <div className="truncate text-sm font-semibold">{item.name || item.id}</div>
        <div className="truncate text-[11px] text-white/60">{item.typeLabel}</div>
      </div>
    </button>
  );
}

export function CosmeticGrid({
  items,
  unreleasedIds = [],
  dense = false,
}: {
  items: CosmeticSummary[];
  unreleasedIds?: string[];
  dense?: boolean;
}) {
  const [open, setOpen] = useState<CosmeticSummary | null>(null);
  const unreleased = new Set(unreleasedIds);
  return (
    <>
      <div
        className={`grid gap-3 ${
          dense ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        }`}
      >
        {items.map((item) => (
          <CosmeticCard key={item.id} item={item} onOpen={() => setOpen(item)} badge={unreleased.has(item.id) ? "Unreleased" : undefined} />
        ))}
      </div>
      {open && <CosmeticModal summary={open} onClose={() => setOpen(null)} />}
    </>
  );
}
