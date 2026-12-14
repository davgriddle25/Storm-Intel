import { isSupabaseConfigured } from "@/lib/supabase/configured";
import { LoginForm } from "../forms";
import { SetupNotice } from "../guard";

export default function LoginPage() {
  return isSupabaseConfigured ? <LoginForm /> : <SetupNotice />;
}
