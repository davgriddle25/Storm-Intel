import type { Article, Countdown } from "./types";

// Placeholder content used until Supabase is connected. Clearly marked as samples.

export const SAMPLE_ARTICLES: Article[] = [
  {
    id: "sample-1",
    slug: "sample-patch-notes",
    title: "Sample patch notes: v00.10",
    summary: "This is placeholder content. Connect Supabase and post real patch notes from /admin.",
    body: `## Highlights\n\n- New weapons vaulted and unvaulted\n- Map changes around the storm circle\n- Bug fixes\n\n## Bug fixes\n\n| Area | Fix |\n| --- | --- |\n| Building | Edits no longer reset |\n| Audio | Footsteps are louder |\n\n_This article is sample data._`,
    category: "patch_notes",
    version: "v00.10",
    release_at: "2026-12-09T09:00:00Z",
    cover_image: null,
    published: true,
    created_at: "2026-12-09T09:00:00Z",
  },
  {
    id: "sample-2",
    slug: "sample-future-update",
    title: "Sample future update: v00.20",
    summary: "Upcoming update with expected downtime. Placeholder content.",
    body: "Server downtime is expected to begin at 4 AM ET.\n\n_This article is sample data._",
    category: "future_update",
    version: "v00.20",
    release_at: "2027-01-06T09:00:00Z",
    cover_image: null,
    published: true,
    created_at: "2026-12-12T09:00:00Z",
  },
  {
    id: "sample-3",
    slug: "sample-leak",
    title: "Sample leak roundup",
    summary: "Everything datamined in the latest build. Placeholder content.",
    body: "Leaked cosmetics show up on the Cosmetics page automatically.\n\n_This article is sample data._",
    category: "leak",
    version: null,
    release_at: "2026-12-10T12:00:00Z",
    cover_image: null,
    published: true,
    created_at: "2026-12-10T12:00:00Z",
  },
];

export const SAMPLE_COUNTDOWNS: Countdown[] = [
  {
    id: "sample-c1",
    title: "Next season (sample)",
    kind: "season",
    target_at: "2027-03-06T09:00:00Z",
    image_url: null,
    active: true,
  },
  {
    id: "sample-c2",
    title: "Next update (sample)",
    kind: "update",
    target_at: "2027-01-06T09:00:00Z",
    image_url: null,
    active: true,
  },
];
