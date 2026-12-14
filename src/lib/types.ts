// Shared types/constants, safe to import from client components.

export type ArticleCategory = "patch_notes" | "news" | "leak" | "future_update";

export const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  patch_notes: "Patch Notes",
  news: "News",
  leak: "Leaks",
  future_update: "Future Update",
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: ArticleCategory;
  version: string | null;
  release_at: string | null;
  cover_image: string | null;
  published: boolean;
  created_at: string;
};

export type Countdown = {
  id: string;
  title: string;
  kind: "season" | "event" | "update" | "shop";
  target_at: string;
  image_url: string | null;
  active: boolean;
};

