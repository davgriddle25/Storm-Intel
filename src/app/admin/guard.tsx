import Link from "next/link";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/configured";
import { getAdmin } from "@/lib/supabase/server";
import { signOut } from "./actions";

/** Renders children only for signed-in admins. Must sit inside <Suspense> (reads cookies). */
export async function AdminGuard({ children }: { children: (a: Awaited<ReturnType<typeof getAdmin>>) => React.ReactNode }) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const admin = await getAdmin();
  if (!admin.user) redirect("/admin/login");
  if (!admin.isAdmin) {
    return (
      <div className="card mx-auto max-w-lg space-y-3 p-6">
        <h1 className="text-xl font-bold">Not an admin yet</h1>
        <p className="text-sm text-white/70">
          You&apos;re signed in as {admin.user.email}, but that account isn&apos;t in the <code>admins</code> table. Add it in Supabase (see README).
        </p>
        <form action={signOut}>
          <button className="btn-ghost">Sign out</button>
        </form>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <nav className="flex gap-2 text-sm">
          <Link href="/admin" className="btn-ghost">Dashboard</Link>
          <Link href="/admin/articles/new" className="btn-ghost">New article</Link>
          <Link href="/admin/countdowns" className="btn-ghost">Countdowns</Link>
          <Link href="/admin/models" className="btn-ghost">3D models</Link>
        </nav>
        <form action={signOut} className="flex items-center gap-3 text-sm text-white/50">
          {admin.user.email}
          <button className="btn-ghost">Sign out</button>
        </form>
      </div>
      {children(admin)}
    </div>
  );
}

export function SetupNotice() {
  return (
    <div className="card mx-auto max-w-lg space-y-3 p-6">
      <h1 className="text-xl font-bold">Admin needs Supabase</h1>
      <p className="text-sm text-white/70">
        Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, run <code>supabase/schema.sql</code>, and
        restart. The README walks through it. Until then the site shows sample articles and countdowns.
      </p>
    </div>
  );
}
