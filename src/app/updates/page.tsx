import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import { LocalTime } from "@/components/LocalTime";
import { Countdown } from "@/components/Countdown";
import { CATEGORY_LABEL, getArticles, type Article, type ArticleCategory } from "@/lib/content";

export const metadata: Metadata = { title: "Updates" };

const TABS: [string, string][] = [["all", "All"], ...(Object.entries(CATEGORY_LABEL) as [ArticleCategory, string][])];

export default function UpdatesPage({ searchParams }: PageProps<"/updates">) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Updates</h1>
        <p className="text-white/60">Patch notes, news, leaks and upcoming updates with their release times.</p>
      </div>
      <Suspense fallback={<p className="text-white/50">Loading updates…</p>}>
        <UpdatesList searchParams={searchParams as Promise<{ category?: string }>} />
      </Suspense>
    </div>
  );
}

async function UpdatesList({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category = "all" } = await searchParams;
  const articles = await getArticles();
  await connection(); // "now" must be read per request, not at build time
  const isFuture = futureCheck();
  const upcoming = articles
    .filter(isFuture)
    .sort((a, b) => (a.release_at ?? "9").localeCompare(b.release_at ?? "9"));
  const past = articles.filter((a) => !isFuture(a) && (category === "all" || a.category === category));
  const timeline = articles
    .filter((a) => a.category === "patch_notes" && a.release_at)
    .slice(0, 10);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-8">
        {upcoming.length > 0 && (category === "all" || category === "future_update") && (
          <section>
            <h2 className="mb-3 text-xl font-bold">Future updates</h2>
            <div className="space-y-3">
              {upcoming.map((a) => (
                <Link key={a.id} href={`/updates/${a.slug}`} className="card flex flex-wrap items-center justify-between gap-4 p-4 hover:border-white/30">
                  <div>
                    <div className="font-mono text-xs text-amber-400">{a.version ?? "Upcoming"}</div>
                    <div className="text-lg font-bold">{a.title}</div>
                    {a.release_at && (
                      <div className="text-xs text-white/50">
                        <LocalTime iso={a.release_at} />
                      </div>
                    )}
                  </div>
                  {a.release_at && <Countdown target={a.release_at} />}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="mb-3 flex flex-wrap gap-2">
            {TABS.map(([key, label]) => (
              <Link
                key={key}
                href={key === "all" ? "/updates" : `/updates?category=${key}`}
                className={`rounded-full px-3 py-1 text-sm ${category === key ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}
              >
                {label}
              </Link>
            ))}
          </div>
          {past.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {past.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          ) : (
            <p className="text-white/60">Nothing here yet.</p>
          )}
        </section>
      </div>

      <aside className="card h-fit p-4">
        <h2 className="mb-3 font-bold">Release timeline</h2>
        {timeline.length ? (
          <ol className="space-y-3 border-l border-white/15 pl-4">
            {timeline.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-storm" />
                <Link href={`/updates/${a.slug}`} className="block hover:text-storm">
                  <div className="font-mono text-sm font-bold">{a.version ?? a.title}</div>
                  <div className="text-xs text-white/50">
                    <LocalTime iso={a.release_at!} />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-white/50">No patch notes yet.</p>
        )}
      </aside>
    </div>
  );
}

/** Future = flagged as a future update, or releasing later than right now. */
function futureCheck() {
  const now = Date.now();
  return (a: Article) => a.category === "future_update" || (a.release_at !== null && new Date(a.release_at).getTime() > now);
}
