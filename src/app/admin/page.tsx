import Link from "next/link";
import { Suspense } from "react";
import { CATEGORY_LABEL, type Article } from "@/lib/content";
import { LocalTime } from "@/components/LocalTime";
import { deleteArticle } from "./actions";
import { AdminGuard } from "./guard";

export default function AdminDashboard() {
  return (
    <Suspense fallback={<p className="text-white/50">Loading…</p>}>
      <AdminGuard>
        {async ({ supabase }) => {
          const { data } = await supabase.from("articles").select("*").order("created_at", { ascending: false });
          const articles = (data ?? []) as Article[];
          return (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black">Articles</h1>
                <Link href="/admin/articles/new" className="btn">+ New article</Link>
              </div>
              <div className="card divide-y divide-white/10">
                {articles.length === 0 && <p className="p-4 text-white/60">No articles yet.</p>}
                {articles.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>{CATEGORY_LABEL[a.category]}</span>
                        {a.version && <span className="font-mono">{a.version}</span>}
                        {!a.published && <span className="rounded bg-yellow-500/20 px-1.5 text-yellow-300">Draft</span>}
                      </div>
                      <div className="truncate font-semibold">{a.title}</div>
                      {a.release_at && (
                        <div className="text-xs text-white/40">
                          <LocalTime iso={a.release_at} />
                        </div>
                      )}
                    </div>
                    <Link href={`/updates/${a.slug}`} className="text-sm text-white/60 hover:text-white">View</Link>
                    <Link href={`/admin/articles/${a.id}`} className="btn-ghost">Edit</Link>
                    <form action={deleteArticle}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className="btn-ghost text-red-300">Delete</button>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          );
        }}
      </AdminGuard>
    </Suspense>
  );
}
