"use client";

import { useEffect, useState } from "react";
import type { ApiCosmetic, CosmeticSummary } from "@/lib/fortnite";
import { rarityStyle } from "@/lib/rarity";

type Detail = { cosmetic: ApiCosmetic | null; modelUrl: string | null };

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
}

export function CosmeticModal({ summary, onClose }: { summary: CosmeticSummary; onClose: () => void }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<"image" | "3d" | "video">("image");
  // Selected option per style channel, e.g. { Material: "Mat2", Parts: "Stage1" }
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/api/cosmetics/${encodeURIComponent(summary.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: Detail) => live && setDetail(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [summary.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    if (view === "3d") import("@google/model-viewer");
  }, [view]);

  const c = detail?.cosmetic;
  const mainImage = image ?? c?.images.featured ?? c?.images.icon ?? summary.image;
  const history = c?.shopHistory ?? [];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={onClose}>
      <div
        className="card relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto bg-[#0d0d1a] md:grid-cols-[1.2fr_1fr]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={summary.name}
      >
        <button onClick={onClose} className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-3 py-1 text-sm hover:bg-black" aria-label="Close">
          ✕
        </button>

        {/* Viewer */}
        <div className="relative flex min-h-80 flex-col" style={rarityStyle(summary.rarity)}>
          <div className="flex flex-1 items-center justify-center p-4">
            {view === "3d" && detail?.modelUrl ? (
              <model-viewer
                src={detail.modelUrl}
                alt={summary.name}
                camera-controls
                auto-rotate
                shadow-intensity="1"
                style={{ width: "100%", height: "100%", minHeight: 420 }}
              />
            ) : view === "video" && c?.showcaseVideo ? (
              <iframe
                className="aspect-video w-full rounded-lg"
                src={`https://www.youtube-nocookie.com/embed/${c.showcaseVideo}`}
                title={`${summary.name} showcase`}
                allowFullScreen
              />
            ) : mainImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainImage} alt={summary.name} className="max-h-[60vh] w-full object-contain drop-shadow-2xl" />
            ) : null}
          </div>
          <div className="flex gap-2 bg-black/40 p-2">
            <ViewTab on={view === "image"} onClick={() => setView("image")}>Image</ViewTab>
            <ViewTab on={view === "3d"} disabled={!detail?.modelUrl} onClick={() => setView("3d")} title={detail?.modelUrl ? undefined : "No 3D model uploaded for this item yet"}>
              3D model
            </ViewTab>
            <ViewTab on={view === "video"} disabled={!c?.showcaseVideo} onClick={() => setView("video")}>
              Showcase video
            </ViewTab>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4 p-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
              {summary.rarityLabel} {summary.typeLabel}
            </div>
            <h2 className="text-3xl font-black">{summary.name}</h2>
            {c?.description && <p className="mt-1 text-white/70">{c.description}</p>}
          </div>

          {failed && <p className="text-sm text-red-400">Couldn&apos;t load full details right now.</p>}
          {!detail && !failed && <p className="text-sm text-white/50">Loading details…</p>}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <Info label="Set">{summary.set ?? "None"}</Info>
            <Info label="Introduced">{summary.introduction ?? "Not yet"}</Info>
            <Info label="Added to files">{fmt(summary.added)}</Info>
            <Info label="Shop appearances">{history.length || summary.shopCount}</Info>
            <Info label="Last seen in shop">{summary.lastSeen ? fmt(summary.lastSeen) : "Never"}</Info>
            <Info label="ID">
              <span className="break-all font-mono text-xs">{summary.id}</span>
            </Info>
          </dl>

          {c?.variants?.length ? (
            <div className="space-y-3">
              <h3 className="font-bold">Styles</h3>
              {c.variants.map((v) => (
                <div key={v.channel}>
                  <div className="mb-1 text-xs uppercase tracking-wider text-white/50">{v.type ?? v.channel}</div>
                  <div className="flex flex-wrap gap-2">
                    {v.options.map((o) => {
                      const on = picked[v.channel] === o.tag;
                      return (
                        <button
                          key={o.tag}
                          title={o.name ?? o.tag}
                          onClick={() => {
                            setPicked((p) => ({ ...p, [v.channel]: o.tag }));
                            setImage(o.image);
                            setView("image");
                          }}
                          className={`h-14 w-14 overflow-hidden rounded-lg border-2 bg-black/40 transition ${
                            on ? "border-storm" : "border-transparent hover:border-white/40"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={o.image} alt={o.name ?? o.tag} className="h-full w-full object-contain" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ViewTab(props: { on: boolean; disabled?: boolean; onClick: () => void; title?: string; children: React.ReactNode }) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.disabled}
      title={props.title}
      className={`rounded-md px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
        props.on ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
      }`}
    >
      {props.children}
    </button>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-white/50">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
