import Link from "next/link";
import { Suspense } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import { CosmeticGrid } from "@/components/CosmeticGrid";
import { CountdownBoard } from "@/components/CountdownBoard";
import { getArticles, getCountdowns } from "@/lib/content";
import { getGameNews, getNewCosmetics, getShop, isUnreleased } from "@/lib/fortnite";
import { rarityStyle } from "@/lib/rarity";

export default function Home() {
  return (
    <div className="space-y-12">
      <Suspense fallback={<div className="card h-48 animate-pulse" />}>
        <Countdowns />
      </Suspense>

      <Section title="Latest updates" href="/updates">
        <Suspense fallback={<Skeleton />}>
          <LatestUpdates />
        </Suspense>
      </Section>

      <Section title="New in the files" href="/cosmetics?status=new">
        <Suspense fallback={<Skeleton />}>
          <NewCosmetics />
        </Suspense>
      </Section>

      <Section title="Today's Item Shop" href="/shop">
        <Suspense fallback={<Skeleton />}>
          <ShopPreview />
        </Suspense>
      </Section>

      <Suspense fallback={null}>
        <GameNews />
      </Suspense>
    </div>
  );
}

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-2xl font-black">{title}</h2>
        <Link href={href} className="text-sm text-storm hover:underline">
          See all →
        </Link>
      </div>
      {children}
    </section>
  );
}

async function Countdowns() {
  return <CountdownBoard countdowns={await getCountdowns()} />;
}

async function LatestUpdates() {
  const articles = (await getArticles()).slice(0, 3);
  if (!articles.length) return <p className="text-white/60">No updates posted yet.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} />
      ))}
    </div>
  );
}

async function NewCosmetics() {
  const fresh = await getNewCosmetics();
  if (!fresh.items.length) return <p className="text-white/60">No new cosmetic data right now.</p>;
  const items = fresh.items.slice(0, 16);
  return (
    <div className="space-y-2">
      {fresh.build && <p className="text-sm text-white/50">{fresh.items.length} items added in {fresh.build}</p>}
      <CosmeticGrid items={items} unreleasedIds={items.filter(isUnreleased).map((i) => i.id)} dense />
    </div>
  );
}

async function ShopPreview() {
  const shop = await getShop();
  if (!shop.items.length) return <p className="text-white/60">Shop data is unavailable right now.</p>;
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      {shop.items.slice(0, 8).map((i) => (
        <Link key={i.offerId} href="/shop" className="overflow-hidden rounded-xl border border-white/10" style={rarityStyle(i.rarity)}>
          {i.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={i.image} alt={i.name} loading="lazy" className="aspect-square w-full object-cover" />
          )}
          <div className="truncate bg-black/70 px-2 py-1 text-xs font-semibold">{i.name}</div>
        </Link>
      ))}
    </div>
  );
}

async function GameNews() {
  const news = await getGameNews();
  if (!news.length) return null;
  return (
    <section>
      <h2 className="mb-4 text-2xl font-black">In-game news</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {news.slice(0, 6).map((n) => (
          <div key={n.id} className="card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={n.image} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <div className="p-4">
              <h3 className="font-bold">{n.title}</h3>
              <p className="mt-1 text-sm text-white/60">{n.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Skeleton() {
  return <div className="h-40 animate-pulse rounded-xl bg-white/5" />;
}
