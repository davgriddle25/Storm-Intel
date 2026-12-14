import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Article } from "@/lib/content";
import { ArticleForm } from "../../forms";
import { AdminGuard } from "../../guard";

export default function EditArticlePage({ params }: PageProps<"/admin/articles/[id]">) {
  return (
    <Suspense fallback={<p className="text-white/50">Loading…</p>}>
      <AdminGuard>
        {async ({ supabase }) => {
          const { id } = await params;
          let article: Article | undefined;
          if (id !== "new") {
            const { data } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
            if (!data) notFound();
            article = data as Article;
          }
          return (
            <section className="space-y-4">
              <h1 className="text-2xl font-black">{article ? "Edit article" : "New article"}</h1>
              <ArticleForm article={article} />
            </section>
          );
        }}
      </AdminGuard>
    </Suspense>
  );
}
