"use client";

import { useHydrated } from "@/lib/use-client-time";

/** Formats a timestamp in the visitor's own time zone (UTC during server render). */
export function LocalTime({ iso, withTime = true }: { iso: string; withTime?: boolean }) {
  const hydrated = useHydrated();
  // dateStyle/timeStyle can't be combined with timeZoneName, so spell the fields out.
  const opts: Intl.DateTimeFormatOptions = withTime
    ? { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
    : { year: "numeric", month: "short", day: "numeric" };
  const d = new Date(iso);
  const text = hydrated
    ? d.toLocaleString(undefined, { ...opts, timeZoneName: withTime ? "short" : undefined })
    : d.toLocaleString("en-US", { ...opts, timeZone: "UTC" }) + (withTime ? " UTC" : "");
  return <time dateTime={iso}>{text}</time>;
}
