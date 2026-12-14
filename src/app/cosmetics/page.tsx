import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CosmeticGrid } from "@/components/CosmeticGrid";
import { getAllCosmetics, getNewCosmetics, isUnreleased, type CosmeticSummary } from "@/lib/fortnite";
import { RARITY, rarityOrder } from "@/lib/rarity";

export const metadata: Metadata = { title: "Cosmetics" };

const PAGE_SIZE = 96;

const SORTS = {
  newest: "Newest added",
  oldest: "Oldest added",
  rarity: "Rarity (high to low)",
  name: "Name (A to Z)",
  lastseen: "Last seen in shop",
  appearances: "Most shop appearances",
} as const;

const STATUSES = {
  all: "All items",
  released: "Released",
  unreleased: "Unreleased",
  new: "New this update",
} as const;

type Params = { q?: string; type?: string; rarity?: string; sort?: string; status?: string; page?: string };

export default function CosmeticsPage({ searchParams }: PageProps<"/cosmetics">) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Cosmetics</h1>
        <p className="text-white/60">Every Battle Royale cosmetic in the game files, including unreleased items. Click one for the full view.</p>
      </div>
      <Suspense fallback={<GridSkeleton />}>
        <Results searchParams={searchParams as Promise<Params>} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const [all, fresh] = await Promise.all([getAllCosmetics(), getNewCosmetics()]);

  if (!all.length) {
    return <p className="card p-6 text-white/70">Cosmetic data is unavailable right now. Try again in a minute.</p>;
  }

  const q = (sp.q ?? "").trim().toLowerCase();
  const type = sp.type ?? "all";
  const rarity = sp.rarity ?? "all";
  const sort = (sp.sort ?? "newest") as keyof typeof SORTS;
  const status = (sp.status ?? "all") as keyof typeof STATUSES;
  const page = Math.max(1, Number(sp.page) || 1);

  const freshIds = new Set(fresh.items.map((i) => i.id));
  const types = [...new Map(all.map((c) => [c.type, c.typeLabel])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const rarities = [...new Set(all.map((c) => c.rarity))].sort((a, b) => rarityOrder(a) - rarityOrder(b));

  let list: CosmeticSummary[] = all.filter((c) => {
    if (q && !c.name.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q) && !(c.set ?? "").toLowerCase().includes(q)) return false;
    if (type !== "all" && c.type !== type) return false;
    if (rarity !== "all" && c.rarity !== rarity) return false;
    if (status === "released" && isUnreleased(c)) return false;
    if (status === "unreleased" && !isUnreleased(c)) return false;
    if (status === "new" && !freshIds.has(c.id)) return false;
    return true;
  });

  const by: Record<keyof typeof SORTS, (a: CosmeticSummary, b: CosmeticSummary) => number> = {
    newest: (a, b) => b.added.localeCompare(a.added),
    oldest: (a, b) => a.added.localeCompare(b.added),
    rarity: (a, b) => rarityOrder(b.rarity) - rarityOrder(a.rarity) || b.added.localeCompare(a.added),
    name: (a, b) => a.name.localeCompare(b.name),
    lastseen: (a, b) => (b.lastSeen ?? "").localeCompare(a.lastSeen ?? ""),
    appearances: (a, b) => b.shopCount - a.shopCount,
  };
  list = [...list].sort(by[sort] ?? by.newest);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const unreleasedIds = shown.filter(isUnreleased).map((c) => c.id);

  const link = (p: number) => {
    const u = new URLSearchParams(Object.entries({ ...sp, page: String(p) }).filter(([, v]) => v) as [string, string][]);
    return `/cosmetics?${u}`;
  };

  return (
    <div className="space-y-5">
      <form className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6" action="/cosmetics">
        <input name="q" defaultValue={sp.q} placeholder="Search name, set or ID" className="input lg:col-span-2" />
        <Select name="status" value={status} options={Object.entries(STATUSES)} />
        <Select name="type" value={type} options={[["all", "All types"], ...types]} />
        <Select name="rarity" value={rarity} options={[["all", "All rarities"], ...rarities.map((r) => [r, RARITY[r]?.label ?? r] as [string, string])]} />
        <div className="flex gap-2">
          <Select name="sort" value={sort} options={Object.entries(SORTS)} />
          <button className="btn">Go</button>
        </div>
      </form>

      <div className="flex items-center justify-between text-sm text-white/60">
        <span>
          {list.length.toLocaleString()} {list.length === 1 ? "item" : "items"}{status === "new" && fresh.build ? ` added in ${fresh.build}` : ""}
        </span>
        {status === "unreleased" && <span>Unreleased means never sold in the shop and no season introduction yet.</span>}
      </div>

      {shown.length ? <CosmeticGrid items={shown} unreleasedIds={unreleasedIds} /> : <p className="text-white/60">No cosmetics match those filters.</p>}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link className="btn-ghost" href={link(page - 1)}>← Prev</Link>}
          <span className="text-white/60">
            Page {page} of {pages}
          </span>
          {page < pages && <Link className="btn-ghost" href={link(page + 1)}>Next →</Link>}
        </nav>
      )}
    </div>
  );
}

function Select({ name, value, options }: { name: string; value: string; options: [string, string][] }) {
  return (
    <select name={name} defaultValue={value} className="input">
      {options.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-white/5" />
      ))}
    </div>
  );
}
