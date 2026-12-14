import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LocalTime } from "@/components/LocalTime";
import { CATEGORY_LABEL, getArticle } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/updates/[slug]">) {
  const article = await getArticle((await params).slug);
  return { title: article?.title ?? "Update", description: article?.summary };
}

export default function ArticlePage({ params }: PageProps<"/updates/[slug]">) {
  return (
    <Suspense fallback={<p className="text-white/50">Loading…</p>}>
      <ArticleBody params={params} />
    </Suspense>
  );
}

async function ArticleBody({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/updates" className="text-sm text-white/50 hover:text-white">
        ← All updates
      </Link>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <span className="rounded bg-storm px-2 py-0.5 text-xs font-bold uppercase">{CATEGORY_LABEL[article.category]}</span>
        {article.version && <span className="font-mono text-white/60">{article.version}</span>}
      </div>
      <h1 className="mt-2 text-4xl font-black">{article.title}</h1>
      {article.release_at && (
        <p className="mt-2 text-white/60">
          Release: <LocalTime iso={article.release_at} />
        </p>
      )}
      {article.cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.cover_image} alt="" className="mt-6 w-full rounded-xl" />
      )}
      <div className="prose-storm mt-6">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.body}</ReactMarkdown>
      </div>
    </article>
  );
}
