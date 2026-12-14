import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "./supabase/configured";
import { publicClient } from "./supabase/public";
import { SAMPLE_ARTICLES, SAMPLE_COUNTDOWNS } from "./sample-data";

import type { Article, Countdown } from "./types";
export { CATEGORY_LABEL } from "./types";
export type { Article, ArticleCategory, Countdown } from "./types";

/** Published articles, newest release first. Invalidated by the "articles" tag. */
export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheTag("articles");
  cacheLife("hours");
  if (!isSupabaseConfigured) return SAMPLE_ARTICLES;
  const { data, error } = await publicClient()
    .from("articles")
    .select("*")
    .eq("published", true)
    .order("release_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[supabase] articles", error);
    cacheLife({ stale: 30, revalidate: 60, expire: 300 });
    return [];
  }
  return data as Article[];
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  cacheLife("hours");
  if (!isSupabaseConfigured) return SAMPLE_ARTICLES.find((a) => a.slug === slug) ?? null;
  const { data } = await publicClient().from("articles").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  return (data as Article) ?? null;
}

/** Active countdowns, soonest first. Past ones are filtered on the client. */
export async function getCountdowns(): Promise<Countdown[]> {
  "use cache";
  cacheTag("countdowns");
  cacheLife("hours");
  if (!isSupabaseConfigured) return SAMPLE_COUNTDOWNS;
  const { data, error } = await publicClient()
    .from("countdowns")
    .select("*")
    .eq("active", true)
    .order("target_at", { ascending: true });
  if (error) {
    console.error("[supabase] countdowns", error);
    return [];
  }
  return data as Countdown[];
}

/** GLB url for a cosmetic's 3D model, if a site developer has attached one. */
export async function getModelUrl(cosmeticId: string): Promise<string | null> {
  "use cache";
  cacheTag("models", `model:${cosmeticId}`);
  cacheLife("hours");
  if (!isSupabaseConfigured) return null;
  const { data } = await publicClient()
    .from("cosmetic_models")
    .select("glb_url")
    .eq("cosmetic_id", cosmeticId)
    .maybeSingle();
  return data?.glb_url ?? null;
}
