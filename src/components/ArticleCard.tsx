import Link from "next/link";
import { CATEGORY_LABEL, type Article } from "@/lib/content";
import { LocalTime } from "./LocalTime";

const CATEGORY_COLOR: Record<string, string> = {
  patch_notes: "bg-storm-2",
  news: "bg-emerald-600",
  leak: "bg-storm",
  future_update: "bg-amber-500 text-black",
};

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/updates/${article.slug}`} className="card group flex flex-col overflow-hidden transition hover:border-white/30">
      {article.cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.cover_image} alt="" className="aspect-video w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-xs">
          <span className={`rounded px-1.5 py-0.5 font-bold uppercase ${CATEGORY_COLOR[article.category]}`}>{CATEGORY_LABEL[article.category]}</span>
          {article.version && <span className="font-mono text-white/60">{article.version}</span>}
        </div>
        <h3 className="text-lg font-bold group-hover:text-storm">{article.title}</h3>
        {article.summary && <p className="line-clamp-2 text-sm text-white/60">{article.summary}</p>}
        {article.release_at && (
          <div className="mt-auto pt-2 text-xs text-white/50">
            Release: <LocalTime iso={article.release_at} />
          </div>
        )}
      </div>
    </Link>
  );
}
