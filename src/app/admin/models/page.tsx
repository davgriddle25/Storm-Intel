import { Suspense } from "react";
import { deleteModel } from "../actions";
import { ModelForm } from "../forms";
import { AdminGuard } from "../guard";

export default function ModelsAdmin() {
  return (
    <Suspense fallback={<p className="text-white/50">Loading…</p>}>
      <AdminGuard>
        {async ({ supabase }) => {
          const { data } = await supabase.from("cosmetic_models").select("*").order("created_at", { ascending: false });
          const rows = (data ?? []) as { cosmetic_id: string; glb_url: string }[];
          return (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-black">3D models</h1>
                <p className="text-sm text-white/60">
                  Fortnite-API doesn&apos;t provide 3D models. Export a cosmetic as GLB (for example with FModel), upload it to a public
                  Supabase Storage bucket, then attach the link here. The cosmetic popup&apos;s 3D tab lights up automatically.
                </p>
              </div>
              <div className="card p-4">
                <ModelForm />
              </div>
              <div className="card divide-y divide-white/10">
                {rows.length === 0 && <p className="p-4 text-white/60">No models attached yet.</p>}
                {rows.map((m) => (
                  <div key={m.cosmetic_id} className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-sm">{m.cosmetic_id}</div>
                      <div className="truncate text-xs text-white/50">{m.glb_url}</div>
                    </div>
                    <form action={deleteModel}>
                      <input type="hidden" name="cosmetic_id" value={m.cosmetic_id} />
                      <button className="btn-ghost text-red-300">Remove</button>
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
