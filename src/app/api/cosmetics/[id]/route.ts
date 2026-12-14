import { getCosmetic } from "@/lib/fortnite";
import { getModelUrl } from "@/lib/content";

export async function GET(_req: Request, ctx: RouteContext<"/api/cosmetics/[id]">) {
  const { id } = await ctx.params;
  const [cosmetic, modelUrl] = await Promise.all([getCosmetic(id), getModelUrl(id)]);
  if (!cosmetic) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ cosmetic, modelUrl });
}
