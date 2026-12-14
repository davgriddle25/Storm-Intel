"use client";

import { useActionState, useState } from "react";
import { useHydrated } from "@/lib/use-client-time";
import type { Article } from "@/lib/types";
import { CATEGORY_LABEL } from "@/lib/types";
import { saveArticle, saveCountdown, saveModel, signIn, type FormState } from "./actions";

function toLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** datetime-local input in the admin's own time zone; sends tzOffset so the server can convert to UTC. */
function LocalDateTimeInput({ name, iso, required }: { name: string; iso?: string | null; required?: boolean }) {
  const hydrated = useHydrated();
  if (!hydrated) return <input className="input" disabled placeholder="Loading…" />;
  return <ClientDateTime name={name} iso={iso} required={required} />;
}

function ClientDateTime({ name, iso, required }: { name: string; iso?: string | null; required?: boolean }) {
  const [value, setValue] = useState(() => toLocalInput(iso));
  return (
    <>
      <input type="hidden" name="tzOffset" value={new Date().getTimezoneOffset()} />
      <input name={name} type="datetime-local" required={required} value={value} onChange={(e) => setValue(e.target.value)} className="input" />
    </>
  );
}

function Status({ state }: { state: FormState }) {
  if (state?.error) return <p className="text-sm text-red-400">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-green-400">{state.ok}</p>;
  return null;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-white/80">{label}</span>
      {children}
      {hint && <span className="block text-xs text-white/40">{hint}</span>}
    </label>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-black">Admin sign in</h1>
      <Field label="Email">
        <input name="email" type="email" required className="input" autoComplete="email" />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required className="input" autoComplete="current-password" />
      </Field>
      <Status state={state} />
      <button className="btn w-full justify-center" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function ArticleForm({ article }: { article?: Article }) {
  const [state, action, pending] = useActionState(saveArticle, undefined);
  return (
    <form action={action} className="space-y-4">
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title">
          <input name="title" required defaultValue={article?.title} className="input" />
        </Field>
        <Field label="URL slug" hint="Leave blank to generate from the title.">
          <input name="slug" defaultValue={article?.slug} className="input" />
        </Field>
        <Field label="Category">
          <select name="category" defaultValue={article?.category ?? "patch_notes"} className="input">
            {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Version" hint="e.g. v33.10">
          <input name="version" defaultValue={article?.version ?? ""} className="input" />
        </Field>
        <Field label="Release time (your local time)" hint="Future dates show under Future updates with a countdown.">
          <LocalDateTimeInput name="release_at" iso={article?.release_at} />
        </Field>
        <Field label="Cover image URL">
          <input name="cover_image" type="url" defaultValue={article?.cover_image ?? ""} className="input" />
        </Field>
      </div>
      <Field label="Summary">
        <input name="summary" defaultValue={article?.summary} className="input" />
      </Field>
      <Field label="Body (Markdown)" hint="Supports headings, lists, tables, links and images.">
        <textarea name="body" rows={18} defaultValue={article?.body} className="input font-mono" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={article?.published ?? true} /> Published
      </label>
      <Status state={state} />
      <button className="btn" disabled={pending}>
        {pending ? "Saving…" : article ? "Save changes" : "Publish article"}
      </button>
    </form>
  );
}

export function CountdownForm() {
  const [state, action, pending] = useActionState(saveCountdown, undefined);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <Field label="Title">
        <input name="title" required className="input" placeholder="Chapter 7 Season 2" />
      </Field>
      <Field label="Kind">
        <select name="kind" className="input">
          <option value="season">Season</option>
          <option value="event">Live event</option>
          <option value="update">Update</option>
          <option value="shop">Shop</option>
        </select>
      </Field>
      <Field label="Date (your local time)">
        <LocalDateTimeInput name="target_at" required />
      </Field>
      <Field label="Background image URL">
        <input name="image_url" type="url" className="input" />
      </Field>
      <button className="btn justify-center" disabled={pending}>
        Add countdown
      </button>
      <div className="lg:col-span-5">
        <Status state={state} />
      </div>
    </form>
  );
}

export function ModelForm() {
  const [state, action, pending] = useActionState(saveModel, undefined);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
      <Field label="Cosmetic ID" hint="Shown in the cosmetic popup.">
        <input name="cosmetic_id" required className="input font-mono" placeholder="CID_028_Athena_Commando_F" />
      </Field>
      <Field label="GLB file URL" hint="Upload to Supabase Storage (public bucket) and paste the link.">
        <input name="glb_url" type="url" required className="input" />
      </Field>
      <button className="btn justify-center" disabled={pending}>
        Attach model
      </button>
      <div className="sm:col-span-3">
        <Status state={state} />
      </div>
    </form>
  );
}
