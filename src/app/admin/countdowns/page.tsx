import { Suspense } from "react";
import { LocalTime } from "@/components/LocalTime";
import type { Countdown } from "@/lib/content";
import { deleteCountdown } from "../actions";
import { CountdownForm } from "../forms";
import { AdminGuard } from "../guard";

export default function CountdownsAdmin() {
  return (
    <Suspense fallback={<p className="text-white/50">Loading…</p>}>
      <AdminGuard>
        {async ({ supabase }) => {
          const { data } = await supabase.from("countdowns").select("*").order("target_at");
          const rows = (data ?? []) as Countdown[];
          return (
            <section className="space-y-6">
              <h1 className="text-2xl font-black">Countdowns</h1>
              <div className="card p-4">
                <CountdownForm />
              </div>
              <div className="card divide-y divide-white/10">
                {rows.length === 0 && <p className="p-4 text-white/60">No countdowns yet.</p>}
                {rows.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 p-4">
                    <div className="flex-1">
                      <div className="font-semibold">{c.title}</div>
                      <div className="text-xs text-white/50">
                        {c.kind} · <LocalTime iso={c.target_at} />
                      </div>
                    </div>
                    <form action={deleteCountdown}>
                      <input type="hidden" name="id" value={c.id} />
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
