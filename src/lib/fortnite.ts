import { cacheLife, cacheTag } from "next/cache";

// FORTNITE_API_BASE lets local tests point at a mock server.
const BASE = process.env.FORTNITE_API_BASE ?? "https://fortnite-api.com";

/* ----------------------------- Raw API types ----------------------------- */
// Only the fields we use. See https://dash.fortnite-api.com/endpoints/cosmetics

type Labelled = { value: string; displayValue: string; backendValue: string };

export type ApiVariantOption = { tag: string; name: string | null; image: string };
export type ApiVariant = { channel: string; type: string | null; options: ApiVariantOption[] };

export type ApiCosmetic = {
  id: string;
  name: string;
  description: string | null;
  type: Labelled;
  rarity: Labelled;
  series: { value: string; image: string | null; colors: string[]; backendValue: string } | null;
  set: { value: string; text: string; backendValue: string } | null;
  introduction: { chapter: string; season: string; text: string; backendValue: number } | null;
  images: { smallIcon: string | null; icon: string | null; featured: string | null };
  variants: ApiVariant[] | null;
  showcaseVideo: string | null;
  added: string;
  shopHistory: string[] | null;
};

type ApiShopEntry = {
  regularPrice: number;
  finalPrice: number;
  offerId: string;
  bundle: { name: string; info: string; image: string } | null;
  banner: { value: string; intensity: string } | null;
  layout: { id: string; name: string; index: number; rank: number; category?: string } | null;
  newDisplayAsset: { renderImages: { image: string }[] | null } | null;
  brItems: ApiCosmetic[] | null;
  tracks: { id: string; title: string; artist: string; albumArt: string }[] | null;
};

type ApiNewsMotd = { id: string; title: string; body: string; image: string; tileImage: string | null; hidden: boolean };

/* ------------------------------ Our shapes ------------------------------- */

export type CosmeticSummary = {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  rarity: string;
  rarityLabel: string;
  series: string | null;
  image: string | null;
  added: string;
  introduction: string | null;
  set: string | null;
  shopCount: number;
  lastSeen: string | null;
};

export type ShopItem = {
  offerId: string;
  name: string;
  image: string | null;
  price: number;
  regularPrice: number;
  rarity: string;
  banner: string | null;
  section: string;
  sectionOrder: number;
  cosmeticIds: string[];
};

export type NewsPost = { id: string; title: string; body: string; image: string };

/* -------------------------------- Helpers -------------------------------- */

async function apiGet<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (process.env.FORTNITE_API_KEY) headers.Authorization = process.env.FORTNITE_API_KEY;
  const res = await fetch(`${BASE}${path}`, { headers });
  if (!res.ok) throw new Error(`fortnite-api ${path} -> ${res.status}`);
  const json = (await res.json()) as { status: number; data: T };
  return json.data;
}

/** On failure, cache the empty result only briefly so we retry soon. */
function failFast(path: string, err: unknown) {
  console.error(`[fortnite-api] ${path} failed`, err);
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
}

function summarize(c: ApiCosmetic): CosmeticSummary {
  const history = c.shopHistory ?? [];
  return {
    id: c.id,
    name: c.name,
    type: c.type?.value ?? "unknown",
    typeLabel: c.type?.displayValue ?? "Unknown",
    rarity: c.series?.backendValue ? seriesKey(c.series.backendValue) : (c.rarity?.value ?? "common"),
    rarityLabel: c.series?.value ?? c.rarity?.displayValue ?? "Common",
    series: c.series?.value ?? null,
    image: c.images?.smallIcon ?? c.images?.icon ?? null,
    added: c.added,
    introduction: c.introduction?.text ?? null,
    set: c.set?.value ?? null,
    shopCount: history.length,
    lastSeen: history.length ? history[history.length - 1] : null,
  };
}

/** "MarvelSeries" -> "marvel", "CUBESeries" -> "dark" (matches lib/rarity.ts keys) */
function seriesKey(backend: string) {
  const k = backend.replace(/Series$/i, "").toLowerCase();
  if (k === "cube") return "dark";
  if (k === "creatorcollab") return "icon";
  if (k === "columbus") return "starwars";
  if (k === "platform") return "gaminglegends";
  return k;
}

/**
 * "Unreleased" heuristic: never appeared in the Item Shop and has no
 * battle pass / season introduction. This catches leaked items sitting in the
 * game files, but also some old promo items that were never sold.
 */
export function isUnreleased(c: CosmeticSummary) {
  return c.shopCount === 0 && !c.introduction;
}

/* -------------------------------- Fetchers ------------------------------- */

/** Every Battle Royale cosmetic, slimmed down. Cached for hours. */
export async function getAllCosmetics(): Promise<CosmeticSummary[]> {
  "use cache";
  cacheTag("cosmetics");
  try {
    const data = await apiGet<ApiCosmetic[]>("/v2/cosmetics/br?language=en");
    cacheLife("hours");
    return data.map(summarize);
  } catch (err) {
    failFast("/v2/cosmetics/br", err);
    return [];
  }
}

/** Cosmetics added in the latest game update (i.e. fresh leaks). */
export async function getNewCosmetics(): Promise<{ build: string | null; date: string | null; items: CosmeticSummary[] }> {
  "use cache";
  cacheTag("cosmetics");
  try {
    const data = await apiGet<{ build: string; date: string; items: { br: ApiCosmetic[] | null } }>(
      "/v2/cosmetics/new?language=en",
    );
    cacheLife("hours");
    return { build: data.build, date: data.date, items: (data.items?.br ?? []).map(summarize) };
  } catch (err) {
    failFast("/v2/cosmetics/new", err);
    return { build: null, date: null, items: [] };
  }
}

/** Full detail for one cosmetic, including styles. */
export async function getCosmetic(id: string): Promise<ApiCosmetic | null> {
  "use cache";
  cacheTag("cosmetics", `cosmetic:${id}`);
  try {
    const data = await apiGet<ApiCosmetic>(`/v2/cosmetics/br/${encodeURIComponent(id)}?language=en`);
    cacheLife("hours");
    return data;
  } catch (err) {
    failFast(`/v2/cosmetics/br/${id}`, err);
    return null;
  }
}

/** Today's Item Shop. The shop resets at 00:00 UTC, so refresh often. */
export async function getShop(): Promise<{ date: string | null; items: ShopItem[] }> {
  "use cache";
  cacheTag("shop");
  try {
    const data = await apiGet<{ date: string; entries: ApiShopEntry[] }>("/v2/shop?language=en");
    cacheLife({ stale: 60, revalidate: 600, expire: 3600 });
    const items: ShopItem[] = (data.entries ?? [])
      .filter((e) => e.brItems?.length || e.bundle)
      .map((e) => {
        const first = e.brItems?.[0];
        return {
          offerId: e.offerId,
          name: e.bundle?.name ?? first?.name ?? "Unknown",
          image:
            e.newDisplayAsset?.renderImages?.[0]?.image ??
            e.bundle?.image ??
            first?.images?.featured ??
            first?.images?.icon ??
            null,
          price: e.finalPrice,
          regularPrice: e.regularPrice,
          rarity: first ? summarize(first).rarity : "common",
          banner: e.banner?.value ?? null,
          section: e.layout?.name ?? "Featured",
          sectionOrder: e.layout?.index ?? 999,
          cosmeticIds: (e.brItems ?? []).map((b) => b.id),
        };
      });
    return { date: data.date, items };
  } catch (err) {
    failFast("/v2/shop", err);
    return { date: null, items: [] };
  }
}

/** In-game news (the Battle Royale MOTD tiles). */
export async function getGameNews(): Promise<NewsPost[]> {
  "use cache";
  cacheTag("news");
  try {
    const data = await apiGet<{ motds: ApiNewsMotd[] | null }>("/v2/news/br?language=en");
    cacheLife("hours");
    return (data.motds ?? [])
      .filter((m) => !m.hidden)
      .map((m) => ({ id: m.id, title: m.title, body: m.body, image: m.image }));
  } catch (err) {
    failFast("/v2/news/br", err);
    return [];
  }
}
