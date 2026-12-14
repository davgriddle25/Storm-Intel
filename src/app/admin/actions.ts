"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin, serverClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const strOrNull = (f: FormData, k: string) => str(f, k) || null;
/** <input type="datetime-local"> + browser tz offset (minutes) -> ISO UTC */
function toIso(f: FormData, k: string) {
  const v = str(f, k);
  if (!v) return null;
  const offset = Number(f.get("tzOffset") ?? 0);
  const d = new Date(`${v}:00Z`);
  return new Date(d.getTime() + offset * 60_000).toISOString();
}

async function requireAdmin() {
  const a = await getAdmin();
  if (!a.user) redirect("/admin/login");
  if (!a.isAdmin) throw new Error("Not an admin");
  return a;
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email: str(form, "email"), password: str(form, "password") });
  if (error) return { error: error.message };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveArticle(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await requireAdmin();
  const id = str(form, "id");
  const title = str(form, "title");
  const slug =
    str(form, "slug") ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  if (!title || !slug) return { error: "Title is required." };

  const row = {
    title,
    slug,
    summary: str(form, "summary"),
    body: str(form, "body"),
    category: str(form, "category") || "news",
    version: strOrNull(form, "version"),
    release_at: toIso(form, "release_at"),
    cover_image: strOrNull(form, "cover_image"),
    published: form.get("published") === "on",
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await supabase.from("articles").update(row).eq("id", id)
    : await supabase.from("articles").insert({ ...row, author_id: user!.id });
  if (error) return { error: error.message };
  updateTag("articles");
  redirect("/admin");
}

export async function deleteArticle(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("articles").delete().eq("id", str(form, "id"));
  updateTag("articles");
}

export async function saveCountdown(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const target_at = toIso(form, "target_at");
  if (!str(form, "title") || !target_at) return { error: "Title and date are required." };
  const { error } = await supabase.from("countdowns").insert({
    title: str(form, "title"),
    kind: str(form, "kind") || "event",
    target_at,
    image_url: strOrNull(form, "image_url"),
  });
  if (error) return { error: error.message };
  updateTag("countdowns");
  return { ok: "Countdown added." };
}

export async function deleteCountdown(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("countdowns").delete().eq("id", str(form, "id"));
  updateTag("countdowns");
}

export async function saveModel(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const cosmetic_id = str(form, "cosmetic_id");
  const glb_url = str(form, "glb_url");
  if (!cosmetic_id || !glb_url) return { error: "Cosmetic ID and GLB URL are required." };
  const { error } = await supabase.from("cosmetic_models").upsert({ cosmetic_id, glb_url });
  if (error) return { error: error.message };
  updateTag("models");
  return { ok: `3D model attached to ${cosmetic_id}.` };
}

export async function deleteModel(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("cosmetic_models").delete().eq("cosmetic_id", str(form, "cosmetic_id"));
  updateTag("models");
}
