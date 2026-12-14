"use client";

import { useNow } from "@/lib/use-client-time";
import type { Countdown as CountdownT } from "@/lib/types";
import { Countdown } from "./Countdown";
import { LocalTime } from "./LocalTime";

const KIND_LABEL: Record<CountdownT["kind"], string> = { season: "Season", event: "Live event", update: "Update", shop: "Shop" };

/** Hero countdown for the soonest upcoming target, plus the rest in a row. Past ones hide on the client. */
export function CountdownBoard({ countdowns }: { countdowns: CountdownT[] }) {
  const now = useNow();

  const upcoming = now === null ? countdowns : countdowns.filter((c) => new Date(c.target_at).getTime() > now - 60 * 60 * 1000);
  if (!upcoming.length) return null;
  const [hero, ...rest] = upcoming;

  return (
    <div className="space-y-3">
      <div
        className="card relative overflow-hidden p-6 sm:p-8"
        style={hero.image_url ? { backgroundImage: `linear-gradient(90deg, rgba(7,7,15,.95), rgba(7,7,15,.4)), url(${hero.image_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <div className="text-xs font-bold uppercase tracking-widest text-storm">{KIND_LABEL[hero.kind]}</div>
        <h2 className="mb-1 text-3xl font-black sm:text-4xl">{hero.title}</h2>
        <p className="mb-4 text-sm text-white/60">
          <LocalTime iso={hero.target_at} />
        </p>
        <Countdown target={hero.target_at} size="lg" />
      </div>
      {rest.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((c) => (
            <div key={c.id} className="card flex flex-col gap-2 p-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-storm">{KIND_LABEL[c.kind]}</div>
              <div className="font-bold">{c.title}</div>
              <Countdown target={c.target_at} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
