import type { Metadata } from "next";
import { Countdown } from "@/components/Countdown";
import { LocalTime } from "@/components/LocalTime";
import { getShop, type ShopItem } from "@/lib/fortnite";
import { rarityStyle } from "@/lib/rarity";

export const metadata: Metadata = { title: "Item Shop" };

export default async function ShopPage() {
  const shop = await getShop();
  const sections = new Map<string, { order: number; items: ShopItem[] }>();
  for (const item of shop.items) {
    const s = sections.get(item.section) ?? { order: item.sectionOrder, items: [] };
    s.items.push(item);
    s.order = Math.min(s.order, item.sectionOrder);
    sections.set(item.section, s);
  }
  const ordered = [...sections.entries()].sort((a, b) => a[1].order - b[1].order);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Item Shop</h1>
          <p className="text-white/60">
            {shop.date ? (
              <>
                Shop for <LocalTime iso={shop.date} withTime={false} />. {shop.items.length} offers.
              </>
            ) : (
              "Shop data is unavailable right now."
            )}
          </p>
        </div>
        {shop.date && (
          <div className="text-right">
            <div className="mb-1 text-xs uppercase tracking-wider text-white/50">Resets in</div>
            <Countdown target={nextReset(shop.date)} />
          </div>
        )}
      </div>

      {ordered.map(([name, s]) => (
        <section key={name}>
          <h2 className="mb-3 text-xl font-bold">{name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {s.items.map((item) => (
              <div key={item.offerId} className="relative overflow-hidden rounded-xl border border-white/10" style={rarityStyle(item.rarity)}>
                {item.banner && (
                  <span className="absolute left-2 top-2 z-10 rounded bg-yellow-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-black">{item.banner}</span>
                )}
                {item.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} loading="lazy" className="aspect-square w-full object-cover" />
                )}
                <div className="bg-black/70 px-2 py-1.5">
                  <div className="truncate text-sm font-semibold">{item.name}</div>
                  <div className="text-xs text-white/70">
                    {item.price.toLocaleString()} V-Bucks
                    {item.regularPrice > item.price && <span className="ml-1 text-white/40 line-through">{item.regularPrice.toLocaleString()}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** The shop rotates at 00:00 UTC the day after the shop's date. */
function nextReset(shopDate: string) {
  const d = new Date(shopDate);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toISOString();
}
